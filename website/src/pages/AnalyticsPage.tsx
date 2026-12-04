import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Percent,
  Search,
  ShoppingBag,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useCatalogMeta } from '../context/CatalogMetaContext';
import { usePreferences } from '../context/PreferencesContext';
import { fetchAnalytics } from '../services/dataService';
import type { AnalyticsData } from '../types/data';
import {
  formatNumber,
  formatPercent,
  formatPrice,
  formatSpecValue,
  getCategoryLabel,
  getStoreLabel,
} from '../utils/formatters';
import { StoreBadge } from '../components/common/StoreBadge';

const STORE_BAR_COLORS: Record<string, string> = {
  amazon: '#F59E0B',
  noon: '#EAB308',
  dream2000: '#F43F5E',
  dubaiphone: '#0EA5E9',
};

export const AnalyticsPage: React.FC = () => {
  const { lang, theme, t } = usePreferences();
  const { orderedCategories } = useCatalogMeta();

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [brandQuery, setBrandQuery] = useState<string>('');

  useEffect(() => {
    document.title = `${t('analytics')} — ${t('brandName')}`;
  }, [lang, t]);

  useEffect(() => {
    let active = true;
    fetchAnalytics()
      .then((data) => {
        if (active) setAnalytics(data);
      })
      .catch((err) => console.error('Analytics fetch failed:', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Aggregate store metrics for selected category (or market-wide across all categories)
  const aggregatedStores = useMemo(() => {
    if (!analytics) return [];
    const rows =
      selectedCategory === 'all'
        ? analytics.store_competitiveness
        : analytics.store_competitiveness.filter((r) => r.category_slug === selectedCategory);

    const byStore = new Map<
      string,
      {
        store: string;
        totalOffers: number;
        inStockOffers: number;
        weightedPriceSum: number;
        weightedDiscountSum: number;
        matchedOffers: number;
        priceWins: number;
      }
    >();

    for (const r of rows) {
      const curr = byStore.get(r.store) || {
        store: r.store,
        totalOffers: 0,
        inStockOffers: 0,
        weightedPriceSum: 0,
        weightedDiscountSum: 0,
        matchedOffers: 0,
        priceWins: 0,
      };
      curr.totalOffers += r.total_offers;
      curr.inStockOffers += r.in_stock_offers;
      curr.weightedPriceSum += (r.avg_price || 0) * r.total_offers;
      curr.weightedDiscountSum += (r.avg_discount_pct || 0) * r.total_offers;
      curr.matchedOffers += r.matched_offers;
      curr.priceWins += r.price_wins;
      byStore.set(r.store, curr);
    }

    return Array.from(byStore.values())
      .map((s) => ({
        store: s.store,
        storeLabel: getStoreLabel(s.store, lang),
        totalOffers: s.totalOffers,
        inStockRate:
          s.totalOffers > 0 ? Number(((s.inStockOffers / s.totalOffers) * 100).toFixed(1)) : 0,
        avgPrice: s.totalOffers > 0 ? s.weightedPriceSum / s.totalOffers : 0,
        avgDiscount:
          s.totalOffers > 0 ? Number((s.weightedDiscountSum / s.totalOffers).toFixed(2)) : 0,
        matchedOffers: s.matchedOffers,
        priceWins: s.priceWins,
        winRate:
          s.matchedOffers > 0 ? Number(((s.priceWins / s.matchedOffers) * 100).toFixed(1)) : null,
      }))
      .sort((a, b) => (b.winRate ?? -1) - (a.winRate ?? -1) || b.totalOffers - a.totalOffers);
  }, [analytics, selectedCategory, lang]);

  // Filtered raw store_competitiveness table rows
  const storeTableRows = useMemo(() => {
    if (!analytics) return [];
    const list =
      selectedCategory === 'all'
        ? [...analytics.store_competitiveness]
        : analytics.store_competitiveness.filter((r) => r.category_slug === selectedCategory);
    return list.sort(
      (a, b) => (b.price_win_rate_pct ?? -1) - (a.price_win_rate_pct ?? -1) || b.total_offers - a.total_offers
    );
  }, [analytics, selectedCategory]);

  // Aggregated or filtered brand rows
  const filteredBrands = useMemo(() => {
    if (!analytics) return [];
    const base =
      selectedCategory === 'all'
        ? analytics.category_brand_summary
        : analytics.category_brand_summary.filter((b) => b.category_slug === selectedCategory);

    const q = brandQuery.trim().toLowerCase();
    const matched = q
      ? base.filter(
          (b) =>
            b.brand_std.toLowerCase().includes(q) ||
            formatSpecValue('brand', b.brand_std, lang).toLowerCase().includes(q)
        )
      : [...base];

    return matched.sort((a, b) => b.total_offers - a.total_offers);
  }, [analytics, selectedCategory, brandQuery, lang]);

  // Top 10 brands chart data (aggregated by brand if 'all' is selected)
  const topBrandsChartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of filteredBrands) {
      map.set(row.brand_std, (map.get(row.brand_std) || 0) + row.total_offers);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([brandKey, offers]) => ({
        brand: formatSpecValue('brand', brandKey, lang),
        offers,
      }));
  }, [filteredBrands, lang]);

  // KPI calculations
  const kpiSummary = useMemo(() => {
    const totalOffers = aggregatedStores.reduce((s, r) => s + r.totalOffers, 0);
    const weightedStock =
      totalOffers > 0
        ? aggregatedStores.reduce((s, r) => s + r.inStockRate * r.totalOffers, 0) / totalOffers
        : 0;
    const topWinner = [...aggregatedStores]
      .filter((s) => s.winRate !== null)
      .sort((a, b) => (b.winRate || 0) - (a.winRate || 0))[0];
    const bestDiscounter = [...aggregatedStores].sort((a, b) => b.avgDiscount - a.avgDiscount)[0];

    return {
      totalOffers,
      avgInStock: weightedStock,
      topWinner,
      bestDiscounter,
    };
  }, [aggregatedStores]);

  if (loading) {
    return (
      <div className="dh-container py-8 space-y-6">
        <div className="dh-card h-28 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="dh-card h-80 animate-pulse" />
          <div className="dh-card h-80 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="dh-container py-8 space-y-8">
      {/* Header & Category Scope Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-emerald-500" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {t('analyticsTitle')}
            </h1>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            {t('analyticsSubtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="analytics-cat-select"
            className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap"
          >
            {t('filterByCategory')}:
          </label>
          <select
            id="analytics-cat-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="dh-input w-auto min-w-[210px] py-2 font-semibold"
          >
            <option value="all">{t('allCategoriesScope')}</option>
            {orderedCategories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {getCategoryLabel(cat.slug, lang, cat.label)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="dh-card p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            <span>{t('kpiTotalOffers')}</span>
            <ShoppingBag className="w-4 h-4 text-brand-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono tabular-price">
            {formatNumber(kpiSummary.totalOffers)}
          </div>
        </div>

        <div className="dh-card p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            <span>{t('kpiAvgInStock')}</span>
            <CheckCircle2 className="w-4 h-4 text-deal-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono tabular-price">
            {formatPercent(kpiSummary.avgInStock, 1)}
          </div>
        </div>

        <div className="dh-card p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            <span>{t('kpiTopPriceWinner')}</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          {kpiSummary.topWinner ? (
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                {kpiSummary.topWinner.storeLabel}
              </span>
              <span className="text-sm font-bold text-deal-600 dark:text-deal-400 font-mono tabular-price">
                {formatPercent(kpiSummary.topWinner.winRate, 1)}
              </span>
            </div>
          ) : (
            <div className="text-sm font-semibold text-slate-400">{t('noMatchesInCatNote')}</div>
          )}
        </div>

        <div className="dh-card p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            <span>{t('kpiBestDiscountStore')}</span>
            <Percent className="w-4 h-4 text-rose-500" />
          </div>
          {kpiSummary.bestDiscounter ? (
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                {kpiSummary.bestDiscounter.storeLabel}
              </span>
              <span className="text-sm font-bold text-brand-600 dark:text-brand-400 font-mono tabular-price">
                {formatPercent(kpiSummary.bestDiscounter.avgDiscount, 1)}
              </span>
            </div>
          ) : (
            <div className="text-sm text-slate-400">—</div>
          )}
        </div>
      </div>

      {/* Charts Row: Store Win-Rate / In-Stock + Avg Discount */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Price Win-Rate & In-Stock % */}
        <section className="dh-card p-5">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {t('chartWinRateTitle')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
            {t('chartWinRateSub')}
          </p>

          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={aggregatedStores} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={theme === 'dark' ? '#242C40' : '#E2E8F0'}
                />
                <XAxis
                  dataKey="storeLabel"
                  tick={{ fill: theme === 'dark' ? '#CBD5E1' : '#334155', fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: theme === 'dark' ? '#94A3B8' : '#64748B', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#131722' : '#FFFFFF',
                    borderColor: theme === 'dark' ? '#242C40' : '#E2E8F0',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                  formatter={(val: unknown, name: unknown) => [`${val ?? 0}%`, String(name || '')]}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="winRate"
                  name={t('winRateMetric')}
                  fill="#F59E0B"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="inStockRate"
                  name={t('inStockRateMetric')}
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Chart 2: Average Discount % by Store */}
        <section className="dh-card p-5">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {t('chartDiscountTitle')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
            {t('chartDiscountSub')}
          </p>

          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={aggregatedStores} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={theme === 'dark' ? '#242C40' : '#E2E8F0'}
                />
                <XAxis
                  dataKey="storeLabel"
                  tick={{ fill: theme === 'dark' ? '#CBD5E1' : '#334155', fontSize: 12 }}
                />
                <YAxis
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: theme === 'dark' ? '#94A3B8' : '#64748B', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#131722' : '#FFFFFF',
                    borderColor: theme === 'dark' ? '#242C40' : '#E2E8F0',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                  formatter={(val: unknown) => [`${val}%`, t('avgDiscountMetric')]}
                />
                <Bar dataKey="avgDiscount" name={t('avgDiscountMetric')} radius={[6, 6, 0, 0]}>
                  {aggregatedStores.map((entry) => (
                    <Cell
                      key={entry.store}
                      fill={STORE_BAR_COLORS[entry.store.toLowerCase()] || '#F59E0B'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Store Competitiveness Summary Table */}
      <section className="dh-card overflow-hidden">
        <div className="p-5 border-b border-slate-200/80 dark:border-obsidian-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t('storeCompTableTitle')} ({storeTableRows.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-obsidian-900/80 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-obsidian-800">
                <th className="py-3 px-4 text-start">{t('colStore')}</th>
                <th className="py-3 px-4 text-start">{t('colCategory')}</th>
                <th className="py-3 px-4 text-end">{t('colTotalOffers')}</th>
                <th className="py-3 px-4 text-end">{t('colInStockRate')}</th>
                <th className="py-3 px-4 text-end">{t('colAvgPrice')}</th>
                <th className="py-3 px-4 text-end">{t('colAvgDiscount')}</th>
                <th className="py-3 px-4 text-end">{t('colMatchedOffers')}</th>
                <th className="py-3 px-4 text-end">{t('colPriceWins')}</th>
                <th className="py-3 px-4 text-end">{t('colWinRate')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-obsidian-800">
              {storeTableRows.map((row) => (
                <tr
                  key={`${row.store}-${row.category_slug}`}
                  className="hover:bg-slate-50/70 dark:hover:bg-obsidian-800/50 transition-colors"
                >
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StoreBadge store={row.store} size="sm" />
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {getCategoryLabel(row.category_slug, lang, row.category)}
                  </td>
                  <td className="py-3 px-4 text-end font-mono tabular-price">
                    {formatNumber(row.total_offers)}
                  </td>
                  <td className="py-3 px-4 text-end font-mono tabular-price">
                    <span className="text-deal-600 dark:text-deal-400 font-semibold">
                      {formatPercent(row.in_stock_rate_pct, 1)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-end font-mono tabular-price">
                    {formatPrice(row.avg_price, lang)}
                  </td>
                  <td className="py-3 px-4 text-end font-mono tabular-price">
                    {formatPercent(row.avg_discount_pct, 1)}
                  </td>
                  <td className="py-3 px-4 text-end font-mono tabular-price">
                    {formatNumber(row.matched_offers)}
                  </td>
                  <td className="py-3 px-4 text-end font-mono tabular-price">
                    {formatNumber(row.price_wins)}
                  </td>
                  <td className="py-3 px-4 text-end font-mono tabular-price">
                    {row.price_win_rate_pct !== null ? (
                      <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-800 dark:bg-brand-500/15 dark:text-brand-300 font-bold">
                        {formatPercent(row.price_win_rate_pct, 1)}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Top Brands Chart + Filterable Brand Summary Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 dh-card p-5">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-4">
            {t('topBrandsChartTitle')}
          </h2>

          <div className="h-80 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topBrandsChartData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 24, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={theme === 'dark' ? '#242C40' : '#E2E8F0'}
                />
                <XAxis
                  type="number"
                  tick={{ fill: theme === 'dark' ? '#94A3B8' : '#64748B', fontSize: 11 }}
                />
                <YAxis
                  type="category"
                  dataKey="brand"
                  width={82}
                  tick={{ fill: theme === 'dark' ? '#E2E8F0' : '#1E293B', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#131722' : '#FFFFFF',
                    borderColor: theme === 'dark' ? '#242C40' : '#E2E8F0',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="offers" name={t('colTotalOffers')} fill="#F59E0B" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-7 dh-card overflow-hidden">
          <div className="p-5 border-b border-slate-200/80 dark:border-obsidian-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t('topBrandsTableTitle')} ({filteredBrands.length})
            </h2>

            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={brandQuery}
                onChange={(e) => setBrandQuery(e.target.value)}
                placeholder={t('searchBrandPlaceholder')}
                className="dh-input ps-9 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-sm text-start border-collapse">
              <thead className="sticky top-0 z-10">
                <tr className="bg-slate-50 dark:bg-obsidian-900 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-obsidian-800">
                  <th className="py-3 px-4 text-start">{t('colBrand')}</th>
                  <th className="py-3 px-4 text-start">{t('colCategory')}</th>
                  <th className="py-3 px-4 text-end">{t('colDistinctModels')}</th>
                  <th className="py-3 px-4 text-end">{t('colTotalOffers')}</th>
                  <th className="py-3 px-4 text-end">{t('colMedianPrice')}</th>
                  <th className="py-3 px-4 text-end">{t('colAvgDiscount')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-obsidian-800">
                {filteredBrands.slice(0, 60).map((b) => (
                  <tr
                    key={`${b.category_slug}-${b.brand_std}`}
                    className="hover:bg-slate-50/70 dark:hover:bg-obsidian-800/50"
                  >
                    <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap bidi-isolate">
                      {formatSpecValue('brand', b.brand_std, lang)}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {getCategoryLabel(b.category_slug, lang, b.category)}
                    </td>
                    <td className="py-2.5 px-4 text-end font-mono tabular-price">
                      {b.distinct_models}
                    </td>
                    <td className="py-2.5 px-4 text-end font-mono tabular-price font-semibold">
                      {b.total_offers}
                    </td>
                    <td className="py-2.5 px-4 text-end font-mono tabular-price whitespace-nowrap">
                      {formatPrice(b.median_price, lang)}
                    </td>
                    <td className="py-2.5 px-4 text-end font-mono tabular-price text-deal-600 dark:text-deal-400">
                      {formatPercent(b.avg_discount_pct, 1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
