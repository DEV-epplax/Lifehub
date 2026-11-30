import {
  ArrowLeft,
  ExternalLink,
  Filter,
  Globe,
  History,
  Mail,
  Play,
  Radio,
  RefreshCw,
  Search,
  ShieldAlert,
  Star,
  Tv,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TranslationDictionary } from '../../../i18n/translations';
import { newsApiService } from '../../../services/newsApiService';
import { storageService } from '../../../services/storageService';
import type { AppPreferences } from '../../../types/app';
import type {
  BroadcasterType,
  ChannelAvailabilityStatus,
  ChannelRecord,
  ContinentName,
  PlaylistEntry,
  UserPlaylist,
} from '../../../types/news';
import { GrievanceModal } from '../../grievance/GrievanceModal';
import { PlaylistManager } from './PlaylistManager';
import { VideoJsPlayer } from './VideoJsPlayer';
import { YouTubeLivePlayer } from './YouTubeLivePlayer';

interface LiveTvViewProps {
  preferences: AppPreferences;
  initialChannelId?: string | null;
  onBackToNews: () => void;
  t: TranslationDictionary;
}

type ScopeFilter = 'ALL' | 'INDIA' | 'NATIONAL' | 'REGIONAL' | 'STATE' | 'INTERNATIONAL';
type TabMode = 'channels' | 'playlists' | 'watched';

const CONTINENTS: ContinentName[] = [
  'Asia',
  'Africa',
  'Europe',
  'North America',
  'South America',
  'Oceania',
];

export function LiveTvView({
  preferences,
  initialChannelId = null,
  onBackToNews,
  t,
}: LiveTvViewProps) {
  const [channels, setChannels] = useState<ChannelRecord[]>([]);
  const [loadingChannels, setLoadingChannels] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabMode>('channels');
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('ALL');
  const [continentFilter, setContinentFilter] = useState<ContinentName | 'ALL'>('ALL');
  const [broadcasterFilter, setBroadcasterFilter] = useState<BroadcasterType | 'ALL'>('ALL');
  const [liveOnly, setLiveOnly] = useState(false);

  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(initialChannelId);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [verifyDetail, setVerifyDetail] = useState<string | null>(null);

  const [activePlaylistStream, setActivePlaylistStream] = useState<{
    entry: PlaylistEntry;
    playlistName: string;
    status: ChannelAvailabilityStatus;
    detail?: string;
  } | null>(null);

  const [favouriteIds, setFavouriteIds] = useState<string[]>(() =>
    storageService.getFavouriteChannelIds()
  );
  const [watchedIds, setWatchedIds] = useState<string[]>(() =>
    storageService.getWatchedChannelIds()
  );
  const [playlists, setPlaylists] = useState<UserPlaylist[]>(() =>
    storageService.getUserPlaylists()
  );

  // Complaint / Grievance modal state
  const [complaintOpen, setComplaintOpen] = useState(false);

  const fetchChannels = async () => {
    setLoadingChannels(true);
    setLoadError(null);
    try {
      const res = await newsApiService.getChannels();
      setChannels(res.channels);
      if (initialChannelId) {
        const target = res.channels.find((c) => c.id === initialChannelId);
        if (target && !target.lastCheckedAt && target.rightsStatus === 'Verified') {
          void handleVerifyChannel(target);
        }
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load channel catalogue.');
    } finally {
      setLoadingChannels(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    void fetchChannels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleVerifyChannel = async (channel: ChannelRecord) => {
    setVerifyingId(channel.id);
    setVerifyDetail(null);
    try {
      const res = await newsApiService.verifyChannelStatus(channel.id);
      setChannels((prev) =>
        prev.map((item) =>
          item.id === channel.id
            ? {
                ...item,
                availabilityStatus: res.availabilityStatus,
                rightsStatus: res.rightsStatus,
                liveVideoId: res.liveVideoId,
                lastCheckedAt: res.lastCheckedAt,
                capabilities: {
                  ...item.capabilities,
                  inlinePlayback: res.inlinePlayback,
                },
              }
            : item
        )
      );
      setVerifyDetail(res.detailMessage);
    } catch (err) {
      setVerifyDetail(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifyingId(null);
    }
  };

  const handleSelectChannel = (channel: ChannelRecord) => {
    setActivePlaylistStream(null);
    setSelectedChannelId(channel.id);
    setVerifyDetail(null);
    setWatchedIds(storageService.recordWatchedChannelId(channel.id));

    if (!channel.lastCheckedAt && channel.rightsStatus === 'Verified') {
      void handleVerifyChannel(channel);
    }
  };

  const handlePlayPlaylistEntry = async (entry: PlaylistEntry, playlistName: string) => {
    setSelectedChannelId(null);
    setActivePlaylistStream({
      entry,
      playlistName,
      status: 'Unknown',
    });

    try {
      const validation = await newsApiService.validateStreamUrl(entry.streamUrl);
      setActivePlaylistStream((prev) =>
        prev && prev.entry.streamUrl === entry.streamUrl
          ? {
              ...prev,
              status: validation.availabilityStatus,
              detail: validation.detailMessage,
            }
          : prev
      );
    } catch {
      // Video.js still attempts playback and reports real player errors if unreachable
    }
  };

  const handleSavePlaylists = (next: UserPlaylist[]) => {
    setPlaylists(next);
    storageService.saveUserPlaylists(next);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setScopeFilter('ALL');
    setContinentFilter('ALL');
    setBroadcasterFilter('ALL');
    setLiveOnly(false);
  };

  const selectedChannel = channels.find((c) => c.id === selectedChannelId) ?? null;

  const lowerSearch = searchQuery.trim().toLowerCase();
  const filteredChannels = channels.filter((ch) => {
    if (activeTab === 'watched' && !watchedIds.includes(ch.id)) return false;
    if (scopeFilter === 'INDIA' && ch.countryCode !== 'IN') return false;
    if (scopeFilter === 'NATIONAL' && ch.category !== 'National') return false;
    if (scopeFilter === 'REGIONAL' && ch.category !== 'Regional') return false;
    if (scopeFilter === 'STATE' && ch.category !== 'State') return false;
    if (scopeFilter === 'INTERNATIONAL' && ch.category !== 'International') return false;
    if (continentFilter !== 'ALL' && ch.continent !== continentFilter) return false;
    if (broadcasterFilter !== 'ALL' && ch.broadcasterType !== broadcasterFilter) return false;
    if (liveOnly && ch.availabilityStatus !== 'Live') return false;

    if (!lowerSearch) return true;
    return (
      ch.name.toLowerCase().includes(lowerSearch) ||
      ch.broadcaster.toLowerCase().includes(lowerSearch) ||
      ch.country.toLowerCase().includes(lowerSearch) ||
      ch.continent.toLowerCase().includes(lowerSearch) ||
      (ch.stateRegion ?? '').toLowerCase().includes(lowerSearch) ||
      (ch.city ?? '').toLowerCase().includes(lowerSearch) ||
      ch.language.toLowerCase().includes(lowerSearch) ||
      ch.category.toLowerCase().includes(lowerSearch)
    );
  });

  // Sort favourites first while keeping watched order in watched tab
  const orderedChannels =
    activeTab === 'watched'
      ? filteredChannels.sort((a, b) => watchedIds.indexOf(a.id) - watchedIds.indexOf(b.id))
      : filteredChannels.sort((a, b) => {
          const favA = favouriteIds.includes(a.id) ? 1 : 0;
          const favB = favouriteIds.includes(b.id) ? 1 : 0;
          if (favA !== favB) return favB - favA;
          const verA = a.rightsStatus === 'Verified' ? 1 : 0;
          const verB = b.rightsStatus === 'Verified' ? 1 : 0;
          return verB - verA;
        });

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    scopeFilter !== 'ALL' ||
    continentFilter !== 'ALL' ||
    broadcasterFilter !== 'ALL' ||
    liveOnly;

  const locale = preferences.language === 'hi' ? 'hi-IN-u-nu-latn' : 'en-US';

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Live TV Header Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={onBackToNews}
              className="mt-0.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-semibold text-[#261633] dark:text-[#FDF2F4] cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.newsBackToHome}</span>
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#261633] dark:text-[#FDF2F4] flex items-center gap-2">
                <Tv className="w-6 h-6 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                <span>{t.newsLiveTvTitle}</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
                {t.newsLiveTvSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setComplaintOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-semibold text-[#261633] dark:text-[#FDF2F4] transition-colors cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
            <span>{t.liveTvComplaintBtn}</span>
          </button>
        </div>

        {/* Sub-Navigation Tabs: Global Channels | My M3U Playlists | Recently Watched */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {(
            [
              { id: 'channels' as TabMode, label: t.newsChannelsTab, icon: Globe },
              {
                id: 'playlists' as TabMode,
                label: `${t.newsPlaylistsTab} (${playlists.length})`,
                icon: Tv,
              },
              {
                id: 'watched' as TabMode,
                label: `${t.newsWatchedTab} (${watchedIds.length})`,
                icon: History,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E54F6D] border-[#E54F6D] text-white'
                    : 'bg-[#FDF5F6] dark:bg-[#1D1226] border-[#ECCAD1] dark:border-[#513666] text-[#261633] dark:text-[#FDF2F4] hover:border-[#E54F6D]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Single Active Stream Player Area (PRD Sec 16 & 17) */}
      {selectedChannel && (
        <section className="space-y-2.5">
          {selectedChannel.sourceType === 'hls' &&
          selectedChannel.streamUrl &&
          selectedChannel.rightsStatus === 'Verified' ? (
            <VideoJsPlayer
              streamUrl={selectedChannel.streamUrl}
              channelName={selectedChannel.name}
              logoText={selectedChannel.logoText}
              logoUrl={selectedChannel.logoUrl}
              accentColor={selectedChannel.accentColor}
              subtitle={`${selectedChannel.broadcaster} · ${selectedChannel.country} · ${selectedChannel.language}`}
              availabilityStatus={selectedChannel.availabilityStatus}
              onRetryVerification={() => void handleVerifyChannel(selectedChannel)}
              t={t}
            />
          ) : selectedChannel.sourceType === 'youtube_live' ? (
            <YouTubeLivePlayer channel={selectedChannel} t={t} />
          ) : (
            <div className="rounded-2xl bg-[#0B1524] border border-[#513666] p-6 sm:p-8 text-center text-[#FDF2F4] space-y-3">
              <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" aria-hidden="true" />
              <h2 className="text-lg font-bold">{selectedChannel.name}</h2>
              <p className="text-xs sm:text-sm text-[#D6BEDC] max-w-lg mx-auto">
                {selectedChannel.rightsStatus === 'Restricted'
                  ? t.newsEmbedDisabledNotice
                  : t.newsRightsPendingNotice}
              </p>
              <p className="text-[11px] text-[#D6BEDC] max-w-lg mx-auto">
                {selectedChannel.rightsNote}
              </p>
              <a
                href={selectedChannel.officialReferenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E54F6D] text-white font-semibold text-xs hover:bg-[#D63B5B] transition-colors"
              >
                <span>{t.newsOpenOfficialSite}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          {/* Truthful Verification Bar */}
          <div className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6A527A] dark:text-[#D6BEDC]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#261633] dark:text-[#FDF2F4]">
                {selectedChannel.rightsStatus}
              </span>
              <span>·</span>
              <span>{verifyDetail || selectedChannel.rightsNote}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {selectedChannel.lastCheckedAt && (
                <span className="tabular-nums">
                  {t.newsLastCheckedLabel}:{' '}
                  {new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(
                    new Date(selectedChannel.lastCheckedAt)
                  )}
                </span>
              )}
              <button
                type="button"
                onClick={() => void handleVerifyChannel(selectedChannel)}
                disabled={verifyingId === selectedChannel.id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E54F6D]/15 text-[#724E91] dark:text-[#74D3AE] font-semibold cursor-pointer"
              >
                <RefreshCw
                  className={`w-3 h-3 ${verifyingId === selectedChannel.id ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {verifyingId === selectedChannel.id ? t.newsVerifyingStatus : t.newsVerifyStatus}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedChannelId(null)}
                aria-label={t.closeModal}
                className="p-1 rounded-lg hover:bg-[#FAE3E3] dark:hover:bg-[#1D1226] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      )}

      {activePlaylistStream && (
        <section className="space-y-2">
          <VideoJsPlayer
            streamUrl={activePlaylistStream.entry.streamUrl}
            channelName={activePlaylistStream.entry.name}
            logoText="M3U"
            logoUrl={activePlaylistStream.entry.tvgLogo}
            subtitle={`${activePlaylistStream.entry.groupTitle} · ${activePlaylistStream.playlistName}`}
            availabilityStatus={activePlaylistStream.status}
            t={t}
          />
          {activePlaylistStream.detail && (
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] px-1">
              {activePlaylistStream.detail}
            </p>
          )}
        </section>
      )}

      {/* Playlists Tab */}
      {activeTab === 'playlists' ? (
        <PlaylistManager
          playlists={playlists}
          onSavePlaylists={handleSavePlaylists}
          activeStreamUrl={activePlaylistStream?.entry.streamUrl ?? null}
          onPlayEntry={(entry, plName) => void handlePlayPlaylistEntry(entry, plName)}
          t={t}
        />
      ) : (
        <>
          {/* Search & Combined Filters (PRD Sec 13) */}
          <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.newsChannelSearchPlaceholder}
                  aria-label={t.newsChannelSearchPlaceholder}
                  className="w-full h-10 pl-10 pr-8 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
                />
              </div>

              <select
                value={continentFilter}
                onChange={(e) => setContinentFilter(e.target.value as ContinentName | 'ALL')}
                aria-label="Filter by continent"
                className="h-10 px-3 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-xs sm:text-sm text-[#261633] dark:text-[#FDF2F4]"
              >
                <option value="ALL">All 6 Continents</option>
                {CONTINENTS.map((cont) => (
                  <option key={cont} value={cont}>
                    {cont}
                  </option>
                ))}
              </select>

              <select
                value={broadcasterFilter}
                onChange={(e) => setBroadcasterFilter(e.target.value as BroadcasterType | 'ALL')}
                aria-label="Filter by broadcaster type"
                className="h-10 px-3 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-xs sm:text-sm text-[#261633] dark:text-[#FDF2F4]"
              >
                <option value="ALL">{t.newsFilterAll}</option>
                <option value="public">{t.newsFilterPublic}</option>
                <option value="private">{t.newsFilterPrivate}</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6A527A] dark:text-[#D6BEDC] mr-1">
                <Filter className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              {(
                [
                  { id: 'ALL' as ScopeFilter, label: t.newsFilterAll },
                  { id: 'INDIA' as ScopeFilter, label: t.newsFilterIndia },
                  { id: 'NATIONAL' as ScopeFilter, label: t.newsFilterNational },
                  { id: 'REGIONAL' as ScopeFilter, label: t.newsFilterRegional },
                  { id: 'STATE' as ScopeFilter, label: t.newsFilterState },
                  { id: 'INTERNATIONAL' as ScopeFilter, label: t.newsFilterInternational },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScopeFilter(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    scopeFilter === item.id
                      ? 'bg-[#E54F6D] border-[#E54F6D] text-white'
                      : 'bg-[#FDF5F6] dark:bg-[#1D1226] border-[#ECCAD1] dark:border-[#513666] text-[#6A527A] dark:text-[#D6BEDC] hover:border-[#E54F6D]'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setLiveOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  liveOnly
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[#FDF5F6] dark:bg-[#1D1226] border-[#ECCAD1] dark:border-[#513666] text-[#6A527A] dark:text-[#D6BEDC] hover:border-[#E54F6D]'
                }`}
              >
                <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.newsFilterLiveNow}</span>
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="ml-auto text-xs font-semibold text-[#724E91] dark:text-[#74D3AE] hover:underline cursor-pointer"
                >
                  {t.newsClearFilters}
                </button>
              )}

              {activeTab === 'watched' && watchedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    storageService.clearWatchedChannels();
                    setWatchedIds([]);
                  }}
                  className="ml-auto text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  {t.newsClearHistory}
                </button>
              )}
            </div>
          </section>

          {/* Channel Catalogue Grid */}
          {loadError ? (
            <div className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">{loadError}</p>
              <button
                type="button"
                onClick={() => void fetchChannels()}
                className="px-4 py-2 rounded-xl bg-[#E54F6D] text-white text-xs font-semibold cursor-pointer"
              >
                {t.retryButton}
              </button>
            </div>
          ) : loadingChannels ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-40 rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] animate-pulse"
                />
              ))}
            </div>
          ) : orderedChannels.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]">
                {t.newsNoResultsTitle}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="text-xs font-semibold text-[#724E91] dark:text-[#74D3AE] hover:underline cursor-pointer"
                >
                  {t.newsClearFilters}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {orderedChannels.map((ch) => {
                const isSelected = selectedChannelId === ch.id;
                const isFav = favouriteIds.includes(ch.id);
                const isVerifiedPlayable =
                  ch.rightsStatus === 'Verified' && ch.capabilities.inlinePlayback;

                return (
                  <div
                    key={ch.id}
                    className={`rounded-2xl bg-white dark:bg-[#2B1B38] border transition-all p-4 flex flex-col justify-between gap-4 ${
                      isSelected
                        ? 'border-[#E54F6D] ring-1 ring-[#E54F6D]/40'
                        : 'border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D]/65'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleSelectChannel(ch)}
                          className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <span
                            className="w-12 h-12 rounded-xl flex items-center justify-center text-[10px] font-bold text-white shrink-0 shadow-sm text-center px-1 leading-tight"
                            style={{ backgroundColor: ch.accentColor }}
                          >
                            {ch.logoText}
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-sm sm:text-base font-bold text-[#261633] dark:text-[#FDF2F4] truncate">
                              {ch.name}
                            </h3>
                            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] truncate">
                              {ch.broadcaster} · {ch.country}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setFavouriteIds(storageService.toggleFavouriteChannelId(ch.id))}
                          aria-label={isFav ? t.removeFromFavourites : t.addToFavourites}
                          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#FAE3E3] dark:hover:bg-[#1D1226] cursor-pointer shrink-0"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              isFav
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-[#6A527A] dark:text-[#D6BEDC]'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="px-2 py-0.5 rounded-md bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-[#6A527A] dark:text-[#D6BEDC]">
                          {ch.continent}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-[#6A527A] dark:text-[#D6BEDC]">
                          {ch.language}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            ch.rightsStatus === 'Verified'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : ch.rightsStatus === 'Restricted'
                                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {ch.rightsStatus}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            ch.availabilityStatus === 'Live'
                              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-500/15 text-[#6A527A] dark:text-[#D6BEDC]'
                          }`}
                        >
                          {ch.availabilityStatus}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#ECCAD1]/70 dark:border-[#513666]/70">
                      {isVerifiedPlayable ? (
                        <button
                          type="button"
                          onClick={() => handleSelectChannel(ch)}
                          className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#E54F6D] text-white font-semibold text-xs hover:bg-[#D63B5B] transition-colors cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          <span>
                            {t.newsPlayChannel} ({ch.sourceType === 'hls' ? 'HLS' : 'YouTube'})
                          </span>
                        </button>
                      ) : (
                        <a
                          href={ch.officialReferenceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-semibold text-[#261633] dark:text-[#FDF2F4]"
                        >
                          <span>{t.newsOpenOfficialSite}</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}

                      {isVerifiedPlayable && (
                        <a
                          href={
                            ch.sourceType === 'youtube_live' && ch.youtubeChannelId
                              ? `https://www.youtube.com/channel/${ch.youtubeChannelId}/live`
                              : ch.officialReferenceUrl
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          title={
                            ch.sourceType === 'youtube_live'
                              ? t.newsWatchOnYouTube
                              : t.newsOpenOfficialSite
                          }
                          aria-label={
                            ch.sourceType === 'youtube_live'
                              ? `${t.newsWatchOnYouTube} - ${ch.name}`
                              : `${t.newsOpenOfficialSite} - ${ch.name}`
                          }
                          className="h-9 px-2.5 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-[#261633] dark:text-[#FDF2F4] shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                          <span className="hidden sm:inline">
                            {ch.sourceType === 'youtube_live' ? 'YouTube' : 'Site'}
                          </span>
                        </a>
                      )}

                      {ch.rightsStatus === 'Verified' && (
                        <button
                          type="button"
                          onClick={() => void handleVerifyChannel(ch)}
                          disabled={verifyingId === ch.id}
                          aria-label={t.newsVerifyStatus}
                          title={t.newsVerifyStatus}
                          className="w-9 h-9 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE] ${
                              verifyingId === ch.id ? 'animate-spin' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Complaint / Grievance Modal */}
      <GrievanceModal
        isOpen={complaintOpen}
        onClose={() => setComplaintOpen(false)}
        language={preferences.language}
        t={t}
        defaultCategory="news_live_tv"
      />
    </div>
  );
}
