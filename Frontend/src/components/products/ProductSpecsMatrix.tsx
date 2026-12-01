'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Box, Cpu, BatteryCharging, Gamepad2, BookOpen, Cable } from 'lucide-react';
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
  const packingItems = useMemo(() => {
    if (product.matchingListChips && product.matchingListChips.length > 0) {
      return product.matchingListChips;
    }
    return [
      { label: 'Robot Mainframe', value: product.name },
      { label: 'Compute & Core', value: 'Onboard AI Module' },
      { label: 'Charging Station', value: 'Fast-Charge Dock' },
      { label: 'Remote Controller', value: 'Wireless Handheld' },
      { label: 'Documentation', value: 'Quick Start & Safety' },
      { label: 'Power & Cables', value: 'Industrial Harness' },
    ];
  }, [product.matchingListChips, product.name]);
  const packingIcons = [Box, Cpu, BatteryCharging, Gamepad2, BookOpen, Cable];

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

      {/* 2. PACKING LIST / SYSTEM COMPONENTS BAR (Above Anatomy Diagram) */}
      <div className="max-w-[1280px] w-[90%] mx-auto mb-14">
        <h4 className="text-center text-lg sm:text-xl font-medium text-[#1a1a1a] mb-6">
          Packing List
        </h4>
        <div className="bg-[#f5f6f8] rounded-2xl border border-gray-200/70 px-4 py-6 sm:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {packingItems.slice(0, 6).map((item, idx) => {
              const Icon = packingIcons[idx % packingIcons.length];
              return (
                <div
                  key={`${product.id}-pack-${idx}`}
                  className="flex flex-col items-center text-center space-y-2"
                >
                  <div className="w-11 h-11 rounded-xl bg-white border border-gray-200/80 flex items-center justify-center text-[#1a1a1a] shadow-xs">
                    <Icon className="w-5 h-5 stroke-[1.75]" />
                  </div>
                  <div className="text-xs font-semibold text-[#1a1a1a] leading-tight">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-[#666666] leading-tight">
                    {item.value}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Wide Product Anatomy / Dimensional Visual (Second Screenshot) */}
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

      {/* Accessible HTML Technical Specifications Table */}
      <div className="max-w-[1200px] w-[90%] mx-auto">
        {categories.length > 2 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 text-xs sm:text-sm transition-colors border cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#1a1a1a] text-white border-[#1a1a1a]'
                    : 'bg-white text-[#555555] border-[#e0e0e0] hover:border-[#333333]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="border-t border-[#e5e5e5] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e5e5e5] text-[12px] uppercase tracking-wider text-[#777777]">
                <th className="py-4 px-4 font-normal w-1/4">Category</th>
                <th className="py-4 px-4 font-normal w-1/3">Parameter</th>
                <th className="py-4 px-4 font-normal">Specification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efefef] text-[14px] sm:text-[15px]">
              {filteredSpecs.map((spec, i) => (
                <tr key={i} className="hover:bg-[#fafafa] transition-colors">
                  <td className="py-4 px-4 text-[#777777] text-xs sm:text-sm">{spec.category}</td>
                  <td className="py-4 px-4 text-[#1a1a1a] font-normal">{spec.item}</td>
                  <td className="py-4 px-4 text-[#333333] font-medium">{spec.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
