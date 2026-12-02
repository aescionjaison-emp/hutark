'use client';

export type StudioComponentType =
  | 'heading'
  | 'subheading'
  | 'paragraph'
  | 'button'
  | 'media'
  | 'card'
  | 'divider'
  | 'spacer'
  | 'faq'
  | 'cta';

export type StudioAnimationPreset =
  | 'none'
  | 'fade-in'
  | 'slide-up'
  | 'slide-left'
  | 'scale-in'
  | 'blur-reveal';

export interface StudioResponsiveOverrides {
  hiddenOnMobile?: boolean;
  hiddenOnTablet?: boolean;
  hiddenOnDesktop?: boolean;
  mobileFontSize?: number;
  mobilePaddingY?: number;
}

export interface StudioComponent {
  id: string;
  type: StudioComponentType;
  name: string;
  locked?: boolean;
  hidden?: boolean;
  content: {
    text?: string;
    subtext?: string;
    buttonLabel?: string;
    buttonHref?: string;
    mediaType?: 'image' | 'video';
    mediaUrl?: string;
    mediaAlt?: string;
    autoplay?: boolean;
    loop?: boolean;
    muted?: boolean;
    objectFit?: 'cover' | 'contain';
    faqItems?: Array<{ q: string; a: string }>;
  };
  style: {
    textColor?: string;
    backgroundColor?: string;
    backgroundGradient?: string;
    fontSize?: number;
    fontWeight?: number;
    textAlign?: 'left' | 'center' | 'right';
    padding?: number;
    borderRadius?: number;
    borderColor?: string;
    borderWidth?: number;
    width?: string;
    height?: string;
    opacity?: number;
    x?: number;
    y?: number;
    zIndex?: number;
  };
  animation?: {
    preset: StudioAnimationPreset;
    duration: number;
    delay: number;
  };
  responsive?: StudioResponsiveOverrides;
}

export interface StudioSection {
  id: string;
  name: string;
  templateType:
    | 'hero'
    | 'text-media'
    | 'cards-grid'
    | 'cta'
    | 'faq'
    | 'custom';
  hidden?: boolean;
  locked?: boolean;
  background: {
    type: 'solid' | 'gradient' | 'image' | 'video';
    color?: string;
    gradient?: string;
    mediaUrl?: string;
    overlayOpacity?: number;
  };
  layout: {
    paddingY: number;
    maxWidth: string;
    columns: 1 | 2 | 3;
    gap: number;
    align: 'left' | 'center' | 'right';
  };
  animation?: {
    preset: StudioAnimationPreset;
    duration: number;
  };
  components: StudioComponent[];
}

export interface StudioPageConfig {
  id: string;
  title: string;
  slug: string;
  isSystemPage: boolean;
  published: boolean;
  showInNav?: boolean;
  showHeader?: boolean;
  showFooter?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  sections: StudioSection[];
  updatedAt: string;
}

export interface StudioMediaAsset {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video';
  folder: string;
  sizeLabel?: string;
  uploadedAt: string;
}

export interface StudioTemplate {
  id: string;
  name: string;
  category: string;
  section: StudioSection;
  createdAt: string;
}

export interface StudioVersionSnapshot {
  id: string;
  versionNumber: number;
  author: string;
  summary: string;
  createdAt: string;
  pages: Record<string, StudioPageConfig>;
}

export interface StudioRecycleItem {
  id: string;
  kind: 'page' | 'section' | 'component' | 'template';
  label: string;
  pageId?: string;
  sectionId?: string;
  payload: unknown;
  deletedAt: string;
}

export interface StudioGlobalDesign {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  headingFont: string;
  bodyFont: string;
  defaultRadius: number;
  containerMaxWidth: number;
}

export interface StudioWorkspaceState {
  schemaVersion: number;
  draftPages: Record<string, StudioPageConfig>;
  publishedPages: Record<string, StudioPageConfig>;
  mediaLibrary: StudioMediaAsset[];
  templates: StudioTemplate[];
  versions: StudioVersionSnapshot[];
  recycleBin: StudioRecycleItem[];
  globalDesign: StudioGlobalDesign;
  lastSavedAt: string;
  lastPublishedAt?: string;
  publishedRevision: number;
}

const STUDIO_STORAGE_KEY = 'hutark_admin_studio_v1';
const STUDIO_EVENT = 'hutark_studio_updated';

export const DEFAULT_STUDIO_PAGES: Record<string, StudioPageConfig> = {
  home: {
    id: 'home',
    title: 'Home Page',
    slug: '/',
    isSystemPage: true,
    published: true,
    showInNav: true,
    showHeader: true,
    showFooter: true,
    seoTitle: 'HUTARK Robotics — Autonomous Embodied Intelligence',
    seoDescription: 'General-purpose humanoid robots and physical AI platforms.',
    updatedAt: new Date().toISOString(),
    sections: [
      {
        id: 'home-hero-sec',
        name: 'Home Hero Showcase',
        templateType: 'hero',
        background: { type: 'solid', color: '#060709' },
        layout: { paddingY: 80, maxWidth: '1320px', columns: 1, gap: 24, align: 'center' },
        animation: { preset: 'fade-in', duration: 0.6 },
        components: [
          {
            id: 'home-hero-h1',
            type: 'heading',
            name: 'Hero Headline',
            content: { text: 'CREATE UNLIMITED PRODUCTIVITY WITH PHYSICAL AI' },
            style: { textColor: '#ffffff', fontSize: 44, fontWeight: 700, textAlign: 'center' },
          },
          {
            id: 'home-hero-p',
            type: 'paragraph',
            name: 'Hero Subtitle',
            content: { text: 'General-purpose bipedal, wheeled-bipedal, and quadruped robots engineered for commercial scale.' },
            style: { textColor: '#cbd5e1', fontSize: 16, fontWeight: 400, textAlign: 'center' },
          },
          {
            id: 'home-hero-cta',
            type: 'button',
            name: 'Primary CTA Button',
            content: { buttonLabel: 'Explore Fleet', buttonHref: '/products' },
            style: { backgroundColor: '#0062c5', textColor: '#ffffff', borderRadius: 100, fontSize: 14, fontWeight: 600 },
          },
        ],
      },
    ],
  },
  about: {
    id: 'about',
    title: 'About Us',
    slug: '/about',
    isSystemPage: true,
    published: true,
    showInNav: true,
    showHeader: true,
    showFooter: true,
    seoTitle: 'About HUTARK — Mission, Milestones & Leadership',
    seoDescription: 'Discover HUTARK robotics engineering, milestones, leadership, and careers.',
    updatedAt: new Date().toISOString(),
    sections: [
      {
        id: 'about-hero-sec',
        name: 'About Hero',
        templateType: 'hero',
        background: { type: 'solid', color: '#060d18' },
        layout: { paddingY: 72, maxWidth: '1320px', columns: 1, gap: 20, align: 'center' },
        animation: { preset: 'fade-in', duration: 0.6 },
        components: [
          {
            id: 'about-hero-h1',
            type: 'heading',
            name: 'About Title',
            content: { text: 'CREATE UNLIMITED PRODUCTIVITY VIA INTELLIGENT MACHINES' },
            style: { textColor: '#ffffff', fontSize: 40, fontWeight: 700, textAlign: 'center' },
          },
        ],
      },
    ],
  },
  products: {
    id: 'products',
    title: 'Products Fleet',
    slug: '/products',
    isSystemPage: true,
    published: true,
    showInNav: true,
    showHeader: true,
    showFooter: true,
    seoTitle: 'HUTARK Products — Humanoid & Quadruped Robots',
    seoDescription: 'Browse all HUTARK A, X, G, D, and C series robots.',
    updatedAt: new Date().toISOString(),
    sections: [
      {
        id: 'products-hero-sec',
        name: 'Products Header',
        templateType: 'hero',
        background: { type: 'solid', color: '#ffffff' },
        layout: { paddingY: 64, maxWidth: '1320px', columns: 1, gap: 16, align: 'left' },
        components: [
          {
            id: 'products-hero-h1',
            type: 'heading',
            name: 'Fleet Headline',
            content: { text: 'Autonomous Embodied Robots & Dexterous Platforms' },
            style: { textColor: '#111827', fontSize: 42, fontWeight: 800, textAlign: 'left' },
          },
        ],
      },
    ],
  },
  rd: {
    id: 'rd',
    title: 'R & D Innovation',
    slug: '/rd',
    isSystemPage: true,
    published: true,
    showInNav: true,
    showHeader: true,
    showFooter: true,
    seoTitle: 'R & D — HUTARK Physical AI Research',
    seoDescription: 'Ongoing robotics research, Link-U OS, and foundation models.',
    updatedAt: new Date().toISOString(),
    sections: [
      {
        id: 'rd-hero-sec',
        name: 'R&D Hero',
        templateType: 'hero',
        background: { type: 'solid', color: '#f8fafc' },
        layout: { paddingY: 64, maxWidth: '1320px', columns: 1, gap: 16, align: 'center' },
        components: [
          {
            id: 'rd-hero-h1',
            type: 'heading',
            name: 'R&D Headline',
            content: { text: 'R & D: The Physical AI Architecture' },
            style: { textColor: '#111827', fontSize: 42, fontWeight: 800, textAlign: 'center' },
          },
        ],
      },
    ],
  },
  contact: {
    id: 'contact',
    title: 'Contact Page',
    slug: '/contact',
    isSystemPage: true,
    published: true,
    showInNav: true,
    showHeader: true,
    showFooter: true,
    seoTitle: 'Contact HUTARK',
    seoDescription: 'Enterprise sales, live demos, and career inquiries.',
    updatedAt: new Date().toISOString(),
    sections: [
      {
        id: 'contact-hero-sec',
        name: 'Contact Hero',
        templateType: 'hero',
        background: { type: 'solid', color: '#ffffff' },
        layout: { paddingY: 64, maxWidth: '1320px', columns: 1, gap: 16, align: 'center' },
        components: [
          {
            id: 'contact-hero-h1',
            type: 'heading',
            name: 'Contact Headline',
            content: { text: 'Contact HUTARK' },
            style: { textColor: '#111827', fontSize: 44, fontWeight: 800, textAlign: 'center' },
          },
        ],
      },
    ],
  },
};

export const DEFAULT_MEDIA_LIBRARY: StudioMediaAsset[] = [
  {
    id: 'media-1',
    name: 'A3 Ultra Studio Cutout',
    url: '/uploads/images/20261019/d000d7c155d324f34dde6ae2d90e04b8.png',
    type: 'image',
    folder: 'Product Images',
    uploadedAt: new Date().toISOString(),
  },
  {
    id: 'media-2',
    name: 'Buy Me Robot Palm (1080p)',
    url: '/images/products/robot_buy_me_palm_rings_1920x1080.jpg',
    type: 'image',
    folder: 'Buy Me Assets',
    uploadedAt: new Date().toISOString(),
  },
  {
    id: 'media-3',
    name: 'Macro Tactile Hand',
    url: '/uploads/images/20261029/33d570751012965d2455b2f1c9a6d43d.jpg',
    type: 'image',
    folder: 'Robotic Assets',
    uploadedAt: new Date().toISOString(),
  },
  {
    id: 'media-4',
    name: 'Cognitive AI Portrait',
    url: '/uploads/images/20261030/3b46c5afb682b2c6798d153344ad4cc3.jpg',
    type: 'image',
    folder: 'Hero Media',
    uploadedAt: new Date().toISOString(),
  },
];

export const DEFAULT_STUDIO_STATE: StudioWorkspaceState = {
  schemaVersion: 1,
  draftPages: DEFAULT_STUDIO_PAGES,
  publishedPages: DEFAULT_STUDIO_PAGES,
  mediaLibrary: DEFAULT_MEDIA_LIBRARY,
  templates: [],
  versions: [
    {
      id: 'ver-initial',
      versionNumber: 1,
      author: 'System Migration',
      summary: 'Initial canonical HUTARK site snapshot',
      createdAt: new Date().toISOString(),
      pages: DEFAULT_STUDIO_PAGES,
    },
  ],
  recycleBin: [],
  globalDesign: {
    primaryColor: '#0062c5',
    secondaryColor: '#060d18',
    accentColor: '#1890ff',
    headingFont: 'Space Grotesk, Inter, sans-serif',
    bodyFont: 'Inter, system-ui, sans-serif',
    defaultRadius: 16,
    containerMaxWidth: 1320,
  },
  lastSavedAt: new Date().toISOString(),
  lastPublishedAt: new Date().toISOString(),
  publishedRevision: 1,
};

export const studioStore = {
  getState(): StudioWorkspaceState {
    if (typeof window === 'undefined') return DEFAULT_STUDIO_STATE;
    try {
      const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
      if (!raw) return DEFAULT_STUDIO_STATE;
      const parsed = JSON.parse(raw) as Partial<StudioWorkspaceState>;
      return {
        ...DEFAULT_STUDIO_STATE,
        ...parsed,
        draftPages: { ...DEFAULT_STUDIO_PAGES, ...(parsed.draftPages || {}) },
        publishedPages: { ...DEFAULT_STUDIO_PAGES, ...(parsed.publishedPages || {}) },
        mediaLibrary:
          parsed.mediaLibrary && parsed.mediaLibrary.length > 0
            ? parsed.mediaLibrary
            : DEFAULT_MEDIA_LIBRARY,
        globalDesign: {
          ...DEFAULT_STUDIO_STATE.globalDesign,
          ...(parsed.globalDesign || {}),
        },
      };
    } catch {
      return DEFAULT_STUDIO_STATE;
    }
  },

  saveDraftState(nextState: StudioWorkspaceState): StudioWorkspaceState {
    const stamped: StudioWorkspaceState = {
      ...nextState,
      lastSavedAt: new Date().toISOString(),
    };
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(stamped));
        window.dispatchEvent(new CustomEvent(STUDIO_EVENT, { detail: stamped }));
      } catch (e) {
        console.error('[studioStore] Failed to persist draft:', e);
      }
    }
    return stamped;
  },

  publishAll(author = 'Super Admin', summary = 'Published draft changes'): StudioWorkspaceState {
    const current = this.getState();
    const nextRev = (current.publishedRevision || 1) + 1;
    const snapshot: StudioVersionSnapshot = {
      id: `ver-${Date.now()}`,
      versionNumber: nextRev,
      author,
      summary,
      createdAt: new Date().toISOString(),
      pages: JSON.parse(JSON.stringify(current.draftPages)),
    };
    const next: StudioWorkspaceState = {
      ...current,
      publishedPages: JSON.parse(JSON.stringify(current.draftPages)),
      publishedRevision: nextRev,
      lastPublishedAt: new Date().toISOString(),
      versions: [snapshot, ...(current.versions || [])].slice(0, 25),
    };
    return this.saveDraftState(next);
  },

  restoreVersion(versionId: string): StudioWorkspaceState {
    const current = this.getState();
    const target = current.versions.find((v) => v.id === versionId);
    if (!target) return current;
    return this.saveDraftState({
      ...current,
      draftPages: JSON.parse(JSON.stringify(target.pages)),
    });
  },

  subscribe(callback: (state: StudioWorkspaceState) => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const handler = () => callback(this.getState());
    window.addEventListener(STUDIO_EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(STUDIO_EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  },
};
