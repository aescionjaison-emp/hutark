'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { ProductData } from '../../types';
import { PRODUCTS } from '../../data/products';
import { getProductData } from '../../services/productStore';

import ProductCinematicHero from './ProductCinematicHero';
import ProductIntroSection from './ProductIntroSection';
import ProductFeatureSlider from './ProductFeatureSlider';
import ProductSpecsMatrix from './ProductSpecsMatrix';
import ProductRobotPurchaseSection from './ProductRobotPurchaseSection'; // PROTECTED BUY ME COMPONENT
import ProductEnquiryForm from './ProductEnquiryForm';

interface ProductDetailViewProps {
  product: ProductData;
  relatedProducts: ProductData[];
}

export default function ProductDetailView({ product }: ProductDetailViewProps) {
  const [currentProduct, setCurrentProduct] = useState<ProductData>(product);

  useEffect(() => {
    const loaded = getProductData(product.id);
    if (loaded) {
      setCurrentProduct(loaded);
    }

    const handleUpdate = (e: any) => {
      if (e.detail?.id === product.id || e.detail?.all) {
        const refreshed = getProductData(product.id);
        if (refreshed) setCurrentProduct(refreshed);
      }
    };

    window.addEventListener('hutark_product_updated', handleUpdate);
    return () => {
      window.removeEventListener('hutark_product_updated', handleUpdate);
    };
  }, [product.id]);

  // Collect all versions belonging to the same product series
  const seriesVersions = useMemo(() => {
    const list = Object.values(PRODUCTS)
      .filter((p) => p.series === currentProduct.series)
      .map((p) => getProductData(p.id) || p);
    return list.length > 0 ? list : [currentProduct];
  }, [currentProduct]);

  // Collect related products (same series first, then other fleet models up to 3)
  const relatedList = useMemo(() => {
    const all = Object.values(PRODUCTS)
      .filter((p) => p.id !== currentProduct.id)
      .map((p) => getProductData(p.id) || p);
    const sameSeries = all.filter((p) => p.series === currentProduct.series);
    const others = all.filter((p) => p.series !== currentProduct.series);
    return [...sameSeries, ...others].slice(0, 3);
  }, [currentProduct]);

  const handleSelectVersion = (version: ProductData) => {
    const latest = getProductData(version.id) || version;
    setCurrentProduct(latest);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/products/${latest.id}`);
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
      {/* SECTION 01: PRODUCT CONFIGURATOR HERO (Gallery, Versions, Contact Sales & Brochures) */}
      <ProductCinematicHero
        product={currentProduct}
        seriesVersions={seriesVersions}
        onSelectVersion={handleSelectVersion}
        onContactSalesClick={() => scrollToSection('product-enquiry-section')}
        onSpecsClick={() => scrollToSection('specifications-section')}
      />

      {/* SECTION 02: FULL-BLEED AMBIENT INTRO (.A3Ultra_Two) */}
      <ProductIntroSection product={currentProduct} />

      {/* SECTION 03: CENTERED PEEKING CAPABILITY CAROUSEL (.A3Ultra_Three) */}
      <ProductFeatureSlider product={currentProduct} />

      {/* SECTION 04: PRODUCT SPECIFICATIONS (.A3Ultra_Five) */}
      <ProductSpecsMatrix product={currentProduct} />

      {/* SECTION 06: PROTECTED BUY ME SECTION (STRICTLY UNCHANGED, IMMEDIATELY BEFORE RELATED PRODUCTS) */}
      <ProductRobotPurchaseSection product={currentProduct} />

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
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#0062c5]">
                  Explore More
                </span>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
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
                  href={`/products/${rel.id}`}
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
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0062c5]">
                        {rel.series}
                      </span>
                      <h3 className="mt-1 text-lg font-bold text-[#111111] group-hover:text-[#0062c5] transition-colors">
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

      {/* SECTION 08: CONTACT US & PRODUCT ENQUIRY */}
      <ProductEnquiryForm product={currentProduct} />
    </div>
  );
}
