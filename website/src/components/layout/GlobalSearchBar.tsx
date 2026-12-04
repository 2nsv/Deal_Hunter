import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, Store, X } from 'lucide-react';
import { fetchSearchIndex } from '../../services/dataService';
import type { SearchIndexItem } from '../../types/data';
import { usePreferences } from '../../context/PreferencesContext';
import { cleanProductText, formatPrice, getCategoryLabel } from '../../utils/formatters';
import { ProductImage } from '../common/ProductImage';

export function scoreSearchItem(item: SearchIndexItem, tokens: string[]): number {
  const brandLower = (item.b || '').toLowerCase();
  const modelLower = (item.m || '').toLowerCase();
  const catEn = getCategoryLabel(item.c, 'en').toLowerCase();
  const catAr = getCategoryLabel(item.c, 'ar');
  const combined = `${brandLower} ${modelLower} ${item.c.replace(/_/g, ' ')} ${catEn} ${catAr}`;

  let score = 0;
  for (const token of tokens) {
    if (!combined.includes(token)) {
      return 0;
    }
    if (brandLower === token) score += 25;
    else if (brandLower.startsWith(token)) score += 15;
    if (modelLower.startsWith(token)) score += 20;
    else if (modelLower.includes(token)) score += 10;
  }

  if (item.p !== null) score += 4;
  score += Math.min(item.s, 4);
  return score;
}

interface GlobalSearchBarProps {
  inputId?: string;
  dropdownId?: string;
  onNavigateDone?: () => void;
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  inputId = 'global-search-input',
  dropdownId = 'global-search-dropdown',
  onNavigateDone,
}) => {
  const { lang, t } = usePreferences();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [indexData, setIndexData] = useState<SearchIndexItem[] | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  const ensureIndexLoaded = () => {
    if (indexData || loadingRef.current) return;
    loadingRef.current = true;
    setLoadingIndex(true);
    fetchSearchIndex()
      .then((data) => setIndexData(data))
      .catch((err) => console.error('Search index load error:', err))
      .finally(() => {
        loadingRef.current = false;
        setLoadingIndex(false);
      });
  };

  // Preload search_index.json quietly during idle time so first keystroke is instant
  useEffect(() => {
    const timer = window.setTimeout(() => {
      ensureIndexLoaded();
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync search input when visiting /search?q=...
  useEffect(() => {
    if (location.pathname === '/search') {
      const urlQ = searchParams.get('q') || '';
      setQuery(urlQ);
      setDebouncedQuery(urlQ);
    }
  }, [location.pathname, searchParams]);

  // Debounce input by 120ms
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 120);
    return () => window.clearTimeout(timer);
  }, [query]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const results = useMemo(() => {
    if (!debouncedQuery || !indexData) return [];
    const tokens = debouncedQuery
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (tokens.length === 0) return [];

    const scored: { item: SearchIndexItem; score: number }[] = [];
    for (const item of indexData) {
      const s = scoreSearchItem(item, tokens);
      if (s > 0) {
        scored.push({ item, score: s });
      }
    }
    scored.sort((a, b) => b.score - a.score || (b.item.d || 0) - (a.item.d || 0));
    return scored.slice(0, 8).map((x) => x.item);
  }, [debouncedQuery, indexData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsOpen(false);
    onNavigateDone?.();
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSelectProduct = (item: SearchIndexItem) => {
    setIsOpen(false);
    onNavigateDone?.();
    navigate(`/product/${item.c}/${encodeURIComponent(item.id)}`);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <form onSubmit={handleSubmit} role="search" className="relative">
        <Search
          className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="text"
          inputMode="search"
          role="searchbox"
          value={query}
          onFocus={() => {
            ensureIndexLoaded();
            if (query.trim().length > 0) setIsOpen(true);
          }}
          onChange={(e) => {
            ensureIndexLoaded();
            setQuery(e.target.value);
            setIsOpen(e.target.value.trim().length > 0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setIsOpen(false);
          }}
          placeholder={t('searchPlaceholder')}
          autoComplete="off"
          className="w-full h-10 rounded-xl bg-slate-100/90 dark:bg-obsidian-900 border border-slate-200/90 dark:border-obsidian-700
            ps-10 pe-9 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500
            focus:outline-none focus:bg-white dark:focus:bg-obsidian-900 focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-500/20 transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDebouncedQuery('');
              setIsOpen(false);
            }}
            aria-label="Clear search"
            className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </form>

      {/* Live Dropdown */}
      {isOpen && debouncedQuery.length > 0 && (
        <div
          id={dropdownId}
          className="absolute z-50 mt-2 w-full rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-obsidian-700 shadow-xl overflow-hidden"
        >
          {loadingIndex || !indexData ? (
            <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
              {lang === 'ar' ? 'جاري تحميل الفهرس...' : 'Loading catalog index...'}
            </div>
          ) : results.length === 0 ? (
            <div className="p-5 text-center text-sm text-slate-500 dark:text-slate-400">
              {t('searchNoResults')}{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                &ldquo;{debouncedQuery}&rdquo;
              </span>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-slate-100 dark:divide-obsidian-800 max-h-[24rem] overflow-y-auto">
                {results.map((item) => (
                  <li key={`${item.c}-${item.id}`}>
                    <button
                      type="button"
                      onClick={() => handleSelectProduct(item)}
                      className="w-full flex items-center gap-3 p-2.5 hover:bg-slate-50 dark:hover:bg-obsidian-800 transition-colors text-start"
                    >
                      <ProductImage
                        src={item.img}
                        alt={`${item.b} ${item.m}`}
                        categorySlug={item.c}
                        className="w-12 h-12 shrink-0 border border-slate-100 dark:border-obsidian-700 !p-1"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[11px] font-bold uppercase text-brand-700 dark:text-brand-400 bidi-isolate">
                            {item.b}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-obsidian-700 text-slate-600 dark:text-slate-300 font-medium">
                            {getCategoryLabel(item.c, lang)}
                          </span>
                        </div>
                        <p
                          dir="auto"
                          className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate bidi-isolate"
                        >
                          {cleanProductText(item.m)}
                        </p>
                      </div>

                      <div className="text-end shrink-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white font-mono tabular-price">
                          {item.p !== null ? formatPrice(item.p, lang) : '—'}
                        </div>
                        <div className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <Store className="w-3 h-3 text-brand-500" />
                          <span className="tabular-price">{item.s}</span>
                          <span>{item.s === 1 ? t('storeSingular') : t('storePlural')}</span>
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={handleSubmit}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 bg-slate-50 dark:bg-obsidian-900 hover:bg-slate-100 dark:hover:bg-obsidian-800 text-xs font-semibold text-brand-700 dark:text-brand-400 border-t border-slate-200/80 dark:border-obsidian-700 transition-colors"
              >
                <span>
                  {t('searchViewAll')} (&ldquo;{debouncedQuery}&rdquo;)
                </span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
