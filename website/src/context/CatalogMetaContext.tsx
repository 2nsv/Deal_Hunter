import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CATEGORY_ORDER } from '../i18n/translations';
import { fetchFacets, fetchMeta } from '../services/dataService';
import type { CategoryMeta, FacetsData, MetaData } from '../types/data';

interface CatalogMetaContextValue {
  meta: MetaData | null;
  facets: FacetsData;
  orderedCategories: CategoryMeta[];
  loading: boolean;
}

const CatalogMetaContext = createContext<CatalogMetaContextValue>({
  meta: null,
  facets: {},
  orderedCategories: [],
  loading: true,
});

export const CatalogMetaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [meta, setMeta] = useState<MetaData | null>(null);
  const [facets, setFacets] = useState<FacetsData>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([fetchMeta(), fetchFacets()])
      .then(([metaData, facetsData]) => {
        if (!active) return;
        setMeta(metaData);
        setFacets(facetsData);
      })
      .catch((err) => {
        console.error('Failed to load initial catalog metadata:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const orderedCategories = useMemo<CategoryMeta[]>(() => {
    if (!meta?.categories) return [];
    const bySlug = new Map(meta.categories.map((c) => [c.slug, c]));
    const ordered: CategoryMeta[] = [];

    for (const slug of CATEGORY_ORDER) {
      const found = bySlug.get(slug);
      if (found) {
        ordered.push(found);
        bySlug.delete(slug);
      }
    }
    // Include any additional categories dynamically added to meta.json
    for (const remaining of bySlug.values()) {
      ordered.push(remaining);
    }
    return ordered;
  }, [meta]);

  return (
    <CatalogMetaContext.Provider value={{ meta, facets, orderedCategories, loading }}>
      {children}
    </CatalogMetaContext.Provider>
  );
};

export function useCatalogMeta(): CatalogMetaContextValue {
  return useContext(CatalogMetaContext);
}
