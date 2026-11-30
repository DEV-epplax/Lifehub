import { AlertCircle, ExternalLink, Radio } from 'lucide-react';
import type { TranslationDictionary } from '../../../i18n/translations';
import type { ChannelRecord } from '../../../types/news';

interface YouTubeLivePlayerProps {
  channel: ChannelRecord;
  t: TranslationDictionary;
}

export function YouTubeLivePlayer({ channel, t }: YouTubeLivePlayerProps) {
  const canEmbed =
    channel.rightsStatus === 'Verified' &&
    channel.capabilities.inlinePlayback &&
    Boolean(channel.liveVideoId || channel.youtubeChannelId);

  // Use official YouTube embed URL preserving controls and branding (PRD Sec 17)
  const embedUrl = channel.liveVideoId
    ? `https://www.youtube.com/embed/${encodeURIComponent(channel.liveVideoId)}?autoplay=0&rel=0`
    : channel.youtubeChannelId
      ? `https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(channel.youtubeChannelId)}&autoplay=0&rel=0`
      : null;

  return (
    <div className="rounded-2xl overflow-hidden bg-[#0B1524] border border-[#513666] text-[#FDF2F4]">
      {/* Top Channel Bar */}
      <div className="px-4 py-3 bg-[#1D1226] border-b border-[#513666] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0"
            style={{ backgroundColor: channel.accentColor }}
          >
            {channel.logoText.slice(0, 6)}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#FDF2F4] truncate">{channel.name}</p>
            <p className="text-[11px] text-[#D6BEDC] truncate">
              {channel.broadcaster} · {channel.country} · {channel.language}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
              channel.availabilityStatus === 'Live'
                ? 'bg-emerald-500/20 text-emerald-300'
                : channel.rightsStatus === 'Restricted'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-slate-500/20 text-slate-300'
            }`}
          >
            <Radio className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{channel.availabilityStatus}</span>
          </span>

          <a
            href={channel.officialReferenceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-[#2B1B38] border border-[#513666] hover:border-[#E54F6D] text-[#E54F6D] font-semibold"
          >
            <span>YouTube</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Official YouTube Embed Container OR Clear Restricted/Offline State */}
      <div className="aspect-video w-full bg-black">
        {canEmbed && embedUrl && channel.availabilityStatus !== 'Offline' ? (
          <iframe
            key={embedUrl}
            src={embedUrl}
            title={`${channel.name} — YouTube Live`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="w-full h-full border-0"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3 bg-[#0B1524]">
            <AlertCircle className="w-10 h-10 text-amber-400" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#FDF2F4] max-w-md">
              {channel.rightsStatus === 'Restricted'
                ? t.newsEmbedDisabledNotice
                : channel.availabilityStatus === 'Offline'
                  ? `${channel.name}: ${channel.rightsNote}`
                  : t.newsRightsPendingNotice}
            </p>
            <a
              href={channel.officialReferenceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E54F6D] text-white font-semibold text-xs hover:bg-[#D63B5B] transition-colors"
            >
              <span>{t.newsOpenOfficialSite}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
