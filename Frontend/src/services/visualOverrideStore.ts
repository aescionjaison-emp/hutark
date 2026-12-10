'use client';

import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { app } from '../lib/firebase';
import type { StudioComponent } from './studioStore';

export interface ElementStyleOverride {
  backgroundColor?: string;
  backgroundGradient?: string;
  backgroundImage?: string;
  overlayOpacity?: number;
  blur?: number;
  color?: string;
  fontSize?: number;
  fontWeight?: number;
  textAlign?: 'left' | 'center' | 'right';
  padding?: number;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  opacity?: number;
  width?: string;
  height?: string;
  x?: number;
  y?: number;
  scale?: number;
  zIndex?: number;
  hidden?: boolean;
}

export interface ElementOverride {
  id: string;
  label?: string;
  tagName?: string;
  text?: string;
  href?: string;
  mediaType?: 'image' | 'video';
  mediaUrl?: string;
  objectFit?: 'cover' | 'contain';
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  style?: ElementStyleOverride;
  responsive?: {
    tablet?: Partial<ElementStyleOverride>;
    mobile?: Partial<ElementStyleOverride>;
  };
}

export interface InsertedElement {
  id: string;
  anchorId: string;
  position: 'before' | 'after' | 'inside';
  component: StudioComponent;
}

export interface PageOverrides {
  elements: Record<string, ElementOverride>;
  inserted: InsertedElement[];
}

export interface VisualVersionSnapshot {
  id: string;
  versionNumber: number;
  summary: string;
  createdAt: string;
  published: Record<string, PageOverrides>;
}

export interface VisualOverrideState {
  draft: Record<string, PageOverrides>;
  savedDraft?: Record<string, PageOverrides>;
  published: Record<string, PageOverrides>;
  versions: VisualVersionSnapshot[];
  updatedAt?: string;
}

const STORAGE_KEY = 'hutark_visual_overrides_v1';
const CHANGE_EVENT = 'hutark_visual_overrides_changed';
const IDB_NAME = 'hutark_visual_db';
const IDB_STORE = 'state';

function normalizeRoute(route: string): string {
  if (!route) return '/';
  const clean = route.split('?')[0].split('#')[0].trim();
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean || '/';
}

const EMPTY_STATE: VisualOverrideState = {
  draft: {},
  published: {},
  versions: [],
};

let memoryCache: VisualOverrideState | null = null;

function saveToIdb(next: VisualOverrideState) {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return;
  try {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(next, STORAGE_KEY);
    };
  } catch {
    // ignore IndexedDB errors in restricted environments
  }
}

async function loadFromIdb(): Promise<VisualOverrideState | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return null;
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(IDB_STORE, 'readonly');
        const getReq = tx.objectStore(IDB_STORE).get(STORAGE_KEY);
        getReq.onsuccess = () => resolve((getReq.result as VisualOverrideState) || null);
        getReq.onerror = () => resolve(null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readStore(): VisualOverrideState {
  if (typeof window === 'undefined') return EMPTY_STATE;
  if (memoryCache) return memoryCache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<VisualOverrideState>;
    const normalized: VisualOverrideState = {
      draft: parsed.draft || {},
      savedDraft: parsed.savedDraft,
      published: parsed.published || {},
      versions: Array.isArray(parsed.versions) ? parsed.versions : [],
    };
    memoryCache = normalized;
    return normalized;
  } catch {
    return EMPTY_STATE;
  }
}

function writeStore(next: VisualOverrideState) {
  if (typeof window === 'undefined') return;
  memoryCache = next;
  saveToIdb(next);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // QuotaExceededError: try without old version snapshots in localStorage
    try {
      const compact: VisualOverrideState = {
        draft: next.draft,
        savedDraft: next.savedDraft,
        published: next.published,
        versions: [],
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Full state remains safely persisted in memoryCache + IndexedDB
    }
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: next }));
}

export const visualOverrideStore = {
  normalizeRoute,

  getState(): VisualOverrideState {
    return readStore();
  },

  async hydrate(): Promise<VisualOverrideState> {
    const idb = await loadFromIdb();
    let next: VisualOverrideState = idb
      ? {
          draft: idb.draft || {},
          savedDraft: idb.savedDraft,
          published: idb.published || {},
          versions: Array.isArray(idb.versions) ? idb.versions : [],
        }
      : readStore();

    try {
      if (typeof window !== 'undefined') {
        const db = getFirestore(app);
        const snap = await getDoc(doc(db, 'site_config', 'visual_overrides'));
        if (snap.exists()) {
          const data = snap.data() as {
            published?: Record<string, PageOverrides>;
            updatedAt?: string;
          };
          if (data?.published && Object.keys(data.published).length > 0) {
            const remoteTime = data.updatedAt ? Date.parse(data.updatedAt) : 0;
            const localTime = next.updatedAt ? Date.parse(next.updatedAt) : 0;
            const useRemote =
              Object.keys(next.published).length === 0 || remoteTime >= localTime;
            next = {
              ...next,
              published: useRemote
                ? { ...next.published, ...data.published }
                : { ...data.published, ...next.published },
              updatedAt: useRemote ? data.updatedAt || next.updatedAt : next.updatedAt,
            };
          }
        }
      }
    } catch {
      // Offline or Firestore rules fallback — IndexedDB / localStorage remains intact
    }

    memoryCache = next;
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: memoryCache }));
    return memoryCache;
  },

  saveDraft(next: VisualOverrideState): VisualOverrideState {
    const withCheckpoint: VisualOverrideState = {
      ...next,
      savedDraft: JSON.parse(JSON.stringify(next.draft || {})),
    };
    writeStore(withCheckpoint);
    return withCheckpoint;
  },

  syncFromMemory(next: VisualOverrideState): VisualOverrideState {
    const existing = memoryCache || readStore();
    const merged: VisualOverrideState = {
      ...next,
      savedDraft: next.savedDraft ?? existing.savedDraft,
    };
    writeStore(merged);
    return merged;
  },

  async publishToFirestore(state: VisualOverrideState): Promise<boolean> {
    try {
      if (typeof window === 'undefined') return false;
      const db = getFirestore(app);
      await setDoc(
        doc(db, 'site_config', 'visual_overrides'),
        {
          published: state.published,
          updatedAt: state.updatedAt || new Date().toISOString(),
        },
        { merge: true }
      );
      return true;
    } catch {
      return false;
    }
  },

  getPageOverrides(route: string, useDraft: boolean): PageOverrides {
    const key = normalizeRoute(route);
    const state = readStore();
    const source = useDraft ? state.draft : state.published;
    return source[key] || { elements: {}, inserted: [] };
  },

  upsertElementOverride(
    route: string,
    elementId: string,
    patch: Partial<ElementOverride>
  ): VisualOverrideState {
    const key = normalizeRoute(route);
    const state = readStore();
    const page = state.draft[key] || { elements: {}, inserted: [] };
    const prevEl = page.elements[elementId] || { id: elementId };
    const merged: ElementOverride = {
      ...prevEl,
      ...patch,
      id: elementId,
      style: {
        ...(prevEl.style || {}),
        ...(patch.style || {}),
      },
      responsive: {
        ...(prevEl.responsive || {}),
        ...(patch.responsive || {}),
      },
    };
    const nextElements: Record<string, ElementOverride> = {
      ...page.elements,
      [elementId]: merged,
    };

    if (patch.mediaUrl !== undefined || patch.mediaType !== undefined) {
      const thumbMatch = elementId.match(/^product-hero-thumb-(\d+)$/);
      const heroMatch = elementId.match(/^product-hero-img-(\d+)$/);
      const mirrorId = thumbMatch
        ? `product-hero-img-${thumbMatch[1]}`
        : heroMatch
          ? `product-hero-thumb-${heroMatch[1]}`
          : null;
      if (mirrorId) {
        const prevMirror = page.elements[mirrorId] || { id: mirrorId };
        nextElements[mirrorId] = {
          ...prevMirror,
          id: mirrorId,
          ...(patch.mediaUrl !== undefined ? { mediaUrl: patch.mediaUrl } : {}),
          ...(patch.mediaType !== undefined ? { mediaType: patch.mediaType } : {}),
        };
      }
    }

    const next: VisualOverrideState = {
      ...state,
      draft: {
        ...state.draft,
        [key]: {
          ...page,
          elements: nextElements,
        },
      },
    };
    writeStore(next);
    return next;
  },

  resetElementOverride(route: string, elementId: string): VisualOverrideState {
    const key = normalizeRoute(route);
    const state = readStore();
    const page = state.draft[key];
    if (!page) return state;
    const nextElements = { ...page.elements };
    delete nextElements[elementId];
    const thumbMatch = elementId.match(/^product-hero-thumb-(\d+)$/);
    const heroMatch = elementId.match(/^product-hero-img-(\d+)$/);
    const mirrorId = thumbMatch
      ? `product-hero-img-${thumbMatch[1]}`
      : heroMatch
        ? `product-hero-thumb-${heroMatch[1]}`
        : null;
    if (mirrorId) {
      delete nextElements[mirrorId];
    }
    const next: VisualOverrideState = {
      ...state,
      draft: {
        ...state.draft,
        [key]: {
          ...page,
          elements: nextElements,
        },
      },
    };
    writeStore(next);
    return next;
  },

  resetPage(route: string): VisualOverrideState {
    const key = normalizeRoute(route);
    const state = readStore();
    const nextDraft = { ...state.draft };
    const savedForPage = state.savedDraft?.[key] || state.published?.[key];
    if (savedForPage) {
      nextDraft[key] = JSON.parse(JSON.stringify(savedForPage));
    } else {
      delete nextDraft[key];
    }
    const next: VisualOverrideState = {
      ...state,
      draft: nextDraft,
    };
    writeStore(next);
    return next;
  },

  addInsertedElement(
    route: string,
    item: InsertedElement
  ): VisualOverrideState {
    const key = normalizeRoute(route);
    const state = readStore();
    const page = state.draft[key] || { elements: {}, inserted: [] };
    const next: VisualOverrideState = {
      ...state,
      draft: {
        ...state.draft,
        [key]: {
          ...page,
          inserted: [...page.inserted, item],
        },
      },
    };
    writeStore(next);
    return next;
  },

  removeInsertedElement(route: string, insertedId: string): VisualOverrideState {
    const key = normalizeRoute(route);
    const state = readStore();
    const page = state.draft[key];
    if (!page) return state;
    const next: VisualOverrideState = {
      ...state,
      draft: {
        ...state.draft,
        [key]: {
          ...page,
          inserted: page.inserted.filter((i) => i.id !== insertedId),
        },
      },
    };
    writeStore(next);
    return next;
  },

  publishAll(
    summary = 'Published visual edits',
    overrideSource?: VisualOverrideState
  ): VisualOverrideState {
    const state = overrideSource || readStore();
    const publishedClone: Record<string, PageOverrides> = JSON.parse(
      JSON.stringify(state.draft)
    );
    const snapshot: VisualVersionSnapshot = {
      id: `v-${Date.now().toString(36)}`,
      versionNumber: (state.versions[0]?.versionNumber || 0) + 1,
      summary,
      createdAt: new Date().toISOString(),
      published: JSON.parse(JSON.stringify(publishedClone)),
    };
    const next: VisualOverrideState = {
      ...state,
      savedDraft: JSON.parse(JSON.stringify(publishedClone)),
      published: publishedClone,
      versions: [snapshot, ...state.versions].slice(0, 30),
      updatedAt: snapshot.createdAt,
    };
    writeStore(next);
    try {
      if (typeof window !== 'undefined') {
        const db = getFirestore(app);
        setDoc(
          doc(db, 'site_config', 'visual_overrides'),
          {
            published: publishedClone,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        ).catch(() => {});
      }
    } catch {
      // Local persistence already succeeded
    }
    return next;
  },

  restoreVersion(versionId: string): VisualOverrideState {
    const state = readStore();
    const found = state.versions.find((v) => v.id === versionId);
    if (!found) return state;
    const next: VisualOverrideState = {
      ...state,
      draft: JSON.parse(JSON.stringify(found.published)),
    };
    writeStore(next);
    return next;
  },

  subscribe(callback: (state: VisualOverrideState) => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const onCustom = () => callback(readStore());
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) callback(readStore());
    };
    window.addEventListener(CHANGE_EVENT, onCustom);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onCustom);
      window.removeEventListener('storage', onStorage);
    };
  },
};
