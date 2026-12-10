'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Monitor,
  Laptop,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  Save,
  Rocket,
  Eye,
  History,
  RotateCcw,
  Layers,
  Plus,
  Image as ImageIcon,
  FileText,
  Cpu,
  Sliders,
  CheckCircle2,
  Upload,
  X,
  Trash2,
  MousePointer,
  Hand,
  RefreshCw,
} from 'lucide-react';
import { PRODUCTS } from '@/data/products';
import type { ProductData } from '@/types';
import { siteContentStore } from '@/services/siteContentStore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '@/lib/firebase';
import {
  getAllProducts,
  createProduct,
  deleteProduct,
  getAllSeries,
  saveProductData,
} from '@/services/productStore';
import AdminProductEditorDrawer from '@/components/products/AdminProductEditorDrawer';
import {
  visualOverrideStore,
  type VisualOverrideState,
  type ElementOverride,
} from '@/services/visualOverrideStore';
import { studioStore, type StudioMediaAsset } from '@/services/studioStore';
import type { PageTreeNode } from './VisualEditorBridge';

type ViewportMode = 'desktop' | 'laptop' | 'tablet' | 'mobile';
type LeftTab = 'pages' | 'layers' | 'add' | 'media';
type RightTab = 'content' | 'media' | 'style' | 'position' | 'device';

interface SelectedElementInfo {
  id: string;
  label: string;
  tagName: string;
  isMedia: boolean;
  mediaType?: 'image' | 'video';
  mediaUrl?: string;
  text?: string;
  href?: string;
  computedStyle: {
    color: string;
    backgroundColor: string;
    fontSize: number;
    fontWeight: number;
    textAlign: string;
    borderRadius: number;
    padding: number;
    opacity: number;
  };
}

const EXISTING_PAGES = [
  { label: 'Home Page', route: '/' },
  { label: 'About Us', route: '/about' },
  { label: 'Products Fleet', route: '/products' },
  { label: 'R & D', route: '/rd' },
  { label: 'Technology', route: '/technology' },
  { label: 'Contact Us', route: '/contact' },
  { label: 'News & Events', route: '/news' },
];

const VIEWPORT_WIDTHS: Record<ViewportMode, string> = {
  desktop: '100%',
  laptop: '1200px',
  tablet: '768px',
  mobile: '390px',
};

interface LiveVisualEditorProps {
  initialRoute?: string;
}

export function LiveVisualEditor({ initialRoute = '/' }: LiveVisualEditorProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [activeRoute, setActiveRoute] = useState(initialRoute);
  const [iframeTargetRoute, setIframeTargetRoute] = useState(initialRoute);
  const [iframeNonce, setIframeNonce] = useState<number>(() => Date.now());
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [leftTab, setLeftTab] = useState<LeftTab>('pages');
  const [rightTab, setRightTab] = useState<RightTab>('content');
  const [overrideState, setOverrideState] = useState<VisualOverrideState>(() =>
    visualOverrideStore.getState()
  );
  const [pageTree, setPageTree] = useState<PageTreeNode[]>([]);
  const [selectedEl, setSelectedEl] = useState<SelectedElementInfo | null>(null);
  const [undoStack, setUndoStack] = useState<VisualOverrideState[]>([]);
  const [redoStack, setRedoStack] = useState<VisualOverrideState[]>([]);
  const [mediaAssets, setMediaAssets] = useState<StudioMediaAsset[]>(
    () => studioStore.getState().mediaLibrary
  );
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaType, setNewMediaType] = useState<'image' | 'video'>('image');
  const [showHistory, setShowHistory] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [interactMode, setInteractMode] = useState(false);
  const [mediaDropActive, setMediaDropActive] = useState(false);
  const [layerFilter, setLayerFilter] = useState<
    'all' | 'media' | 'text' | 'buttons'
  >('all');

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const [liveProducts, setLiveProducts] = useState(() =>
    Object.values(PRODUCTS)
  );
  const [versionsDrawerProduct, setVersionsDrawerProduct] = useState<ProductData | null>(null);

  const activeProductForRoute = liveProducts.find((prod) => {
    const prodRoute = PRODUCTS[prod.id]
      ? `/products/${prod.id}`
      : `/products?model=${encodeURIComponent(prod.id)}`;
    return (
      activeRoute === prodRoute ||
      activeRoute.startsWith(`${prodRoute}?`) ||
      activeRoute.startsWith(`${prodRoute}&`)
    );
  }) || null;

  useEffect(() => {
    setLiveProducts(getAllProducts());
    const onProductUpdated = (e: Event) => {
      setLiveProducts(getAllProducts());
      const detail = (e as CustomEvent)?.detail;
      if (detail?.product) {
        iframeRef.current?.contentWindow?.postMessage(
          { type: 'HUTARK_PRODUCT_SYNC', product: detail.product },
          window.location.origin
        );
      }
    };
    window.addEventListener('hutark_product_updated', onProductUpdated);
    visualOverrideStore.hydrate().then((hydrated) => setOverrideState(hydrated));
    const unsub1 = visualOverrideStore.subscribe((next) => setOverrideState(next));
    const unsub2 = studioStore.subscribe((st) => setMediaAssets(st.mediaLibrary));
    return () => {
      window.removeEventListener('hutark_product_updated', onProductUpdated);
      unsub1();
      unsub2();
    };
  }, []);

  // Listen to messages from VisualEditorBridge inside the iframe
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'HUTARK_PAGE_TREE' && Array.isArray(data.tree)) {
        setPageTree(data.tree);
      } else if (data.type === 'HUTARK_ELEMENT_SELECTED' && data.element) {
        setSelectedEl(data.element as SelectedElementInfo);
        if (data.element.isMedia) {
          setRightTab('media');
        } else {
          setRightTab((prev) => (prev === 'media' ? 'content' : prev));
        }
      } else if (data.type === 'HUTARK_ROUTE_CHANGED' && typeof data.route === 'string') {
        setActiveRoute(data.route);
        setSelectedEl(null);
      } else if (data.type === 'HUTARK_DRAFT_UPDATED') {
        if (data.state) {
          visualOverrideStore.syncFromMemory(data.state);
          setOverrideState(data.state);
        } else {
          visualOverrideStore.hydrate().then((hydrated) => {
            setOverrideState(hydrated);
          });
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const refreshIframeOverrides = useCallback((explicitState?: VisualOverrideState) => {
    iframeRef.current?.contentWindow?.postMessage(
      {
        type: 'HUTARK_REFRESH_OVERRIDES',
        state: explicitState || visualOverrideStore.getState(),
      },
      window.location.origin
    );
  }, []);

  const applyElementPatch = (patch: Partial<ElementOverride>) => {
    if (!selectedEl) return;
    setUndoStack((u) => [...u.slice(-24), overrideState]);
    setRedoStack([]);
    const next = visualOverrideStore.upsertElementOverride(
      activeRoute,
      selectedEl.id,
      patch
    );
    setOverrideState(next);
    refreshIframeOverrides();
  };

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, overrideState]);
    visualOverrideStore.saveDraft(prev);
    refreshIframeOverrides();
    notify('Undid change');
  }, [undoStack, overrideState, refreshIframeOverrides, notify]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, overrideState]);
    visualOverrideStore.saveDraft(next);
    refreshIframeOverrides();
    notify('Redid change');
  }, [redoStack, overrideState, refreshIframeOverrides, notify]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const currentPageOverrides =
    overrideState.draft[visualOverrideStore.normalizeRoute(activeRoute)] || {
      elements: {},
      inserted: [],
    };
  const currentOverride: ElementOverride | undefined = selectedEl
    ? currentPageOverrides.elements[selectedEl.id]
    : undefined;

  const insertNewComponent = (
    type: 'heading' | 'subheading' | 'paragraph' | 'button' | 'media' | 'card',
    mediaType: 'image' | 'video' = 'image'
  ) => {
    const anchorId =
      selectedEl?.id ||
      pageTree.find((n) => n.tagName === 'section')?.id ||
      pageTree[0]?.id;
    if (!anchorId) {
      notify('Wait for page to finish loading');
      return;
    }
    const id = `ins-${Date.now().toString(36)}`;
    visualOverrideStore.addInsertedElement(activeRoute, {
      id,
      anchorId,
      position: 'after',
      component: {
        id,
        type,
        name: type,
        content: {
          text:
            type === 'heading'
              ? 'New Section Heading'
              : type === 'subheading'
                ? 'New Subheading'
                : type === 'paragraph'
                  ? 'New paragraph added visually to this existing HUTARK page.'
                  : type === 'card'
                    ? 'New Feature Card'
                    : undefined,
          subtext:
            type === 'card'
              ? 'Describe this capability or specification.'
              : undefined,
          buttonLabel: type === 'button' ? 'Learn More' : undefined,
          buttonHref: type === 'button' ? '/contact' : undefined,
          mediaType: type === 'media' ? mediaType : undefined,
          mediaUrl:
            type === 'media'
              ? mediaType === 'video'
                ? '/static/index/en/video/index2/index2_One-v1.mp4'
                : '/uploads/images/20241230/1968be56db5f4f93c2d514a82df24944.png'
              : undefined,
          objectFit: 'cover',
        },
        style: {
          fontSize: type === 'heading' ? 32 : 16,
          fontWeight: type === 'heading' ? 700 : 400,
          borderRadius: 16,
        },
      },
    });
    refreshIframeOverrides();
    notify(`Added ${type} to ${activeRoute}`);
  };

  const handleUploadLocalMedia = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const isVideo = file.type.startsWith('video/');
      const reader = new FileReader();
      reader.onload = () => {
        const url = typeof reader.result === 'string' ? reader.result : '';
        if (!url) return;
        const asset: StudioMediaAsset = {
          id: `media-${Date.now().toString(36)}`,
          name: file.name,
          url,
          type: isVideo ? 'video' : 'image',
          folder: 'Uploads',
          uploadedAt: new Date().toISOString(),
        };
        const st = studioStore.getState();
        studioStore.saveDraftState({
          ...st,
          mediaLibrary: [asset, ...st.mediaLibrary],
        });
        if (selectedEl) {
          applyElementPatch({
            mediaType: asset.type,
            mediaUrl: asset.url,
          });
        }
        notify(`Uploaded ${file.name}`);
      };
      reader.readAsDataURL(file);
    });
  };

  const iframeSrc = `${iframeTargetRoute}${
    iframeTargetRoute.includes('?') ? '&' : '?'
  }${isPreviewMode ? 'hutark_visual_preview=1' : 'hutark_visual_edit=1'}&_v=${iframeNonce}`;

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-950 text-slate-100">
      {/* Top Toolbar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-3">
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin"
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Manual Admin
          </Link>
          <div className="hidden items-center gap-2 sm:flex">
            <div className="relative h-6 w-5">
              <Image
                src="/images/hutark-mark.png"
                alt="HUTARK"
                fill
                className="object-contain"
              />
            </div>
            <span className="text-xs font-bold tracking-wider text-white">
              VISUAL EDITOR
            </span>
          </div>

          {/* Existing Page & Product Selector */}
          <select
            value={activeRoute}
            onChange={(e) => {
              setActiveRoute(e.target.value);
              setIframeTargetRoute(e.target.value);
              setSelectedEl(null);
            }}
            className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-blue-500"
          >
            <optgroup label="Existing Public Pages">
              {EXISTING_PAGES.map((p) => (
                <option key={p.route} value={p.route}>
                  {p.label} ({p.route})
                </option>
              ))}
            </optgroup>
            <optgroup label="Existing Robot Products">
              {liveProducts.map((prod) => {
                const route = PRODUCTS[prod.id]
                  ? `/products/${prod.id}`
                  : `/products?model=${encodeURIComponent(prod.id)}`;
                return (
                  <option key={prod.id} value={route}>
                    {prod.name} ({route})
                  </option>
                );
              })}
            </optgroup>
          </select>
        </div>

        {/* Viewport Switcher */}
        <div className="hidden items-center rounded-lg border border-slate-700 bg-slate-800 p-0.5 md:flex">
          {(
            [
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'laptop', icon: Laptop, label: 'Laptop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile' },
            ] as const
          ).map((v) => {
            const Icon = v.icon;
            return (
              <button
                key={v.id}
                type="button"
                title={v.label}
                onClick={() => setViewport(v.id)}
                className={`rounded p-1.5 ${
                  viewport === v.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          {/* Edit vs Interact Toggle */}
          <div className="flex items-center rounded-lg border border-slate-700 bg-slate-800 p-0.5">
            <button
              type="button"
              onClick={() => {
                setInteractMode(false);
                iframeRef.current?.contentWindow?.postMessage(
                  { type: 'HUTARK_SET_INTERACT_MODE', interact: false },
                  window.location.origin
                );
              }}
              className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium ${
                !interactMode
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MousePointer className="h-3 w-3" />
              <span className="hidden lg:inline">Select</span>
            </button>
            <button
              type="button"
              title="Interact with page buttons (e.g. Videos tab, modals)"
              onClick={() => {
                setInteractMode(true);
                iframeRef.current?.contentWindow?.postMessage(
                  { type: 'HUTARK_SET_INTERACT_MODE', interact: true },
                  window.location.origin
                );
                notify('Interact mode: click Videos or any button on page');
              }}
              className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium ${
                interactMode
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Hand className="h-3 w-3" />
              <span className="hidden lg:inline">Interact</span>
            </button>
          </div>

          <button
            type="button"
            title="Undo (Ctrl+Z)"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Redo (Ctrl+Y)"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white disabled:opacity-35"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Reload Latest Live Page"
            onClick={() => {
              setIframeTargetRoute(activeRoute);
              setIframeNonce(Date.now());
              notify('Reloaded latest public page');
            }}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Version History"
            onClick={() => setShowHistory(true)}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
          >
            <History className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIframeTargetRoute(activeRoute);
              setIsPreviewMode((prev) => !prev);
              setSelectedEl(null);
              setIframeNonce(Date.now());
            }}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              isPreviewMode
                ? 'border-amber-400 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {isPreviewMode ? 'Exit Preview' : 'Preview'}
          </button>
          <button
            type="button"
            onClick={() => {
              const saved = visualOverrideStore.saveDraft(visualOverrideStore.getState());
              setOverrideState(saved);
              refreshIframeOverrides(saved);
              notify('Draft saved');
            }}
            className="hidden items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 sm:flex"
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                const current = visualOverrideStore.getState();
                const next = visualOverrideStore.publishAll(
                  `Published updates on ${activeRoute}`,
                  current
                );
                setOverrideState(next);
                refreshIframeOverrides(next);
                const synced = await visualOverrideStore.publishToFirestore(next);
                if (activeProductForRoute) {
                  await saveProductData(activeProductForRoute);
                }
                notify(
                  synced
                    ? 'Published live to HUTARK website!'
                    : 'Published locally (Firestore sync skipped/offline).'
                );
              } catch {
                notify('Saved to local browser storage (IndexedDB)');
              }
            }}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-blue-500"
          >
            <Rocket className="h-3.5 w-3.5" />
            Publish
          </button>
        </div>
      </header>

      {/* Main Editor Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        {!isPreviewMode && (
        <aside className="flex w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900">
          <div className="grid grid-cols-4 border-b border-slate-800">
            {(
              [
                { id: 'pages', icon: FileText, label: 'Pages' },
                { id: 'layers', icon: Layers, label: 'Layers' },
                { id: 'add', icon: Plus, label: 'Add' },
                { id: 'media', icon: ImageIcon, label: 'Media' },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLeftTab(t.id)}
                  className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${
                    leftTab === t.id
                      ? 'border-b-2 border-blue-500 bg-slate-800/70 text-blue-400'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-3 text-xs">
            {leftTab === 'pages' && (
              <div className="space-y-4">
                <div>
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Existing Pages
                  </div>
                  <div className="space-y-1">
                    {EXISTING_PAGES.map((p) => (
                      <button
                        key={p.route}
                        type="button"
                        onClick={() => {
                          setActiveRoute(p.route);
                          setIframeTargetRoute(p.route);
                          setSelectedEl(null);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left ${
                          activeRoute === p.route
                            ? 'bg-blue-600/20 font-semibold text-blue-300'
                            : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span>{p.label}</span>
                        <span className="text-[10px] text-slate-500">
                          {p.route}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <span className="flex items-center gap-1">
                      <Cpu className="h-3 w-3" />
                      Product Pages ({liveProducts.length})
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        const name = window.prompt('New Product / Robot Name (e.g. HUTARK Z1):');
                        if (!name || !name.trim()) return;
                        const cleanName = name.trim();
                        const rawId =
                          cleanName.replace(/^HUTARK\s+/i, '').replace(/[^a-zA-Z0-9_-]/g, '') ||
                          `Robot-${Date.now().toString().slice(-4)}`;
                        const uniqueId = liveProducts.some(
                          (p) => p.id.toLowerCase() === rawId.toLowerCase()
                        )
                          ? `${rawId}-${Date.now().toString().slice(-4)}`
                          : rawId;
                        const series = getAllSeries()[0] || 'HUTARK A Series';
                        await createProduct({
                          ...PRODUCTS['G2'],
                          id: uniqueId,
                          name: cleanName,
                          series,
                          tagline: `${cleanName} Autonomous Robotics Platform`,
                          overview: `${cleanName} is an enterprise embodied intelligence platform built on the HUTARK architecture.`,
                        });
                        const nextRoute = `/products?model=${encodeURIComponent(uniqueId)}`;
                        setActiveRoute(nextRoute);
                        setIframeTargetRoute(nextRoute);
                        setSelectedEl(null);
                        notify(`Added ${cleanName}`);
                      }}
                      className="rounded bg-blue-600/20 px-2 py-0.5 text-[10px] font-bold text-blue-300 hover:bg-blue-600/30 normal-case"
                    >
                      + Add Product
                    </button>
                  </div>
                  <div className="space-y-1">
                    {liveProducts.length === 0 ? (
                      <p className="rounded border border-dashed border-slate-700 p-2 text-center text-[11px] text-slate-500">
                        No products yet. Click + Add Product above.
                      </p>
                    ) : (
                      liveProducts.map((prod) => {
                        const route = PRODUCTS[prod.id]
                          ? `/products/${prod.id}`
                          : `/products?model=${encodeURIComponent(prod.id)}`;
                        return (
                          <div
                            key={prod.id}
                            className={`flex items-center justify-between rounded-lg px-2 py-1 ${
                              activeRoute === route
                                ? 'bg-blue-600/20 font-semibold text-blue-300'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setActiveRoute(route);
                                setIframeTargetRoute(route);
                                setSelectedEl(null);
                              }}
                              className="flex-1 text-left truncate"
                            >
                              {prod.name}
                            </button>
                            <button
                              type="button"
                              title={`Manage Versions for ${prod.name}`}
                              onClick={() => setVersionsDrawerProduct(prod)}
                              className="ml-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300 hover:bg-amber-500/30"
                            >
                              Versions
                            </button>
                            <button
                              type="button"
                              title={`Delete ${prod.name}`}
                              onClick={async () => {
                                if (!window.confirm(`Delete "${prod.name}"?`)) return;
                                await deleteProduct(prod.id);
                                if (activeRoute === route) {
                                  setActiveRoute('/products');
                                  setIframeTargetRoute('/products');
                                  setSelectedEl(null);
                                }
                                notify(`Deleted ${prod.name}`);
                              }}
                              className="ml-1.5 text-slate-500 hover:text-rose-400"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}

            {leftTab === 'layers' && (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Live Page Elements ({pageTree.length})
                </div>
                <div className="grid grid-cols-4 gap-1 text-[10px]">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'media', label: 'Media' },
                      { id: 'text', label: 'Text' },
                      { id: 'buttons', label: 'Btns' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setLayerFilter(f.id)}
                      className={`rounded py-1 font-medium ${
                        layerFilter === f.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="space-y-1">
                  {pageTree
                    .filter((n) => {
                      if (layerFilter === 'media')
                        return (
                          n.tagName === 'img' ||
                          n.tagName === 'video' ||
                          n.tagName === 'iframe'
                        );
                      if (layerFilter === 'text')
                        return /^h[1-6]$/.test(n.tagName) || n.tagName === 'p';
                      if (layerFilter === 'buttons')
                        return n.tagName === 'button' || n.tagName === 'a';
                      return true;
                    })
                    .map((node) => (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => {
                          iframeRef.current?.contentWindow?.postMessage(
                            { type: 'HUTARK_SELECT_NODE', id: node.id },
                            window.location.origin
                          );
                        }}
                        className={`block w-full truncate rounded px-2 py-1 text-left text-[11px] ${
                          selectedEl?.id === node.id
                            ? 'bg-blue-600 text-white'
                            : node.depth === 0
                              ? 'font-semibold text-slate-200 hover:bg-slate-800'
                              : 'pl-3 text-slate-400 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        {node.label}
                      </button>
                    ))}
                </div>
              </div>
            )}

            {leftTab === 'add' && (
              <div className="space-y-3">
                <p className="text-[11px] text-slate-400">
                  Insert a new component into{' '}
                  <span className="font-semibold text-white">{activeRoute}</span>{' '}
                  below the selected element:
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => insertNewComponent('heading')}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-left hover:border-blue-500"
                  >
                    + Heading
                  </button>
                  <button
                    type="button"
                    onClick={() => insertNewComponent('subheading')}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-left hover:border-blue-500"
                  >
                    + Subheading
                  </button>
                  <button
                    type="button"
                    onClick={() => insertNewComponent('paragraph')}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-left hover:border-blue-500"
                  >
                    + Paragraph
                  </button>
                  <button
                    type="button"
                    onClick={() => insertNewComponent('button')}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-left hover:border-blue-500"
                  >
                    + Button
                  </button>
                  <button
                    type="button"
                    onClick={() => insertNewComponent('media', 'image')}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-left hover:border-blue-500"
                  >
                    + Image
                  </button>
                  <button
                    type="button"
                    onClick={() => insertNewComponent('media', 'video')}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-left hover:border-blue-500"
                  >
                    + Video
                  </button>
                  <button
                    type="button"
                    onClick={() => insertNewComponent('card')}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-left hover:border-blue-500"
                  >
                    + Feature Card
                  </button>
                  <button
                    type="button"
                    onClick={() => insertNewComponent('card')}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-left hover:border-blue-500"
                  >
                    + Section Block
                  </button>
                </div>

                {currentPageOverrides.inserted.length > 0 && (
                  <div className="pt-3">
                    <div className="mb-1.5 text-[11px] font-semibold uppercase text-slate-400">
                      Inserted on This Page
                    </div>
                    <div className="space-y-1">
                      {currentPageOverrides.inserted.map((ins) => (
                        <div
                          key={ins.id}
                          className="flex items-center justify-between rounded border border-slate-800 bg-slate-800/40 px-2 py-1"
                        >
                          <span className="capitalize">{ins.component.type}</span>
                          <button
                            type="button"
                            onClick={() => {
                              visualOverrideStore.removeInsertedElement(
                                activeRoute,
                                ins.id
                              );
                              refreshIframeOverrides();
                            }}
                            className="text-rose-400 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {leftTab === 'media' && (
              <div className="space-y-3">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-600 bg-slate-800/50 py-3 text-xs font-medium text-slate-300 hover:border-blue-500 hover:text-white">
                  <Upload className="h-4 w-4" />
                  Upload Image / Video
                  <input
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleUploadLocalMedia(e.target.files)}
                  />
                </label>

                <div className="flex gap-1">
                  <input
                    value={newMediaUrl}
                    onChange={(e) => setNewMediaUrl(e.target.value)}
                    placeholder="Paste URL..."
                    className="flex-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-white"
                  />
                  <select
                    value={newMediaType}
                    onChange={(e) =>
                      setNewMediaType(e.target.value as 'image' | 'video')
                    }
                    className="rounded border border-slate-700 bg-slate-800 px-1 text-[11px]"
                  >
                    <option value="image">Img</option>
                    <option value="video">Vid</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMediaUrl.trim()) return;
                      if (selectedEl) {
                        applyElementPatch({
                          mediaType: newMediaType,
                          mediaUrl: newMediaUrl.trim(),
                        });
                        setNewMediaUrl('');
                        notify('Applied media to selected element');
                      } else {
                        notify('Select an image/video on the page first');
                      }
                    }}
                    className="rounded bg-blue-600 px-2 text-[11px] font-semibold text-white"
                  >
                    Apply
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {mediaAssets.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        if (!selectedEl) {
                          notify('Select an element on the page first');
                          return;
                        }
                        applyElementPatch({
                          mediaType: asset.type,
                          mediaUrl: asset.url,
                        });
                        notify(`Applied ${asset.type} to ${selectedEl.label}`);
                      }}
                      className="overflow-hidden rounded-lg border border-slate-800 bg-slate-800/40 text-left hover:border-blue-500"
                    >
                      <div className="h-16 bg-slate-950">
                        {asset.type === 'video' ? (
                          <div className="flex h-full items-center justify-center text-[10px] text-blue-400">
                            VIDEO
                          </div>
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={asset.url}
                            alt={asset.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="truncate px-1.5 py-1 text-[10px] text-slate-300">
                        {asset.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
        )}

        {/* Center Live Website Canvas */}
        <main className="flex-1 overflow-auto bg-slate-950 p-4 flex flex-col">
          {isPreviewMode && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
              <span>
                <strong>Draft Preview:</strong> Viewing your unsaved/unpublished edits on{' '}
                <span className="font-mono text-white">{activeRoute}</span>. Public visitors will not see these until you click <strong>Publish</strong>.
              </span>
              <button
                type="button"
                onClick={() => {
                  setIframeTargetRoute(activeRoute);
                  setIsPreviewMode(false);
                  setIframeNonce(Date.now());
                }}
                className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-700"
              >
                Back to Editor
              </button>
            </div>
          )}
          <div
            style={{ width: VIEWPORT_WIDTHS[viewport] }}
            className="mx-auto flex-1 min-h-[78vh] w-full overflow-hidden rounded-xl border border-slate-800 bg-white shadow-2xl transition-all"
          >
            <iframe
              ref={iframeRef}
              key={iframeSrc}
              src={iframeSrc}
              onLoad={() => {
                refreshIframeOverrides(overrideState);
                if (activeProductForRoute) {
                  iframeRef.current?.contentWindow?.postMessage(
                    { type: 'HUTARK_PRODUCT_SYNC', product: activeProductForRoute },
                    window.location.origin
                  );
                }
              }}
              title="HUTARK Live Visual Canvas"
              className="h-full w-full border-0"
            />
          </div>
        </main>

        {/* Right Properties Inspector */}
        {!isPreviewMode && (
        <aside className="flex w-80 shrink-0 flex-col border-l border-slate-800 bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Sliders className="h-3.5 w-3.5 text-blue-400" />
              <span>Inspector</span>
            </div>
            {selectedEl && (
              <button
                type="button"
                onClick={() => {
                  visualOverrideStore.resetElementOverride(
                    activeRoute,
                    selectedEl.id
                  );
                  refreshIframeOverrides();
                  notify('Reset element to original');
                }}
                className="flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[10px] text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Element
              </button>
            )}
          </div>

          <div className="grid grid-cols-5 border-b border-slate-800 text-[11px]">
            {(['content', 'media', 'style', 'position', 'device'] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRightTab(tab)}
                  className={`py-2 capitalize ${
                    rightTab === tab
                      ? 'border-b-2 border-blue-500 text-blue-400 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 text-xs space-y-4">
            {!selectedEl ? (
              <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4 text-center text-slate-400">
                Click any heading, paragraph, button, image, video, card, or
                section on the live website to inspect and edit it. Double-click
                text to edit inline.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg border border-slate-800 bg-slate-800/50 px-3 py-2 space-y-2">
                  <div>
                    <div className="font-semibold text-white">
                      {selectedEl.label}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      ID: {selectedEl.id} • &lt;{selectedEl.tagName}&gt;
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 pt-1 border-t border-slate-700/70">
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          selectedEl.id.startsWith('footer-email-') ||
                          selectedEl.href?.startsWith('mailto:')
                        ) {
                          const sc = siteContentStore.getSiteContent();
                          const existing =
                            sc.global.contactEmails && sc.global.contactEmails.length > 0
                              ? sc.global.contactEmails
                              : [sc.global.contactEmail || 'sales@hutark.com'];
                          const candidate = existing.includes('support@hutark.com')
                            ? `info${existing.length}@hutark.com`
                            : 'support@hutark.com';
                          const nextEmails = [...existing, candidate];
                          const nextContent = {
                            ...sc,
                            global: {
                              ...sc.global,
                              contactEmails: nextEmails,
                              contactEmail: nextEmails[0] || sc.global.contactEmail,
                            },
                          };
                          siteContentStore.saveSiteContent(nextContent);
                          iframeRef.current?.contentWindow?.postMessage(
                            { type: 'HUTARK_SITE_CONTENT_SYNC', content: nextContent },
                            window.location.origin
                          );
                          setTimeout(() => refreshIframeOverrides(), 120);
                          notify(`Added ${candidate} to Footer`);
                          return;
                        }
                        const tag = selectedEl.tagName.toLowerCase();
                        if (selectedEl.isMedia) {
                          insertNewComponent('media', selectedEl.mediaType || 'image');
                        } else if (tag === 'h1' || tag === 'h2') {
                          insertNewComponent('heading');
                        } else if (tag === 'h3' || tag === 'h4') {
                          insertNewComponent('subheading');
                        } else if (tag === 'button' || tag === 'a') {
                          insertNewComponent('button');
                        } else if (tag === 'section') {
                          insertNewComponent('card');
                        } else {
                          insertNewComponent('paragraph');
                        }
                      }}
                      className="flex-1 flex items-center justify-center gap-1 rounded bg-blue-600/20 border border-blue-500/40 px-2 py-1 text-[11px] font-semibold text-blue-300 hover:bg-blue-600/30"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Similar Below</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedEl.id.startsWith('footer-email-')) {
                          const idx = Number(selectedEl.id.replace('footer-email-', ''));
                          const sc = siteContentStore.getSiteContent();
                          const existing =
                            sc.global.contactEmails && sc.global.contactEmails.length > 0
                              ? sc.global.contactEmails
                              : [sc.global.contactEmail || 'sales@hutark.com'];
                          if (existing.length > 1 && !Number.isNaN(idx) && idx >= 0 && idx < existing.length) {
                            if (window.confirm(`Remove "${existing[idx]}" from Footer?`)) {
                              const nextEmails = existing.filter((_, i) => i !== idx);
                              const nextContent = {
                                ...sc,
                                global: {
                                  ...sc.global,
                                  contactEmails: nextEmails,
                                  contactEmail: nextEmails[0] || sc.global.contactEmail,
                                },
                              };
                              siteContentStore.saveSiteContent(nextContent);
                              iframeRef.current?.contentWindow?.postMessage(
                                { type: 'HUTARK_SITE_CONTENT_SYNC', content: nextContent },
                                window.location.origin
                              );
                              setSelectedEl(null);
                              setTimeout(() => refreshIframeOverrides(), 120);
                              notify('Removed Footer Email');
                            }
                            return;
                          }
                        }
                        const isInserted = currentPageOverrides.inserted.some(
                          (ins) => ins.id === selectedEl.id
                        );
                        if (isInserted) {
                          visualOverrideStore.removeInsertedElement(
                            activeRoute,
                            selectedEl.id
                          );
                          refreshIframeOverrides();
                          setSelectedEl(null);
                          notify('Deleted inserted element');
                        } else if (
                          window.confirm(
                            `Remove/hide "${selectedEl.label}" from ${activeRoute}?`
                          )
                        ) {
                          applyElementPatch({ style: { hidden: true } });
                          setSelectedEl(null);
                          notify('Element removed from view');
                        }
                      }}
                      className="flex items-center justify-center gap-1 rounded bg-rose-600/20 border border-rose-500/40 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-600/30"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {rightTab === 'content' && (
                  <div className="space-y-3">
                    {selectedEl.text !== undefined ? (
                      <label className="block space-y-1">
                        <span className="text-slate-400">Text Content</span>
                        <textarea
                          rows={4}
                          value={currentOverride?.text ?? selectedEl.text}
                          onChange={(e) =>
                            applyElementPatch({ text: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-800 p-2.5 text-white"
                        />
                      </label>
                    ) : (
                      <p className="text-slate-400">
                        This container has nested elements. Click an inner text
                        node, image, video, or button, or use Media / Style / Position tabs.
                      </p>
                    )}

                    {(selectedEl.tagName === 'a' ||
                      selectedEl.tagName === 'button' ||
                      selectedEl.href !== undefined) && (
                      <div className="space-y-2">
                        <label className="block space-y-1">
                          <span className="text-slate-400">
                            Button / Link Target URL (href)
                          </span>
                          <input
                            type="text"
                            value={currentOverride?.href ?? selectedEl.href ?? ''}
                            onChange={(e) =>
                              applyElementPatch({ href: e.target.value })
                            }
                            placeholder="/products or https://..."
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs text-blue-300 font-mono"
                          />
                        </label>
                        {(currentOverride?.href ?? selectedEl.href ?? '').trim() !== '' && (
                          <button
                            type="button"
                            onClick={() => {
                              const rawHref = (
                                currentOverride?.href ??
                                selectedEl.href ??
                                ''
                              ).trim();
                              if (!rawHref) return;
                              if (
                                rawHref.startsWith('http://') ||
                                rawHref.startsWith('https://')
                              ) {
                                window.open(rawHref, '_blank', 'noopener,noreferrer');
                                return;
                              }
                              const nextRoute = rawHref.startsWith('/')
                                ? rawHref
                                : `/${rawHref}`;
                              setActiveRoute(nextRoute);
                              setIframeTargetRoute(nextRoute);
                              setSelectedEl(null);
                              setIframeNonce(Date.now());
                              notify(`Opened ${nextRoute}`);
                            }}
                            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-600/20 px-3 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-600/30"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>
                              Open / View Page (
                              {(currentOverride?.href ?? selectedEl.href ?? '').trim()})
                            </span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {rightTab === 'media' && (
                  <div className="space-y-3">
                    <label
                      onDragOver={(e) => {
                        e.preventDefault();
                        setMediaDropActive(true);
                      }}
                      onDragLeave={() => setMediaDropActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setMediaDropActive(false);
                        handleUploadLocalMedia(e.dataTransfer.files);
                      }}
                      className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-4 text-center transition ${
                        mediaDropActive
                          ? 'border-blue-400 bg-blue-600/20 text-white'
                          : 'border-slate-700 bg-slate-800/50 text-slate-300 hover:border-blue-500 hover:text-white'
                      }`}
                    >
                      <Upload className="h-5 w-5 text-blue-400" />
                      <span className="text-xs font-semibold">
                        Drag &amp; drop Image/Video here
                      </span>
                      <span className="text-[10px] text-slate-400">
                        or click to upload from folder
                      </span>
                      <input
                        type="file"
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={(e) => handleUploadLocalMedia(e.target.files)}
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['image', 'video'] as const).map((mt) => (
                        <button
                          key={mt}
                          type="button"
                          onClick={() => applyElementPatch({ mediaType: mt })}
                          className={`rounded-lg border py-2 font-semibold capitalize ${
                            (currentOverride?.mediaType ||
                              selectedEl.mediaType ||
                              'image') === mt
                              ? 'border-blue-500 bg-blue-600/20 text-blue-300'
                              : 'border-slate-700 bg-slate-800 text-slate-400'
                          }`}
                        >
                          {mt}
                        </button>
                      ))}
                    </div>
                    <label className="block space-y-1">
                      <span className="text-slate-400">Media URL</span>
                      <input
                        value={
                          currentOverride?.mediaUrl ?? selectedEl.mediaUrl ?? ''
                        }
                        onChange={(e) =>
                          applyElementPatch({ mediaUrl: e.target.value })
                        }
                        placeholder="https://... or /uploads/..."
                        className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-slate-400">Object Fit</span>
                      <select
                        value={currentOverride?.objectFit || 'cover'}
                        onChange={(e) =>
                          applyElementPatch({
                            objectFit: e.target.value as 'cover' | 'contain',
                          })
                        }
                        className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                      >
                        <option value="cover">Cover</option>
                        <option value="contain">Contain</option>
                      </select>
                    </label>
                  </div>
                )}

                {rightTab === 'style' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-slate-400">Text Color</span>
                        <input
                          type="color"
                          value={
                            currentOverride?.style?.color ||
                            selectedEl.computedStyle.color
                          }
                          onChange={(e) =>
                            applyElementPatch({
                              style: { color: e.target.value },
                            })
                          }
                          className="h-8 w-full cursor-pointer rounded border border-slate-700 bg-transparent"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-400">Background</span>
                        <input
                          type="color"
                          value={
                            currentOverride?.style?.backgroundColor ||
                            selectedEl.computedStyle.backgroundColor
                          }
                          onChange={(e) =>
                            applyElementPatch({
                              style: { backgroundColor: e.target.value },
                            })
                          }
                          className="h-8 w-full cursor-pointer rounded border border-slate-700 bg-transparent"
                        />
                      </label>
                    </div>
                    <label className="block space-y-1">
                      <span className="text-slate-400">
                        Background Gradient (CSS)
                      </span>
                      <input
                        value={currentOverride?.style?.backgroundGradient || ''}
                        onChange={(e) =>
                          applyElementPatch({
                            style: { backgroundGradient: e.target.value },
                          })
                        }
                        placeholder="linear-gradient(135deg, #0f172a, #1d4ed8)"
                        className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-slate-400">Font Size (px)</span>
                        <input
                          type="number"
                          value={
                            currentOverride?.style?.fontSize ??
                            selectedEl.computedStyle.fontSize
                          }
                          onChange={(e) =>
                            applyElementPatch({
                              style: { fontSize: Number(e.target.value) || 16 },
                            })
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-400">Radius (px)</span>
                        <input
                          type="number"
                          value={
                            currentOverride?.style?.borderRadius ??
                            selectedEl.computedStyle.borderRadius
                          }
                          onChange={(e) =>
                            applyElementPatch({
                              style: {
                                borderRadius: Number(e.target.value) || 0,
                              },
                            })
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                    </div>
                    <label className="block space-y-1">
                      <span className="text-slate-400">Opacity</span>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={
                          currentOverride?.style?.opacity ??
                          selectedEl.computedStyle.opacity
                        }
                        onChange={(e) =>
                          applyElementPatch({
                            style: { opacity: Number(e.target.value) },
                          })
                        }
                        className="w-full"
                      />
                    </label>
                  </div>
                )}

                {rightTab === 'position' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-slate-400">X Offset (px)</span>
                        <input
                          type="number"
                          value={currentOverride?.style?.x || 0}
                          onChange={(e) =>
                            applyElementPatch({
                              style: { x: Number(e.target.value) || 0 },
                            })
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-400">Y Offset (px)</span>
                        <input
                          type="number"
                          value={currentOverride?.style?.y || 0}
                          onChange={(e) =>
                            applyElementPatch({
                              style: { y: Number(e.target.value) || 0 },
                            })
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-400">Width</span>
                        <input
                          value={currentOverride?.style?.width || ''}
                          placeholder="auto / 320px"
                          onChange={(e) =>
                            applyElementPatch({
                              style: { width: e.target.value },
                            })
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-400">Height</span>
                        <input
                          value={currentOverride?.style?.height || ''}
                          placeholder="auto / 240px"
                          onChange={(e) =>
                            applyElementPatch({
                              style: { height: e.target.value },
                            })
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                    </div>
                    <label className="flex items-center gap-2 text-slate-300">
                      <input
                        type="checkbox"
                        checked={Boolean(currentOverride?.style?.hidden)}
                        onChange={(e) =>
                          applyElementPatch({
                            style: { hidden: e.target.checked },
                          })
                        }
                      />
                      Hide / Remove this element
                    </label>
                  </div>
                )}

                {rightTab === 'device' && (
                  <div className="space-y-3">
                    <p className="text-[11px] text-slate-400">
                      Override position &amp; visibility specifically on Mobile
                      without affecting Desktop:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-slate-400">Mobile X (px)</span>
                        <input
                          type="number"
                          value={currentOverride?.responsive?.mobile?.x || 0}
                          onChange={(e) =>
                            applyElementPatch({
                              responsive: {
                                mobile: {
                                  ...(currentOverride?.responsive?.mobile || {}),
                                  x: Number(e.target.value) || 0,
                                },
                              },
                            })
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-400">Mobile Y (px)</span>
                        <input
                          type="number"
                          value={currentOverride?.responsive?.mobile?.y || 0}
                          onChange={(e) =>
                            applyElementPatch({
                              responsive: {
                                mobile: {
                                  ...(currentOverride?.responsive?.mobile || {}),
                                  y: Number(e.target.value) || 0,
                                },
                              },
                            })
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                    </div>
                    <label className="flex items-center gap-2 text-slate-300">
                      <input
                        type="checkbox"
                        checked={Boolean(
                          currentOverride?.responsive?.mobile?.hidden
                        )}
                        onChange={(e) =>
                          applyElementPatch({
                            responsive: {
                              mobile: {
                                ...(currentOverride?.responsive?.mobile || {}),
                                hidden: e.target.checked,
                              },
                            },
                          })
                        }
                      />
                      Hide on Mobile Only
                    </label>
                  </div>
                )}
              </div>
            )}

            {activeProductForRoute && (
              <details
                key={`prod-panel-${activeProductForRoute.id}-${selectedEl ? 'collapsed' : 'open'}`}
                open={!selectedEl}
                className="rounded-xl border border-slate-700/80 bg-slate-800/30 p-2.5"
              >
                <summary className="cursor-pointer select-none text-[11px] font-bold text-slate-200 flex items-center justify-between">
                  <span>{activeProductForRoute.name} Settings (Versions, Brochure, Videos)</span>
                  <span className="text-[10px] text-slate-400">Toggle</span>
                </summary>
                <div className="mt-2.5 space-y-2">
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-amber-300 truncate">
                        Versions ({(activeProductForRoute.versions || []).length})
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Add, edit, reorder, or publish
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVersionsDrawerProduct(activeProductForRoute)}
                      className="shrink-0 rounded-lg bg-amber-500 hover:bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-slate-950 cursor-pointer"
                    >
                      Manage Versions
                    </button>
                  </div>

                  {/* Per-Product Brochure Upload (Visual Editor) */}
                  <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-blue-300 truncate">
                        Product Brochure (PDF / URL)
                      </span>
                      <label className="shrink-0 rounded bg-blue-600 hover:bg-blue-500 px-2 py-0.5 text-[10px] font-bold text-white cursor-pointer">
                        Upload PDF
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,application/pdf"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            const applyBrochureUrl = async (url: string) => {
                              const updated = {
                                ...activeProductForRoute,
                                brochureUrl: url,
                              };
                              await saveProductData(updated);
                              setLiveProducts((prev) =>
                                prev.map((p) => (p.id === updated.id ? updated : p))
                              );
                              iframeRef.current?.contentWindow?.postMessage(
                                { type: 'HUTARK_PRODUCT_SYNC', product: updated },
                                window.location.origin
                              );
                              notify(`Uploaded brochure for ${activeProductForRoute.name}`);
                            };

                            try {
                              const storage = getStorage(app);
                              const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
                              const storageRef = ref(storage, `uploads/brochures/${safeName}`);
                              await uploadBytes(storageRef, file, {
                                contentType: file.type || 'application/pdf',
                              });
                              const downloadUrl = await getDownloadURL(storageRef);
                              await applyBrochureUrl(downloadUrl);
                              return;
                            } catch {
                              // Fallback to IndexedDB Data URL if Firebase Storage unavailable
                            }

                            const reader = new FileReader();
                            reader.onload = async () => {
                              await applyBrochureUrl(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={activeProductForRoute.brochureUrl || ''}
                        onChange={async (e) => {
                          const updated = {
                            ...activeProductForRoute,
                            brochureUrl: e.target.value,
                          };
                          await saveProductData(updated);
                          setLiveProducts((prev) =>
                            prev.map((p) => (p.id === updated.id ? updated : p))
                          );
                          iframeRef.current?.contentWindow?.postMessage(
                            { type: 'HUTARK_PRODUCT_SYNC', product: updated },
                            window.location.origin
                          );
                        }}
                        placeholder="Paste brochure PDF URL or upload above"
                        className="flex-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-200 font-mono"
                      />
                      {activeProductForRoute.brochureUrl && (
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = {
                              ...activeProductForRoute,
                              brochureUrl: '',
                            };
                            await saveProductData(updated);
                            setLiveProducts((prev) =>
                              prev.map((p) => (p.id === updated.id ? updated : p))
                            );
                            iframeRef.current?.contentWindow?.postMessage(
                              { type: 'HUTARK_PRODUCT_SYNC', product: updated },
                              window.location.origin
                            );
                            notify('Cleared custom brochure');
                          }}
                          className="text-slate-400 hover:text-rose-400 p-1"
                          title="Remove brochure"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Per-Product Hero Video Slides (Visual Editor) */}
                  {(() => {
                    const heroSlides =
                      activeProductForRoute.heroVideos && activeProductForRoute.heroVideos.length > 0
                        ? activeProductForRoute.heroVideos
                        : activeProductForRoute.heroVideo
                          ? [
                              {
                                title: `${activeProductForRoute.name} Overview`,
                                url: activeProductForRoute.heroVideo,
                              },
                            ]
                          : [
                              {
                                title: `${activeProductForRoute.name} Locomotion`,
                                url: '/static/index/en/video/index2/index2_One-v1.mp4',
                              },
                            ];

                    const syncHeroSlides = async (
                      nextSlides: Array<{ title?: string; url: string }>,
                      msg?: string
                    ) => {
                      const updated = {
                        ...activeProductForRoute,
                        heroVideos: nextSlides,
                        heroVideo: nextSlides[0]?.url || activeProductForRoute.heroVideo,
                      };
                      await saveProductData(updated);
                      setLiveProducts((prev) =>
                        prev.map((p) => (p.id === updated.id ? updated : p))
                      );
                      iframeRef.current?.contentWindow?.postMessage(
                        { type: 'HUTARK_PRODUCT_SYNC', product: updated },
                        window.location.origin
                      );
                      if (msg) notify(msg);
                    };

                    return (
                      <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-emerald-300 truncate">
                            Hero Video Slides ({heroSlides.length})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              syncHeroSlides(
                                [
                                  ...heroSlides,
                                  {
                                    title: `${activeProductForRoute.name} Video ${heroSlides.length + 1}`,
                                    url: '/static/index/en/video/index2/index2_One-v1.mp4',
                                  },
                                ],
                                'Added new hero video slide'
                              )
                            }
                            className="shrink-0 rounded bg-emerald-600 hover:bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white cursor-pointer"
                          >
                            + Add Video
                          </button>
                        </div>
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
                          {heroSlides.map((slide, sIdx) => (
                            <div
                              key={`ve-hero-vid-${sIdx}`}
                              className="rounded border border-slate-700/80 bg-slate-900/80 p-2 space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <input
                                  type="text"
                                  value={slide.title || ''}
                                  onChange={(e) => {
                                    const next = [...heroSlides];
                                    next[sIdx] = { ...slide, title: e.target.value };
                                    syncHeroSlides(next);
                                  }}
                                  placeholder={`Video ${sIdx + 1} title`}
                                  className="flex-1 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-[10px] text-slate-200"
                                />
                                <label className="shrink-0 rounded bg-slate-700 hover:bg-slate-600 px-1.5 py-0.5 text-[9px] font-semibold text-white cursor-pointer">
                                  Upload
                                  <input
                                    type="file"
                                    accept="video/*"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      e.target.value = '';
                                      if (!file) return;
                                      const applyUrl = async (url: string) => {
                                        const next = [...heroSlides];
                                        next[sIdx] = { ...slide, url };
                                        await syncHeroSlides(
                                          next,
                                          `Updated Hero Video ${sIdx + 1}`
                                        );
                                      };
                                      try {
                                        const storage = getStorage(app);
                                        const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
                                        const storageRef = ref(storage, `uploads/videos/${safeName}`);
                                        await uploadBytes(storageRef, file, {
                                          contentType: file.type || 'video/mp4',
                                        });
                                        const downloadUrl = await getDownloadURL(storageRef);
                                        await applyUrl(downloadUrl);
                                        return;
                                      } catch {
                                        // Fallback to local Data URL
                                      }
                                      const reader = new FileReader();
                                      reader.onload = async () => {
                                        await applyUrl(reader.result as string);
                                      };
                                      reader.readAsDataURL(file);
                                    }}
                                  />
                                </label>
                                {heroSlides.length > 1 && (
                                  <button
                                    type="button"
                                    title="Delete video slide"
                                    onClick={() =>
                                      syncHeroSlides(
                                        heroSlides.filter((_, i) => i !== sIdx),
                                        `Removed Hero Video ${sIdx + 1}`
                                      )
                                    }
                                    className="text-slate-400 hover:text-rose-400 p-0.5"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                )}
                              </div>
                              <input
                                type="text"
                                value={slide.url || ''}
                                onChange={(e) => {
                                  const next = [...heroSlides];
                                  next[sIdx] = { ...slide, url: e.target.value };
                                  syncHeroSlides(next);
                                }}
                                placeholder="MP4 or YouTube URL"
                                className="w-full rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-[10px] text-slate-300 font-mono"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </details>
            )}

            <div className="mt-6 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => {
                  if (
                    confirm(
                      `Reset unsaved edits on ${activeRoute} and keep everything saved before?`
                    )
                  ) {
                    const next = visualOverrideStore.resetPage(activeRoute);
                    setOverrideState(next);
                    setSelectedEl(null);
                    refreshIframeOverrides(next);
                    notify('Reset unsaved changes (saved edits retained)');
                  }
                }}
                className="w-full rounded-lg border border-rose-500/30 bg-rose-500/10 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
              >
                Reset Current Page to Original
              </button>
            </div>
          </div>
        </aside>
        )}
      </div>

      {/* Version History Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Published Version History
              </h3>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto">
              {overrideState.versions.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No published snapshots yet. Click Publish to create v1.
                </p>
              ) : (
                overrideState.versions.map((ver) => (
                  <div
                    key={ver.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-800/40 p-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">
                        v{ver.versionNumber} — {ver.summary}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(ver.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        visualOverrideStore.restoreVersion(ver.id);
                        refreshIframeOverrides();
                        setShowHistory(false);
                        notify(`Restored draft to v${ver.versionNumber}`);
                      }}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white"
                    >
                      Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-slate-900 px-4 py-2.5 text-xs font-medium text-emerald-300 shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}
      {versionsDrawerProduct && (
        <AdminProductEditorDrawer
          product={versionsDrawerProduct}
          isOpen={!!versionsDrawerProduct}
          initialTab="versions"
          onClose={() => setVersionsDrawerProduct(null)}
          onProductUpdated={(updated) => {
            setVersionsDrawerProduct(null);
            setIframeNonce(Date.now());
            notify(`Updated versions for ${updated.name}`);
          }}
        />
      )}
    </div>
  );
}
