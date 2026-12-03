'use client';

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Save,
  Rocket,
  Eye,
  Monitor,
  Laptop,
  Tablet,
  Smartphone,
  Layout,
  Sliders,
  Columns,
  Layers,
  Plus,
  Image as ImageIcon,
  Film,
  Sparkles,
  History,
  Trash2,
  RotateCcw,
  Bookmark,
  Palette,
  FileText,
  Search,
  CheckCircle2,
  X,
  Upload,
  Cpu,
  Inbox,
  LogOut,
  Download,
  ExternalLink,
  Key,
} from 'lucide-react';
import { PRODUCTS } from '@/data/products';
import { getProductData } from '@/services/productStore';
import { inquiryStore, type InquiryItem, type InquiryStatus } from '@/services/inquiryStore';
import { adminAuth } from '@/services/adminAuth';
import AdminProductEditorDrawer from '@/components/products/AdminProductEditorDrawer';
import type { ProductData } from '@/types';
import {
  studioStore,
  type StudioWorkspaceState,
  type StudioPageConfig,
  type StudioSection,
  type StudioComponent,
  type StudioComponentType,
  type StudioAnimationPreset,
  type StudioMediaAsset,
} from '@/services/studioStore';
import {
  StudioSectionRenderer,
  type StudioViewport,
} from './StudioSectionRenderer';

export type StudioMode = 'visual' | 'manual' | 'split';
type LeftTab =
  | 'pages'
  | 'add'
  | 'layers'
  | 'media'
  | 'templates'
  | 'products'
  | 'inquiries'
  | 'design';
type InspectorTab =
  | 'content'
  | 'media'
  | 'layout'
  | 'design'
  | 'animation'
  | 'responsive'
  | 'seo';

interface StudioWorkspaceProps {
  initialMode?: StudioMode;
  initialPageId?: string;
  onLogout?: () => void;
}

const VIEWPORT_WIDTHS: Record<StudioViewport, string> = {
  desktop: '100%',
  laptop: '1200px',
  tablet: '768px',
  mobile: '390px',
};

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

function createDefaultComponent(type: StudioComponentType): StudioComponent {
  const id = uid('comp');
  switch (type) {
    case 'heading':
      return {
        id,
        type,
        name: 'Heading',
        content: { text: 'Precision Robotics Engineering' },
        style: {
          fontSize: 40,
          fontWeight: 800,
          textAlign: 'left',
          textColor: '#0f172a',
        },
        animation: { preset: 'slide-up', duration: 0.5, delay: 0 },
      };
    case 'subheading':
      return {
        id,
        type,
        name: 'Subheading',
        content: { text: 'Built for autonomous industrial & research workflows.' },
        style: {
          fontSize: 22,
          fontWeight: 600,
          textAlign: 'left',
          textColor: '#334155',
        },
        animation: { preset: 'fade-in', duration: 0.45, delay: 0.05 },
      };
    case 'paragraph':
      return {
        id,
        type,
        name: 'Paragraph',
        content: {
          text: 'Customize this text visually by double-clicking on the canvas or editing directly in the Manual CMS Inspector.',
        },
        style: {
          fontSize: 16,
          fontWeight: 400,
          textAlign: 'left',
          textColor: '#475569',
        },
        animation: { preset: 'fade-in', duration: 0.45, delay: 0.1 },
      };
    case 'button':
      return {
        id,
        type,
        name: 'Button',
        content: { buttonLabel: 'Explore Products', buttonHref: '/products' },
        style: {
          backgroundColor: '#2563eb',
          textColor: '#ffffff',
          fontSize: 14,
          fontWeight: 600,
          padding: 14,
          borderRadius: 999,
          textAlign: 'left',
        },
        animation: { preset: 'scale-in', duration: 0.4, delay: 0.1 },
      };
    case 'media':
      return {
        id,
        type,
        name: 'Image / Video Media',
        content: {
          mediaType: 'image',
          mediaUrl: '/uploads/images/20241230/1968be56db5f4f93c2d514a82df24944.png',
          mediaAlt: 'HUTARK Robotics Media',
          autoplay: true,
          loop: true,
          muted: true,
          objectFit: 'cover',
        },
        style: { borderRadius: 16, width: '100%', height: '360px' },
        animation: { preset: 'fade-in', duration: 0.5, delay: 0 },
      };
    case 'card':
      return {
        id,
        type,
        name: 'Feature Card',
        content: {
          text: 'Modular Autonomy',
          subtext: 'Seamless perception, navigation, and manipulation stack.',
          buttonLabel: 'Learn More',
          buttonHref: '/technology',
        },
        style: {
          backgroundColor: '#f8fafc',
          textColor: '#0f172a',
          padding: 24,
          borderRadius: 16,
          borderColor: '#e2e8f0',
          borderWidth: 1,
        },
        animation: { preset: 'slide-up', duration: 0.5, delay: 0.05 },
      };
    case 'cta':
      return {
        id,
        type,
        name: 'CTA Banner',
        content: {
          text: 'Deploy HUTARK Fleet Today',
          subtext: 'Schedule an engineering demo or request custom integration.',
          buttonLabel: 'Contact Sales',
          buttonHref: '/contact',
        },
        style: {
          backgroundGradient:
            'linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%)',
          textColor: '#ffffff',
          padding: 32,
          borderRadius: 20,
        },
        animation: { preset: 'scale-in', duration: 0.5, delay: 0 },
      };
    case 'faq':
      return {
        id,
        type,
        name: 'FAQ Accordion',
        content: {
          faqItems: [
            {
              q: 'What SDKs are supported?',
              a: 'HUTARK robots support ROS 2, Python SDK, and real-time gRPC telemetry.',
            },
            {
              q: 'Can we customize payloads?',
              a: 'Yes, modular mounting rails and power buses support custom sensors and grippers.',
            },
          ],
        },
        style: {
          backgroundColor: '#ffffff',
          padding: 24,
          borderRadius: 16,
          borderColor: '#e2e8f0',
          borderWidth: 1,
        },
      };
    case 'divider':
      return {
        id,
        type,
        name: 'Divider',
        content: {},
        style: { borderColor: '#cbd5e1', borderWidth: 1 },
      };
    case 'spacer':
      return {
        id,
        type,
        name: 'Spacer',
        content: {},
        style: { height: '48px' },
      };
  }
}

function createPresetSection(
  templateType: StudioSection['templateType']
): StudioSection {
  const id = uid('sec');
  switch (templateType) {
    case 'hero':
      return {
        id,
        name: 'Hero Section',
        templateType: 'hero',
        background: {
          type: 'gradient',
          gradient: 'linear-gradient(135deg, #020617 0%, #0f172a 60%, #1e3a8a 100%)',
        },
        layout: { paddingY: 72, maxWidth: '1200px', columns: 1, gap: 20, align: 'center' },
        animation: { preset: 'fade-in', duration: 0.6 },
        components: [
          {
            ...createDefaultComponent('heading'),
            content: { text: 'Next-Generation Embodied Intelligence' },
            style: { fontSize: 48, fontWeight: 800, textColor: '#ffffff', textAlign: 'center' },
          },
          {
            ...createDefaultComponent('paragraph'),
            content: { text: 'Built for industrial precision, research labs, and autonomous enterprise fleets.' },
            style: { fontSize: 18, textColor: '#cbd5e1', textAlign: 'center' },
          },
          {
            ...createDefaultComponent('button'),
            content: { buttonLabel: 'Explore Fleet', buttonHref: '/products' },
            style: { backgroundColor: '#3b82f6', textColor: '#ffffff', padding: 14, borderRadius: 999, textAlign: 'center' },
          },
        ],
      };
    case 'text-media':
      return {
        id,
        name: 'Text & Media Split',
        templateType: 'text-media',
        background: { type: 'solid', color: '#ffffff' },
        layout: { paddingY: 64, maxWidth: '1200px', columns: 2, gap: 32, align: 'left' },
        animation: { preset: 'slide-up', duration: 0.5 },
        components: [
          createDefaultComponent('heading'),
          createDefaultComponent('media'),
        ],
      };
    case 'cards-grid':
      return {
        id,
        name: '3-Column Cards Grid',
        templateType: 'cards-grid',
        background: { type: 'solid', color: '#f8fafc' },
        layout: { paddingY: 64, maxWidth: '1200px', columns: 3, gap: 24, align: 'left' },
        animation: { preset: 'slide-up', duration: 0.5 },
        components: [
          createDefaultComponent('card'),
          { ...createDefaultComponent('card'), id: uid('comp'), content: { text: 'Real-Time Telemetry', subtext: 'Sub-millisecond actuator feedback and diagnostics.' } },
          { ...createDefaultComponent('card'), id: uid('comp'), content: { text: 'Enterprise Security', subtext: 'Hardware-backed encryption and isolated fleet control.' } },
        ],
      };
    case 'cta':
      return {
        id,
        name: 'Call To Action',
        templateType: 'cta',
        background: { type: 'solid', color: '#ffffff' },
        layout: { paddingY: 48, maxWidth: '1100px', columns: 1, gap: 16, align: 'center' },
        components: [createDefaultComponent('cta')],
      };
    case 'faq':
      return {
        id,
        name: 'FAQ Section',
        templateType: 'faq',
        background: { type: 'solid', color: '#f8fafc' },
        layout: { paddingY: 56, maxWidth: '960px', columns: 1, gap: 20, align: 'left' },
        components: [
          { ...createDefaultComponent('heading'), content: { text: 'Frequently Asked Questions' } },
          createDefaultComponent('faq'),
        ],
      };
    default:
      return {
        id,
        name: 'Custom Section',
        templateType: 'custom',
        background: { type: 'solid', color: '#ffffff' },
        layout: { paddingY: 56, maxWidth: '1200px', columns: 1, gap: 20, align: 'left' },
        components: [createDefaultComponent('heading'), createDefaultComponent('paragraph')],
      };
  }
}

export function StudioWorkspace({
  initialMode = 'split',
  initialPageId = 'home',
  onLogout,
}: StudioWorkspaceProps) {
  const [workspace, setWorkspace] = useState<StudioWorkspaceState>(() =>
    studioStore.getState()
  );
  const [mode, setMode] = useState<StudioMode>(initialMode);
  const [viewport, setViewport] = useState<StudioViewport>('desktop');
  const [zoom, setZoom] = useState<number>(100);
  const [leftTab, setLeftTab] = useState<LeftTab>('add');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('content');
  const [activePageId, setActivePageId] = useState<string>(initialPageId);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    null
  );
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(
    null
  );
  const [undoStack, setUndoStack] = useState<StudioWorkspaceState[]>([]);
  const [redoStack, setRedoStack] = useState<StudioWorkspaceState[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'image' | 'video'>(
    'all'
  );
  const [toast, setToast] = useState<string | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showRecycleModal, setShowRecycleModal] = useState(false);
  const [showNewPageModal, setShowNewPageModal] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaType, setNewMediaType] = useState<'image' | 'video'>('image');
  const [editingProduct, setEditingProduct] = useState<{
    product: ProductData;
    tab: 'styles' | 'buyme';
  } | null>(null);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryStatus>('all');
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [newAdminId, setNewAdminId] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    const unsub = studioStore.subscribe((next) => setWorkspace(next));
    const syncInquiries = () => setInquiries([...inquiryStore.getInquiries()]);
    syncInquiries();
    window.addEventListener('hutark_inquiries_updated', syncInquiries);
    return () => {
      unsub();
      window.removeEventListener('hutark_inquiries_updated', syncInquiries);
    };
  }, []);

  const pagesList = useMemo(
    () => Object.values(workspace.draftPages),
    [workspace.draftPages]
  );

  const activePage: StudioPageConfig = useMemo(() => {
    return (
      workspace.draftPages[activePageId] ||
      pagesList[0] ||
      Object.values(workspace.draftPages)[0]
    );
  }, [workspace.draftPages, activePageId, pagesList]);

  const selectedSection = useMemo(
    () =>
      activePage?.sections.find((s) => s.id === selectedSectionId) || null,
    [activePage, selectedSectionId]
  );

  const selectedComponent = useMemo(
    () =>
      selectedSection?.components.find((c) => c.id === selectedComponentId) ||
      null,
    [selectedSection, selectedComponentId]
  );

  const commitDraft = useCallback(
    (
      updater: (prev: StudioWorkspaceState) => StudioWorkspaceState,
      recordUndo = true
    ) => {
      setWorkspace((prev) => {
        if (recordUndo) {
          setUndoStack((u) => [...u.slice(-29), prev]);
          setRedoStack([]);
        }
        const next = updater(prev);
        return studioStore.saveDraftState(next);
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, workspace]);
    const saved = studioStore.saveDraftState(prev);
    setWorkspace(saved);
    notify('Undid last change');
  }, [undoStack, workspace, notify]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, workspace]);
    const saved = studioStore.saveDraftState(next);
    setWorkspace(saved);
    notify('Redid change');
  }, [redoStack, workspace, notify]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const updateActivePage = (
    updater: (page: StudioPageConfig) => StudioPageConfig
  ) => {
    if (!activePage) return;
    commitDraft((prev) => {
      const current = prev.draftPages[activePage.id];
      if (!current) return prev;
      const updated = {
        ...updater(current),
        updatedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        draftPages: { ...prev.draftPages, [activePage.id]: updated },
      };
    });
  };

  const addSectionToPage = (section: StudioSection) => {
    updateActivePage((page) => ({
      ...page,
      sections: [...page.sections, section],
    }));
    setSelectedSectionId(section.id);
    setSelectedComponentId(section.components[0]?.id || null);
    notify(`Added ${section.name}`);
  };

  const addComponentToSelectedOrNewSection = (type: StudioComponentType) => {
    const comp = createDefaultComponent(type);
    if (selectedSection) {
      updateActivePage((page) => ({
        ...page,
        sections: page.sections.map((s) =>
          s.id === selectedSection.id
            ? { ...s, components: [...s.components, comp] }
            : s
        ),
      }));
      setSelectedComponentId(comp.id);
      notify(`Added ${comp.name}`);
    } else {
      const sec = createPresetSection('custom');
      sec.components = [comp];
      addSectionToPage(sec);
    }
  };

  const updateSelectedComponent = (
    updater: (comp: StudioComponent) => StudioComponent
  ) => {
    if (!selectedSection || !selectedComponent) return;
    updateActivePage((page) => ({
      ...page,
      sections: page.sections.map((s) =>
        s.id === selectedSection.id
          ? {
              ...s,
              components: s.components.map((c) =>
                c.id === selectedComponent.id ? updater(c) : c
              ),
            }
          : s
      ),
    }));
  };

  const updateSelectedSection = (
    updater: (sec: StudioSection) => StudioSection
  ) => {
    if (!selectedSection) return;
    updateActivePage((page) => ({
      ...page,
      sections: page.sections.map((s) =>
        s.id === selectedSection.id ? updater(s) : s
      ),
    }));
  };

  const handleCreatePage = () => {
    const cleanTitle = newPageTitle.trim();
    if (!cleanTitle) return;
    const rawSlug =
      newPageSlug.trim() ||
      cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const id = uid('page');
    const newPage: StudioPageConfig = {
      id,
      title: cleanTitle,
      slug: rawSlug.startsWith('/') ? rawSlug : `/${rawSlug}`,
      isSystemPage: false,
      published: true,
      showInNav: true,
      showHeader: true,
      showFooter: true,
      seoTitle: `${cleanTitle} | HUTARK`,
      seoDescription: `Custom page ${cleanTitle} built with HUTARK Admin Studio.`,
      sections: [createPresetSection('hero'), createPresetSection('text-media')],
      updatedAt: new Date().toISOString(),
    };
    commitDraft((prev) => ({
      ...prev,
      draftPages: { ...prev.draftPages, [id]: newPage },
    }));
    setActivePageId(id);
    setNewPageTitle('');
    setNewPageSlug('');
    setShowNewPageModal(false);
    notify(`Created page "${cleanTitle}"`);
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
          id: uid('media'),
          name: file.name,
          url,
          type: isVideo ? 'video' : 'image',
          folder: 'Uploads',
          sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
          uploadedAt: new Date().toISOString(),
        };
        commitDraft((prev) => ({
          ...prev,
          mediaLibrary: [asset, ...prev.mediaLibrary],
        }));
        notify(`Uploaded ${file.name}`);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddMediaByUrl = () => {
    if (!newMediaUrl.trim()) return;
    const asset: StudioMediaAsset = {
      id: uid('media'),
      name: newMediaUrl.split('/').pop() || 'External Media',
      url: newMediaUrl.trim(),
      type: newMediaType,
      folder: 'External',
      uploadedAt: new Date().toISOString(),
    };
    commitDraft((prev) => ({
      ...prev,
      mediaLibrary: [asset, ...prev.mediaLibrary],
    }));
    setNewMediaUrl('');
    notify('Added media asset to library');
  };

  const applyMediaAsset = (asset: StudioMediaAsset) => {
    if (selectedComponent) {
      updateSelectedComponent((c) => ({
        ...c,
        content: {
          ...c.content,
          mediaType: asset.type,
          mediaUrl: asset.url,
          mediaAlt: asset.name,
        },
      }));
      notify(`Applied ${asset.type} to ${selectedComponent.name}`);
    } else if (selectedSection) {
      updateSelectedSection((s) => ({
        ...s,
        background: {
          ...s.background,
          type: asset.type,
          mediaUrl: asset.url,
        },
      }));
      notify(`Applied ${asset.type} background to ${selectedSection.name}`);
    } else {
      notify('Select a component or section first');
    }
  };

  const handlePublish = () => {
    const next = studioStore.publishAll(
      'Admin',
      `Published ${activePage?.title || 'site'} updates`
    );
    setWorkspace(next);
    notify('Published live to HUTARK website!');
  };

  const filteredMedia = workspace.mediaLibrary.filter(
    (m) =>
      (mediaFilter === 'all' || m.type === mediaFilter) &&
      m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const previewHref = activePage?.isSystemPage
    ? activePage.slug
    : `/p?slug=${encodeURIComponent(
        (activePage?.slug || '').replace(/^\//, '')
      )}`;

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-950 text-slate-100">
      {/* Top Studio Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            title="View Live Website"
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Live Site</span>
          </Link>
          <div className="hidden items-center gap-2 sm:flex">
            <span className="rounded bg-blue-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Studio
            </span>
            <span className="text-sm font-semibold text-white">
              HUTARK ADMIN STUDIO
            </span>
          </div>
          <select
            value={activePage?.id || ''}
            onChange={(e) => {
              setActivePageId(e.target.value);
              setSelectedSectionId(null);
              setSelectedComponentId(null);
            }}
            className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white outline-none focus:border-blue-500"
          >
            {pagesList.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.slug})
              </option>
            ))}
          </select>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center rounded-lg border border-slate-700 bg-slate-800 p-0.5">
          {(
            [
              { id: 'visual', label: 'Visual', icon: Layout },
              { id: 'split', label: 'Split', icon: Columns },
              { id: 'manual', label: 'Manual CMS', icon: Sliders },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Viewport & Actions */}
        <div className="flex items-center gap-1.5">
          {mode !== 'manual' && (
            <div className="hidden items-center rounded-lg border border-slate-700 bg-slate-800 p-0.5 lg:flex">
              {(
                [
                  { id: 'desktop', icon: Monitor },
                  { id: 'laptop', icon: Laptop },
                  { id: 'tablet', icon: Tablet },
                  { id: 'mobile', icon: Smartphone },
                ] as const
              ).map((v) => {
                const Icon = v.icon;
                return (
                  <button
                    key={v.id}
                    type="button"
                    title={v.id}
                    onClick={() => setViewport(v.id)}
                    className={`rounded p-1.5 ${
                      viewport === v.id
                        ? 'bg-slate-700 text-blue-400'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                );
              })}
              <select
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="ml-1 bg-transparent px-1 text-[11px] text-slate-300 outline-none"
              >
                <option value={75} className="bg-slate-900">
                  75%
                </option>
                <option value={100} className="bg-slate-900">
                  100%
                </option>
                <option value={125} className="bg-slate-900">
                  125%
                </option>
              </select>
            </div>
          )}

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
            title="Version History"
            onClick={() => setShowHistoryModal(true)}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
          >
            <History className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Recycle Bin"
            onClick={() => setShowRecycleModal(true)}
            className="relative rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
          >
            <Trash2 className="h-4 w-4" />
            {workspace.recycleBin.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                {workspace.recycleBin.length}
              </span>
            )}
          </button>
          <Link
            href={previewHref}
            target="_blank"
            className="hidden items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 sm:flex"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Link>
          <button
            type="button"
            onClick={() => {
              studioStore.saveDraftState(workspace);
              notify('Draft saved');
            }}
            className="hidden items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 sm:flex"
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </button>
          <button
            type="button"
            onClick={handlePublish}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-blue-500"
          >
            <Rocket className="h-3.5 w-3.5" />
            Publish
          </button>
          <button
            type="button"
            title="Admin Security"
            onClick={() => setShowSecurityModal(true)}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
          >
            <Key className="h-4 w-4" />
          </button>
          {onLogout && (
            <button
              type="button"
              title="Sign Out"
              onClick={onLogout}
              className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-rose-400 hover:bg-rose-500/20"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside className="flex w-72 shrink-0 flex-col border-r border-slate-800 bg-slate-900">
          <div className="grid grid-cols-4 border-b border-slate-800">
            {(
              [
                { id: 'pages', icon: FileText, label: 'Pages' },
                { id: 'add', icon: Plus, label: 'Add' },
                { id: 'layers', icon: Layers, label: 'Layers' },
                { id: 'media', icon: ImageIcon, label: 'Media' },
                { id: 'products', icon: Cpu, label: 'Products' },
                { id: 'inquiries', icon: Inbox, label: 'Orders' },
                { id: 'templates', icon: Bookmark, label: 'Saved' },
                { id: 'design', icon: Palette, label: 'Design' },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  title={t.label}
                  onClick={() => setLeftTab(t.id)}
                  className={`relative flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition ${
                    leftTab === t.id
                      ? 'border-b-2 border-blue-500 bg-slate-800/70 text-blue-400'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                  {t.id === 'inquiries' &&
                    inquiries.filter((i) => i.status === 'new').length > 0 && (
                      <span className="absolute right-2 top-1 h-2 w-2 rounded-full bg-rose-500" />
                    )}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {leftTab === 'pages' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Site Pages
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNewPageModal(true)}
                    className="flex items-center gap-1 rounded bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-blue-500"
                  >
                    <Plus className="h-3 w-3" />
                    New Page
                  </button>
                </div>
                <div className="space-y-1.5">
                  {pagesList.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        setActivePageId(p.id);
                        setSelectedSectionId(null);
                        setSelectedComponentId(null);
                      }}
                      className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-xs ${
                        activePage?.id === p.id
                          ? 'border-blue-500 bg-blue-600/15 text-white'
                          : 'border-slate-800 bg-slate-800/40 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="font-semibold">{p.title}</div>
                        <div className="text-[10px] text-slate-400">
                          {p.slug} {p.isSystemPage ? '• System' : '• Custom'}
                        </div>
                      </div>
                      {!p.isSystemPage && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            commitDraft((prev) => {
                              const nextPages = { ...prev.draftPages };
                              delete nextPages[p.id];
                              return {
                                ...prev,
                                draftPages: nextPages,
                                recycleBin: [
                                  {
                                    id: uid('bin'),
                                    kind: 'page',
                                    label: p.title,
                                    pageId: p.id,
                                    payload: p,
                                    deletedAt: new Date().toISOString(),
                                  },
                                  ...prev.recycleBin,
                                ],
                              };
                            });
                            setActivePageId('home');
                            notify(`Moved "${p.title}" to Recycle Bin`);
                          }}
                          className="rounded p-1 text-slate-400 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {leftTab === 'add' && (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search components..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 py-1.5 pl-8 pr-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Section Presets
                  </h4>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'hero', label: 'Hero Banner' },
                        { id: 'text-media', label: 'Text + Media' },
                        { id: 'cards-grid', label: 'Cards Grid' },
                        { id: 'cta', label: 'CTA Block' },
                        { id: 'faq', label: 'FAQ Block' },
                        { id: 'custom', label: 'Blank Section' },
                      ] as const
                    )
                      .filter((s) =>
                        s.label.toLowerCase().includes(searchQuery.toLowerCase())
                      )
                      .map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            addSectionToPage(createPresetSection(preset.id))
                          }
                          className="rounded-lg border border-slate-800 bg-slate-800/60 px-2.5 py-2 text-left text-xs font-medium text-slate-200 hover:border-blue-500 hover:bg-slate-800"
                        >
                          + {preset.label}
                        </button>
                      ))}
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Components
                  </h4>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'heading', label: 'Heading' },
                        { id: 'subheading', label: 'Subheading' },
                        { id: 'paragraph', label: 'Paragraph' },
                        { id: 'button', label: 'Button' },
                        { id: 'media', label: 'Image / Video' },
                        { id: 'card', label: 'Feature Card' },
                        { id: 'cta', label: 'CTA Box' },
                        { id: 'faq', label: 'FAQ' },
                        { id: 'divider', label: 'Divider' },
                        { id: 'spacer', label: 'Spacer' },
                      ] as const
                    )
                      .filter((c) =>
                        c.label.toLowerCase().includes(searchQuery.toLowerCase())
                      )
                      .map((comp) => (
                        <button
                          key={comp.id}
                          type="button"
                          onClick={() =>
                            addComponentToSelectedOrNewSection(comp.id)
                          }
                          className="rounded-lg border border-slate-800 bg-slate-800/40 px-2.5 py-2 text-left text-xs text-slate-200 hover:border-blue-500 hover:bg-slate-800"
                        >
                          + {comp.label}
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {leftTab === 'layers' && (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {activePage?.title} Hierarchy
                </div>
                {activePage?.sections.length === 0 && (
                  <p className="text-xs text-slate-500">
                    No custom sections yet. Add one from the Add tab.
                  </p>
                )}
                {activePage?.sections.map((sec) => (
                  <div
                    key={sec.id}
                    className="rounded-lg border border-slate-800 bg-slate-800/30 p-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSectionId(sec.id);
                        setSelectedComponentId(null);
                      }}
                      className={`flex w-full items-center justify-between text-left text-xs font-semibold ${
                        selectedSectionId === sec.id && !selectedComponentId
                          ? 'text-blue-400'
                          : 'text-slate-200'
                      }`}
                    >
                      <span>{sec.name}</span>
                      <span className="text-[10px] text-slate-500">
                        {sec.components.length}
                      </span>
                    </button>
                    <div className="mt-1.5 space-y-1 pl-2">
                      {sec.components.map((comp) => (
                        <button
                          key={comp.id}
                          type="button"
                          onClick={() => {
                            setSelectedSectionId(sec.id);
                            setSelectedComponentId(comp.id);
                          }}
                          className={`block w-full rounded px-2 py-1 text-left text-[11px] ${
                            selectedComponentId === comp.id
                              ? 'bg-blue-600/20 text-blue-300'
                              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                          }`}
                        >
                          • {comp.name} ({comp.type})
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {leftTab === 'media' && (
              <div className="space-y-3">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-600 bg-slate-800/50 py-3 text-xs font-medium text-slate-300 hover:border-blue-500 hover:text-white">
                  <Upload className="h-4 w-4" />
                  Upload Image or Video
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
                    placeholder="Or paste media URL..."
                    className="flex-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-white outline-none"
                  />
                  <select
                    value={newMediaType}
                    onChange={(e) =>
                      setNewMediaType(e.target.value as 'image' | 'video')
                    }
                    className="rounded border border-slate-700 bg-slate-800 px-1.5 text-[11px]"
                  >
                    <option value="image">Img</option>
                    <option value="video">Vid</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddMediaByUrl}
                    className="rounded bg-blue-600 px-2 text-[11px] font-semibold text-white"
                  >
                    Add
                  </button>
                </div>

                <div className="flex gap-1 text-[11px]">
                  {(['all', 'image', 'video'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setMediaFilter(f)}
                      className={`rounded px-2 py-1 capitalize ${
                        mediaFilter === f
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {filteredMedia.map((asset) => (
                    <div
                      key={asset.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData(
                          'application/x-hutark-media',
                          JSON.stringify({
                            url: asset.url,
                            type: asset.type,
                            name: asset.name,
                          })
                        );
                      }}
                      onClick={() => applyMediaAsset(asset)}
                      className="group cursor-pointer overflow-hidden rounded-lg border border-slate-800 bg-slate-800/50 hover:border-blue-500"
                    >
                      <div className="relative h-20 bg-slate-950">
                        {asset.type === 'video' ? (
                          <div className="flex h-full items-center justify-center text-blue-400">
                            <Film className="h-6 w-6" />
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
                    </div>
                  ))}
                </div>
              </div>
            )}

            {leftTab === 'products' && (
              <div className="space-y-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Robot Products &amp; Buy Me Studio ({Object.keys(PRODUCTS).length})
                </div>
                <div className="space-y-2">
                  {Object.values(PRODUCTS).map((prod) => {
                    const current = getProductData(prod.id);
                    return (
                      <div
                        key={prod.id}
                        className="rounded-xl border border-slate-800 bg-slate-800/40 p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-semibold text-white">
                            {current.name}
                          </div>
                          <Link
                            href={`/products/${prod.id}`}
                            target="_blank"
                            className="text-[10px] text-blue-400 hover:underline"
                          >
                            View
                          </Link>
                        </div>
                        <div className="mt-0.5 truncate text-[10px] text-slate-400">
                          {current.series}
                        </div>
                        <div className="mt-2 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProduct({ product: current, tab: 'styles' })
                            }
                            className="flex-1 rounded-lg bg-slate-700 px-2 py-1 text-[11px] font-medium text-white hover:bg-slate-600"
                          >
                            Edit Product
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProduct({ product: current, tab: 'buyme' })
                            }
                            className="flex-1 rounded-lg bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-blue-500"
                          >
                            Buy Me Studio
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {leftTab === 'inquiries' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Orders &amp; Inquiries ({inquiries.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => inquiryStore.exportToCSV()}
                    className="flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[10px] text-slate-300 hover:text-white"
                  >
                    <Download className="h-3 w-3" />
                    CSV
                  </button>
                </div>
                <div className="flex flex-wrap gap-1 text-[10px]">
                  {(['all', 'new', 'in_review', 'contacted', 'completed'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setInquiryFilter(st)}
                        className={`rounded px-2 py-0.5 capitalize ${
                          inquiryFilter === st
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    )
                  )}
                </div>
                <div className="space-y-2">
                  {inquiries
                    .filter(
                      (i) => inquiryFilter === 'all' || i.status === inquiryFilter
                    )
                    .map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-800 bg-slate-800/40 p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white">
                            {item.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              inquiryStore.deleteInquiry(item.id);
                              setInquiries([...inquiryStore.getInquiries()]);
                            }}
                            className="text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="text-[10px] text-blue-400">
                          {item.type} • {item.productName || 'General'}
                        </div>
                        <div className="truncate text-[10px] text-slate-400">
                          {item.email}
                        </div>
                        <select
                          value={item.status}
                          onChange={(e) => {
                            inquiryStore.updateInquiryStatus(
                              item.id,
                              e.target.value as InquiryStatus
                            );
                            setInquiries([...inquiryStore.getInquiries()]);
                          }}
                          className="mt-2 w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-white"
                        >
                          <option value="new">New</option>
                          <option value="in_review">In Review</option>
                          <option value="contacted">Contacted</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    ))}
                  {inquiries.length === 0 && (
                    <p className="text-xs text-slate-500">No inquiries yet.</p>
                  )}
                </div>
              </div>
            )}

            {leftTab === 'templates' && (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Saved Section Templates
                </div>
                {workspace.templates.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Click the Bookmark icon on any section in the canvas to save
                    it as a reusable template.
                  </p>
                ) : (
                  workspace.templates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-800/50 p-2 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-white">
                          {tpl.name}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {tpl.category}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const cloned: StudioSection = {
                            ...JSON.parse(JSON.stringify(tpl.section)),
                            id: uid('sec'),
                          };
                          addSectionToPage(cloned);
                        }}
                        className="rounded bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white"
                      >
                        Insert
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {leftTab === 'design' && (
              <div className="space-y-3 text-xs">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Global Design System
                </div>
                {(
                  [
                    { key: 'primaryColor', label: 'Primary Color' },
                    { key: 'secondaryColor', label: 'Secondary Color' },
                    { key: 'accentColor', label: 'Accent Color' },
                  ] as const
                ).map((item) => (
                  <label key={item.key} className="block space-y-1">
                    <span className="text-slate-300">{item.label}</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={workspace.globalDesign[item.key]}
                        onChange={(e) =>
                          commitDraft((prev) => ({
                            ...prev,
                            globalDesign: {
                              ...prev.globalDesign,
                              [item.key]: e.target.value,
                            },
                          }))
                        }
                        className="h-8 w-10 cursor-pointer rounded border border-slate-700 bg-transparent"
                      />
                      <span className="font-mono text-[11px] text-slate-400">
                        {workspace.globalDesign[item.key]}
                      </span>
                    </div>
                  </label>
                ))}
                <label className="block space-y-1">
                  <span className="text-slate-300">Default Corner Radius</span>
                  <input
                    type="number"
                    value={workspace.globalDesign.defaultRadius}
                    onChange={(e) =>
                      commitDraft((prev) => ({
                        ...prev,
                        globalDesign: {
                          ...prev.globalDesign,
                          defaultRadius: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-300">Container Max Width (px)</span>
                  <input
                    type="number"
                    value={workspace.globalDesign.containerMaxWidth}
                    onChange={(e) =>
                      commitDraft((prev) => ({
                        ...prev,
                        globalDesign: {
                          ...prev.globalDesign,
                          containerMaxWidth: Number(e.target.value) || 1200,
                        },
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-white"
                  />
                </label>
              </div>
            )}
          </div>
        </aside>

        {/* Center Visual Canvas */}
        {mode !== 'manual' && (
          <main
            onClick={() => {
              setSelectedSectionId(null);
              setSelectedComponentId(null);
            }}
            className="flex-1 overflow-auto bg-slate-950 p-6"
          >
            <div
              style={{
                width: VIEWPORT_WIDTHS[viewport],
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'top center',
              }}
              className="mx-auto min-h-[70vh] overflow-hidden rounded-xl border border-slate-800 bg-white text-slate-900 shadow-2xl transition-all"
            >
              {activePage?.sections.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 px-6 py-24 text-center">
                  <Sparkles className="h-10 w-10 text-blue-500" />
                  <h3 className="text-lg font-bold text-slate-900">
                    {activePage.title} — Studio Canvas
                  </h3>
                  <p className="max-w-md text-sm text-slate-500">
                    Existing system sections remain safely preserved on the live
                    site. Add new custom sections here to extend this page, or
                    create a brand-new custom page.
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addSectionToPage(createPresetSection('hero'));
                    }}
                    className="rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    + Add First Studio Section
                  </button>
                </div>
              ) : (
                <StudioSectionRenderer
                  sections={activePage?.sections || []}
                  isEditor
                  viewport={viewport}
                  selectedSectionId={selectedSectionId}
                  selectedComponentId={selectedComponentId}
                  onSelectSection={(sid) => {
                    setSelectedSectionId(sid);
                    setSelectedComponentId(null);
                  }}
                  onSelectComponent={(sid, cid) => {
                    setSelectedSectionId(sid);
                    setSelectedComponentId(cid);
                  }}
                  onUpdateComponentText={(sid, cid, text) => {
                    updateActivePage((page) => ({
                      ...page,
                      sections: page.sections.map((s) =>
                        s.id === sid
                          ? {
                              ...s,
                              components: s.components.map((c) =>
                                c.id === cid
                                  ? {
                                      ...c,
                                      content:
                                        c.type === 'button'
                                          ? { ...c.content, buttonLabel: text }
                                          : { ...c.content, text },
                                    }
                                  : c
                              ),
                            }
                          : s
                      ),
                    }));
                  }}
                  onMoveSection={(sid, dir) => {
                    updateActivePage((page) => {
                      const idx = page.sections.findIndex((s) => s.id === sid);
                      if (idx < 0) return page;
                      const target = dir === 'up' ? idx - 1 : idx + 1;
                      if (target < 0 || target >= page.sections.length)
                        return page;
                      const copy = [...page.sections];
                      const [moved] = copy.splice(idx, 1);
                      copy.splice(target, 0, moved);
                      return { ...page, sections: copy };
                    });
                  }}
                  onDuplicateSection={(sid) => {
                    updateActivePage((page) => {
                      const idx = page.sections.findIndex((s) => s.id === sid);
                      if (idx < 0) return page;
                      const cloned: StudioSection = {
                        ...JSON.parse(JSON.stringify(page.sections[idx])),
                        id: uid('sec'),
                        name: `${page.sections[idx].name} (Copy)`,
                      };
                      const copy = [...page.sections];
                      copy.splice(idx + 1, 0, cloned);
                      return { ...page, sections: copy };
                    });
                  }}
                  onDeleteSection={(sid) => {
                    const sec = activePage?.sections.find((s) => s.id === sid);
                    if (!sec) return;
                    commitDraft((prev) => ({
                      ...prev,
                      draftPages: {
                        ...prev.draftPages,
                        [activePage.id]: {
                          ...prev.draftPages[activePage.id],
                          sections: prev.draftPages[
                            activePage.id
                          ].sections.filter((s) => s.id !== sid),
                        },
                      },
                      recycleBin: [
                        {
                          id: uid('bin'),
                          kind: 'section',
                          label: sec.name,
                          pageId: activePage.id,
                          payload: sec,
                          deletedAt: new Date().toISOString(),
                        },
                        ...prev.recycleBin,
                      ],
                    }));
                    setSelectedSectionId(null);
                    setSelectedComponentId(null);
                    notify(`Moved "${sec.name}" to Recycle Bin`);
                  }}
                  onToggleSectionHidden={(sid) => {
                    updateActivePage((page) => ({
                      ...page,
                      sections: page.sections.map((s) =>
                        s.id === sid ? { ...s, hidden: !s.hidden } : s
                      ),
                    }));
                  }}
                  onToggleSectionLocked={(sid) => {
                    updateActivePage((page) => ({
                      ...page,
                      sections: page.sections.map((s) =>
                        s.id === sid ? { ...s, locked: !s.locked } : s
                      ),
                    }));
                  }}
                  onSaveSectionTemplate={(sid) => {
                    const sec = activePage?.sections.find((s) => s.id === sid);
                    if (!sec) return;
                    commitDraft((prev) => ({
                      ...prev,
                      templates: [
                        {
                          id: uid('tpl'),
                          name: sec.name,
                          category: sec.templateType,
                          section: JSON.parse(JSON.stringify(sec)),
                          createdAt: new Date().toISOString(),
                        },
                        ...prev.templates,
                      ],
                    }));
                    notify(`Saved "${sec.name}" to Templates`);
                  }}
                  onAddComponentToSection={(sid) => {
                    setSelectedSectionId(sid);
                    setLeftTab('add');
                    notify('Pick a component from the left Add tab');
                  }}
                  onMoveComponent={(sid, cid, dir) => {
                    updateActivePage((page) => ({
                      ...page,
                      sections: page.sections.map((s) => {
                        if (s.id !== sid) return s;
                        const idx = s.components.findIndex((c) => c.id === cid);
                        const target = dir === 'up' ? idx - 1 : idx + 1;
                        if (target < 0 || target >= s.components.length)
                          return s;
                        const copy = [...s.components];
                        const [moved] = copy.splice(idx, 1);
                        copy.splice(target, 0, moved);
                        return { ...s, components: copy };
                      }),
                    }));
                  }}
                  onDuplicateComponent={(sid, cid) => {
                    updateActivePage((page) => ({
                      ...page,
                      sections: page.sections.map((s) => {
                        if (s.id !== sid) return s;
                        const idx = s.components.findIndex((c) => c.id === cid);
                        if (idx < 0) return s;
                        const cloned: StudioComponent = {
                          ...JSON.parse(JSON.stringify(s.components[idx])),
                          id: uid('comp'),
                          name: `${s.components[idx].name} (Copy)`,
                        };
                        const copy = [...s.components];
                        copy.splice(idx + 1, 0, cloned);
                        return { ...s, components: copy };
                      }),
                    }));
                  }}
                  onDeleteComponent={(sid, cid) => {
                    const sec = activePage?.sections.find((s) => s.id === sid);
                    const comp = sec?.components.find((c) => c.id === cid);
                    if (!comp) return;
                    commitDraft((prev) => ({
                      ...prev,
                      draftPages: {
                        ...prev.draftPages,
                        [activePage.id]: {
                          ...prev.draftPages[activePage.id],
                          sections: prev.draftPages[activePage.id].sections.map(
                            (s) =>
                              s.id === sid
                                ? {
                                    ...s,
                                    components: s.components.filter(
                                      (c) => c.id !== cid
                                    ),
                                  }
                                : s
                          ),
                        },
                      },
                      recycleBin: [
                        {
                          id: uid('bin'),
                          kind: 'component',
                          label: comp.name,
                          pageId: activePage.id,
                          sectionId: sid,
                          payload: comp,
                          deletedAt: new Date().toISOString(),
                        },
                        ...prev.recycleBin,
                      ],
                    }));
                    setSelectedComponentId(null);
                    notify(`Moved "${comp.name}" to Recycle Bin`);
                  }}
                  onDropMediaOnComponent={(sid, cid, media) => {
                    updateActivePage((page) => ({
                      ...page,
                      sections: page.sections.map((s) =>
                        s.id === sid
                          ? {
                              ...s,
                              components: s.components.map((c) =>
                                c.id === cid
                                  ? {
                                      ...c,
                                      content: {
                                        ...c.content,
                                        mediaType: media.type,
                                        mediaUrl: media.url,
                                        mediaAlt: media.name || c.name,
                                      },
                                    }
                                  : c
                              ),
                            }
                          : s
                      ),
                    }));
                    notify(`Replaced media with ${media.type}`);
                  }}
                />
              )}

              {(activePage?.sections.length || 0) > 0 && (
                <div className="border-t border-dashed border-slate-200 bg-slate-50 p-4 text-center">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addSectionToPage(createPresetSection('custom'));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-600"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Section
                  </button>
                </div>
              )}
            </div>
          </main>
        )}

        {/* Right Inspector / Full Manual CMS Panel */}
        <aside
          className={`${
            mode === 'manual' ? 'flex-1' : 'w-80 shrink-0 border-l border-slate-800'
          } flex flex-col overflow-hidden bg-slate-900`}
        >
          <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-800 px-2 py-2">
            {(
              [
                { id: 'content', label: 'Content' },
                { id: 'media', label: 'Media' },
                { id: 'layout', label: 'Layout' },
                { id: 'design', label: 'Design' },
                { id: 'animation', label: 'Motion' },
                { id: 'responsive', label: 'Device' },
                { id: 'seo', label: 'Page/SEO' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setInspectorTab(tab.id)}
                className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium ${
                  inspectorTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 text-xs">
            {mode === 'manual' && (
              <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Manual CMS Structure — {activePage?.title}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Select any section or component below to edit its fields in
                      structured CMS form mode.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addSectionToPage(createPresetSection('custom'))
                    }
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    + Add Section
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                      <tr>
                        <th className="py-2 pr-3">Section</th>
                        <th className="py-2 pr-3">Components</th>
                        <th className="py-2 pr-3">Columns</th>
                        <th className="py-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {activePage?.sections.map((sec) => (
                        <tr
                          key={sec.id}
                          className={
                            selectedSectionId === sec.id
                              ? 'bg-blue-600/10'
                              : ''
                          }
                        >
                          <td className="py-2 pr-3 font-semibold text-white">
                            {sec.name}
                          </td>
                          <td className="py-2 pr-3">
                            <div className="flex flex-wrap gap-1">
                              {sec.components.map((c) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedSectionId(sec.id);
                                    setSelectedComponentId(c.id);
                                  }}
                                  className={`rounded px-2 py-0.5 text-[11px] ${
                                    selectedComponentId === c.id
                                      ? 'bg-blue-600 text-white'
                                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                  }`}
                                >
                                  {c.name}
                                </button>
                              ))}
                            </div>
                          </td>
                          <td className="py-2 pr-3 text-slate-300">
                            {sec.layout.columns} col
                          </td>
                          <td className="py-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSectionId(sec.id);
                                setSelectedComponentId(null);
                              }}
                              className="text-blue-400 hover:underline"
                            >
                              Edit Section
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Inspector Panels */}
            {inspectorTab === 'seo' && activePage && (
              <div className="space-y-3">
                <h4 className="font-semibold text-white">Page & SEO Settings</h4>
                <label className="block space-y-1">
                  <span className="text-slate-400">Page Title</span>
                  <input
                    value={activePage.title}
                    onChange={(e) =>
                      updateActivePage((p) => ({ ...p, title: e.target.value }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  />
                </label>
                {!activePage.isSystemPage && (
                  <label className="block space-y-1">
                    <span className="text-slate-400">URL Slug</span>
                    <input
                      value={activePage.slug}
                      onChange={(e) =>
                        updateActivePage((p) => ({ ...p, slug: e.target.value }))
                      }
                      className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                    />
                  </label>
                )}
                <label className="block space-y-1">
                  <span className="text-slate-400">SEO Meta Title</span>
                  <input
                    value={activePage.seoTitle || ''}
                    onChange={(e) =>
                      updateActivePage((p) => ({
                        ...p,
                        seoTitle: e.target.value,
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-400">SEO Meta Description</span>
                  <textarea
                    rows={3}
                    value={activePage.seoDescription || ''}
                    onChange={(e) =>
                      updateActivePage((p) => ({
                        ...p,
                        seoDescription: e.target.value,
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  />
                </label>
                <label className="flex items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={activePage.published}
                    onChange={(e) =>
                      updateActivePage((p) => ({
                        ...p,
                        published: e.target.checked,
                      }))
                    }
                  />
                  Published on live site
                </label>
              </div>
            )}

            {inspectorTab !== 'seo' && !selectedSection && !selectedComponent && (
              <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4 text-center text-slate-400">
                Click any section or component on the canvas (or in Layers) to
                inspect and edit its properties.
              </div>
            )}

            {inspectorTab === 'content' && selectedComponent && (
              <div className="space-y-3">
                <h4 className="font-semibold text-white">
                  {selectedComponent.name} Content
                </h4>
                <label className="block space-y-1">
                  <span className="text-slate-400">Component Label</span>
                  <input
                    value={selectedComponent.name}
                    onChange={(e) =>
                      updateSelectedComponent((c) => ({
                        ...c,
                        name: e.target.value,
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  />
                </label>
                {selectedComponent.type !== 'button' &&
                  selectedComponent.type !== 'media' &&
                  selectedComponent.type !== 'divider' &&
                  selectedComponent.type !== 'spacer' && (
                    <label className="block space-y-1">
                      <span className="text-slate-400">Text</span>
                      <textarea
                        rows={3}
                        value={selectedComponent.content.text || ''}
                        onChange={(e) =>
                          updateSelectedComponent((c) => ({
                            ...c,
                            content: { ...c.content, text: e.target.value },
                          }))
                        }
                        className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                      />
                    </label>
                  )}
                {(selectedComponent.type === 'card' ||
                  selectedComponent.type === 'cta') && (
                  <label className="block space-y-1">
                    <span className="text-slate-400">Subtext</span>
                    <textarea
                      rows={2}
                      value={selectedComponent.content.subtext || ''}
                      onChange={(e) =>
                        updateSelectedComponent((c) => ({
                          ...c,
                          content: { ...c.content, subtext: e.target.value },
                        }))
                      }
                      className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                    />
                  </label>
                )}
                {(selectedComponent.type === 'button' ||
                  selectedComponent.type === 'card' ||
                  selectedComponent.type === 'cta') && (
                  <>
                    <label className="block space-y-1">
                      <span className="text-slate-400">Button Label</span>
                      <input
                        value={selectedComponent.content.buttonLabel || ''}
                        onChange={(e) =>
                          updateSelectedComponent((c) => ({
                            ...c,
                            content: {
                              ...c.content,
                              buttonLabel: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-slate-400">Button Link URL</span>
                      <input
                        value={selectedComponent.content.buttonHref || ''}
                        onChange={(e) =>
                          updateSelectedComponent((c) => ({
                            ...c,
                            content: {
                              ...c.content,
                              buttonHref: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                      />
                    </label>
                  </>
                )}
              </div>
            )}

            {inspectorTab === 'media' && selectedComponent && (
              <div className="space-y-3">
                <h4 className="font-semibold text-white">
                  Universal Media (Image ↔ Video)
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {(['image', 'video'] as const).map((mt) => (
                    <button
                      key={mt}
                      type="button"
                      onClick={() =>
                        updateSelectedComponent((c) => ({
                          ...c,
                          content: { ...c.content, mediaType: mt },
                        }))
                      }
                      className={`rounded-lg border py-2 font-semibold capitalize ${
                        (selectedComponent.content.mediaType || 'image') === mt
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
                    value={selectedComponent.content.mediaUrl || ''}
                    onChange={(e) =>
                      updateSelectedComponent((c) => ({
                        ...c,
                        content: { ...c.content, mediaUrl: e.target.value },
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-400">Object Fit</span>
                  <select
                    value={selectedComponent.content.objectFit || 'cover'}
                    onChange={(e) =>
                      updateSelectedComponent((c) => ({
                        ...c,
                        content: {
                          ...c.content,
                          objectFit: e.target.value as 'cover' | 'contain',
                        },
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  >
                    <option value="cover">Cover</option>
                    <option value="contain">Contain</option>
                  </select>
                </label>
              </div>
            )}

            {inspectorTab === 'layout' && selectedSection && (
              <div className="space-y-3">
                <h4 className="font-semibold text-white">Section Layout</h4>
                <label className="block space-y-1">
                  <span className="text-slate-400">Columns</span>
                  <select
                    value={selectedSection.layout.columns}
                    onChange={(e) =>
                      updateSelectedSection((s) => ({
                        ...s,
                        layout: {
                          ...s.layout,
                          columns: Number(e.target.value) as 1 | 2 | 3,
                        },
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  >
                    <option value={1}>1 Column</option>
                    <option value={2}>2 Columns</option>
                    <option value={3}>3 Columns</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-400">Vertical Padding (px)</span>
                  <input
                    type="number"
                    value={selectedSection.layout.paddingY}
                    onChange={(e) =>
                      updateSelectedSection((s) => ({
                        ...s,
                        layout: {
                          ...s.layout,
                          paddingY: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-400">Grid Gap (px)</span>
                  <input
                    type="number"
                    value={selectedSection.layout.gap}
                    onChange={(e) =>
                      updateSelectedSection((s) => ({
                        ...s,
                        layout: {
                          ...s.layout,
                          gap: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  />
                </label>
                {selectedComponent && (
                  <div className="mt-4 space-y-2 border-t border-slate-800 pt-3">
                    <h5 className="font-semibold text-slate-200">
                      Component Offset & Size
                    </h5>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-slate-400">X Offset</span>
                        <input
                          type="number"
                          value={selectedComponent.style.x || 0}
                          onChange={(e) =>
                            updateSelectedComponent((c) => ({
                              ...c,
                              style: { ...c.style, x: Number(e.target.value) },
                            }))
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-400">Y Offset</span>
                        <input
                          type="number"
                          value={selectedComponent.style.y || 0}
                          onChange={(e) =>
                            updateSelectedComponent((c) => ({
                              ...c,
                              style: { ...c.style, y: Number(e.target.value) },
                            }))
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}

            {inspectorTab === 'design' && (selectedComponent || selectedSection) && (
              <div className="space-y-3">
                {selectedSection && (
                  <div className="space-y-2 border-b border-slate-800 pb-3">
                    <h4 className="font-semibold text-white">
                      Section Background
                    </h4>
                    <select
                      value={selectedSection.background.type}
                      onChange={(e) =>
                        updateSelectedSection((s) => ({
                          ...s,
                          background: {
                            ...s.background,
                            type: e.target.value as
                              | 'solid'
                              | 'gradient'
                              | 'image'
                              | 'video',
                          },
                        }))
                      }
                      className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-white"
                    >
                      <option value="solid">Solid Color</option>
                      <option value="gradient">Gradient</option>
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </select>
                    {selectedSection.background.type === 'solid' && (
                      <input
                        type="color"
                        value={selectedSection.background.color || '#ffffff'}
                        onChange={(e) =>
                          updateSelectedSection((s) => ({
                            ...s,
                            background: {
                              ...s.background,
                              color: e.target.value,
                            },
                          }))
                        }
                        className="h-9 w-full cursor-pointer rounded border border-slate-700 bg-transparent"
                      />
                    )}
                    {selectedSection.background.type === 'gradient' && (
                      <input
                        value={selectedSection.background.gradient || ''}
                        onChange={(e) =>
                          updateSelectedSection((s) => ({
                            ...s,
                            background: {
                              ...s.background,
                              gradient: e.target.value,
                            },
                          }))
                        }
                        placeholder="linear-gradient(...)"
                        className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-white"
                      />
                    )}
                    {(selectedSection.background.type === 'image' ||
                      selectedSection.background.type === 'video') && (
                      <input
                        value={selectedSection.background.mediaUrl || ''}
                        onChange={(e) =>
                          updateSelectedSection((s) => ({
                            ...s,
                            background: {
                              ...s.background,
                              mediaUrl: e.target.value,
                            },
                          }))
                        }
                        placeholder="Media URL"
                        className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-white"
                      />
                    )}
                  </div>
                )}

                {selectedComponent && (
                  <div className="space-y-2">
                    <h4 className="font-semibold text-white">
                      Component Styling
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-slate-400">Text Color</span>
                        <input
                          type="color"
                          value={selectedComponent.style.textColor || '#0f172a'}
                          onChange={(e) =>
                            updateSelectedComponent((c) => ({
                              ...c,
                              style: { ...c.style, textColor: e.target.value },
                            }))
                          }
                          className="h-8 w-full cursor-pointer rounded border border-slate-700 bg-transparent"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-400">Bg Color</span>
                        <input
                          type="color"
                          value={
                            selectedComponent.style.backgroundColor || '#ffffff'
                          }
                          onChange={(e) =>
                            updateSelectedComponent((c) => ({
                              ...c,
                              style: {
                                ...c.style,
                                backgroundColor: e.target.value,
                              },
                            }))
                          }
                          className="h-8 w-full cursor-pointer rounded border border-slate-700 bg-transparent"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-slate-400">Font Size</span>
                        <input
                          type="number"
                          value={selectedComponent.style.fontSize || 16}
                          onChange={(e) =>
                            updateSelectedComponent((c) => ({
                              ...c,
                              style: {
                                ...c.style,
                                fontSize: Number(e.target.value) || 16,
                              },
                            }))
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-400">Radius</span>
                        <input
                          type="number"
                          value={selectedComponent.style.borderRadius || 0}
                          onChange={(e) =>
                            updateSelectedComponent((c) => ({
                              ...c,
                              style: {
                                ...c.style,
                                borderRadius: Number(e.target.value) || 0,
                              },
                            }))
                          }
                          className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-white"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}

            {inspectorTab === 'animation' && selectedComponent && (
              <div className="space-y-3">
                <h4 className="font-semibold text-white">Component Animation</h4>
                <label className="block space-y-1">
                  <span className="text-slate-400">Preset</span>
                  <select
                    value={selectedComponent.animation?.preset || 'none'}
                    onChange={(e) =>
                      updateSelectedComponent((c) => ({
                        ...c,
                        animation: {
                          preset: e.target.value as StudioAnimationPreset,
                          duration: c.animation?.duration ?? 0.5,
                          delay: c.animation?.delay ?? 0,
                        },
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  >
                    <option value="none">None</option>
                    <option value="fade-in">Fade In</option>
                    <option value="slide-up">Slide Up</option>
                    <option value="slide-left">Slide Left</option>
                    <option value="scale-in">Scale In</option>
                    <option value="blur-reveal">Blur Reveal</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-400">Duration (seconds)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={selectedComponent.animation?.duration ?? 0.5}
                    onChange={(e) =>
                      updateSelectedComponent((c) => ({
                        ...c,
                        animation: {
                          preset: c.animation?.preset || 'fade-in',
                          duration: Number(e.target.value) || 0.5,
                          delay: c.animation?.delay ?? 0,
                        },
                      }))
                    }
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  />
                </label>
              </div>
            )}

            {inspectorTab === 'responsive' && selectedComponent && (
              <div className="space-y-3">
                <h4 className="font-semibold text-white">
                  Responsive Visibility
                </h4>
                <label className="flex items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(
                      selectedComponent.responsive?.hiddenOnMobile
                    )}
                    onChange={(e) =>
                      updateSelectedComponent((c) => ({
                        ...c,
                        responsive: {
                          ...c.responsive,
                          hiddenOnMobile: e.target.checked,
                        },
                      }))
                    }
                  />
                  Hide on Mobile
                </label>
                <label className="flex items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(
                      selectedComponent.responsive?.hiddenOnTablet
                    )}
                    onChange={(e) =>
                      updateSelectedComponent((c) => ({
                        ...c,
                        responsive: {
                          ...c.responsive,
                          hiddenOnTablet: e.target.checked,
                        },
                      }))
                    }
                  />
                  Hide on Tablet
                </label>
                <label className="flex items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(
                      selectedComponent.responsive?.hiddenOnDesktop
                    )}
                    onChange={(e) =>
                      updateSelectedComponent((c) => ({
                        ...c,
                        responsive: {
                          ...c.responsive,
                          hiddenOnDesktop: e.target.checked,
                        },
                      }))
                    }
                  />
                  Hide on Desktop
                </label>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* New Page Modal */}
      {showNewPageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Create Custom Page
              </h3>
              <button
                type="button"
                onClick={() => setShowNewPageModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="text-slate-300">Page Title</span>
                <input
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  placeholder="e.g. Enterprise Solutions"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-slate-300">URL Slug (optional)</span>
                <input
                  value={newPageSlug}
                  onChange={(e) => setNewPageSlug(e.target.value)}
                  placeholder="e.g. enterprise-solutions"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewPageModal(false)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreatePage}
                className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white"
              >
                Create Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Version History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Version History</h3>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto">
              {workspace.versions.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No published snapshots yet. Click Publish to create v1.
                </p>
              ) : (
                workspace.versions.map((ver) => (
                  <div
                    key={ver.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-800/40 p-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">
                        v{ver.versionNumber} — {ver.summary}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {ver.author} • {new Date(ver.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = studioStore.restoreVersion(ver.id);
                        setWorkspace(next);
                        setShowHistoryModal(false);
                        notify(`Restored draft to v${ver.versionNumber}`);
                      }}
                      className="flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Recycle Bin Modal */}
      {showRecycleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Recycle Bin</h3>
              <button
                type="button"
                onClick={() => setShowRecycleModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto">
              {workspace.recycleBin.length === 0 ? (
                <p className="text-xs text-slate-400">Recycle Bin is empty.</p>
              ) : (
                workspace.recycleBin.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-800/40 p-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">
                        [{item.kind.toUpperCase()}] {item.label}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Deleted {new Date(item.deletedAt).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        commitDraft((prev) => {
                          const remaining = prev.recycleBin.filter(
                            (r) => r.id !== item.id
                          );
                          const nextPages = { ...prev.draftPages };
                          if (item.kind === 'page' && item.pageId) {
                            nextPages[item.pageId] =
                              item.payload as StudioPageConfig;
                          } else if (
                            item.kind === 'section' &&
                            item.pageId &&
                            nextPages[item.pageId]
                          ) {
                            nextPages[item.pageId] = {
                              ...nextPages[item.pageId],
                              sections: [
                                ...nextPages[item.pageId].sections,
                                item.payload as StudioSection,
                              ],
                            };
                          } else if (
                            item.kind === 'component' &&
                            item.pageId &&
                            item.sectionId &&
                            nextPages[item.pageId]
                          ) {
                            nextPages[item.pageId] = {
                              ...nextPages[item.pageId],
                              sections: nextPages[item.pageId].sections.map(
                                (s) =>
                                  s.id === item.sectionId
                                    ? {
                                        ...s,
                                        components: [
                                          ...s.components,
                                          item.payload as StudioComponent,
                                        ],
                                      }
                                    : s
                              ),
                            };
                          }
                          return {
                            ...prev,
                            draftPages: nextPages,
                            recycleBin: remaining,
                          };
                        });
                        notify(`Restored "${item.label}"`);
                      }}
                      className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {editingProduct && (
        <AdminProductEditorDrawer
          product={editingProduct.product}
          isOpen={true}
          initialTab={editingProduct.tab}
          onClose={() => setEditingProduct(null)}
          onProductUpdated={(updated) => {
            setEditingProduct({ product: updated, tab: editingProduct.tab });
            notify(`Saved ${updated.name} changes`);
          }}
        />
      )}

      {showSecurityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Admin Security</h3>
              <button
                type="button"
                onClick={() => setShowSecurityModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="text-slate-300">New Admin ID</span>
                <input
                  value={newAdminId}
                  onChange={(e) => setNewAdminId(e.target.value)}
                  placeholder="Enter new admin ID"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-slate-300">New Password</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSecurityModal(false)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = adminAuth.updateCredentials(newAdminId, newPassword);
                  if (res.success) {
                    setNewAdminId('');
                    setNewPassword('');
                    setShowSecurityModal(false);
                    notify('Admin credentials updated');
                  } else {
                    notify(res.message || 'Failed to update credentials');
                  }
                }}
                className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white"
              >
                Update Credentials
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-slate-900 px-4 py-2.5 text-xs font-medium text-emerald-300 shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
