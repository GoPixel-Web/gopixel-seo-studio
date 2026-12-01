import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
// Local studio app: keep the AI routes off the LAN by default. They spend the
// owner's Gemini credits, so they must not be reachable from other machines.
const HOST = process.env.HOST || "127.0.0.1";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const AI_RATE_WINDOW_MS = 60_000;
const AI_RATE_LIMIT = 30;
const aiRateState = new Map<string, { count: number; resetAt: number }>();

/**
 * Browsers send Origin on every cross-origin POST, so requiring it to match the
 * served host stops another site's page from driving this local server, and a
 * per-client counter stops a runaway tab from burning the API key.
 */
function aiRequestGuard(req: express.Request, res: express.Response, next: express.NextFunction) {
  let originHost = "";
  try {
    originHost = req.get("origin") ? new URL(req.get("origin") as string).host : "";
  } catch {
    originHost = "";
  }
  const host = req.get("host") || "";

  if (!originHost || originHost !== host) {
    return res.status(403).json({ error: "Cross-origin AI requests are not allowed." });
  }

  const key = req.ip || "local";
  const now = Date.now();
  const entry = aiRateState.get(key);
  if (!entry || entry.resetAt <= now) {
    aiRateState.set(key, { count: 1, resetAt: now + AI_RATE_WINDOW_MS });
  } else if (entry.count >= AI_RATE_LIMIT) {
    return res.status(429).json({ error: "Too many AI requests. Wait a minute and try again." });
  } else {
    entry.count += 1;
  }

  next();
}

function getAiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        "User-Agent": "gopixel-seo-studio",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "5mb" }));
  app.use("/api/ai", aiRequestGuard);

  // API Health check
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"),
      model: GEMINI_MODEL,
      timestamp: new Date().toISOString(),
    });
  });

  // 1. Keyword Suggestions API
  app.post("/api/ai/keyword-suggestions", async (req, res) => {
    try {
      const { topic, focusKeyword, content } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable AI keyword suggestions.",
        });
      }

      const prompt = `You are GoPixel SEO Studio's automated SEO keyword research engine.
Analyze the following topic and focus keyword:
Topic/Keyword: "${focusKeyword || topic}"
Content excerpt: "${(content || "").slice(0, 500)}"

Generate 8 high-value keyword recommendations related to this topic, including primary, long-tail, and LSI (latent semantic indexing) variants.
Provide estimated monthly search volume (e.g. 14.2K), search intent (Informational, Commercial, Navigational, Transactional), SEO difficulty score (0-100 with label Low/Medium/High), estimated CPC, and growth trend percentage.`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              keywords: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    keyword: { type: Type.STRING },
                    intent: { type: Type.STRING },
                    volume: { type: Type.STRING },
                    difficulty: { type: Type.STRING },
                    cpc: { type: Type.STRING },
                    trend: { type: Type.STRING },
                  },
                  required: ["keyword", "intent", "volume", "difficulty", "cpc", "trend"],
                },
              },
            },
            required: ["keywords"],
          },
        },
      });

      const parsed = JSON.parse((response.text || "{}").trim());
      return res.json({
        source: "gemini-ai",
        keywords: parsed.keywords || [],
      });
    } catch (err: any) {
      console.error("Keyword suggestions error:", err);
      return res.status(500).json({ error: "Failed to generate keyword suggestions. Check the server log for details." });
    }
  });

  // 2. Internal Linking Recommendations API
  app.post("/api/ai/internal-linking", async (req, res) => {
    try {
      const { content, title, availableArticles } = req.body;
      const ai = getAiClient();

      const defaultArticles = availableArticles || [
        { title: "Complete Guide to On-Page SEO Checklist", slug: "on-page-seo-guide", category: "SEO Basics" },
        { title: "Schema Markup & Rich Snippets Tutorial", slug: "schema-markup-tutorial", category: "Technical SEO" },
        { title: "How to Build Quality Backlinks in 2026", slug: "quality-backlinks-strategy", category: "Link Building" },
        { title: "WordPress SEO Speed & Core Web Vitals", slug: "core-web-vitals-wordpress", category: "Performance" },
        { title: "Keyword Research Masterclass for Beginners", slug: "keyword-research-masterclass", category: "Keyword Strategy" },
      ];

      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable AI internal linking.",
        });
      }

      const prompt = `You are GoPixel SEO Studio's Internal Link Suggestion Engine.
Article Title: "${title}"
Article Content:
"""
${(content || "").slice(0, 2000)}
"""

Available internal pages on this website to link to:
${JSON.stringify(defaultArticles, null, 2)}

Identify the best internal linking opportunities within the content.
For each opportunity, extract an exact natural anchor phrase from the article text (or suggested insertion phrase), link it to the most relevant target article from the list, provide the surrounding sentence/context snippet, a clear rationale why this link helps SEO authority flow, and priority (High, Medium, Low). Return 3 to 5 recommendations.`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    anchorText: { type: Type.STRING },
                    targetTitle: { type: Type.STRING },
                    targetUrl: { type: Type.STRING },
                    contextSnippet: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                    priority: { type: Type.STRING },
                  },
                  required: ["anchorText", "targetTitle", "targetUrl", "contextSnippet", "rationale", "priority"],
                },
              },
            },
            required: ["recommendations"],
          },
        },
      });

      const parsed = JSON.parse((response.text || "{}").trim());
      return res.json({
        source: "gemini-ai",
        recommendations: parsed.recommendations || [],
      });
    } catch (err: any) {
      console.error("Internal linking error:", err);
      return res.status(500).json({ error: "Failed to generate internal linking recommendations. Check the server log for details." });
    }
  });

  // 3. AI Metadata & Snippet Generator
  app.post("/api/ai/optimize-metadata", async (req, res) => {
    try {
      const { focusKeyword, currentTitle, content } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to generate AI titles and meta descriptions.",
        });
      }

      const prompt = `You are GoPixel SEO Studio's AI Title & Meta Description Generator.
Focus Keyword: "${focusKeyword}"
Current Title: "${currentTitle || ""}"
Article excerpt: "${(content || "").slice(0, 1000)}"

Generate:
1. 4 high-CTR SEO title options (keep length between 45-60 characters, put focus keyword near start, include clear benefit).
2. 3 captivating Meta Description options (keep length between 135-158 characters, naturally include the focus keyword, have an active call-to-action).
3. 1 clean SEO-friendly slug.`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titles: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              descriptions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              slug: { type: Type.STRING },
            },
            required: ["titles", "descriptions", "slug"],
          },
        },
      });

      const parsed = JSON.parse((response.text || "{}").trim());
      return res.json({
        source: "gemini-ai",
        ...parsed,
      });
    } catch (err: any) {
      console.error("Metadata optimization error:", err);
      return res.status(500).json({ error: "Failed to generate metadata. Check the server log for details." });
    }
  });

  // 4. AI Content Fix & Recommendations Engine
  app.post("/api/ai/content-improvements", async (req, res) => {
    try {
      const { content, focusKeyword, issueType, targetIssue } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to use AI content improvements.",
        });
      }

      const prompt = `You are GoPixel SEO Studio's AI SEO Assistant.
Issue to fix: "${targetIssue || issueType || "General SEO Optimization"}"
Focus Keyword: "${focusKeyword}"
Content sample:
"""
${(content || "").slice(0, 1500)}
"""

Provide:
1. A concise diagnosis and actionable fix explanation (2-3 sentences).
2. A ready-to-insert revised snippet or paragraph demonstrating how to fix the issue seamlessly.`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              diagnosis: { type: Type.STRING },
              suggestion: { type: Type.STRING },
              revisedSnippet: { type: Type.STRING },
            },
            required: ["diagnosis", "suggestion", "revisedSnippet"],
          },
        },
      });

      const parsed = JSON.parse((response.text || "{}").trim());
      return res.json({
        source: "gemini-ai",
        ...parsed,
      });
    } catch (err: any) {
      console.error("Content improvements error:", err);
      return res.status(500).json({ error: "Failed to generate improvements. Check the server log for details." });
    }
  });

  // 5. AI Visibility Deep Audit (GEO / Answer Engine Optimization)
  app.post("/api/ai/visibility-audit", async (req, res) => {
    try {
      const { brandName, domain, primaryTopic, activeModules, llmsEnabled, schemaTypes, crawlerRules, heuristicScore } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Run the built-in heuristic audit or configure GEMINI_API_KEY in Settings > Secrets for Gemini Deep Analysis.",
        });
      }

      const prompt = `You are an expert Generative Engine Optimization (GEO) and AI Search Visibility auditor.
Evaluate the following WordPress site configuration for citation visibility across ChatGPT, Perplexity, Google Gemini, Claude, and Google AI Overviews:
Brand Name: "${brandName || "GoPixel"}"
Domain: "${domain || "https://gopixel.in"}"
Primary Topic / Niche: "${primaryTopic || "WordPress SEO & Technical Optimization"}"
Active SEO Modules: ${JSON.stringify(activeModules || [])}
LLMs.txt Enabled: ${Boolean(llmsEnabled)}
Configured Schema Types: ${JSON.stringify(schemaTypes || [])}
AI Crawler Rules: ${JSON.stringify(crawlerRules || {})}
Built-in Heuristic Score: ${heuristicScore ?? "N/A"}/100

Provide:
1. executiveSummary: 2-3 crisp sentences evaluating the site's current AI search visibility posture.
2. engineInsights: Array of 4 objects for ChatGPT Search, Perplexity, Google AI Overviews, and Claude—each with engine, readiness ("Strong" | "Moderate" | "Needs Work"), and specificRecommendation.
3. entityGaps: Array of 3-5 missing semantic entities, structured facts, or citation formats the site should publish.
4. priorityActions: Array of 4 concrete technical/editorial actions ordered by impact (high, medium) with action, impact, and expectedOutcome.`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveSummary: { type: Type.STRING },
              engineInsights: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    engine: { type: Type.STRING },
                    readiness: { type: Type.STRING },
                    specificRecommendation: { type: Type.STRING },
                  },
                  required: ["engine", "readiness", "specificRecommendation"],
                },
              },
              entityGaps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              priorityActions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    action: { type: Type.STRING },
                    impact: { type: Type.STRING },
                    expectedOutcome: { type: Type.STRING },
                  },
                  required: ["action", "impact", "expectedOutcome"],
                },
              },
            },
            required: ["executiveSummary", "engineInsights", "entityGaps", "priorityActions"],
          },
        },
      });

      const parsed = JSON.parse((response.text || "{}").trim());
      return res.json({
        source: "gemini-ai",
        model: GEMINI_MODEL,
        ...parsed,
      });
    } catch (err: any) {
      console.error("AI Visibility audit error:", err);
      return res.status(500).json({ error: "Failed to run the AI Visibility analysis. Check the server log for details." });
    }
  });

  // 6. Site-Wide SEO Analyzer Deep Remediation Plan
  app.post("/api/ai/seo-analyzer", async (req, res) => {
    try {
      const { siteUrl, score, failedChecks, warningChecks, activeModules } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. The built-in 25-point technical audit works locally; add GEMINI_API_KEY in Settings > Secrets for Gemini AI remediation plans.",
        });
      }

      const prompt = `You are a Principal Technical SEO Engineer auditing a WordPress site.
Site URL: "${siteUrl || "https://gopixel.in"}"
Current Technical Score: ${score ?? 0}/100
Active Modules: ${JSON.stringify(activeModules || [])}
Failed Checks: ${JSON.stringify(failedChecks || [])}
Warning Checks: ${JSON.stringify(warningChecks || [])}

Create a structured technical SEO remediation plan:
1. summary: 2 sentences summarizing the site's technical posture and biggest bottleneck.
2. quickWins: 3 fixes achievable in under 15 minutes inside GoPixel SEO Studio.
3. roadmap: 4 prioritized remediation items, each with title, category ("Technical" | "Performance" | "Security" | "Content"), effort ("Low" | "Medium" | "High"), and steps (concise actionable instructions).`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              quickWins: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              roadmap: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    category: { type: Type.STRING },
                    effort: { type: Type.STRING },
                    steps: { type: Type.STRING },
                  },
                  required: ["title", "category", "effort", "steps"],
                },
              },
            },
            required: ["summary", "quickWins", "roadmap"],
          },
        },
      });

      const parsed = JSON.parse((response.text || "{}").trim());
      return res.json({
        source: "gemini-ai",
        model: GEMINI_MODEL,
        ...parsed,
      });
    } catch (err: any) {
      console.error("SEO Analyzer AI error:", err);
      return res.status(500).json({ error: "Failed to generate the SEO remediation plan. Check the server log for details." });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`GoPixel SEO Studio Server running on http://${HOST}:${PORT}`);
  });
}

startServer();
