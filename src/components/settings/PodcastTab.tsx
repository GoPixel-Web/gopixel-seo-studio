import React, { useMemo, useState } from 'react';
import { Mic, Plus, Trash2, Copy, Check, Save } from 'lucide-react';

interface PodcastTabProps {
  onShowToast: (msg: string) => void;
}

interface EpisodeItem {
  id: string;
  number: number;
  title: string;
  audioUrl: string;
  duration: string;
  pubDate: string;
}

export const PodcastTab: React.FC<PodcastTabProps> = ({ onShowToast }) => {
  const [showTitle, setShowTitle] = useState('The Search Architecture Show');
  const [hostName, setHostName] = useState('Kiran Mishra');
  const [ownerEmail, setOwnerEmail] = useState('podcast@gopixel.in');
  const [category, setCategory] = useState('Technology');
  const [coverUrl, setCoverUrl] = useState('https://gopixel.in/assets/podcast-cover-3000.jpg');
  const [explicit, setExplicit] = useState(false);
  const [previewMode, setPreviewMode] = useState<'rss' | 'jsonld'>('rss');
  const [copied, setCopied] = useState(false);

  const [episodes, setEpisodes] = useState<EpisodeItem[]>([
    {
      id: 'ep-1',
      number: 12,
      title: 'Optimizing WordPress for AI Overviews & LLMs.txt',
      audioUrl: 'https://gopixel.in/podcasts/ep12-ai-visibility.mp3',
      duration: '38:15',
      pubDate: 'Thu, 26 Nov 2026 09:00:00 +0000',
    },
    {
      id: 'ep-2',
      number: 11,
      title: '35 Schema.org Types Explained for Publishers',
      audioUrl: 'https://gopixel.in/podcasts/ep11-schema-types.mp3',
      duration: '42:10',
      pubDate: 'Thu, 19 Nov 2026 09:00:00 +0000',
    },
  ]);

  const [newTitle, setNewTitle] = useState('');
  const [newAudioUrl, setNewAudioUrl] = useState('');
  const [newDuration, setNewDuration] = useState('25:00');

  const handleAddEpisode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAudioUrl.trim()) {
      onShowToast('Enter an episode title and MP3 audio URL.');
      return;
    }
    const nextNum = episodes.length > 0 ? Math.max(...episodes.map((ep) => ep.number)) + 1 : 1;
    setEpisodes((prev) => [
      {
        id: `ep-${Date.now()}`,
        number: nextNum,
        title: newTitle.trim(),
        audioUrl: newAudioUrl.trim(),
        duration: newDuration.trim() || '30:00',
        pubDate: new Date().toUTCString(),
      },
      ...prev,
    ]);
    setNewTitle('');
    setNewAudioUrl('');
    onShowToast(`Added Episode #${nextNum} to /feed/podcast.`);
  };

  const rssXml = useMemo(() => {
    const itemsXml = episodes
      .map(
        (ep) => `    <item>
      <title>${ep.title}</title>
      <itunes:episode>${ep.number}</itunes:episode>
      <itunes:duration>${ep.duration}</itunes:duration>
      <itunes:explicit>${explicit ? 'true' : 'false'}</itunes:explicit>
      <enclosure url="${ep.audioUrl}" length="24512000" type="audio/mpeg" />
      <pubDate>${ep.pubDate}</pubDate>
    </item>`
      )
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd">
  <channel>
    <title>${showTitle}</title>
    <link>https://gopixel.in</link>
    <language>en-us</language>
    <itunes:author>${hostName}</itunes:author>
    <itunes:owner>
      <itunes:name>${hostName}</itunes:name>
      <itunes:email>${ownerEmail}</itunes:email>
    </itunes:owner>
    <itunes:image href="${coverUrl}" />
    <itunes:category text="${category}" />
    <itunes:explicit>${explicit ? 'true' : 'false'}</itunes:explicit>
${itemsXml}
  </channel>
</rss>`;
  }, [showTitle, hostName, ownerEmail, category, coverUrl, explicit, episodes]);

  const jsonLdPreview = useMemo(() => {
    return JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'PodcastSeries',
        name: showTitle,
        webFeed: 'https://gopixel.in/feed/podcast',
        author: { '@type': 'Person', name: hostName },
        image: coverUrl,
        episode: episodes.map((ep) => ({
          '@type': 'PodcastEpisode',
          episodeNumber: ep.number,
          name: ep.title,
          associatedMedia: {
            '@type': 'MediaObject',
            contentUrl: ep.audioUrl,
          },
        })),
      },
      null,
      2
    );
  }, [showTitle, hostName, coverUrl, episodes]);

  const handleCopy = () => {
    navigator.clipboard.writeText(previewMode === 'rss' ? rssXml : jsonLdPreview);
    setCopied(true);
    onShowToast(`Copied ${previewMode === 'rss' ? 'Podcast RSS XML' : 'PodcastSeries JSON-LD'}.`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Config + Episode Manager */}
      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Mic className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">Podcast RSS &amp; Schema</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Apple Podcasts &amp; Spotify compliant feed at <code className="font-mono text-indigo-300">/feed/podcast</code>.
            </p>
          </div>
          <button
            onClick={() => onShowToast('Saved Podcast show metadata and RSS configuration.')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Show</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="sm:col-span-2 space-y-1">
            <label className="text-slate-300 font-semibold block">Podcast Show Title</label>
            <input
              type="text"
              value={showTitle}
              onChange={(e) => setShowTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-300 font-semibold block">Host / Author</label>
            <input
              type="text"
              value={hostName}
              onChange={(e) => setHostName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-300 font-semibold block">Owner Email (iTunes)</label>
            <input
              type="email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-300 font-semibold block">iTunes Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
            >
              <option value="Technology">Technology</option>
              <option value="Business">Business</option>
              <option value="Education">Education</option>
              <option value="News">News</option>
              <option value="Marketing">Marketing</option>
            </select>
          </div>
          <div className="flex items-end">
            <label className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer">
              <span className="text-slate-300 font-semibold">Explicit Content</span>
              <input
                type="checkbox"
                checked={explicit}
                onChange={(e) => setExplicit(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
            </label>
          </div>
          <div className="sm:col-span-2 space-y-1">
            <label className="text-slate-300 font-semibold block">Cover Artwork URL (1400–3000px JPG/PNG)</label>
            <input
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Add Episode */}
        <form onSubmit={handleAddEpisode} className="pt-4 border-t border-slate-800 space-y-3 text-xs">
          <div className="font-semibold text-white">Episodes in Feed ({episodes.length})</div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              placeholder="Episode title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="sm:col-span-5 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="url"
              placeholder="https://.../episode.mp3"
              value={newAudioUrl}
              onChange={(e) => setNewAudioUrl(e.target.value)}
              className="sm:col-span-4 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              placeholder="32:10"
              value={newDuration}
              onChange={(e) => setNewDuration(e.target.value)}
              className="sm:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="sm:col-span-1 flex items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white py-1.5 cursor-pointer"
              title="Add Episode"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-slate-800 border border-slate-800 rounded-lg bg-slate-950 overflow-hidden">
            {episodes.map((ep) => (
              <div key={ep.id} className="px-3 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">
                    <span className="font-mono text-indigo-400 mr-1.5">#{ep.number}</span>
                    {ep.title}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 truncate">
                    {ep.duration} · {ep.audioUrl}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEpisodes((prev) => prev.filter((x) => x.id !== ep.id))}
                  className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer shrink-0"
                  title="Remove episode"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </form>
      </div>

      {/* Right Preview */}
      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-2">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPreviewMode('rss')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  previewMode === 'rss' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                /feed/podcast (RSS)
              </button>
              <button
                onClick={() => setPreviewMode('jsonld')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  previewMode === 'jsonld' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                PodcastSeries JSON-LD
              </button>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed max-h-[460px]">
            {previewMode === 'rss' ? rssXml : jsonLdPreview}
          </pre>
        </div>
      </div>
    </div>
  );
};
