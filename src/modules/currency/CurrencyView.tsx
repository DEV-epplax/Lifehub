import {
  ArrowLeftRight,
  BookmarkCheck,
  ChevronDown,
  Clock,
  RefreshCw,
  Search,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import { modulesApiService } from '../../services/modulesApiService';
import { storageService } from '../../services/storageService';
import type { LanguageCode } from '../../types/app';
import type {
  CurrencyHistoryResponse,
  CurrencyInfo,
  CurrencyRatesResponse,
  RecentConversion,
} from '../../types/currency';

interface CurrencyViewProps {
  language: LanguageCode;
  t: TranslationDictionary;
}

const QUICK_AMOUNTS: ReadonlyArray<number> = [1, 10, 50, 100, 500, 1000, 5000, 10000];

const POPULAR_CODES: ReadonlyArray<string> = [
  'INR',
  'USD',
  'EUR',
  'GBP',
  'AED',
  'JPY',
  'AUD',
  'CAD',
  'SGD',
];

const POPULAR_PAIRS: ReadonlyArray<{ from: string; to: string; label: string }> = [
  { from: 'USD', to: 'INR', label: 'USD → INR' },
  { from: 'EUR', to: 'INR', label: 'EUR → INR' },
  { from: 'GBP', to: 'INR', label: 'GBP → INR' },
  { from: 'AED', to: 'INR', label: 'AED → INR' },
  { from: 'EUR', to: 'USD', label: 'EUR → USD' },
  { from: 'USD', to: 'JPY', label: 'USD → JPY' },
  { from: 'AUD', to: 'INR', label: 'AUD → INR' },
  { from: 'CAD', to: 'INR', label: 'CAD → INR' },
];

export function CurrencyView({ language, t }: CurrencyViewProps) {
  const [fromInput, setFromInput] = useState<string>('100');
  const [toInputOverride, setToInputOverride] = useState<string | null>(null);
  const [fromCode, setFromCode] = useState<string>('USD');
  const [toCode, setToCode] = useState<string>('INR');
  const [ratesBundle, setRatesBundle] = useState<CurrencyRatesResponse | null>(null);
  const [historyBundle, setHistoryBundle] = useState<CurrencyHistoryResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'from' | 'to' | null>(null);
  const [pickerQuery, setPickerQuery] = useState<string>('');
  const [currencyQuery, setCurrencyQuery] = useState<string>('');
  const [recentConversions, setRecentConversions] = useState<RecentConversion[]>(() =>
    storageService.getRecentConversions()
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const loadRates = useCallback(async (base: string, signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await modulesApiService.getCurrencyRates(base, signal);
      if (!signal?.aborted) {
        setRatesBundle(data);
        setLoading(false);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (!signal?.aborted) {
        setError(err instanceof Error ? err.message : 'Unable to load reference exchange rates.');
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadRates(fromCode, controller.signal);
    return () => controller.abort();
  }, [fromCode, loadRates]);

  useEffect(() => {
    const controller = new AbortController();
    modulesApiService
      .getCurrencyHistory(fromCode, toCode, 14, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setHistoryBundle(res);
      })
      .catch(() => {
        if (!controller.signal.aborted) setHistoryBundle(null);
      });
    return () => controller.abort();
  }, [fromCode, toCode]);

  useEffect(() => {
    if (!pickerTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPickerTarget(null);
        setPickerQuery('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pickerTarget]);

  const numericFromAmount = useMemo(() => {
    const parsed = Number.parseFloat(fromInput.replace(/,/g, '').trim());
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [fromInput]);

  const unitRate = ratesBundle?.rates?.[toCode] ?? (fromCode === toCode ? 1 : null);
  const convertedAmount = unitRate !== null ? numericFromAmount * unitRate : null;

  const formatEditableValue = (val: number) => {
    if (!Number.isFinite(val)) return '';
    if (val === 0) return '0';
    return val >= 1 ? Number(val.toFixed(2)).toString() : Number(val.toFixed(4)).toString();
  };

  const toDisplayValue =
    toInputOverride !== null
      ? toInputOverride
      : convertedAmount !== null
        ? formatEditableValue(convertedAmount)
        : '';

  const handleFromAmountChange = (value: string) => {
    setToInputOverride(null);
    setFromInput(value);
  };

  const handleToAmountChange = (value: string) => {
    setToInputOverride(value);
    const parsed = Number.parseFloat(value.replace(/,/g, '').trim());
    if (!value.trim()) {
      setFromInput('');
      return;
    }
    if (Number.isFinite(parsed) && parsed >= 0 && unitRate && unitRate > 0) {
      setFromInput(formatEditableValue(parsed / unitRate));
    }
  };

  const handleQuickAmount = (amt: number) => {
    setToInputOverride(null);
    setFromInput(String(amt));
  };

  const currencyMap = useMemo(() => {
    const map = new Map<string, CurrencyInfo>();
    for (const item of ratesBundle?.currencies ?? []) {
      map.set(item.code, item);
    }
    return map;
  }, [ratesBundle]);

  const filterCurrencies = useCallback(
    (qRaw: string) => {
      const list = ratesBundle?.currencies ?? [];
      const q = qRaw.trim().toLowerCase();
      if (!q) return list;
      return list.filter(
        (c) =>
          c.code.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          c.country.toLowerCase().includes(q)
      );
    },
    [ratesBundle]
  );

  const filteredDirectory = useMemo(
    () => filterCurrencies(currencyQuery),
    [filterCurrencies, currencyQuery]
  );

  const filteredPickerList = useMemo(
    () => filterCurrencies(pickerQuery),
    [filterCurrencies, pickerQuery]
  );

  const handleSwap = () => {
    setToInputOverride(null);
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const handleClear = () => {
    setToInputOverride(null);
    setFromInput('100');
    setCurrencyQuery('');
  };

  const handleSelectPickerCurrency = (code: string) => {
    setToInputOverride(null);
    if (pickerTarget === 'from') {
      setFromCode(code);
    } else if (pickerTarget === 'to') {
      setToCode(code);
    }
    setPickerTarget(null);
    setPickerQuery('');
  };

  const handleSaveConversion = () => {
    if (convertedAmount === null || unitRate === null) return;
    const item: RecentConversion = {
      id: `${Date.now()}`,
      amount: numericFromAmount,
      from: fromCode,
      to: toCode,
      rate: unitRate,
      result: convertedAmount,
      timestamp: new Date().toISOString(),
    };
    setRecentConversions(storageService.addRecentConversion(item));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const formatMoney = (val: number, code: string) => {
    try {
      return new Intl.NumberFormat(language === 'hi' ? 'en-IN' : 'en-US', {
        maximumFractionDigits: val >= 100 ? 2 : 4,
      }).format(val);
    } catch {
      return `${val.toFixed(2)} ${code}`;
    }
  };

  const multiCompareItems = useMemo(() => {
    if (!ratesBundle?.rates) return [];
    return POPULAR_CODES.filter((code) => code !== fromCode)
      .slice(0, 6)
      .map((code) => {
        const rate = ratesBundle.rates[code];
        const info = currencyMap.get(code);
        if (typeof rate !== 'number') return null;
        return {
          code,
          name: info?.name || code,
          symbol: info?.symbol || '',
          rate,
          converted: numericFromAmount * rate,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [ratesBundle, fromCode, currencyMap, numericFromAmount]);

  const trendGeometry = useMemo(() => {
    const pts = historyBundle?.points ?? [];
    if (!historyBundle?.supported || pts.length < 2) return null;
    const min = Math.min(...pts.map((p) => p.rate));
    const max = Math.max(...pts.map((p) => p.rate));
    const span = max - min || 1;
    const w = 480;
    const h = 110;
    const padX = 8;
    const padY = 12;

    const coords = pts.map((p, idx) => {
      const x = padX + (idx / (pts.length - 1)) * (w - padX * 2);
      const y = h - padY - ((p.rate - min) / span) * (h - padY * 2);
      return { x, y, ...p };
    });

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${h - 4} L ${coords[0].x.toFixed(1)} ${h - 4} Z`;

    return { coords, linePath, areaPath, min, max, first: pts[0], last: pts[pts.length - 1], w, h };
  }, [historyBundle]);

  const fromMeta = currencyMap.get(fromCode);
  const toMeta = currencyMap.get(toCode);

  return (
    <div className="space-y-6">
      {/* Editorial Header Directly on Canvas */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#ECCAD1] dark:border-[#513666] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#261633] dark:text-[#FDF2F4]">
            {t.currencyTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[#6A527A] dark:text-[#D6BEDC] mt-1">
            {t.currencySubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadRates(fromCode)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-medium text-[#261633] dark:text-[#FDF2F4] cursor-pointer disabled:opacity-60 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{loading ? t.refreshing : t.refreshWeather}</span>
        </button>
      </header>

      {/* Main Two-Way Converter Panel */}
      <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-5">
        {ratesBundle?.isStaleFallback && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/35 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300">
            {t.currencyStaleNotice}
          </div>
        )}

        {error && !ratesBundle && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-rose-700 dark:text-rose-300">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadRates(fromCode)}
              className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 font-semibold text-xs cursor-pointer"
            >
              {t.retryButton}
            </button>
          </div>
        )}

        {/* Quick 1-Tap Amounts Strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-[#6A527A] dark:text-[#D6BEDC] mr-1">
            {t.currencyQuickAmountsLabel}:
          </span>
          <div className="inline-flex flex-wrap items-center gap-1">
            {QUICK_AMOUNTS.map((amt) => {
              const active = numericFromAmount === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleQuickAmount(amt)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E54F6D] text-white'
                      : 'text-[#6A527A] dark:text-[#D6BEDC] hover:bg-[#FAE3E3] dark:hover:bg-[#39244A] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
                  }`}
                >
                  {amt.toLocaleString()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Two-Way Editable Currency Boxes */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-3 items-center">
          {/* FROM */}
          <div className="rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] focus-within:border-[#E54F6D] p-4 space-y-3 transition-colors">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="currency-amount-input"
                className="text-xs font-semibold text-[#6A527A] dark:text-[#D6BEDC]"
              >
                {t.currencyAmountLabel} ({t.currencyFromLabel})
              </label>
              <span className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] truncate">
                {fromMeta?.country || fromCode}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPickerQuery('');
                  setPickerTarget('from');
                }}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] shrink-0 cursor-pointer transition-colors"
              >
                <div className="text-left">
                  <span className="block text-sm font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                    {fromCode}
                  </span>
                  <span className="block text-[10px] text-[#6A527A] dark:text-[#D6BEDC] max-w-[110px] truncate">
                    {fromMeta?.name || fromCode}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC]" aria-hidden="true" />
              </button>

              <input
                id="currency-amount-input"
                type="number"
                min="0"
                step="any"
                value={fromInput}
                onChange={(e) => handleFromAmountChange(e.target.value)}
                placeholder="0"
                className="w-full h-12 px-3.5 rounded-lg bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-2xl font-bold tabular-nums text-right text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {POPULAR_CODES.map((code) => (
                <button
                  key={`quick-from-${code}`}
                  type="button"
                  onClick={() => {
                    setToInputOverride(null);
                    setFromCode(code);
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold tabular-nums cursor-pointer transition-colors ${
                    fromCode === code
                      ? 'bg-[#E54F6D] text-white'
                      : 'text-[#6A527A] dark:text-[#D6BEDC] hover:bg-[#FAE3E3] dark:hover:bg-[#39244A]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          {/* SWAP */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label={t.currencySwapBtn}
              title={t.currencySwapBtn}
              className="w-10 h-10 rounded-full bg-white dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-[#724E91] dark:text-[#74D3AE] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* TO */}
          <div className="rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] focus-within:border-[#E54F6D] p-4 space-y-3 transition-colors">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="currency-target-input"
                className="text-xs font-semibold text-[#6A527A] dark:text-[#D6BEDC]"
              >
                {t.currencyTargetAmountLabel}
              </label>
              <span className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] truncate">
                {toMeta?.country || toCode}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPickerQuery('');
                  setPickerTarget('to');
                }}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] shrink-0 cursor-pointer transition-colors"
              >
                <div className="text-left">
                  <span className="block text-sm font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                    {toCode}
                  </span>
                  <span className="block text-[10px] text-[#6A527A] dark:text-[#D6BEDC] max-w-[110px] truncate">
                    {toMeta?.name || toCode}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC]" aria-hidden="true" />
              </button>

              <input
                id="currency-target-input"
                type="number"
                min="0"
                step="any"
                value={toDisplayValue}
                onChange={(e) => handleToAmountChange(e.target.value)}
                placeholder={loading ? '...' : '0'}
                className="w-full h-12 px-3.5 rounded-lg bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-2xl font-bold tabular-nums text-right text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {POPULAR_CODES.map((code) => (
                <button
                  key={`quick-to-${code}`}
                  type="button"
                  onClick={() => {
                    setToInputOverride(null);
                    setToCode(code);
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold tabular-nums cursor-pointer transition-colors ${
                    toCode === code
                      ? 'bg-[#E54F6D] text-white'
                      : 'text-[#6A527A] dark:text-[#D6BEDC] hover:bg-[#FAE3E3] dark:hover:bg-[#39244A]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Line & Actions */}
        <div className="pt-4 border-t border-[#ECCAD1] dark:border-[#513666] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-lg sm:text-xl font-extrabold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
              {formatMoney(numericFromAmount, fromCode)} {fromCode} ={' '}
              {convertedAmount !== null
                ? `${toMeta?.symbol && toMeta.symbol !== toCode ? `${toMeta.symbol} ` : ''}${formatMoney(convertedAmount, toCode)} ${toCode}`
                : loading
                  ? '...'
                  : t.unavailable}
            </p>
            {unitRate !== null && (
              <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
                1 {fromCode} = {unitRate >= 1 ? unitRate.toFixed(4) : unitRate.toFixed(6)} {toCode}
                {unitRate > 0 &&
                  ` · 1 ${toCode} = ${1 / unitRate >= 1 ? (1 / unitRate).toFixed(4) : (1 / unitRate).toFixed(6)} ${fromCode}`}
                {ratesBundle && ` · ${ratesBundle.providerName} · ${ratesBundle.lastUpdatedUtc}`}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSaveConversion}
              disabled={convertedAmount === null}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E54F6D] text-white text-xs font-semibold hover:bg-[#D63B5B] transition-colors cursor-pointer disabled:opacity-50 min-h-[38px]"
            >
              <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
              <span>{savedNotice ? t.clearedConfirmation : t.currencySaveConversionBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="px-3.5 py-2 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-medium text-[#261633] dark:text-[#FDF2F4] cursor-pointer min-h-[38px]"
            >
              {t.currencyClearBtn}
            </button>
          </div>
        </div>

        {/* Instant Multi-Currency Quick Comparison (Clean Hairline Strip) */}
        {multiCompareItems.length > 0 && (
          <div className="pt-4 border-t border-[#ECCAD1] dark:border-[#513666] space-y-2.5">
            <h2 className="text-xs font-semibold text-[#6A527A] dark:text-[#D6BEDC]">
              {t.currencyMultiCompareTitle} ({formatMoney(numericFromAmount, fromCode)} {fromCode})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border border-[#ECCAD1] dark:border-[#513666] rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-[#ECCAD1] dark:divide-[#513666]">
              {multiCompareItems.map((item) => (
                <button
                  key={`cmp-${item.code}`}
                  type="button"
                  onClick={() => {
                    setToInputOverride(null);
                    setToCode(item.code);
                  }}
                  className={`px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    toCode === item.code
                      ? 'bg-[#FAE3E3] dark:bg-[#39244A]'
                      : 'hover:bg-[#FDF5F6] dark:hover:bg-[#1D1226]/65'
                  }`}
                >
                  <span className="block text-[11px] font-semibold text-[#6A527A] dark:text-[#D6BEDC]">
                    {item.code}
                  </span>
                  <span className="block text-sm font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums truncate mt-0.5">
                    {item.symbol && item.symbol !== item.code ? `${item.symbol} ` : ''}
                    {formatMoney(item.converted, item.code)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC]">
          {t.currencyReferenceRateNote}
        </p>
      </section>

      {/* Popular Pairs + 14-Day Reference Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 space-y-3">
          <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
            {t.currencyPopularPairsTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#ECCAD1] dark:border-[#513666] rounded-xl overflow-hidden divide-y divide-[#ECCAD1] dark:divide-[#513666]">
            {POPULAR_PAIRS.map((pair, idx) => {
              const active = pair.from === fromCode && pair.to === toCode;
              const rate =
                pair.from === fromCode && ratesBundle?.rates?.[pair.to]
                  ? ratesBundle.rates[pair.to]
                  : null;
              return (
                <button
                  key={pair.label}
                  type="button"
                  onClick={() => {
                    setToInputOverride(null);
                    setFromCode(pair.from);
                    setToCode(pair.to);
                  }}
                  className={`px-3.5 py-2.5 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    idx % 2 === 1 ? 'sm:border-l border-[#ECCAD1] dark:border-[#513666]' : ''
                  } ${
                    active
                      ? 'bg-[#FAE3E3] dark:bg-[#39244A] text-[#724E91] dark:text-[#74D3AE]'
                      : 'hover:bg-[#FDF5F6] dark:hover:bg-[#1D1226]/65'
                  }`}
                >
                  <span className="text-xs font-bold tabular-nums">{pair.label}</span>
                  <span className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] tabular-nums truncate">
                    {rate !== null
                      ? `${rate >= 1 ? rate.toFixed(2) : rate.toFixed(4)} ${pair.to}`
                      : currencyMap.get(pair.to)?.name || pair.to}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4] inline-flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
              <span>
                {t.currencyTrendTitle} ({fromCode} → {toCode})
              </span>
            </h2>
            {trendGeometry && (
              <span className="text-xs text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
                {trendGeometry.min.toFixed(3)} – {trendGeometry.max.toFixed(3)}
              </span>
            )}
          </div>

          {trendGeometry ? (
            <div className="space-y-2">
              <svg
                viewBox={`0 0 ${trendGeometry.w} ${trendGeometry.h}`}
                className="w-full h-28 overflow-visible"
                role="img"
                aria-label={`${fromCode} to ${toCode} 14-day reference chart`}
              >
                <defs>
                  <linearGradient id="fxTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E54F6D" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#E54F6D" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path d={trendGeometry.areaPath} fill="url(#fxTrendFill)" />
                <path
                  d={trendGeometry.linePath}
                  fill="none"
                  stroke="#E54F6D"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex items-center justify-between text-[11px] text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
                <span>
                  {trendGeometry.first.date}: {trendGeometry.first.rate.toFixed(4)}
                </span>
                <span>{historyBundle?.providerName}</span>
                <span>
                  {trendGeometry.last.date}: {trendGeometry.last.rate.toFixed(4)}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] py-6">
              {historyBundle?.note || 'Select a major currency pair to view ECB daily reference history.'}
            </p>
          )}
        </section>
      </div>

      {/* Recent Conversions & Searchable Currency Discovery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4] inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
              <span>{t.currencyRecentTitle}</span>
            </h2>
            {recentConversions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  storageService.clearRecentConversions();
                  setRecentConversions([]);
                }}
                className="inline-flex items-center gap-1 text-xs text-[#6A527A] dark:text-[#D6BEDC] hover:text-rose-500 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.currencyClearRecent}</span>
              </button>
            )}
          </div>

          {recentConversions.length === 0 ? (
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] py-4">
              {t.currencySaveConversionBtn} to keep quick pairs in your browser.
            </p>
          ) : (
            <ul className="divide-y divide-[#ECCAD1] dark:divide-[#513666]">
              {recentConversions.map((item) => (
                <li key={item.id} className="py-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setToInputOverride(null);
                      setFromInput(String(item.amount));
                      setFromCode(item.from);
                      setToCode(item.to);
                    }}
                    className="w-full text-left flex items-center justify-between gap-2 hover:text-[#724E91] dark:hover:text-[#74D3AE] transition-colors cursor-pointer"
                  >
                    <span className="text-xs font-semibold tabular-nums">
                      {formatMoney(item.amount, item.from)} {item.from} →{' '}
                      {formatMoney(item.result, item.to)} {item.to}
                    </span>
                    <span className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] tabular-nums shrink-0">
                      @{item.rate.toFixed(3)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
              {t.currencyDirectoryTitle} ({filteredDirectory.length})
            </h2>
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={currencyQuery}
                onChange={(e) => setCurrencyQuery(e.target.value)}
                placeholder={t.currencySearchPlaceholder}
                className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-xs text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
              />
              {currencyQuery && (
                <button
                  type="button"
                  onClick={() => setCurrencyQuery('')}
                  aria-label={t.clearSearch}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6A527A] dark:text-[#D6BEDC] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-[#ECCAD1] dark:divide-[#513666] pr-1">
            {filteredDirectory.slice(0, 100).map((c) => {
              const rate = ratesBundle?.rates?.[c.code];
              return (
                <div
                  key={c.code}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                      {c.code}
                    </span>
                    <span className="mx-1.5 text-[#6A527A] dark:text-[#D6BEDC]">·</span>
                    <span className="font-medium text-[#261633] dark:text-[#FDF2F4]">
                      {c.name}
                    </span>
                    <span className="block text-[11px] text-[#6A527A] dark:text-[#D6BEDC] truncate">
                      {c.symbol} · {c.country}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {typeof rate === 'number' && (
                      <span className="font-semibold tabular-nums text-[#261633] dark:text-[#FDF2F4]">
                        {rate >= 1 ? rate.toFixed(3) : rate.toFixed(5)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setToInputOverride(null);
                        setFromCode(c.code);
                      }}
                      className={`px-2 py-1 rounded-md border text-[11px] font-medium cursor-pointer ${
                        fromCode === c.code
                          ? 'border-[#E54F6D] bg-[#E54F6D]/15 text-[#724E91] dark:text-[#74D3AE]'
                          : 'border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D]'
                      }`}
                    >
                      {t.currencyFromLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToInputOverride(null);
                        setToCode(c.code);
                      }}
                      className={`px-2 py-1 rounded-md border text-[11px] font-medium cursor-pointer ${
                        toCode === c.code
                          ? 'border-[#E54F6D] bg-[#E54F6D]/15 text-[#724E91] dark:text-[#74D3AE]'
                          : 'border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D]'
                      }`}
                    >
                      {t.currencyToLabel}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Searchable Currency Picker Modal */}
      {pickerTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.currencySelectCurrencyTitle}
          className="fixed inset-0 z-50 bg-[#140B1C]/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            setPickerTarget(null);
            setPickerQuery('');
          }}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 space-y-4 max-h-[82vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                  {t.currencySelectCurrencyTitle} (
                  {pickerTarget === 'from' ? t.currencyFromLabel : t.currencyToLabel})
                </h2>
                <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC]">
                  {t.currencySearchPlaceholder}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPickerTarget(null);
                  setPickerQuery('');
                }}
                aria-label={t.closeModal}
                className="w-8 h-8 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder={t.currencySearchPlaceholder}
                className="w-full h-10 pl-10 pr-8 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
              />
              {pickerQuery && (
                <button
                  type="button"
                  onClick={() => setPickerQuery('')}
                  aria-label={t.clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6A527A] dark:text-[#D6BEDC] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {!pickerQuery && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-[#6A527A] dark:text-[#D6BEDC]">
                  {t.currencyPopularCurrenciesLabel}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_CODES.map((code) => {
                    const selected =
                      (pickerTarget === 'from' && fromCode === code) ||
                      (pickerTarget === 'to' && toCode === code);
                    return (
                      <button
                        key={`modal-pop-${code}`}
                        type="button"
                        onClick={() => handleSelectPickerCurrency(code)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                          selected
                            ? 'bg-[#E54F6D] text-white'
                            : 'bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D]'
                        }`}
                      >
                        {code}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto divide-y divide-[#ECCAD1] dark:divide-[#513666] pr-1 min-h-0">
              {filteredPickerList.map((c) => {
                const isSelected =
                  (pickerTarget === 'from' && fromCode === c.code) ||
                  (pickerTarget === 'to' && toCode === c.code);
                return (
                  <button
                    key={`pick-${c.code}`}
                    type="button"
                    onClick={() => handleSelectPickerCurrency(c.code)}
                    className={`w-full py-2.5 px-2 text-left flex items-center justify-between gap-3 rounded-lg transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#FAE3E3] dark:bg-[#39244A] text-[#724E91] dark:text-[#74D3AE]'
                        : 'hover:bg-[#FDF5F6] dark:hover:bg-[#1D1226]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-bold tabular-nums">{c.code}</span>
                      <span className="mx-1.5 text-[#6A527A] dark:text-[#D6BEDC]">·</span>
                      <span className="text-xs font-medium">{c.name}</span>
                      <span className="block text-[11px] text-[#6A527A] dark:text-[#D6BEDC] truncate">
                        {c.country}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#6A527A] dark:text-[#D6BEDC] shrink-0">
                      {c.symbol}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
