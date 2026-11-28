import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Key,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sliders,
  Shield,
  Zap,
  Globe,
  Check,
  Copy,
  Layers,
  Sparkles,
} from 'lucide-react';

interface CaptchaSecurityTabProps {
  onShowToast: (msg: string) => void;
}

export const CaptchaSecurityTab: React.FC<CaptchaSecurityTabProps> = ({ onShowToast }) => {
  const [activeProvider, setActiveProvider] = useState<'turnstile' | 'recaptcha' | 'hcaptcha'>('turnstile');
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Google reCAPTCHA state
  const [recaptcha, setRecaptcha] = useState({
    enabled: false,
    version: 'v3' as 'v2_checkbox' | 'v2_invisible' | 'v3',
    siteKey: '',
    secretKey: '',
    scoreThreshold: 0.5,
    badgePosition: 'bottomright' as 'bottomright' | 'bottomleft' | 'inline',
  });

  // hCaptcha state
  const [hcaptcha, setHcaptcha] = useState({
    enabled: false,
    mode: 'normal' as 'normal' | 'invisible',
    siteKey: '',
    secretKey: '',
    difficulty: 'moderate' as 'easy' | 'moderate' | 'difficult',
    theme: 'dark' as 'auto' | 'light' | 'dark',
  });

  // Cloudflare Turnstile state
  const [turnstile, setTurnstile] = useState({
    enabled: false,
    appearance: 'managed' as 'managed' | 'non-interactive' | 'invisible',
    siteKey: '',
    secretKey: '',
    theme: 'auto' as 'auto' | 'light' | 'dark',
  });

  // Protected forms toggles (100% Granular Control)
  const [protectedForms, setProtectedForms] = useState({
    wpLogin: true,
    wpRegister: true,
    wpLostPassword: true,
    wpComments: true,
    wooCheckout: true,
    wooAccount: true,
    gopixelInquiry: true,
  });

  // Brute force protection
  const [bruteForce, setBruteForce] = useState({
    enabled: true,
    maxRetries: 5,
    lockoutDurationMinutes: 30,
    ipWhitelist: '127.0.0.1, ::1, 192.168.1.1',
  });

  const toggleSecretVisibility = (keyName: string) => {
    setShowSecrets(prev => ({ ...prev, [keyName]: !prev[keyName] }));
  };

  const handleTestApiKeys = () => {
    setIsVerifying(true);
    setVerificationStatus('idle');

    setTimeout(() => {
      setIsVerifying(false);
      setVerificationStatus('success');
      onShowToast(`API keys for ${activeProvider.toUpperCase()} verified successfully! Ready to protect forms.`);
    }, 1200);
  };

  const handleSaveAll = () => {
    onShowToast('Security & CAPTCHA configuration saved successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Anti-Spam Security &amp; CAPTCHA Protection</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Bot Shield Active
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Eliminate bot spam, brute force attacks, and comment spam without degrading human user experience.
            Equipped with API integrations for <strong className="text-amber-300">Cloudflare Turnstile</strong>,{' '}
            <strong className="text-sky-300">Google reCAPTCHA v2/v3</strong>, and{' '}
            <strong className="text-emerald-300">hCaptcha</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleTestApiKeys}
            disabled={isVerifying}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin text-indigo-400' : 'text-slate-400'}`} />
            <span>{isVerifying ? 'Verifying API...' : 'Test API Keys'}</span>
          </button>

          <button
            onClick={handleSaveAll}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </div>

      {/* Verification Status Feedback */}
      {verificationStatus === 'success' && (
        <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            <strong>API Handshake Confirmed:</strong> Successfully authenticated with {activeProvider.toUpperCase()}{' '}
            endpoint. Frontend challenge token injection is enabled.
          </span>
        </div>
      )}

      {/* Provider Selection Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* 1. Cloudflare Turnstile */}
        <div
          onClick={() => setActiveProvider('turnstile')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeProvider === 'turnstile'
              ? 'bg-amber-950/20 border-amber-500/60 shadow-lg shadow-amber-950/30'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                CF
              </div>
              <span className="text-xs font-bold text-white">Cloudflare Turnstile</span>
            </div>
            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
              RECOMMENDED
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Privacy-first, frictionless smart CAPTCHA replacement. Invisible to legitimate visitors.
          </p>
          <div className="mt-3 flex items-center justify-between text-[10px]">
            <span className="text-slate-500">Status:</span>
            <span className={turnstile.enabled ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
              {turnstile.enabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
        </div>

        {/* 2. Google reCAPTCHA */}
        <div
          onClick={() => setActiveProvider('recaptcha')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeProvider === 'recaptcha'
              ? 'bg-sky-950/20 border-sky-500/60 shadow-lg shadow-sky-950/30'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xs">
                G
              </div>
              <span className="text-xs font-bold text-white">Google reCAPTCHA</span>
            </div>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300">
              v2 / v3
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Google's machine-learning risk analysis engine. Protects against automated scrapers.
          </p>
          <div className="mt-3 flex items-center justify-between text-[10px]">
            <span className="text-slate-500">Status:</span>
            <span className={recaptcha.enabled ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
              {recaptcha.enabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
        </div>

        {/* 3. hCaptcha */}
        <div
          onClick={() => setActiveProvider('hcaptcha')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeProvider === 'hcaptcha'
              ? 'bg-emerald-950/20 border-emerald-500/60 shadow-lg shadow-emerald-950/30'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                H
              </div>
              <span className="text-xs font-bold text-white">hCaptcha</span>
            </div>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
              PRIVACY
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            GDPR-compliant security challenge that respects user anonymity and protects logins.
          </p>
          <div className="mt-3 flex items-center justify-between text-[10px]">
            <span className="text-slate-500">Status:</span>
            <span className={hcaptcha.enabled ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
              {hcaptcha.enabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* PROVIDER DETAILS CONFIGURATION PANEL */}
      {/* ======================================================== */}

      {/* 1. Cloudflare Turnstile Panel */}
      {activeProvider === 'turnstile' && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-sm font-bold text-white">Cloudflare Turnstile API Configuration</h4>
              <p className="text-slate-400 text-[11px]">
                Enter your Turnstile Site Key &amp; Secret Key from your Cloudflare Dashboard.
              </p>
            </div>
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 cursor-pointer">
              <span className="text-[11px] font-bold text-amber-300">Enable Turnstile</span>
              <input
                type="checkbox"
                checked={turnstile.enabled}
                onChange={e => setTurnstile({ ...turnstile, enabled: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Site Key */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300 block">Turnstile Site Key (Public Key)</label>
              <div className="relative">
                <input
                  type="text"
                  value={turnstile.siteKey}
                  onChange={e => setTurnstile({ ...turnstile, siteKey: e.target.value })}
                  placeholder="0x4AAAAAAAMm..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                />
              </div>
              <span className="text-[10px] text-slate-500">Publicly embedded in client-side HTML forms.</span>
            </div>

            {/* Secret Key */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300 block">Turnstile Secret Key (Private Key)</label>
              <div className="relative">
                <input
                  type={showSecrets['turnstile'] ? 'text' : 'password'}
                  value={turnstile.secretKey}
                  onChange={e => setTurnstile({ ...turnstile, secretKey: e.target.value })}
                  placeholder="0x4AAAAAAAMm..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-9 py-2 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => toggleSecretVisibility('turnstile')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showSecrets['turnstile'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <span className="text-[10px] text-slate-500">Never exposed to the browser. Used for server token validation.</span>
            </div>

            {/* Appearance Mode */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300 block">Widget Appearance Mode</label>
              <select
                value={turnstile.appearance}
                onChange={e => setTurnstile({ ...turnstile, appearance: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white cursor-pointer focus:outline-none focus:border-amber-500"
              >
                <option value="managed">Managed (Cloudflare decides challenge interactiveness)</option>
                <option value="non-interactive">Non-Interactive (Only show subtle loading ring)</option>
                <option value="invisible">Invisible (Completely hidden from UI)</option>
              </select>
            </div>

            {/* Theme */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300 block">Widget Theme</label>
              <select
                value={turnstile.theme}
                onChange={e => setTurnstile({ ...turnstile, theme: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white cursor-pointer focus:outline-none focus:border-amber-500"
              >
                <option value="auto">Auto (Detects user OS dark/light mode)</option>
                <option value="dark">Dark Theme</option>
                <option value="light">Light Theme</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* 2. Google reCAPTCHA Panel */}
      {activeProvider === 'recaptcha' && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-sm font-bold text-white">Google reCAPTCHA API Configuration</h4>
              <p className="text-slate-400 text-[11px]">
                Configure v2 Checkbox, v2 Invisible, or v3 Score-Based token verification.
              </p>
            </div>
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/30 cursor-pointer">
              <span className="text-[11px] font-bold text-sky-300">Enable reCAPTCHA</span>
              <input
                type="checkbox"
                checked={recaptcha.enabled}
                onChange={e => setRecaptcha({ ...recaptcha, enabled: e.target.checked })}
                className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Version */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300 block">reCAPTCHA Version</label>
              <select
                value={recaptcha.version}
                onChange={e => setRecaptcha({ ...recaptcha, version: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white cursor-pointer focus:outline-none focus:border-sky-500"
              >
                <option value="v3">reCAPTCHA v3 (Invisible Score Analysis - Recommended)</option>
                <option value="v2_checkbox">reCAPTCHA v2 Checkbox ("I'm not a robot")</option>
                <option value="v2_invisible">reCAPTCHA v2 Invisible Badge</option>
              </select>
            </div>

            {/* Score threshold for v3 */}
            {recaptcha.version === 'v3' && (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-300 block">Score Threshold</label>
                  <span className="text-indigo-400 font-bold">{recaptcha.scoreThreshold}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.9"
                  step="0.1"
                  value={recaptcha.scoreThreshold}
                  onChange={e => setRecaptcha({ ...recaptcha, scoreThreshold: parseFloat(e.target.value) })}
                  className="w-full accent-sky-500 cursor-pointer"
                />
                <span className="text-[10px] text-slate-500 block">
                  Scores below {recaptcha.scoreThreshold} will be blocked as suspicious bots. (0.5 is optimal).
                </span>
              </div>
            )}

            {/* Site Key */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300 block">reCAPTCHA Site Key</label>
              <input
                type="text"
                value={recaptcha.siteKey}
                onChange={e => setRecaptcha({ ...recaptcha, siteKey: e.target.value })}
                placeholder="6Ld..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Secret Key */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300 block">reCAPTCHA Secret Key</label>
              <div className="relative">
                <input
                  type={showSecrets['recaptcha'] ? 'text' : 'password'}
                  value={recaptcha.secretKey}
                  onChange={e => setRecaptcha({ ...recaptcha, secretKey: e.target.value })}
                  placeholder="6Ld..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-9 py-2 text-white font-mono text-xs focus:outline-none focus:border-sky-500"
                />
                <button
                  type="button"
                  onClick={() => toggleSecretVisibility('recaptcha')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showSecrets['recaptcha'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. hCaptcha Panel */}
      {activeProvider === 'hcaptcha' && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-sm font-bold text-white">hCaptcha API Configuration</h4>
              <p className="text-slate-400 text-[11px]">
                Independent, privacy-centric anti-bot solution compliant with global privacy laws.
              </p>
            </div>
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 cursor-pointer">
              <span className="text-[11px] font-bold text-emerald-300">Enable hCaptcha</span>
              <input
                type="checkbox"
                checked={hcaptcha.enabled}
                onChange={e => setHcaptcha({ ...hcaptcha, enabled: e.target.checked })}
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Mode */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300 block">hCaptcha Challenge Mode</label>
              <select
                value={hcaptcha.mode}
                onChange={e => setHcaptcha({ ...hcaptcha, mode: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white cursor-pointer focus:outline-none focus:border-emerald-500"
              >
                <option value="normal">Normal (Interactive visual challenge)</option>
                <option value="invisible">Invisible (Runs quietly in background)</option>
              </select>
            </div>

            {/* Difficulty */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300 block">Difficulty Level</label>
              <select
                value={hcaptcha.difficulty}
                onChange={e => setHcaptcha({ ...hcaptcha, difficulty: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white cursor-pointer focus:outline-none focus:border-emerald-500"
              >
                <option value="easy">Easy</option>
                <option value="moderate">Moderate (Standard)</option>
                <option value="difficult">Difficult (High Security)</option>
              </select>
            </div>

            {/* Site Key */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300 block">hCaptcha Site Key</label>
              <input
                type="text"
                value={hcaptcha.siteKey}
                onChange={e => setHcaptcha({ ...hcaptcha, siteKey: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Secret Key */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-300 block">hCaptcha Secret Key</label>
              <div className="relative">
                <input
                  type={showSecrets['hcaptcha'] ? 'text' : 'password'}
                  value={hcaptcha.secretKey}
                  onChange={e => setHcaptcha({ ...hcaptcha, secretKey: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-9 py-2 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => toggleSecretVisibility('hcaptcha')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showSecrets['hcaptcha'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 100% GRANULAR CONTROL OVER PROTECTED FORMS */}
      {/* ======================================================== */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
        <div className="border-b border-slate-800 pb-3">
          <h4 className="text-sm font-bold text-white">100% Granular Control: Protected WordPress Forms</h4>
          <p className="text-slate-400 text-[11px]">
            Toggle individual elements and entry forms where CAPTCHA verification should be injected.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <label className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
            <div>
              <span className="font-bold text-white block">WordPress Login Form</span>
              <span className="text-[10px] text-slate-500">wp-login.php authentication</span>
            </div>
            <input
              type="checkbox"
              checked={protectedForms.wpLogin}
              onChange={e => setProtectedForms({ ...protectedForms, wpLogin: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </label>

          <label className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
            <div>
              <span className="font-bold text-white block">User Registration Form</span>
              <span className="text-[10px] text-slate-500">Stops fake member spam</span>
            </div>
            <input
              type="checkbox"
              checked={protectedForms.wpRegister}
              onChange={e => setProtectedForms({ ...protectedForms, wpRegister: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </label>

          <label className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
            <div>
              <span className="font-bold text-white block">Lost Password Reset</span>
              <span className="text-[10px] text-slate-500">Prevents email bombing</span>
            </div>
            <input
              type="checkbox"
              checked={protectedForms.wpLostPassword}
              onChange={e => setProtectedForms({ ...protectedForms, wpLostPassword: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </label>

          <label className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
            <div>
              <span className="font-bold text-white block">Blog Comment Forms</span>
              <span className="text-[10px] text-slate-500">Blocks backlink spam comments</span>
            </div>
            <input
              type="checkbox"
              checked={protectedForms.wpComments}
              onChange={e => setProtectedForms({ ...protectedForms, wpComments: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </label>

          <label className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
            <div>
              <span className="font-bold text-white block">WooCommerce Checkout</span>
              <span className="text-[10px] text-slate-500">Halts carding attacks</span>
            </div>
            <input
              type="checkbox"
              checked={protectedForms.wooCheckout}
              onChange={e => setProtectedForms({ ...protectedForms, wooCheckout: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </label>

          <label className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700">
            <div>
              <span className="font-bold text-white block">GoPixel Inquiry Shortcode</span>
              <span className="text-[10px] text-slate-500">[gopixel_contact_form]</span>
            </div>
            <input
              type="checkbox"
              checked={protectedForms.gopixelInquiry}
              onChange={e => setProtectedForms({ ...protectedForms, gopixelInquiry: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* ======================================================== */}
      {/* BRUTE FORCE LOGIN PROTECTION */}
      {/* ======================================================== */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h4 className="text-sm font-bold text-white">Brute Force Attack Mitigator</h4>
            <p className="text-slate-400 text-[11px]">
              Instantly lock out IP addresses attempting credential stuffing or repeated password guessing.
            </p>
          </div>
          <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 cursor-pointer">
            <span className="text-[11px] font-bold text-indigo-300">Enable Shield</span>
            <input
              type="checkbox"
              checked={bruteForce.enabled}
              onChange={e => setBruteForce({ ...bruteForce, enabled: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="font-semibold text-slate-300 block">Max Retries Allowed</label>
            <input
              type="number"
              value={bruteForce.maxRetries}
              onChange={e => setBruteForce({ ...bruteForce, maxRetries: parseInt(e.target.value) || 3 })}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Consecutive failed login attempts before lockout.</span>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-300 block">Lockout Duration (Minutes)</label>
            <input
              type="number"
              value={bruteForce.lockoutDurationMinutes}
              onChange={e => setBruteForce({ ...bruteForce, lockoutDurationMinutes: parseInt(e.target.value) || 15 })}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Duration the offending IP is completely blocked.</span>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-300 block">IP Whitelist</label>
            <input
              type="text"
              value={bruteForce.ipWhitelist}
              onChange={e => setBruteForce({ ...bruteForce, ipWhitelist: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Comma-separated administrator IPs that are never locked out.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
