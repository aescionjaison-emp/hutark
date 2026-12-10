'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { ProductData, RobotVersion } from '../../types';
import { PRODUCTS } from '../../data/products';
import {
  getProductData,
  hydrateProductData,
  getAllProducts,
  getPublishedVersions,
  resolveActiveVersion,
  applyVersionToProduct,
} from '../../services/productStore';

import ProductCinematicHero from './ProductCinematicHero';
import ProductIntroSection from './ProductIntroSection';
import ProductFeatureSlider from './ProductFeatureSlider';
import ProductSpecsMatrix from './ProductSpecsMatrix';
import ProductRobotPurchaseSection from './ProductRobotPurchaseSection';

interface ProductDetailViewProps {
  product: ProductData;
  relatedProducts: ProductData[];
}

function VersionQuerySync({ onVersionParam }: { onVersionParam: (v: string | null) => void }) {
  const searchParams = useSearchParams();
  const versionParam = searchParams.get('version');
  useEffect(() => {
    onVersionParam(versionParam ? versionParam.trim() : null);
  }, [versionParam, onVersionParam]);
  return null;
}

export default function ProductDetailView({ product }: ProductDetailViewProps) {
  const [baseProduct, setBaseProduct] = useState<ProductData>(() => getProductData(product.id));
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const [openPurchaseSignal, setOpenPurchaseSignal] = useState(0);

  useEffect(() => {
    const loaded = getProductData(product.id);
    if (loaded) {
      setBaseProduct(loaded);
    }
    hydrateProductData(product.id).then((hydrated) => {
      if (hydrated) setBaseProduct(hydrated);
    });

    const handleUpdate = (e: any) => {
      if (e.detail?.id === product.id || e.detail?.all) {
        if (e.detail?.product && e.detail?.id === product.id) {
          setBaseProduct(e.detail.product);
        } else {
          const refreshed = getProductData(product.id);
          if (refreshed) setBaseProduct(refreshed);
        }
      }
    };

    const handleParentMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === 'HUTARK_PRODUCT_SYNC' && e.data?.product?.id === product.id) {
        setBaseProduct(e.data.product);
      }
    };

    window.addEventListener('hutark_product_updated', handleUpdate);
    window.addEventListener('message', handleParentMsg);
    return () => {
      window.removeEventListener('hutark_product_updated', handleUpdate);
      window.removeEventListener('message', handleParentMsg);
    };
  }, [product.id]);

  // Strictly filter versions belonging to THIS robot model (never other robots in the series)
  const modelVersions = useMemo(() => getPublishedVersions(baseProduct), [baseProduct]);

  const activeVersion = useMemo(
    () => resolveActiveVersion(baseProduct, selectedVersionId),
    [baseProduct, selectedVersionId]
  );

  const currentProduct = useMemo(
    () => applyVersionToProduct(baseProduct, activeVersion),
    [baseProduct, activeVersion]
  );

  // Collect related products (same series first, then other fleet models up to 3)
  const relatedList = useMemo(() => {
    const all = getAllProducts().filter((p) => p.id !== baseProduct.id);
    const sameSeries = all.filter((p) => p.series === baseProduct.series);
    const others = all.filter((p) => p.series !== baseProduct.series);
    return [...sameSeries, ...others].slice(0, 3);
  }, [baseProduct]);

  const handleSelectModelVersion = (version: RobotVersion) => {
    setSelectedVersionId(version.id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('version', version.slug || version.id);
      window.history.replaceState(null, '', url.pathname + url.search);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white text-[#333333] min-h-screen">
      <Suspense fallback={null}>
        <VersionQuerySync onVersionParam={setSelectedVersionId} />
      </Suspense>
      {/* SECTION 01: PRODUCT CONFIGURATOR HERO (Gallery, Model Versions, Contact Sales & Brochures) */}
      <ProductCinematicHero
        product={currentProduct}
        modelVersions={modelVersions}
        activeVersionId={activeVersion?.id || null}
        onSelectModelVersion={handleSelectModelVersion}
        onContactSalesClick={() => setOpenPurchaseSignal((c) => c + 1)}
        onSpecsClick={() => scrollToSection('specifications-section')}
      />

      {/* SECTION 02: FULL-BLEED AMBIENT INTRO (.A3Ultra_Two) */}
      <ProductIntroSection product={currentProduct} />

      {/* SECTION 03: CENTERED PEEKING CAPABILITY CAROUSEL (.A3Ultra_Three) */}
      <ProductFeatureSlider product={currentProduct} />

      {/* SECTION 04: PRODUCT SPECIFICATIONS (.A3Ultra_Five) */}
      <ProductSpecsMatrix
        product={currentProduct}
        modelVersions={modelVersions}
        activeVersionId={activeVersion?.id || null}
      />

      {/* SECTION 06: BUY ME SECTION */}
      <ProductRobotPurchaseSection
        product={currentProduct}
        externalOpenSignal={openPurchaseSignal}
      />

      {/* SECTION 07: RELATED PRODUCTS (Immediately after Buy Me) */}
      {relatedList.length > 0 && (
        <section
          id="related-products-section"
          className="bg-[#f8f9fc] py-16 sm:py-20 border-t border-gray-200/80"
          aria-label="Related Products"
        >
          <div className="max-w-[1280px] w-[90%] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
                  Related Products
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0062c5] hover:text-blue-700 transition-colors"
              >
                <span>View Full Fleet</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedList.map((rel) => (
                <Link
                  key={rel.id}
                  href={PRODUCTS[rel.id] ? `/products/${rel.id}` : `/products?model=${encodeURIComponent(rel.id)}`}
                  className="group bg-white rounded-2xl border border-gray-200/80 hover:border-gray-300 hover:shadow-lg transition-all overflow-hidden flex flex-col"
                >
                  <div className="relative h-56 w-full bg-[#f4f5f7] p-6 overflow-hidden">
                    <Image
                      src={rel.heroImg || '/images/hutark-mark.png'}
                      alt={rel.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-contain p-4 group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#111111] group-hover:text-[#0062c5] transition-colors">
                        {rel.name}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed">
                        {rel.tagline}
                      </p>
                    </div>
                    <div className="pt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] group-hover:text-[#0062c5] transition-colors">
                      <span>Explore Model</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
