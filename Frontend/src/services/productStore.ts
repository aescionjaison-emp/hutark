import { ProductData, RobotVersion } from '../types';
import { PRODUCTS } from '../data/products';

const STORAGE_PREFIX = 'hutark_custom_product_';
const CUSTOM_LIST_KEY = 'hutark_custom_product_ids';
const CREATED_PRODUCTS_KEY = 'hutark_created_products';
const DELETED_PRODUCT_IDS_KEY = 'hutark_deleted_product_ids';
const SERIES_LIST_KEY = 'hutark_product_series';
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export const DEFAULT_SERIES_LIST = [
  'HUTARK A Series',
  'HUTARK X Series',
  'HUTARK G Series',
  'HUTARK D Series',
  'HUTARK C Series',
];

function readJsonMap<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Helper to get a product merged with any local or admin modifications
 */
export function getProductData(id: string): ProductData {
  const createdMap = readJsonMap<Record<string, ProductData>>(CREATED_PRODUCTS_KEY, {});
  const createdProduct =
    createdMap[id] ||
    Object.values(createdMap).find((p) => p.id.toLowerCase() === id.toLowerCase());
  const defaultProduct =
    createdProduct ||
    PRODUCTS[id] ||
    Object.values(PRODUCTS).find((p) => p.id.toLowerCase() === id.toLowerCase()) ||
    PRODUCTS['G2'];

  if (typeof window === 'undefined') {
    return defaultProduct;
  }

  try {
    const stored = localStorage.getItem(`${STORAGE_PREFIX}${defaultProduct.id}`);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        ...defaultProduct,
        ...parsed,
        customStyles: {
          ...defaultProduct.customStyles,
          ...(parsed.customStyles || {}),
        },
      };
    }
  } catch (err) {
    console.error('Error reading custom product from storage:', err);
  }

  return defaultProduct;
}

/**
 * Returns all active products (built-in + admin-created, excluding deleted)
 */
export function getAllProducts(): ProductData[] {
  if (typeof window === 'undefined') {
    return Object.values(PRODUCTS);
  }
  const deletedIds = new Set(readJsonMap<string[]>(DELETED_PRODUCT_IDS_KEY, []));
  const createdMap = readJsonMap<Record<string, ProductData>>(CREATED_PRODUCTS_KEY, {});
  const mergedMap: Record<string, ProductData> = {};

  Object.values(PRODUCTS).forEach((p) => {
    if (!deletedIds.has(p.id)) {
      mergedMap[p.id] = getProductData(p.id);
    }
  });
  Object.values(createdMap).forEach((p) => {
    if (!deletedIds.has(p.id)) {
      mergedMap[p.id] = getProductData(p.id);
    }
  });

  return Object.values(mergedMap);
}

/**
 * Create a brand-new product / robot model
 */
export async function createProduct(product: ProductData): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const createdMap = readJsonMap<Record<string, ProductData>>(CREATED_PRODUCTS_KEY, {});
    createdMap[product.id] = product;
    localStorage.setItem(CREATED_PRODUCTS_KEY, JSON.stringify(createdMap));

    const deletedIds = readJsonMap<string[]>(DELETED_PRODUCT_IDS_KEY, []).filter(
      (id) => id !== product.id
    );
    localStorage.setItem(DELETED_PRODUCT_IDS_KEY, JSON.stringify(deletedIds));

    if (product.series) {
      createSeries(product.series);
    }
    return await saveProductData(product);
  } catch (err) {
    console.error('Error creating product:', err);
    return false;
  }
}

/**
 * Safely delete a single product without affecting other products or its series
 */
export async function deleteProduct(id: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const createdMap = readJsonMap<Record<string, ProductData>>(CREATED_PRODUCTS_KEY, {});
    if (createdMap[id]) {
      delete createdMap[id];
      localStorage.setItem(CREATED_PRODUCTS_KEY, JSON.stringify(createdMap));
    }

    localStorage.removeItem(`${STORAGE_PREFIX}${id}`);

    const idsStr = localStorage.getItem(CUSTOM_LIST_KEY);
    if (idsStr) {
      const ids: string[] = JSON.parse(idsStr);
      localStorage.setItem(CUSTOM_LIST_KEY, JSON.stringify(ids.filter((i) => i !== id)));
    }

    if (PRODUCTS[id]) {
      const deletedIds = readJsonMap<string[]>(DELETED_PRODUCT_IDS_KEY, []);
      if (!deletedIds.includes(id)) {
        deletedIds.push(id);
        localStorage.setItem(DELETED_PRODUCT_IDS_KEY, JSON.stringify(deletedIds));
      }
    }

    window.dispatchEvent(new CustomEvent('hutark_product_updated', { detail: { all: true, deletedId: id } }));
    return true;
  } catch (err) {
    console.error('Error deleting product:', err);
    return false;
  }
}

export function getAllSeries(): string[] {
  if (typeof window === 'undefined') return DEFAULT_SERIES_LIST;
  const raw = localStorage.getItem(SERIES_LIST_KEY);
  if (raw !== null) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [...DEFAULT_SERIES_LIST];
}

export function saveSeriesList(series: string[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SERIES_LIST_KEY, JSON.stringify(series));
  window.dispatchEvent(new CustomEvent('hutark_product_updated', { detail: { all: true } }));
}

export function createSeries(name: string): string[] {
  const trimmed = name.trim();
  if (!trimmed) return getAllSeries();
  const current = getAllSeries();
  if (!current.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
    const next = [...current, trimmed];
    saveSeriesList(next);
    return next;
  }
  return current;
}

export function deleteSeries(
  name: string,
  reassignTo?: string
): { series: string[]; reassignedCount: number } {
  const current = getAllSeries();
  const nextSeries = current.filter((s) => s !== name);
  let reassignedCount = 0;
  if (reassignTo && reassignTo !== name) {
    const affected = getAllProducts().filter((p) => p.series === name);
    affected.forEach((p) => {
      saveProductData({ ...p, series: reassignTo });
      reassignedCount += 1;
    });
  }
  saveSeriesList(nextSeries);
  return { series: nextSeries, reassignedCount };
}

/**
 * Returns published versions for a single robot model, ordered by `order`
 */
export function getPublishedVersions(product: ProductData): RobotVersion[] {
  const list = (product.versions || []).filter((v) => v.published !== false);
  return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/**
 * Resolves the active version from a URL query param or the product's default version
 */
export function resolveActiveVersion(
  product: ProductData,
  requestedVersionId?: string | null
): RobotVersion | null {
  const published = getPublishedVersions(product);
  if (published.length === 0) return null;
  if (requestedVersionId) {
    const matched = published.find(
      (v) => v.id.toLowerCase() === requestedVersionId.trim().toLowerCase()
    );
    if (matched) return matched;
  }
  return published.find((v) => v.isDefault) || published[0] || null;
}

/**
 * Merges a selected RobotVersion onto the base robot model without altering its model ID
 */
export function applyVersionToProduct(
  baseProduct: ProductData,
  version?: RobotVersion | null
): ProductData {
  if (!version) return baseProduct;
  return {
    ...baseProduct,
    name: version.name || baseProduct.name,
    price: version.price !== undefined && version.price !== '' ? version.price : baseProduct.price,
    tagline: version.tagline || baseProduct.tagline,
    heroSubtitle: version.heroSubtitle || baseProduct.heroSubtitle,
    overview: version.overview || baseProduct.overview,
    heroImg: version.heroImg || baseProduct.heroImg,
    heroVideo: version.heroVideo || baseProduct.heroVideo,
    gallery: version.gallery && version.gallery.length > 0 ? version.gallery : baseProduct.gallery,
    specs: version.specs && version.specs.length > 0 ? version.specs : baseProduct.specs,
    specRows: version.specRows && version.specRows.length > 0 ? version.specRows : baseProduct.specRows,
    features: version.features && version.features.length > 0 ? version.features : baseProduct.features,
    packingList:
      version.packingList && version.packingList.length > 0
        ? version.packingList
        : baseProduct.packingList,
    buyButtonConfig: version.buyButtonConfig
      ? { ...(baseProduct.buyButtonConfig || {}), ...version.buyButtonConfig }
      : baseProduct.buyButtonConfig,
  };
}

/**
 * Save customized product data
 */
export async function saveProductData(product: ProductData): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  try {
    // 1. Save to localStorage for instant local reactivity & offline persistence
    localStorage.setItem(`${STORAGE_PREFIX}${product.id}`, JSON.stringify(product));
    
    // Maintain list of customized IDs
    const idsStr = localStorage.getItem(CUSTOM_LIST_KEY);
    const ids: string[] = idsStr ? JSON.parse(idsStr) : [];
    if (!ids.includes(product.id)) {
      ids.push(product.id);
      localStorage.setItem(CUSTOM_LIST_KEY, JSON.stringify(ids));
    }

    // 2. Dispatch custom browser event for live reactive rerendering without full reload
    window.dispatchEvent(new CustomEvent('hutark_product_updated', { detail: { id: product.id, product } }));

    // 3. Sync to Backend REST API asynchronously if accessible
    try {
      fetch(`${BACKEND_URL}/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      }).catch(() => {
        // Fallback silently if backend offline
      });
    } catch {
      // Backend sync optional
    }

    return true;
  } catch (err) {
    console.error('Error saving product data:', err);
    return false;
  }
}

/**
 * Reset a product to its reference defaults
 */
export function resetProductData(id: string): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const defaultProduct = PRODUCTS[id] || Object.values(PRODUCTS).find(p => p.id.toLowerCase() === id.toLowerCase());
    const targetId = defaultProduct ? defaultProduct.id : id;

    localStorage.removeItem(`${STORAGE_PREFIX}${targetId}`);

    const idsStr = localStorage.getItem(CUSTOM_LIST_KEY);
    if (idsStr) {
      const ids: string[] = JSON.parse(idsStr);
      const updated = ids.filter(i => i !== targetId);
      localStorage.setItem(CUSTOM_LIST_KEY, JSON.stringify(updated));
    }

    window.dispatchEvent(new CustomEvent('hutark_product_updated', { detail: { id: targetId, product: defaultProduct || PRODUCTS['G2'] } }));
    return true;
  } catch (err) {
    console.error('Error resetting product data:', err);
    return false;
  }
}

/**
 * Check if a product has been customized by an admin
 */
export function isProductCustomized(id: string): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem(`${STORAGE_PREFIX}${id}`);
}

/**
 * Export all customizations as JSON string
 */
export function exportAllCustomizations(): string {
  if (typeof window === 'undefined') return '{}';
  const customMap: Record<string, any> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      const id = key.replace(STORAGE_PREFIX, '');
      try {
        customMap[id] = JSON.parse(localStorage.getItem(key) || '{}');
      } catch {}
    }
  }
  return JSON.stringify(customMap, null, 2);
}

/**
 * Import customizations from JSON string
 */
export function importCustomizations(jsonStr: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const data = JSON.parse(jsonStr);
    for (const [id, prod] of Object.entries(data)) {
      localStorage.setItem(`${STORAGE_PREFIX}${id}`, JSON.stringify(prod));
    }
    window.dispatchEvent(new CustomEvent('hutark_product_updated', { detail: { all: true } }));
    return true;
  } catch {
    return false;
  }
}
