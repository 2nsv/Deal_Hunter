import React, { useEffect, useMemo, useState } from 'react';
import { Flame } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { fetchHotDeals } from '../services/dataService';
import type { HotDealItem } from '../types/data';
import { getCategoryLabel, getStoreLabel } from '../utils/formatters';
import { HotDealCard } from '../components/cards/HotDealCard';
import { CategoryIcon } from '../components/common/CategoryIcon';

type DealSortKey = 'score' | 'discount' | 'below_market' | 'price_asc';

export const HotDealsPage: React.FC = () => {
  const { lang, t } = usePreferences();
  const [deals, setDeals] = useState<HotDealItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<DealSortKey>('score');
  const [visibleCount, setVisibleCount] = useState(24);

  useEffect(() => {
    document.title = `${t('hotDeals')} — ${t('brandName')}`;
  }, [lang, t]);

  useEffect(() => {
    let active = true;
    fetchHotDeals()
      .then((data) => {
        if (active) setDeals(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of deals) {
      map.set(d.category_slug, (map.get(d.category_slug) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [deals]);

  const stores = useMemo(() => {
    const set = new Set<string>();
    for (const d of deals) set.add(d.store);
    return Array.from(set);
  }, [deals]);

  const filteredDeals = useMemo(() => {
    const result = deals.filter((d) => {
      if (categoryFilter !== 'all' && d.category_slug !== categoryFilter) return false;
      if (storeFilter !== 'all' && d.store !== storeFilter) return false;
      return true;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case 'discount':
          return b.discount_percent - a.discount_percent;
        case 'below_market':
          return (b.below_market_pct || 0) - (a.below_market_pct || 0);
        case 'price_asc':
          return a.effective_price - b.effective_price;
        case 'score':
        default:
          return b.deal_score - a.deal_score;
      }
    });

    return result;
  }, [deals, categoryFilter, storeFilter, sortBy]);

  return (
    <div className="dh-container py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="w-6 h-6 text-brand-500" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {t('hotDealsPageTitle')}
            </h1>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {t('hotDealsPageSubtitle')}
          </p>
        </div>

        {/* Store + Sort Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label={getStoreLabel('store', lang)}
            value={storeFilter}
            onChange={(e) => {
              setStoreFilter(e.target.value);
              setVisibleCount(24);
            }}
            className="dh-input w-auto min-w-[140px] py-2 font-medium"
          >
            <option value="all">{lang === 'ar' ? 'كل المتاجر' : 'All Stores'}</option>
            {stores.map((st) => (
              <option key={st} value={st}>
                {getStoreLabel(st, lang)}
              </option>
            ))}
          </select>

          <select
            aria-label={t('sortBy')}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as DealSortKey)}
            className="dh-input w-auto min-w-[170px] py-2 font-medium"
          >
            <option value="score">
              {lang === 'ar' ? 'الأعلى نقاطاً (Deal Score)' : 'Highest Deal Score'}
            </option>
            <option value="discount">{t('sortBestDiscount')}</option>
            <option value="below_market">
              {lang === 'ar' ? 'الأكثر انخفاضاً عن السوق' : 'Most Below Market %'}
            </option>
            <option value="price_asc">{t('sortLowestPrice')}</option>
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => {
            setCategoryFilter('all');
            setVisibleCount(24);
          }}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
            categoryFilter === 'all'
              ? 'bg-slate-900 text-white dark:bg-brand-500 dark:text-obsidian-950'
              : 'bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-obsidian-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-obsidian-800'
          }`}
        >
          {t('allDealsFilter')} ({deals.length})
        </button>

        {categories.map(([slug, count]) => (
          <button
            key={slug}
            type="button"
            onClick={() => {
              setCategoryFilter(slug);
              setVisibleCount(24);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              categoryFilter === slug
                ? 'bg-slate-900 text-white dark:bg-brand-500 dark:text-obsidian-950'
                : 'bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-obsidian-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-obsidian-800'
            }`}
          >
            <CategoryIcon slug={slug} className="w-3.5 h-3.5" />
            <span>{getCategoryLabel(slug, lang)}</span>
            <span className="opacity-75 tabular-price">({count})</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="dh-card h-80 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('showingResults')}{' '}
            <strong className="text-slate-900 dark:text-white tabular-price">
              {Math.min(visibleCount, filteredDeals.length)}
            </strong>{' '}
            {t('ofResults')}{' '}
            <strong className="text-slate-900 dark:text-white tabular-price">
              {filteredDeals.length}
            </strong>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredDeals.slice(0, visibleCount).map((deal) => (
              <HotDealCard key={deal.full_id} deal={deal} />
            ))}
          </div>

          {visibleCount < filteredDeals.length && (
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
