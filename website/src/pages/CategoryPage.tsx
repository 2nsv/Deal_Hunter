import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Filter,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useCatalogMeta } from '../context/CatalogMetaContext';
import { usePreferences } from '../context/PreferencesContext';
import { fetchCatalog, fetchOffers } from '../services/dataService';
import type { CatalogProduct, FacetValueItem, OfferItem } from '../types/data';
import {
  formatNumber,
  formatSpecValue,
  getCategoryLabel,
  getFacetLabel,
  getSubcategoryLabel,
  normalizeBrandKey,
} from '../utils/formatters';
import { CatalogProductCard } from '../components/cards/CatalogProductCard';
import { CategoryIcon } from '../components/common/CategoryIcon';

type CatalogSortKey = 'discount' | 'price_asc' | 'price_desc' | 'stores' | 'rating';

const SPEC_FACET_PRIORITY = [
  'subcategory',
  'store',
  'brand',
  'ram',
  'storage',
  'cpu',
  'gpu',
  'screen_size',
  'resolution',
  'refresh_rate',
  'network',
  'os',
  'base_color',
];

const RESERVED_QUERY_KEYS = new Set(['sort', 'min_price', 'max_price', 'in_stock']);
const PAGE_SIZE = 24;

interface FacetGroupProps {
  facetKey: string;
  items: FacetValueItem[];
  selectedValues: string[];
  onToggle: (facetKey: string, val: string) => void;
}

const FacetGroupSection: React.FC<FacetGroupProps> = ({
  facetKey,
  items,
  selectedValues,
  onToggle,
}) => {
  const { lang, t } = usePreferences();
  const [expanded, setExpanded] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const visibleItems = expanded ? items : items.slice(0, 7);

  return (
    <div className="py-3.5 border-b border-slate-200/80 dark:border-obsidian-800 last:border-b-0">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 mb-2"
      >
        <span>{getFacetLabel(facetKey, lang)}</span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform ${collapsed ? '-rotate-90 rtl:rotate-90' : ''}`}
        />
      </button>

      {!collapsed && (
        <>
          <div className="space-y-1.5 mt-2">
            {visibleItems.map((entry) => {
              const checked = selectedValues.includes(entry.value);
              return (
                <label
                  key={entry.value}
                  className="flex items-center justify-between gap-2 cursor-pointer group py-0.5 text-sm"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggle(facetKey, entry.value)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-obsidian-700 text-brand-500 focus:ring-brand-500/30 bg-white dark:bg-obsidian-900 cursor-pointer shrink-0"
                    />
                    <span
                      dir="auto"
                      className={`truncate text-xs sm:text-sm bidi-isolate ${
                        checked
                          ? 'font-semibold text-slate-900 dark:text-brand-300'
                          : 'text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white'
                      }`}
                    >
                      {formatSpecValue(facetKey, entry.value, lang)}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-price shrink-0">
                    {entry.products}
                  </span>
                </label>
              );
            })}
          </div>

          {items.length > 7 && (
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="mt-2 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
            >
              {expanded ? t('showLessFacet') : `${t('showMoreFacet')} (+${items.length - 7})`}
            </button>
          )}
        </>
      )}
    </div>
  );
};

export const CategoryPage: React.FC = () => {
  const { slug = 'mobile_phones' } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang, t } = usePreferences();
  const { meta, facets } = useCatalogMeta();

  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Price input local draft synced with URL params
  const minPriceParam = searchParams.get('min_price') || '';
  const maxPriceParam = searchParams.get('max_price') || '';
  const [minPriceDraft, setMinPriceDraft] = useState(minPriceParam);
  const [maxPriceDraft, setMaxPriceDraft] = useState(maxPriceParam);

  useEffect(() => {
    setMinPriceDraft(minPriceParam);
    setMaxPriceDraft(maxPriceParam);
  }, [minPriceParam, maxPriceParam]);

  const categoryMeta = meta?.categories.find((c) => c.slug === slug);
  const categoryTitle = getCategoryLabel(slug, lang, categoryMeta?.label);

  useEffect(() => {
    document.title = `${categoryTitle} — ${t('brandName')}`;
  }, [categoryTitle, t]);

  // Load catalog/{slug}.json and offers/{slug}.json
  useEffect(() => {
    let active = true;
    setLoading(true);
    setVisibleCount(PAGE_SIZE);

    Promise.all([fetchCatalog(slug), fetchOffers(slug)])
      .then(([catItems, offerItems]) => {
        if (!active) return;
        setCatalog(catItems);
        setOffers(offerItems);
      })
      .catch((err) => {
        console.error(`Failed loading category ${slug}:`, err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  // Reset pagination when query filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchParams]);

  // Index offers by id_part_1 for fast specification filtering
  const offersByProduct = useMemo(() => {
    const map = new Map<string, OfferItem[]>();
    for (const off of offers) {
      const list = map.get(off.id_part_1);
      if (list) list.push(off);
      else map.set(off.id_part_1, [off]);
    }
    return map;
  }, [offers]);

  const categoryFacets = useMemo(() => facets[slug] || {}, [facets, slug]);
  const subcategoryFacetItems = categoryFacets.subcategory || [];

  const orderedFacetKeys = useMemo(() => {
    const keys = Object.keys(categoryFacets).filter(
      (k) => Array.isArray(categoryFacets[k]) && categoryFacets[k].length > 0
    );
    return keys.sort((a, b) => {
      const ia = SPEC_FACET_PRIORITY.indexOf(a);
      const ib = SPEC_FACET_PRIORITY.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [categoryFacets]);

  // Parse active filters from URL query parameters
  const sortBy = (searchParams.get('sort') as CatalogSortKey) || 'discount';
  const inStockOnly = searchParams.get('in_stock') === '1';
  const minPriceVal = minPriceParam !== '' ? Number(minPriceParam) : null;
  const maxPriceVal = maxPriceParam !== '' ? Number(maxPriceParam) : null;

  const activeFacetSelections = useMemo(() => {
    const map: Record<string, string[]> = {};
    searchParams.forEach((value, key) => {
      if (RESERVED_QUERY_KEYS.has(key)) return;
      const parts = value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length > 0) {
        map[key] = parts;
      }
    });
    return map;
  }, [searchParams]);

  const toggleFacetValue = (facetKey: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    const current = activeFacetSelections[facetKey] || [];
    const updated = current.includes(val)
      ? current.filter((x) => x !== val)
      : [...current, val];

    if (updated.length === 0) next.delete(facetKey);
    else next.set(facetKey, updated.join(','));
    setSearchParams(next);
  };

  const setSingleSubcategory = (subVal: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!subVal) next.delete('subcategory');
    else next.set('subcategory', subVal);
    setSearchParams(next);
  };

  const toggleInStockOnly = () => {
    const next = new URLSearchParams(searchParams);
    if (inStockOnly) next.delete('in_stock');
    else next.set('in_stock', '1');
    setSearchParams(next);
  };

  const applyPriceRange = (e?: React.FormEvent) => {
    e?.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (minPriceDraft.trim()) next.set('min_price', minPriceDraft.trim());
    else next.delete('min_price');

    if (maxPriceDraft.trim()) next.set('max_price', maxPriceDraft.trim());
    else next.delete('max_price');

    setSearchParams(next);
  };

  const updateSort = (nextSort: CatalogSortKey) => {
    const next = new URLSearchParams(searchParams);
    if (nextSort === 'discount') next.delete('sort');
    else next.set('sort', nextSort);
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    const next = new URLSearchParams();
    if (sortBy !== 'discount') next.set('sort', sortBy);
    setSearchParams(next);
  };

  // Compute catalog price bounds for placeholder hints
  const catalogPriceBounds = useMemo(() => {
    let min = Number.POSITIVE_INFINITY;
    let max = 0;
    for (const p of catalog) {
      if (p.min_price !== null) {
        if (p.min_price < min) min = p.min_price;
        if (p.min_price > max) max = p.min_price;
      }
    }
    return {
      min: Number.isFinite(min) ? Math.floor(min) : 0,
      max: max > 0 ? Math.ceil(max) : 200000,
    };
  }, [catalog]);

  // Filter & Sort catalog products
  const filteredAndSortedProducts = useMemo(() => {
    const selectedSubcats = activeFacetSelections.subcategory || [];
    const selectedStores = activeFacetSelections.store || [];
    const selectedBrands = activeFacetSelections.brand || [];
    const specKeys = Object.keys(activeFacetSelections).filter(
      (k) => !['subcategory', 'store', 'brand'].includes(k)
    );

    const filtered = catalog.filter((prod) => {
      // 1. In-Stock check
      if (inStockOnly && prod.in_stock_count <= 0) return false;

      // 2. Price bounds check
      if (minPriceVal !== null && !Number.isNaN(minPriceVal)) {
        if (prod.min_price === null || prod.min_price < minPriceVal) return false;
      }
      if (maxPriceVal !== null && !Number.isNaN(maxPriceVal)) {
        if (prod.min_price === null || prod.min_price > maxPriceVal) return false;
      }

      // 3. Subcategory check
      if (selectedSubcats.length > 0) {
        const prodOffers = offersByProduct.get(prod.id_part_1) || [];
        const subMatch =
          (prod.subcategory && selectedSubcats.includes(prod.subcategory)) ||
          prodOffers.some((o) => o.subcategory && selectedSubcats.includes(o.subcategory));
        if (!subMatch) return false;
      }

      // 4. Store check
      if (selectedStores.length > 0) {
        const hasStore = prod.stores_available.some((st) => selectedStores.includes(st));
        if (!hasStore) return false;
      }

      // 5. Brand check
      if (selectedBrands.length > 0) {
        const normBrand = normalizeBrandKey(prod.brand_name);
        const prodOffers = offersByProduct.get(prod.id_part_1) || [];
        const brandMatch =
          selectedBrands.includes(normBrand) ||
          prodOffers.some((o) => selectedBrands.includes(o.brand_std));
        if (!brandMatch) return false;
      }

      // 6. Dynamic hardware specs check (via offers)
      if (specKeys.length > 0) {
        const prodOffers = offersByProduct.get(prod.id_part_1) || [];
        if (prodOffers.length === 0) return false;

        // Require at least one offer (matching active store/stock constraints) or product-level offer match
        const matchesAllSpecs = specKeys.every((sk) => {
          const wantedVals = activeFacetSelections[sk];
          return prodOffers.some((o) => {
            if (inStockOnly && !o.is_in_stock) return false;
            if (selectedStores.length > 0 && !selectedStores.includes(o.store)) return false;
            const offerSpecVal = o.specs?.[sk];
            return offerSpecVal ? wantedVals.includes(offerSpecVal) : false;
          });
        });

        if (!matchesAllSpecs) return false;
      }

      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price_asc': {
          const pa = a.min_price ?? Number.POSITIVE_INFINITY;
          const pb = b.min_price ?? Number.POSITIVE_INFINITY;
          return pa - pb;
        }
        case 'price_desc': {
          const pa = a.min_price ?? -1;
          const pb = b.min_price ?? -1;
          return pb - pa;
        }
        case 'stores':
          return b.store_count - a.store_count || (b.offer_count - a.offer_count);
        case 'rating': {
          const ra = a.avg_rating ?? -1;
          const rb = b.avg_rating ?? -1;
          if (rb !== ra) return rb - ra;
          return (b.total_reviews || 0) - (a.total_reviews || 0);
        }
        case 'discount':
        default:
          return (
            b.best_discount_percent - a.best_discount_percent ||
            b.store_count - a.store_count
          );
      }
    });

    return filtered;
  }, [
    catalog,
    offersByProduct,
    activeFacetSelections,
    inStockOnly,
    minPriceVal,
    maxPriceVal,
    sortBy,
  ]);

  const activeFilterCount =
    Object.values(activeFacetSelections).reduce((acc, arr) => acc + arr.length, 0) +
    (inStockOnly ? 1 : 0) +
    (minPriceVal !== null ? 1 : 0) +
    (maxPriceVal !== null ? 1 : 0);

  const filterSidebarContent = (
    <div className="space-y-1">
      {/* Header + Clear All */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-obsidian-800">
        <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
          <Filter className="w-4 h-4 text-brand-500" />
          <span>{t('filters')}</span>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-brand-500 text-obsidian-950 font-extrabold tabular-price">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
          >
            {t('clearAll')}
          </button>
        )}
      </div>

      {/* In-Stock Toggle */}
      <div className="py-3.5 border-b border-slate-200/80 dark:border-obsidian-800 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {t('inStockOnly')}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={inStockOnly}
          onClick={toggleInStockOnly}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
            inStockOnly ? 'bg-deal-500' : 'bg-slate-300 dark:bg-obsidian-700'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
              inStockOnly
                ? 'translate-x-5 rtl:-translate-x-5'
                : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Price Min/Max Inputs */}
      <form
        onSubmit={applyPriceRange}
        className="py-3.5 border-b border-slate-200/80 dark:border-obsidian-800 space-y-2.5"
      >
        <div className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
          {t('priceRange')}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              {t('minPrice')}
            </label>
            <input
              type="number"
              dir="ltr"
              min={0}
              placeholder={formatNumber(catalogPriceBounds.min)}
              value={minPriceDraft}
              onChange={(e) => setMinPriceDraft(e.target.value)}
              className="dh-input text-xs py-1.5 px-2.5 tabular-price text-start"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              {t('maxPrice')}
            </label>
            <input
              type="number"
              dir="ltr"
              min={0}
              placeholder={formatNumber(catalogPriceBounds.max)}
              value={maxPriceDraft}
              onChange={(e) => setMaxPriceDraft(e.target.value)}
              className="dh-input text-xs py-1.5 px-2.5 tabular-price text-start"
            />
          </div>
        </div>
        <button type="submit" className="dh-btn-secondary w-full py-1.5 text-xs">
          {t('applyPrice')}
        </button>
      </form>

      {/* Dynamic Facets from facets.json */}
      {orderedFacetKeys.map((fk) => (
        <FacetGroupSection
          key={fk}
          facetKey={fk}
          items={categoryFacets[fk]}
          selectedValues={activeFacetSelections[fk] || []}
          onToggle={toggleFacetValue}
        />
      ))}
    </div>
  );

  return (
    <div className="dh-container py-6 sm:py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-4" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-600 dark:hover:text-brand-400">
          {t('home')}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">{categoryTitle}</span>
      </nav>

      {/* Page Heading & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-obsidian-700 flex items-center justify-center text-brand-600 dark:text-brand-400 shadow-xs">
            <CategoryIcon slug={slug} className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {categoryTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-price">
              {formatNumber(filteredAndSortedProducts.length)} {t('productsCount')}
              {categoryMeta ? ` • ${formatNumber(categoryMeta.offer_count)} ${t('offersCount')}` : ''}
            </p>
          </div>
        </div>

        {/* Mobile Filter Trigger + Sort Dropdown */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden dh-btn-secondary py-2 px-3 text-xs"
          >
            <SlidersHorizontal className="w-4 h-4 text-brand-500" />
            <span>{t('filters')}</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-brand-500 text-obsidian-950 font-bold tabular-price">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <label htmlFor="catalog-sort-select" className="hidden sm:inline text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {t('sortBy')}:
            </label>
            <select
              id="catalog-sort-select"
              value={sortBy}
              onChange={(e) => updateSort(e.target.value as CatalogSortKey)}
              className="dh-input py-2 text-xs sm:text-sm font-medium min-w-[165px]"
            >
              <option value="discount">{t('sortBestDiscount')}</option>
              <option value="price_asc">{t('sortLowestPrice')}</option>
              <option value="price_desc">{t('sortHighestPrice')}</option>
              <option value="stores">{t('sortMostStores')}</option>
              <option value="rating">{t('sortHighestRated')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Subcategory Quick Chips (only when category has subcategories) */}
      {subcategoryFacetItems.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">
          <button
            type="button"
            onClick={() => setSingleSubcategory(null)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              !activeFacetSelections.subcategory?.length
                ? 'bg-slate-900 text-white dark:bg-brand-500 dark:text-obsidian-950'
                : 'bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-obsidian-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-obsidian-800'
            }`}
          >
            {t('viewAllInCategory')} {categoryTitle}
          </button>
          {subcategoryFacetItems.map((sub) => {
            const active = activeFacetSelections.subcategory?.includes(sub.value);
            return (
              <button
                key={sub.value}
                type="button"
                onClick={() =>
                  setSingleSubcategory(active && activeFacetSelections.subcategory.length === 1 ? null : sub.value)
                }
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-brand-500 dark:text-obsidian-950'
                    : 'bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-obsidian-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-obsidian-800'
                }`}
              >
                {getSubcategoryLabel(sub.value, lang)} ({sub.products})
              </button>
            );
          })}
        </div>
      )}

      {/* Active Filter Chips Bar */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-5">
          {inStockOnly && (
            <button
              type="button"
              onClick={toggleInStockOnly}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-deal-50 text-deal-800 dark:bg-deal-500/20 dark:text-deal-300 border border-deal-200 dark:border-deal-500/30"
            >
              <span>{t('inStockOnly')}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {(minPriceVal !== null || maxPriceVal !== null) && (
            <button
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.delete('min_price');
                next.delete('max_price');
                setSearchParams(next);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-800 dark:bg-brand-500/15 dark:text-brand-300 border border-brand-200 dark:border-brand-500/30 tabular-price"
            >
              <span>
                {minPriceVal ?? 0} – {maxPriceVal ?? '∞'} {t('currency')}
              </span>
              <X className="w-3 h-3" />
            </button>
          )}
          {Object.entries(activeFacetSelections).map(([fk, vals]) =>
            vals.map((v) => (
              <button
                key={`${fk}-${v}`}
                type="button"
                onClick={() => toggleFacetValue(fk, v)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-200/80 dark:bg-obsidian-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300/80 dark:hover:bg-obsidian-700"
              >
                <span className="text-slate-500 dark:text-slate-400">{getFacetLabel(fk, lang)}:</span>
                <span className="font-semibold bidi-isolate">{formatSpecValue(fk, v, lang)}</span>
                <X className="w-3 h-3" />
              </button>
            ))
          )}
        </div>
      )}

      {/* Main Layout: Desktop Filter Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 dh-card p-4 sticky top-32 max-h-[calc(100vh-9rem)] overflow-y-auto">
          {filterSidebarContent}
        </aside>

        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="dh-card h-80 animate-pulse" />
              ))}
            </div>
          ) : filteredAndSortedProducts.length === 0 ? (
            <div className="dh-card p-10 text-center space-y-3">
              <SlidersHorizontal className="w-10 h-10 text-slate-400 mx-auto" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t('noFilteredProducts')}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {t('noFilteredProductsSub')}
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="dh-btn-primary mt-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t('resetFilters')}</span>
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredAndSortedProducts.slice(0, visibleCount).map((prod) => (
                  <CatalogProductCard key={prod.id_part_1} product={prod} />
                ))}
              </div>

              {visibleCount < filteredAndSortedProducts.length && (
                <div className="mt-8 flex flex-col items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-price">
                    {t('showingResults')} {Math.min(visibleCount, filteredAndSortedProducts.length)}{' '}
                    {t('ofResults')} {filteredAndSortedProducts.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="dh-btn-secondary px-6 py-2.5"
                  >
                    {t('loadMore')}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Collapsible Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[88vw] bg-white dark:bg-obsidian-900 h-full overflow-y-auto p-4 shadow-2xl border-s border-slate-200 dark:border-obsidian-700">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-obsidian-800">
              <span className="font-extrabold text-base text-slate-900 dark:text-white">
                {t('filters')}
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-obsidian-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebarContent}
          </div>
        </div>
      )}
    </div>
  );
};
