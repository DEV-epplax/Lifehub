import {
  AlertCircle,
  Loader2,
  Maximize,
  Pause,
  Play,
  RefreshCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import type { TranslationDictionary } from '../../../i18n/translations';
import type { ChannelAvailabilityStatus } from '../../../types/news';

interface VideoJsPlayerProps {
  streamUrl: string;
  channelName: string;
  logoText: string;
  logoUrl?: string | null;
  accentColor?: string;
  subtitle?: string;
  availabilityStatus: ChannelAvailabilityStatus;
  onRetryVerification?: () => void;
  t: TranslationDictionary;
}

interface QualityOption {
  index: number;
  label: string;
}

type VideoJsPlayerInstance = ReturnType<typeof videojs>;

export function VideoJsPlayer({
  streamUrl,
  channelName,
  logoText,
  logoUrl,
  accentColor = '#E54F6D',
  subtitle,
  availabilityStatus,
  onRetryVerification,
  t,
}: VideoJsPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<VideoJsPlayerInstance | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [isBuffering, setIsBuffering] = useState(true);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [qualities, setQualities] = useState<QualityOption[]>([]);
  const [selectedQuality, setSelectedQuality] = useState<number>(-1);
  const [reloadNonce, setReloadNonce] = useState(0);

  // Guard: Never pass YouTube URLs to Video.js (PRD Sec 16 & 17)
  const isForbiddenYoutubeUrl =
    /youtube\.com|youtu\.be|youtube-nocookie\.com/i.test(streamUrl);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !streamUrl || isForbiddenYoutubeUrl) return;

    setPlayerError(null);
    setIsBuffering(true);
    setIsPlaying(false);
    setQualities([]);
    setSelectedQuality(-1);

    // Create fresh DOM video element inside container so React DOM never conflicts with Video.js dispose()
    container.innerHTML = '';
    const videoEl = document.createElement('video');
    videoEl.className = 'video-js vjs-fluid w-full h-full';
    videoEl.setAttribute('playsinline', '');
    videoEl.setAttribute('aria-label', channelName);
    container.appendChild(videoEl);

    const isHls = /\.m3u8(\?|$)/i.test(streamUrl) || streamUrl.includes('m3u8');

    const player = videojs(videoEl, {
      autoplay: true,
      muted: true, // PRD Sec 16: Do not autoplay with sound
      controls: false, // LifeHub custom accessible control bar + keyboard support
      preload: 'auto',
      fluid: false,
      fill: true,
      liveui: true,
      sources: [
        {
          src: streamUrl,
          type: isHls ? 'application/x-mpegURL' : 'video/mp4',
        },
      ],
    });

    playerRef.current = player;

    const handlePlaying = () => {
      setIsPlaying(true);
      setIsBuffering(false);
      setPlayerError(null);

      // Inspect VHS quality representations if exposed by Video.js tech
      try {
        const tech = player.tech({ IWillNotUseThisInPlugins: true }) as unknown as {
          vhs?: {
            representations?: () => Array<{
              id: string;
              height?: number;
              bandwidth?: number;
              enabled: (flag?: boolean) => boolean;
            }>;
          };
        };
        const reps = tech?.vhs?.representations?.();
        if (Array.isArray(reps) && reps.length > 1) {
          const mapped = reps.map((rep, idx) => ({
            index: idx,
            label: rep.height
              ? `${rep.height}p`
              : rep.bandwidth
                ? `${Math.round(rep.bandwidth / 1000)} kbps`
                : `Stream ${idx + 1}`,
          }));
          setQualities(mapped);
        }
      } catch {
        // Quality selection stays hidden when stream does not support multiple levels
      }
    };

    const handlePause = () => setIsPlaying(false);
    const handleWaiting = () => setIsBuffering(true);
    const handleCanPlay = () => setIsBuffering(false);
    const handleVolumeChange = () => {
      setIsMuted(Boolean(player.muted()));
      const vol = player.volume();
      if (typeof vol === 'number') setVolume(vol);
    };
    const handleError = () => {
      const err = player.error();
      setIsBuffering(false);
      setIsPlaying(false);
      setPlayerError(
        err?.message
          ? `${err.message} (Code ${err.code})`
          : 'Stream playback failed, expired, or blocked by upstream CORS/codec rules.'
      );
    };

    player.on('playing', handlePlaying);
    player.on('pause', handlePause);
    player.on('waiting', handleWaiting);
    player.on('canplay', handleCanPlay);
    player.on('volumechange', handleVolumeChange);
    player.on('error', handleError);

    return () => {
      try {
        player.dispose();
      } catch {
        // Ignore disposal errors
      }
      playerRef.current = null;
      if (container) {
        container.innerHTML = '';
      }
    };
  }, [streamUrl, channelName, isForbiddenYoutubeUrl, reloadNonce]);

  const togglePlay = () => {
    const player = playerRef.current;
    if (!player) return;
    if (player.paused()) {
      void player.play();
    } else {
      player.pause();
    }
  };

  const toggleMute = () => {
    const player = playerRef.current;
    if (!player) return;
    player.muted(!player.muted());
  };

  const handleVolumeSlider = (nextVol: number) => {
    const player = playerRef.current;
    if (!player) return;
    player.volume(nextVol);
    if (nextVol > 0 && player.muted()) {
      player.muted(false);
    }
  };

  const handleFullscreen = () => {
    const el = wrapperRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const handleQualityChange = (idx: number) => {
    setSelectedQuality(idx);
    const player = playerRef.current;
    if (!player) return;
    try {
      const tech = player.tech({ IWillNotUseThisInPlugins: true }) as unknown as {
        vhs?: {
          representations?: () => Array<{
            enabled: (flag?: boolean) => boolean;
          }>;
        };
      };
      const reps = tech?.vhs?.representations?.();
      if (!Array.isArray(reps)) return;
      reps.forEach((rep, i) => {
        rep.enabled(idx === -1 ? true : i === idx);
      });
    } catch {
      // Ignore if tech unavailable
    }
  };

  const handleRetry = () => {
    setReloadNonce((n) => n + 1);
    onRetryVerification?.();
  };

  if (isForbiddenYoutubeUrl) {
    return (
      <div className="rounded-2xl bg-[#1D1226] border border-[#513666] p-8 text-center text-[#FDF2F4]">
        <AlertCircle className="w-8 h-8 text-amber-400 mx-auto mb-2" aria-hidden="true" />
        <p className="text-sm font-semibold">
          YouTube URLs must use the official YouTube embedded player, not Video.js.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key.toLowerCase() === 'k') {
          e.preventDefault();
          togglePlay();
        } else if (e.key.toLowerCase() === 'm') {
          e.preventDefault();
          toggleMute();
        } else if (e.key.toLowerCase() === 'f') {
          e.preventDefault();
          handleFullscreen();
        }
      }}
      className="rounded-2xl overflow-hidden bg-[#0B1524] border border-[#513666] text-[#FDF2F4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E54F6D]"
    >
      {/* Top Channel Bar */}
      <div className="px-4 py-3 bg-[#1D1226] border-b border-[#513666] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={channelName}
              className="w-9 h-9 rounded-lg object-contain bg-white/10 p-1 shrink-0"
            />
          ) : (
            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              {logoText.slice(0, 6)}
            </span>
          )}
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#FDF2F4] truncate">{channelName}</p>
            {subtitle && (
              <p className="text-[11px] text-[#D6BEDC] truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
              playerError
                ? 'bg-rose-500/20 text-rose-300'
                : availabilityStatus === 'Live'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-slate-500/20 text-slate-300'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                playerError
                  ? 'bg-rose-400'
                  : availabilityStatus === 'Live'
                    ? 'bg-emerald-400 animate-pulse'
                    : 'bg-slate-400'
              }`}
              aria-hidden="true"
            />
            <span>{playerError ? 'Offline / Error' : availabilityStatus}</span>
          </span>

          <span className="text-[11px] px-2 py-1 rounded-lg bg-[#2B1B38] border border-[#513666] text-[#E54F6D] font-semibold">
            Video.js HLS
          </span>
        </div>
      </div>

      {/* Video Stage */}
      <div className="relative aspect-video w-full bg-black">
        <div ref={containerRef} className="w-full h-full" />

        {isBuffering && !playerError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1D1226]/90 border border-[#513666] text-xs font-medium">
              <Loader2 className="w-4 h-4 animate-spin text-[#E54F6D]" aria-hidden="true" />
              <span>Buffering stream...</span>
            </div>
          </div>
        )}

        {playerError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B1524]/95 p-6 text-center gap-3">
            <AlertCircle className="w-10 h-10 text-rose-400" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#FDF2F4] max-w-md">{playerError}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E54F6D] text-white font-semibold text-xs hover:bg-[#D63B5B] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{t.retryButton}</span>
            </button>
          </div>
        )}
      </div>

      {/* Accessible Touch-Friendly Control Bar */}
      <div className="px-4 py-2.5 bg-[#1D1226] border-t border-[#513666] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? t.pauseClock : 'Play'}
            className="w-10 h-10 rounded-xl bg-[#2B1B38] border border-[#513666] hover:border-[#E54F6D] flex items-center justify-center cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 text-[#FDF2F4]" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 text-[#E54F6D] fill-current" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            className="w-10 h-10 rounded-xl bg-[#2B1B38] border border-[#513666] hover:border-[#E54F6D] flex items-center justify-center cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#E54F6D]" aria-hidden="true" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            onChange={(e) => handleVolumeSlider(Number(e.target.value))}
            aria-label="Volume"
            className="w-20 sm:w-24 accent-[#E54F6D] cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Quality selection shown ONLY when supported by stream */}
          {qualities.length > 1 && (
            <select
              value={selectedQuality}
              onChange={(e) => handleQualityChange(Number(e.target.value))}
              aria-label="Video quality"
              className="h-9 px-2.5 rounded-lg bg-[#2B1B38] border border-[#513666] text-xs font-medium text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
            >
              <option value={-1}>Auto</option>
              {qualities.map((q) => (
                <option key={q.index} value={q.index}>
                  {q.label}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={handleRetry}
            aria-label={t.retryButton}
            title={t.retryButton}
            className="w-10 h-10 rounded-xl bg-[#2B1B38] border border-[#513666] hover:border-[#E54F6D] flex items-center justify-center cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-[#D6BEDC]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="Fullscreen"
            title="Fullscreen"
            className="w-10 h-10 rounded-xl bg-[#2B1B38] border border-[#513666] hover:border-[#E54F6D] flex items-center justify-center cursor-pointer"
          >
            <Maximize className="w-4 h-4 text-[#FDF2F4]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
