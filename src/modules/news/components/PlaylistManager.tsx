import {
  CheckSquare,
  Edit3,
  FolderOpen,
  Link2,
  Play,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { TranslationDictionary } from '../../../i18n/translations';
import { newsApiService } from '../../../services/newsApiService';
import type { PlaylistEntry, UserPlaylist } from '../../../types/news';

interface PlaylistManagerProps {
  playlists: UserPlaylist[];
  onSavePlaylists: (next: UserPlaylist[]) => void;
  activeStreamUrl: string | null;
  onPlayEntry: (entry: PlaylistEntry, playlistName: string) => void;
  t: TranslationDictionary;
}

export function PlaylistManager({
  playlists,
  onSavePlaylists,
  activeStreamUrl,
  onPlayEntry,
  t,
}: PlaylistManagerProps) {
  const [playlistName, setPlaylistName] = useState('');
  const [playlistUrl, setPlaylistUrl] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const [importing, setImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportUrl = async () => {
    setErrorMsg(null);
    setInfoMsg(null);

    if (!authorized) {
      setErrorMsg(t.newsPlaylistAuthConfirm);
      return;
    }
    const cleanUrl = playlistUrl.trim();
    if (!cleanUrl) return;

    setImporting(true);
    try {
      const result = await newsApiService.importPlaylistFromUrl(cleanUrl);
      const hostname = (() => {
        try {
          return new URL(cleanUrl).hostname;
        } catch {
          return 'Imported Playlist';
        }
      })();
      const newPlaylist: UserPlaylist = {
        id: `pl-${Date.now().toString(36)}`,
        name: playlistName.trim() || hostname,
        sourceType: 'url',
        sourceUrl: cleanUrl,
        enabled: true,
        authorizedByUser: true,
        rightsStatus: 'Pending',
        importedAt: new Date().toISOString(),
        lastRefreshedAt: new Date().toISOString(),
        entries: result.entries,
      };
      onSavePlaylists([newPlaylist, ...playlists]);
      setPlaylistName('');
      setPlaylistUrl('');
      setInfoMsg(
        result.skippedUnsafeCount > 0
          ? `Imported ${result.entries.length} streams (${result.skippedUnsafeCount} unsafe URLs skipped).`
          : `Imported ${result.entries.length} streams locally.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to import playlist URL.');
    } finally {
      setImporting(false);
    }
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setInfoMsg(null);

    if (!authorized) {
      setErrorMsg(t.newsPlaylistAuthConfirm);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > 512 * 1024) {
      setErrorMsg('Playlist file exceeds maximum allowed 512 KB size limit.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setImporting(true);
    try {
      const content = await file.text();
      const result = await newsApiService.parsePlaylistContent(content);
      const newPlaylist: UserPlaylist = {
        id: `pl-${Date.now().toString(36)}`,
        name: playlistName.trim() || file.name.replace(/\.(m3u8?|txt)$/i, ''),
        sourceType: 'file',
        sourceUrl: null,
        enabled: true,
        authorizedByUser: true,
        rightsStatus: 'Pending',
        importedAt: new Date().toISOString(),
        lastRefreshedAt: new Date().toISOString(),
        entries: result.entries,
      };
      onSavePlaylists([newPlaylist, ...playlists]);
      setPlaylistName('');
      setInfoMsg(`Imported ${result.entries.length} streams locally.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid M3U/M3U8 file.');
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRefreshPlaylist = async (pl: UserPlaylist) => {
    if (!pl.sourceUrl) return;
    setImporting(true);
    setErrorMsg(null);
    try {
      const result = await newsApiService.importPlaylistFromUrl(pl.sourceUrl);
      const updated = playlists.map((item) =>
        item.id === pl.id
          ? { ...item, entries: result.entries, lastRefreshedAt: new Date().toISOString() }
          : item
      );
      onSavePlaylists(updated);
      setInfoMsg(`Refreshed "${pl.name}" (${result.entries.length} streams).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Refresh failed.');
    } finally {
      setImporting(false);
    }
  };

  const handleToggleEnable = (id: string) => {
    onSavePlaylists(
      playlists.map((pl) => (pl.id === id ? { ...pl, enabled: !pl.enabled } : pl))
    );
  };

  const handleDeletePlaylist = (id: string) => {
    onSavePlaylists(playlists.filter((pl) => pl.id !== id));
  };

  const handleCommitRename = (id: string) => {
    const clean = renameDraft.trim();
    if (clean) {
      onSavePlaylists(playlists.map((pl) => (pl.id === id ? { ...pl, name: clean } : pl)));
    }
    setRenamingId(null);
    setRenameDraft('');
  };

  const enabledEntries = playlists
    .filter((pl) => pl.enabled)
    .flatMap((pl) => pl.entries.map((entry) => ({ entry, playlistName: pl.name })));

  const groupTitles = Array.from(
    new Set(enabledEntries.map((item) => item.entry.groupTitle || 'General'))
  ).sort();

  const lowerSearch = searchTerm.trim().toLowerCase();
  const visibleEntries = enabledEntries.filter(({ entry }) => {
    if (selectedGroup !== 'ALL' && entry.groupTitle !== selectedGroup) return false;
    if (!lowerSearch) return true;
    return (
      entry.name.toLowerCase().includes(lowerSearch) ||
      entry.groupTitle.toLowerCase().includes(lowerSearch)
    );
  });

  return (
    <div className="space-y-5">
      {/* Importer Panel */}
      <div className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
            {t.newsPlaylistImportTitle}
          </h3>
          <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
            {t.newsPlaylistImportDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            value={playlistName}
            onChange={(e) => setPlaylistName(e.target.value)}
            placeholder={t.newsPlaylistNamePlaceholder}
            aria-label={t.newsPlaylistNamePlaceholder}
            className="h-10 px-3.5 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
          />
          <div className="sm:col-span-2 flex gap-2">
            <div className="relative flex-1">
              <Link2
                className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="url"
                value={playlistUrl}
                onChange={(e) => setPlaylistUrl(e.target.value)}
                placeholder={t.newsPlaylistUrlPlaceholder}
                aria-label={t.newsPlaylistUrlPlaceholder}
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
              />
            </div>
            <button
              type="button"
              onClick={() => void handleImportUrl()}
              disabled={importing || !playlistUrl.trim()}
              className="h-10 px-4 rounded-xl bg-[#E54F6D] text-white font-semibold text-xs sm:text-sm hover:bg-[#D63B5B] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
            >
              {t.newsPlaylistImportUrlBtn}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-[#261633] dark:text-[#FDF2F4] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={authorized}
              onChange={(e) => setAuthorized(e.target.checked)}
              className="w-4 h-4 rounded accent-[#E54F6D] cursor-pointer"
            />
            <span>{t.newsPlaylistAuthConfirm}</span>
          </label>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".m3u,.m3u8,text/plain"
              className="hidden"
              onChange={(e) => void handleFileUpload(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-semibold text-[#261633] dark:text-[#FDF2F4] cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
              <span>{t.newsPlaylistUploadBtn}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2"
          >
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            className="rounded-xl bg-emerald-500/10 border border-emerald-500/35 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2"
          >
            <CheckSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{infoMsg}</span>
          </div>
        )}
      </div>

      {/* Saved Playlists List */}
      {playlists.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-8 text-center">
          <FolderOpen
            className="w-9 h-9 text-[#724E91]/60 dark:text-[#74D3AE]/60 mx-auto mb-2"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]">
            {t.newsPlaylistEmptyTitle}
          </p>
          <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-1 max-w-md mx-auto">
            {t.newsPlaylistEmptyBody}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {playlists.map((pl) => (
              <div
                key={pl.id}
                className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  {renamingId === pl.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCommitRename(pl.id);
                        }}
                        className="h-8 px-2.5 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#E54F6D] text-xs font-semibold w-full"
                      />
                      <button
                        type="button"
                        onClick={() => handleCommitRename(pl.id)}
                        className="px-2.5 py-1 rounded-lg bg-[#E54F6D] text-white text-xs font-semibold cursor-pointer"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#261633] dark:text-[#FDF2F4] truncate">
                        {pl.name}
                      </p>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-semibold">
                        User Authorized
                      </span>
                    </div>
                  )}
                  <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] mt-0.5 tabular-nums">
                    {pl.entries.length} streams · {pl.sourceType.toUpperCase()}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleEnable(pl.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      pl.enabled
                        ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                        : 'bg-[#FDF5F6] dark:bg-[#1D1226] border-[#ECCAD1] dark:border-[#513666] text-[#6A527A] dark:text-[#D6BEDC]'
                    }`}
                  >
                    {pl.enabled ? 'On' : 'Off'}
                  </button>

                  {pl.sourceUrl && (
                    <button
                      type="button"
                      onClick={() => void handleRefreshPlaylist(pl)}
                      disabled={importing}
                      aria-label="Refresh playlist"
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#FAE3E3] dark:hover:bg-[#1D1226] text-[#6A527A] dark:text-[#D6BEDC] cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(pl.id);
                      setRenameDraft(pl.name);
                    }}
                    aria-label="Rename playlist"
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#FAE3E3] dark:hover:bg-[#1D1226] text-[#6A527A] dark:text-[#D6BEDC] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeletePlaylist(pl.id)}
                    aria-label="Remove playlist"
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-rose-500/10 text-[#6A527A] dark:text-[#D6BEDC] hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Search & Group Filter for Enabled Playlist Streams */}
          {enabledEntries.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[220px]">
                  <Search
                    className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={t.newsPlaylistSearchPlaceholder}
                    aria-label={t.newsPlaylistSearchPlaceholder}
                    className="w-full h-9 pl-9 pr-3 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-xs sm:text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
                  />
                </div>

                <select
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(e.target.value)}
                  aria-label="Group filter"
                  className="h-9 px-3 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-xs font-medium text-[#261633] dark:text-[#FDF2F4]"
                >
                  <option value="ALL">All Groups ({enabledEntries.length})</option>
                  {groupTitles.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                {visibleEntries.slice(0, 60).map(({ entry, playlistName: plName }) => {
                  const isPlayingThis = activeStreamUrl === entry.streamUrl;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => onPlayEntry(entry, plName)}
                      className={`rounded-xl p-3 border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isPlayingThis
                          ? 'bg-[#E54F6D]/15 border-[#E54F6D]'
                          : 'bg-white dark:bg-[#2B1B38] border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {entry.tvgLogo ? (
                          <img
                            src={entry.tvgLogo}
                            alt={entry.name}
                            className="w-9 h-9 rounded-lg object-contain bg-[#FDF5F6] dark:bg-[#1D1226] p-1 shrink-0"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <span className="w-9 h-9 rounded-lg bg-[#E54F6D]/15 text-[#724E91] dark:text-[#74D3AE] flex items-center justify-center text-xs font-bold shrink-0">
                            M3U
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4] truncate">
                            {entry.name}
                          </p>
                          <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] truncate">
                            {entry.groupTitle} · {plName}
                          </p>
                        </div>
                      </div>
                      <Play className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE] shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
