import React, { useState } from 'react';
import { CategoryIcon } from './CategoryIcon';

interface ProductImageProps {
  src: string | null | undefined;
  alt: string;
  categorySlug?: string;
  className?: string;
  imgClassName?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  categorySlug = 'mobile_phones',
  className = '',
  imgClassName = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 dark:bg-obsidian-800 text-slate-400 dark:text-slate-500 select-none ${className}`}
        aria-label={alt}
      >
        <CategoryIcon slug={categorySlug} className="w-10 h-10 opacity-60 mb-1.5" />
        <span className="text-[11px] font-medium px-2 text-center line-clamp-1 opacity-75 bidi-isolate">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center bg-white rounded-lg overflow-hidden p-3 ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setHasError(true)}
        className={`max-h-full max-w-full object-contain transition-transform duration-300 ${imgClassName}`}
      />
    </div>
  );
};
