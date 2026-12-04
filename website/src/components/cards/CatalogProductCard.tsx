import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Store } from 'lucide-react';
import type { CatalogProduct } from '../../types/data';
import { usePreferences } from '../../context/PreferencesContext';
import { cleanProductText, formatPrice, getSubcategoryLabel } from '../../utils/formatters';
import { ProductImage } from '../common/ProductImage';
import { StoreBadge } from '../common/StoreBadge';

interface CatalogProductCardProps {
  product: CatalogProduct;
}

export const CatalogProductCard: React.FC<CatalogProductCardProps> = ({ product }) => {
  const { lang, t } = usePreferences();
  const hasDiscount = product.best_discount_percent >= 1;
  const hasPrice = product.min_price !== null && product.min_price !== undefined;

  return (
    <Link
      to={`/product/${product.category_slug}/${encodeURIComponent(product.id_part_1)}`}
      className="dh-card-interactive group flex flex-col overflow-hidden p-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      {/* Image & Top Badges */}
      <div className="relative mb-3">
        <ProductImage
          src={product.hero_image}
          alt={`${product.brand_name} ${product.model_name}`}
          categorySlug={product.category_slug}
          className="h-44 w-full border border-slate-100 dark:border-obsidian-700/60"
          imgClassName="group-hover:scale-105"
        />

        {/* Discount Badge */}
        {hasDiscount && (
          <span className="absolute top-2 start-2 px-2 py-0.5 rounded-md text-xs font-bold bg-deal-600 text-white shadow-sm tabular-price">
            -{Math.round(product.best_discount_percent)}%
          </span>
        )}

        {/* Store Count Pill */}
        <span className="absolute top-2 end-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-900/85 text-white backdrop-blur-sm">
          <Store className="w-3 h-3 text-brand-400" />
          <span className="tabular-price">{product.store_count}</span>
          <span>{product.store_count === 1 ? t('storeSingular') : t('storePlural')}</span>
        </span>
      </div>

      {/* Brand + Rating Row */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <span
          dir="auto"
          className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400 truncate bidi-isolate"
        >
          {product.brand_name}
        </span>

        {product.avg_rating !== null && product.avg_rating > 0 && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 shrink-0 tabular-price">
            <Star className="w-3.5 h-3.5 fill-brand-400 text-brand-400" />
            <span>{product.avg_rating.toFixed(1)}</span>
            {product.total_reviews ? (
              <span className="text-slate-400 dark:text-slate-500 text-[11px]">
                ({product.total_reviews})
              </span>
            ) : null}
          </span>
        )}
      </div>

      {/* Model Title */}
      <h3
        dir="auto"
        className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 min-h-[2.5rem] leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors bidi-isolate text-start"
      >
        {cleanProductText(product.model_name)}
      </h3>

      {/* Subcategory chip if present */}
      {product.subcategory && (
        <div className="mt-1.5">
          <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-obsidian-800 text-slate-600 dark:text-slate-400">
            {getSubcategoryLabel(product.subcategory, lang)}
          </span>
        </div>
      )}

      {/* Store Pills */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1">
        {product.stores_available.slice(0, 3).map((st) => (
          <StoreBadge key={st} store={st} size="xs" />
        ))}
        {product.stores_available.length > 3 && (
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1">
            +{product.stores_available.length - 3}
          </span>
        )}
      </div>

      {/* Price Footer */}
      <div className="mt-auto pt-3 border-t border-slate-100 dark:border-obsidian-800 flex items-end justify-between gap-2">
        {hasPrice ? (
          <div>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
              {t('fromPrice')}
            </span>
            <span className="text-base font-bold text-slate-900 dark:text-white font-mono tabular-price">
              {formatPrice(product.min_price, lang)}
            </span>
          </div>
        ) : (
          <span className="text-xs font-medium text-slate-400 dark:text-slate-500 py-1">
            {t('priceUnavailable')}
          </span>
        )}

        <span
          className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
            product.in_stock_count > 0
              ? 'bg-deal-50 text-deal-700 dark:bg-deal-500/15 dark:text-deal-400'
              : 'bg-slate-100 text-slate-500 dark:bg-obsidian-800 dark:text-slate-400'
          }`}
        >
          {product.in_stock_count > 0 ? t('inStock') : t('outOfStock')}
        </span>
      </div>
    </Link>
  );
};
