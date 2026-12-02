'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { FileText, Download } from 'lucide-react';
import { ProductData } from '../../types';

interface ProductSpecsMatrixProps {
  product: ProductData;
}

export default function ProductSpecsMatrix({ product }: ProductSpecsMatrixProps) {
  const allSpecs = useMemo(() => {
    if (product.specRows && product.specRows.length > 0) {
      return product.specRows;
    }

    return [
      { category: 'Basic Parameters', item: 'Total Height', value: '165 – 172 cm' },
      { category: 'Basic Parameters', item: 'Total System Weight', value: '58 – 65 kg (Including Battery)' },
      { category: 'Basic Parameters', item: 'Active Degrees of Freedom (DoF)', value: '38 – 44 Active DoF' },
      { category: 'Basic Parameters', item: 'Operating Temperature', value: '-10°C to +45°C' },
      { category: 'Basic Parameters', item: 'Enclosure Protection Rating', value: 'IP54 / Industrial Splashproof' },

      { category: 'Arm & Manipulation', item: 'Degrees of Freedom Per Arm', value: '7-DoF (Spherical Wrist)' },
      { category: 'Arm & Manipulation', item: 'Single Arm Rated Payload', value: '4.5 – 5.5 kg' },
      { category: 'Arm & Manipulation', item: 'Dual Arm Combined Payload', value: '10.0 – 12.0 kg' },
      { category: 'Arm & Manipulation', item: 'Arm Maximum Reach', value: '850 mm' },
      { category: 'Arm & Manipulation', item: 'Trajectory Repeatability', value: '±0.03 mm' },

      { category: 'Chassis & Mobility', item: 'Drive Architecture', value: 'Omnidirectional Dual-Wheel Drive / Bipedal Hybrid' },
      { category: 'Chassis & Mobility', item: 'Maximum Travel Speed', value: 'Up to 3.8 m/s' },
      { category: 'Chassis & Mobility', item: 'Turning Radius', value: '0 mm (360° In-Place Rotation)' },
      { category: 'Chassis & Mobility', item: 'Obstacle Crossing Ability', value: '15 cm Step / 35 mm Gap' },

      { category: 'Battery & Energy', item: 'Nominal Voltage & Capacity', value: '48 V / 30 Ah (1440 Wh)' },
      { category: 'Battery & Energy', item: 'Continuous Operating Runtime', value: '4.5 – 6.0 Hours' },
      { category: 'Battery & Energy', item: 'Charging Time', value: '1.2 Hours Fast-Charge (Hot-Swappable)' },

      { category: 'Perception & Compute', item: 'Primary AI Compute Unit', value: 'Up to 700 TOPS Heterogeneous Compute' },
      { category: 'Perception & Compute', item: 'Vision Sensors', value: 'Dual Stereo RGB-D Cameras + 360° Solid-State LiDAR' },
      { category: 'Perception & Compute', item: 'Real-Time Bus & OS', value: 'EtherCAT (1000 Hz) / Link-U OS' },
    ];
  }, [product.specRows]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    allSpecs.forEach((s) => set.add(s.category));
    return ['All', ...Array.from(set)];
  }, [allSpecs]);

  const [activeCategory, setActiveCategory] = useState('All');

  const filteredSpecs = useMemo(() => {
    if (activeCategory === 'All') return allSpecs;
    return allSpecs.filter((s) => s.category === activeCategory);
  }, [allSpecs, activeCategory]);

  const diagramImg = product.matchingListImg || product.heroImg;
  const hardwareModules = useMemo(() => {
    if (product.hardwareModules && product.hardwareModules.length > 0) {
      return product.hardwareModules;
    }

    // Prioritize clean PNG cutouts so mix-blend-multiply matches the reference studio cards
    const pngImgs = [
      product.heroImg,
      ...(product.gallery || []).filter((u) => u.toLowerCase().endsWith('.png')),
      product.cinematicImg && product.cinematicImg.toLowerCase().endsWith('.png')
        ? product.cinematicImg
        : undefined,
      product.heroBannerBg && product.heroBannerBg.toLowerCase().endsWith('.png')
        ? product.heroBannerBg
        : undefined,
    ].filter((src): src is string => Boolean(src && src.trim() !== ''));

    const fallbackImgs =
      pngImgs.length > 0
        ? pngImgs
        : [product.heroImg, product.cinematicImg, product.manipulationImg].filter(
            (src): src is string => Boolean(src && src.trim() !== '')
          );

    if (product.features && product.features.length >= 4) {
      return product.features.slice(0, 6).map((feat, idx) => ({
        title: feat.title,
        subtitle: product.specs?.[idx]
          ? `${product.specs[idx].label}: ${product.specs[idx].value}`
          : product.series,
        desc: feat.description,
        img:
          feat.img ||
          fallbackImgs[idx % Math.max(1, fallbackImgs.length)] ||
          product.heroImg,
      }));
    }

    // Combine specs + specRows + cinematicMetrics + manipulationFeatures to guarantee 4 rich cards for every product
    const combinedSpecs: Array<{ title: string; subtitle: string; desc: string }> = [];

    (product.specs || []).forEach((sp) => {
      combinedSpecs.push({
        title: `${sp.label}`,
        subtitle: sp.value,
        desc: `${product.name} ${sp.label.toLowerCase()} engineered for ${product.series} commercial reliability.`,
      });
    });

    (product.specRows || []).forEach((sr) => {
      if (
        !combinedSpecs.some(
          (c) => c.title.toLowerCase() === sr.item.toLowerCase()
        )
      ) {
        combinedSpecs.push({
          title: sr.item,
          subtitle: sr.value,
          desc: `${sr.category} specification for continuous autonomous operation.`,
        });
      }
    });

    (product.cinematicMetrics || []).forEach((cm) => {
      combinedSpecs.push({
        title: cm.label,
        subtitle: cm.value,
        desc: `${product.cinematicSubheading || product.series} performance benchmark.`,
      });
    });

    (product.manipulationFeatures || []).forEach((mf, idx) => {
      combinedSpecs.push({
        title: product.manipulationSubtitle || `Precision Architecture ${idx + 1}`,
        subtitle: mf,
        desc: product.manipulationDesc || product.overview,
      });
    });

    return combinedSpecs.slice(0, 4).map((item, idx) => ({
      ...item,
      img:
        fallbackImgs[idx % Math.max(1, fallbackImgs.length)] ||
        product.heroImg,
    }));
  }, [product]);

  return (
    <section
      id="specifications-section"
      className="bg-white text-[#333333] pb-24 sm:pb-36"
      aria-label={`${product.name} Product Specifications`}
    >
      {/* Centered Heading (Reference: .A3Ultra_Five .A3Ultra_sec-tle) */}
      <div className="px-[4%] pt-20 sm:pt-24 pb-8 text-center">
        <motion.h3
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-[clamp(22px,1.875vw,36px)] font-normal text-[#333333] leading-[1.4]"
        >
          Product Specifications
        </motion.h3>
      </div>

      {/* 1. PRODUCT PARTS SPECIFICATION BENTO GRID (Minimal AGIBOT Card Style) */}
      {hardwareModules.length > 0 && (
        <div className="max-w-[1280px] w-[90%] mx-auto mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {hardwareModules.map((mod, idx) => {
              const bullets = [
                mod.subtitle,
                ...(mod.desc
                  ? mod.desc
                      .split(/[.;]+/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                  : []),
              ]
                .filter(Boolean)
                .slice(0, 3);

              return (
                <motion.div
                  key={`${product.id}-part-${idx}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
                  className="group relative bg-[#f3f4f6] rounded-2xl min-h-[270px] sm:min-h-[300px] p-6 sm:p-8 flex items-start overflow-hidden"
                >
                  {/* Left Side: Clean Heading + Bullet Points */}
                  <div className="relative z-10 w-[56%] sm:w-[54%] pr-2 space-y-3 text-left">
                    <h4 className="text-lg sm:text-[22px] font-semibold text-[#111111] leading-[1.25] tracking-tight">
                      {mod.title}
                    </h4>
                    <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#666666] leading-relaxed">
                      {bullets.map((line, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-[#888888] flex-shrink-0" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right Side: Full-Height Robot Part Visual Anchored to Right Edge */}
                  {mod.img && (
                    <div
                      className="absolute right-0 top-3 bottom-0 w-[50%] sm:w-[48%] pointer-events-none"
                      style={{
                        WebkitMaskImage:
                          'linear-gradient(to right, transparent 0%, black 22%, black 100%)',
                        maskImage:
                          'linear-gradient(to right, transparent 0%, black 22%, black 100%)',
                      }}
                    >
                      <Image
                        src={mod.img}
                        alt={mod.title}
                        fill
                        sizes="(max-width: 768px) 48vw, 24vw"
                        className={
                          mod.img.toLowerCase().endsWith('.png')
                            ? 'object-contain object-bottom-right mix-blend-multiply group-hover:scale-105 transition-transform duration-500'
                            : 'object-cover object-center group-hover:scale-105 transition-transform duration-500'
                        }
                      />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Wide Product Anatomy / Dimensional Visual (Second Screenshot) */}
      {diagramImg && (
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8 }}
          className="max-w-[1400px] w-[88%] mx-auto mt-6 mb-16"
        >
          <div className="relative w-full h-[360px] sm:h-[520px] lg:h-[680px]">
            <Image
              src={diagramImg}
              alt={`${product.name} Product Specifications`}
              fill
              sizes="(max-width: 1400px) 88vw, 1400px"
              className="object-contain"
            />
          </div>
        </motion.div>
      )}

      {/* Single Unified Row & Column Specification Box */}
      <div className="max-w-[1200px] w-[90%] mx-auto">
        {categories.length > 2 && (
          <div className="flex justify-center mb-8">
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-[#f4f5f7] p-1.5 rounded-full border border-gray-200/80">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-[#111111] text-white shadow-sm'
                      : 'text-[#555555] hover:text-[#111111] hover:bg-white/70'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="bg-[#1b1f27] text-white text-center py-4 px-6">
            <h4 className="text-sm sm:text-base font-semibold tracking-wide">
              {product.name} — Technical Specifications
            </h4>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f5f8] border-b border-gray-200 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-gray-600">
                  <th className="py-3.5 px-5 border-r border-gray-200 w-[24%]">Category</th>
                  <th className="py-3.5 px-5 border-r border-gray-200 w-[36%]">Parameter</th>
                  <th className="py-3.5 px-5 w-[40%]">Specification</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(
                  filteredSpecs.reduce<Record<string, typeof filteredSpecs>>((acc, spec) => {
                    const key = spec.category || 'General';
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(spec);
                    return acc;
                  }, {})
                ).map(([categoryName, items]) =>
                  items.map((spec, idx) => (
                    <tr
                      key={`${categoryName}-${idx}`}
                      className="border-b border-gray-200 last:border-b-0 odd:bg-white even:bg-[#fafbfc] hover:bg-blue-50/30 transition-colors"
                    >
                      {idx === 0 && (
                        <td
                          rowSpan={items.length}
                          className="py-4 px-5 border-r border-gray-200 bg-[#f7f8fa] text-xs sm:text-sm font-semibold text-gray-800 align-middle"
                        >
                          {categoryName}
                        </td>
                      )}
                      <td className="py-3.5 px-5 border-r border-gray-200 text-xs sm:text-sm text-gray-700 font-medium">
                        {spec.item}
                      </td>
                      <td className="py-3.5 px-5 text-xs sm:text-sm text-[#111111] font-semibold">
                        {spec.value}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dedicated Brochures & Documentation Download Block (Target for Hero "Explore brochures & documentation ↓") */}
        <div
          id="brochures-section"
          className="mt-14 scroll-mt-28 rounded-2xl border border-gray-200 bg-[#f6f7f9] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-[#111111] flex-shrink-0 shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0062c5]">
                Documentation &amp; Downloads
              </span>
              <h4 className="mt-1 text-lg sm:text-xl font-semibold text-[#111111]">
                {product.name} Technical Brochure &amp; Datasheet
              </h4>
              <p className="mt-1 text-xs sm:text-sm text-[#555555]">
                Download full specifications, dimensions, payload curves, and SDK integration details.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const existingUrl = (product as ProductData & { brochureUrl?: string }).brochureUrl;
              if (existingUrl) {
                window.open(existingUrl, '_blank', 'noopener,noreferrer');
                return;
              }
              const specsRows = (allSpecs || [])
                .map(
                  (s) =>
                    `<tr><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#4b5563;">${s.category} — ${s.item}</td><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#111827;">${s.value}</td></tr>`
                )
                .join('');
              const htmlContent = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><title>${product.name} — Technical Brochure | HUTARK</title><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111827;max-width:820px;margin:40px auto;padding:0 24px;line-height:1.6}.header{border-bottom:2px solid #111827;padding-bottom:16px;margin-bottom:24px}.brand{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#0062c5}h1{font-size:32px;margin:6px 0 4px}.series{color:#6b7280;font-size:14px}h2{font-size:18px;margin-top:28px;border-bottom:1px solid #e5e7eb;padding-bottom:6px}table{width:100%;border-collapse:collapse;margin-top:12px;font-size:14px}</style></head><body><div class="header"><div class="brand">HUTARK ROBOTICS — OFFICIAL TECHNICAL DATASHEET</div><h1>${product.name}</h1><div class="series">${product.series} · ${product.tagline}</div></div><p>${product.overview}</p><h2>Technical Specifications</h2><table>${specsRows}</table><p style="margin-top:32px;font-size:12px;color:#6b7280;">Generated from HUTARK Enterprise Portal · https://hutark-1f8a5.web.app</p></body></html>`;
              const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `${product.id}-Technical-Brochure.html`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1a1a1a] hover:bg-black text-white text-xs sm:text-sm font-medium px-6 py-3 flex-shrink-0 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Brochure</span>
          </button>
        </div>
      </div>
    </section>
  );
}
