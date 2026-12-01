'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { 
  ArrowRight, 
  Search, 
  SlidersHorizontal, 
  Layers, 
  Cpu, 
  Zap, 
  Battery, 
  ShieldCheck, 
  Activity, 
  CheckCircle2, 
  Eye, 
  ExternalLink,
  ChevronRight,
  Sparkles,
  Table,
  LayoutGrid,
  X
} from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { ProductData } from '../../types';
import { 
  siteContentStore, 
  DEFAULT_PRODUCTS_PAGE_CONTENT, 
  ProductsPageContent,
  DexterousHandItem
} from '../../services/siteContentStore';

// Series filter definitions
const SERIES_FILTERS = [
  { id: 'all', label: 'All Fleet Models', count: 14 },
  { id: 'A Series', label: 'HUTARK A Series (Bipedal Humanoid)', count: 4 },
  { id: 'X Series', label: 'HUTARK X Series (Wheeled-Bipedal)', count: 2 },
  { id: 'G Series', label: 'HUTARK G Series (Commercial Service)', count: 3 },
  { id: 'D Series', label: 'HUTARK D Series (Dynamic Quadruped)', count: 4 },
  { id: 'C Series', label: 'HUTARK C Series (Industrial Facility)', count: 1 },
  { id: 'hands', label: 'AGILINK Dexterous Hands', count: 4 }
];

function SeriesQuerySync({ onSelectSeries }: { onSelectSeries: (seriesId: string) => void }) {
  const searchParams = useSearchParams();
  const seriesParam = searchParams.get('series');

  useEffect(() => {
    if (!seriesParam) {
      onSelectSeries('all');
      return;
    }
    const normalized = seriesParam.trim().toLowerCase();
    const matched = SERIES_FILTERS.find(
      (f) => f.id.toLowerCase() === normalized || f.label.toLowerCase().includes(normalized)
    );
    if (matched) {
      onSelectSeries(matched.id);
    }
  }, [seriesParam, onSelectSeries]);

  return null;
}

export default function ProductsPage() {
  const [content, setContent] = useState<ProductsPageContent>(() => {
    return siteContentStore.getSiteContent().productsPage || DEFAULT_PRODUCTS_PAGE_CONTENT;
  });

  useEffect(() => {
    const unsubStore = siteContentStore.subscribe((sc) => {
      if (sc.productsPage) {
        setContent(sc.productsPage);
      }
    });
    return () => {
      unsubStore();
    };
  }, []);

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const allProducts = useMemo(() => Object.values(PRODUCTS), []);

  // Filter products by tab and search
  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      // Tab matching (match full series string e.g. "a series" so "A" doesn't match "HUTARK")
      const matchesTab =
        activeTab === 'all' ||
        activeTab === 'hands' ||
        product.series.toLowerCase().includes(activeTab.toLowerCase());

      // Search matching
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.series.toLowerCase().includes(q) ||
        product.tagline.toLowerCase().includes(q) ||
        product.overview.toLowerCase().includes(q) ||
        (product.specs && product.specs.some(s => s.label.toLowerCase().includes(q) || s.value.toLowerCase().includes(q)));

      return matchesTab && matchesSearch;
    });
  }, [allProducts, activeTab, searchQuery]);

  return (
    <div className="bg-[#f8f9fc] text-[#333333] pt-20 min-h-screen">
      <Suspense fallback={null}>
        <SeriesQuerySync onSelectSeries={setActiveTab} />
      </Suspense>
      {/* =========================================================================
          HERO BANNER (CLEAN WHITE / ENTERPRISE SHOWCASE)
          ========================================================================= */}
      <section className="py-16 sm:py-20 bg-white border-b border-gray-200/90 shadow-sm relative overflow-hidden">
        {/* Soft background ambient glow */}
        <div className="absolute top-0 right-1/4 w-[500px] h-[300px] bg-blue-50/70 blur-[100px] pointer-events-none rounded-full" />
        
        <div className="site-container relative z-10">
          <div className="max-w-4xl space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-gray-900 tracking-tight leading-[1.1]">
              {content.heroTitle || 'Autonomous Embodied Robots & Dexterous Platforms'}
            </h1>
            
            <p className="text-base sm:text-lg text-gray-600 font-light leading-relaxed max-w-3xl">
              {content.heroDesc || 'From flagship dynamic bipedal humanoids and high-speed wheeled manipulators to agile quadruped robots and sub-millimeter tactile hands. Every model is engineered for commercial enterprise scale and continuous physical AI deployment.'}
            </p>
          </div>

          {/* KPI Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-10 mt-10 border-t border-gray-100">
            {content.kpiStats && content.kpiStats.length > 0 ? (
              content.kpiStats.map((stat, idx) => (
                <div key={idx} className="bg-[#f8f9fc] p-4 rounded-2xl border border-gray-200/80">
                  <span className={`text-2xl font-black block tracking-tight ${idx === 1 ? 'text-[#0062c5]' : idx === 4 ? 'text-emerald-600' : 'text-gray-900'}`}>
                    {stat.value}
                  </span>
                  <span className="text-xs text-gray-500 font-medium">{stat.label}</span>
                </div>
              ))
            ) : (
              <>
                <div className="bg-[#f8f9fc] p-4 rounded-2xl border border-gray-200/80">
                  <span className="text-2xl font-black text-gray-900 block tracking-tight">14 Models</span>
                  <span className="text-xs text-gray-500 font-medium">Bipedal, Wheeled &amp; Quadruped</span>
                </div>
                <div className="bg-[#f8f9fc] p-4 rounded-2xl border border-gray-200/80">
                  <span className="text-2xl font-black text-[#0062c5] block tracking-tight">44 DoF</span>
                  <span className="text-xs text-gray-500 font-medium">Flagship Peak Articulation</span>
                </div>
                <div className="bg-[#f8f9fc] p-4 rounded-2xl border border-gray-200/80">
                  <span className="text-2xl font-black text-gray-900 block tracking-tight">380 N·m</span>
                  <span className="text-xs text-gray-500 font-medium">Powerflow Joint Torque</span>
                </div>
                <div className="bg-[#f8f9fc] p-4 rounded-2xl border border-gray-200/80">
                  <span className="text-2xl font-black text-gray-900 block tracking-tight">±0.03 mm</span>
                  <span className="text-xs text-gray-500 font-medium">Sub-Millimeter Repeatability</span>
                </div>
                <div className="bg-[#f8f9fc] p-4 rounded-2xl border border-gray-200/80 col-span-2 sm:col-span-1">
                  <span className="text-2xl font-black text-emerald-600 block tracking-tight">GO-3 AI</span>
                  <span className="text-xs text-gray-500 font-medium">Vision-Language-Action Core</span>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================================
          INTERACTIVE SEARCH & SERIES FILTER TOOLBAR (STICKY)
          ========================================================================= */}
      <section className="sticky top-20 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 py-4 shadow-sm">
        <div className="site-container space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search robot models, specs, sensors, or payload..."
                className="w-full bg-[#f8f9fc] border border-gray-200 rounded-full pl-10 pr-9 py-2 text-xs sm:text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0062c5] focus:bg-white transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Status Count */}
            <div className="flex items-center space-x-3">
              <span className="text-xs text-gray-500 font-medium">
                Showing{' '}
                <strong className="text-gray-900 font-bold">
                  {activeTab === 'hands'
                    ? content.handsList?.length || 4
                    : filteredProducts.length}
                </strong>{' '}
                models
              </span>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center justify-start overflow-x-auto gap-2 no-scrollbar pt-1">
            {SERIES_FILTERS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                  activeTab === tab.id
                    ? 'bg-[#0062c5] text-white shadow-sm'
                    : 'bg-white text-gray-600 hover:text-gray-900 hover:bg-gray-100 border border-gray-200/80'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          PRODUCTS SHOWCASE: CARD GRID VIEW
          ========================================================================= */}
      {activeTab !== 'hands' && (
        <section className="py-12 sm:py-16">
          <div className="site-container">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-3xl border border-gray-200 p-8 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                  <Search className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">No matching robots found</h3>
                <p className="text-xs text-gray-500 max-w-md mx-auto">
                  We could not find any model matching &quot;{searchQuery}&quot;. Try resetting your search filters or browse all series.
                </p>
                <button
                  onClick={() => { setSearchQuery(''); setActiveTab('all'); }}
                  className="bg-[#0062c5] hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-full transition-all"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredProducts.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-gray-200/80 hover:border-gray-300 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    {/* Large Clean Product Image Frame (No Badges) */}
                    <div className="relative h-80 sm:h-96 w-full bg-[#f5f6f8] flex items-center justify-center p-6 overflow-hidden">
                      <Image
                        src={product.heroImg}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-contain p-5 group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Minimal Name + 1-Line Subtitle + Arrow */}
                    <div className="px-6 py-5 flex items-center justify-between gap-4 bg-white">
                      <div className="min-w-0">
                        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 group-hover:text-[#0062c5] transition-colors tracking-tight truncate">
                          {product.name}
                        </h3>
                        <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                          {product.tagline}
                        </p>
                      </div>
                      <span className="w-9 h-9 rounded-full bg-gray-100 group-hover:bg-[#0062c5] text-gray-700 group-hover:text-white flex items-center justify-center transition-colors flex-shrink-0">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* =========================================================================
          AGILINK DEXTEROUS HANDS DEDICATED SHOWCASE (WHEN ALL OR HANDS TAB ACTIVE)
          ========================================================================= */}
      {(activeTab === 'all' || activeTab === 'hands') && (
        <section className="py-16 bg-white border-t border-b border-gray-200/90">
          <div className="site-container space-y-10">
            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#0062c5] text-xs font-bold tracking-wider uppercase">
                <Cpu className="w-3.5 h-3.5" />
                <span>{content.handsSubheading || 'End-Effector Manipulation Hardware'}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
                {content.handsHeading || 'AGILINK Dexterous Hands Series'}
              </h2>
              <p className="text-sm text-gray-600 font-light">
                {content.handsDesc || 'Sub-millimeter anthropomorphic 5-finger hands with multi-axis optical-tactile matrices, high-grip torque planetary drives, and zero-shot telepresence force feedback.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {(content.handsList && content.handsList.length > 0 ? content.handsList : []).map((hand, idx) => (
                <Link
                  key={hand.id || idx}
                  href="/contact"
                  className="group bg-white rounded-3xl overflow-hidden border border-gray-200/80 hover:border-gray-300 hover:shadow-lg transition-all flex flex-col"
                >
                  <div className="relative h-64 w-full bg-[#f5f6f8] flex items-center justify-center p-5 overflow-hidden">
                    <Image
                      src={hand.img || '/uploads/images/20261029/a8f6153c54f1851135bef57ff7a62e92.png'}
                      alt={hand.name}
                      fill
                      className="object-contain p-3 group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="px-5 py-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="text-base font-semibold text-gray-900 group-hover:text-[#0062c5] transition-colors truncate">
                        {hand.name}
                      </h4>
                      <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                        {hand.dof} · {hand.payload}
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-[#0062c5] text-gray-700 group-hover:text-white flex items-center justify-center transition-colors flex-shrink-0">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          ENTERPRISE PROCUREMENT & EVALUATION CTA
          ========================================================================= */}
      <section className="py-16 bg-white border-t border-gray-200/90">
        <div className="site-container">
          <div className="bg-gradient-to-r from-gray-900 via-[#10192e] to-gray-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block">
                {content.ctaBadge || 'Enterprise & Research Acquisition'}
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {content.ctaHeading || 'Procure Evaluation Kits or Deploy Volume Fleets'}
              </h2>
              <p className="text-xs sm:text-sm text-gray-300 font-light leading-relaxed">
                {content.ctaDesc || 'Contact our solutions engineering team for developer SDKs, ROS2 / Isaac Sim models, academic research grants, and dedicated SLA volume manufacturing schedules.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={content.ctaPrimaryBtnLink || '/contact'}
                className="bg-[#0062c5] hover:bg-blue-600 text-white text-xs sm:text-sm font-bold px-6 py-3.5 rounded-full transition-all shadow-md shadow-blue-500/20"
              >
                {content.ctaPrimaryBtnText || 'Inquire Enterprise Fleet'}
              </Link>
              <Link
                href={content.ctaSecondaryBtnLink || '/about'}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-semibold px-6 py-3.5 rounded-full transition-colors"
              >
                {content.ctaSecondaryBtnText || 'Our R&D Mission'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
