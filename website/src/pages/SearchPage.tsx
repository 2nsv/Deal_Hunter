import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Store } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { fetchSearchIndex } from '../services/dataService';
import type { SearchIndexItem } from '../types/data';
import { formatPrice, getCategoryLabel } from '../utils/formatters';
import { scoreSearchItem } from '../components/layout/GlobalSearchBar';
import { ProductImage } from '../components/common/ProductImage';

type SearchSort = 'relevance' | 'price_asc' | 'price_desc' | 'discount' | 'stores';

export const SearchPage: React.FC = () => {
  const { lang, t } = usePreferences();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  const catParam = searchParams.get('category') || 'all';

  const [indexData, setIndexData] = useState<SearchIndexItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SearchSort>('relevance');
  const [visibleCount, setVisibleCount] = useState(24);

  useEffect(() => {
    document.title = query
      ? `${query} — ${t('searchResultsTitle')} | ${t('brandName')}`
      : `${t('searchResultsTitle')} — ${t('brandName')}`;
    setVisibleCount(24);
  }, [query, lang, t]);

  useEffect(() => {
    let active = true;
    fetchSearchIndex()
      .then((data) => {
        if (active) setIndexData(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const matchedWithScores = useMemo(() => {
    if (!query) return [];
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return [];

    const matches: { item: SearchIndexItem; score: number }[] = [];
    for (const item of indexData) {
      const score = scoreSearchItem(item, tokens);
      if (score > 0) {
        matches.push({ item, score });
      }
    }
    return matches;
  }, [indexData, query]);

  const categoryFacetCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const { item } of matchedWithScores) {
      map.set(item.c, (map.get(item.c) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [matchedWithScores]);

  const sortedResults = useMemo(() => {
    const filtered =
      catParam === 'all'
        ? [...matchedWithScores]
        : matchedWithScores.filter((x) => x.item.c === catParam);

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price_asc': {
          const pa = a.item.p ?? Number.POSITIVE_INFINITY;
          const pb = b.item.p ?? Number.POSITIVE_INFINITY;
          return pa - pb;
        }
        case 'price_desc': {
          const pa = a.item.p ?? -1;
          const pb = b.item.p ?? -1;
          return pb - pa;
        }
        case 'discount':
          return (b.item.d || 0) - (a.item.d || 0);
        case 'stores':
          return b.item.s - a.item.s;
        case 'relevance':
        default:
          return b.score - a.score;
      }
    });

    return filtered.map((x) => x.item);
  }, [matchedWithScores, catParam, sortBy]);

  const updateCatFilter = (nextCat: string) => {
    const next = new URLSearchParams(searchParams);
    if (nextCat === 'all') next.delete('category');
    else next.set('category', nextCat);
    setSearchParams(next);
  };

  return (
    <div className="dh-container py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {t('searchResultsTitle')}
            {query ? `: "${query}"` : ''}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t('searchResultsSubtitle')}
          </p>
        </div>

        {sortedResults.length > 0 && (
          <select
            aria-label={t('sortBy')}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SearchSort)}
            className="dh-input w-auto min-w-[180px] py-2 font-medium"
          >
            <option value="relevance">
              {lang === 'ar' ? 'الأكثر صلة' : 'Best Match'}
            </option>
            <option value="discount">{t('sortBestDiscount')}</option>
            <option value="price_asc">{t('sortLowestPrice')}</option>
            <option value="price_desc">{t('sortHighestPrice')}</option>
            <option value="stores">{t('sortMostStores')}</option>
          </select>
        )}
      </div>

      {/* Category Filter Pills */}
      {categoryFacetCounts.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => updateCatFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              catParam === 'all'
                ? 'bg-slate-900 text-white dark:bg-brand-500 dark:text-obsidian-950'
                : 'bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-obsidian-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t('allDealsFilter')} ({matchedWithScores.length})
          </button>

          {categoryFacetCounts.map(([slug, count]) => (
            <button
              key={slug}
              type="button"
              onClick={() => updateCatFilter(slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                catParam === slug
                  ? 'bg-slate-900 text-white dark:bg-brand-500 dark:text-obsidian-950'
                  : 'bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-obsidian-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {getCategoryLabel(slug, lang)} ({count})
            </button>
          ))}
        </div>
      )}

      {!query ? (
        <div className="dh-card p-10 text-center space-y-2">
          <Search className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-sm text-slate-600 dark:text-slate-400">{t('searchPrompt')}</p>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="dh-card h-72 animate-pulse" />
          ))}
        </div>
      ) : sortedResults.length === 0 ? (
        <div className="dh-card p-10 text-center space-y-2">
          <Search className="w-10 h-10 text-slate-400 mx-auto" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t('searchNoResults')} &ldquo;{query}&rdquo;
          </h2>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {sortedResults.slice(0, visibleCount).map((item) => (
              <Link
                key={`${item.c}-${item.id}`}
                to={`/product/${item.c}/${encodeURIComponent(item.id)}`}
                className="dh-card-interactive p-3.5 flex flex-col group"
              >
                <div className="relative mb-3">
                  <ProductImage
                    src={item.img}
                    alt={`${item.b} ${item.m}`}
                    categorySlug={item.c}
                    className="h-44 w-full border border-slate-100 dark:border-obsidian-700/60"
                    imgClassName="group-hover:scale-105"
                  />
                  {item.d >= 1 && (
                    <span className="absolute top-2 start-2 px-2 py-0.5 rounded-md text-xs font-bold bg-deal-600 text-white tabular-price">
                      -{Math.round(item.d)}%
                    </span>
                  )}
                  <span className="absolute top-2 end-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-900/85 text-white">
                    <Store className="w-3 h-3 text-brand-400" />
                    <span className="tabular-price">{item.s}</span>
                    <span>{item.s === 1 ? t('storeSingular') : t('storePlural')}</span>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold uppercase text-brand-700 dark:text-brand-400 truncate bidi-isolate">
                    {item.b}
                  </span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-obsidian-800 text-slate-600 dark:text-slate-300">
                    {getCategoryLabel(item.c, lang)}
                  </span>
                </div>

                <h3
                  dir="auto"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 min-h-[2.5rem] group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors bidi-isolate text-start"
                >
                  {item.m}
                </h3>

                <div className="mt-auto pt-3 border-t border-slate-100 dark:border-obsidian-800">
                  {item.p !== null ? (
                    <div>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        {t('fromPrice')}
                      </span>
                      <span className="text-base font-bold text-slate-900 dark:text-white font-mono tabular-price">
                        {formatPrice(item.p, lang)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">{t('priceUnavailable')}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {visibleCount < sortedResults.length && (
            <div className="pt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 24)}
                className="dh-btn-secondary px-6 py-2.5"
              >
                {t('loadMore')}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
