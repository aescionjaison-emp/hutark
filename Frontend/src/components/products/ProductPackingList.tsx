'use client';

import React from 'react';
import {
  Bot,
  BatteryCharging,
  FileCheck2,
  Wrench,
  ClipboardList,
  Briefcase,
  Gamepad2,
  Zap,
} from 'lucide-react';
import { ProductData, PackingListItem } from '../../types';

interface ProductPackingListProps {
  product: ProductData;
}

/**
 * Derives a product-specific packing list from the product's series, specs, and configuration.
 */
export function getPackingListForProduct(product: ProductData): PackingListItem[] {
  if (product.packingList && product.packingList.length > 0) {
    return product.packingList;
  }

  const shortName = product.name.replace(/^HUTARK\s+/i, '').trim() || 'Robot';
  const series = (product.series || '').toLowerCase();
  const specsText = [
    product.overview,
    ...(product.specRows || []).map((s) => `${s.item} ${s.value}`),
    ...(product.specs || []).map((s) => `${s.label} ${s.value}`),
  ]
    .join(' ')
    .toLowerCase();

  const isQuadruped = series.includes('d series') || /^d\d/i.test(product.id);
  const isCleaning = series.includes('c series') || /^c\d/i.test(product.id);
  const hasHotSwapDual = specsText.includes('dual') && specsText.includes('hot-swap');
  const hasInductiveDock = specsText.includes('inductive');

  const powerItem: PackingListItem = isCleaning
    ? { name: 'Utility Docking Station', quantity: '×1', icon: 'charger' }
    : hasInductiveDock
    ? { name: 'Inductive Battery Charger', quantity: '×1', icon: 'charger' }
    : hasHotSwapDual
    ? { name: 'Dual-Pack Battery Charger', quantity: '×1', icon: 'battery' }
    : { name: 'Battery Charger', quantity: '×1', icon: 'battery' };

  const items: PackingListItem[] = [
    { name: `${shortName} Robot Body`, quantity: '×1', icon: 'robot' },
    powerItem,
  ];

  if (isQuadruped) {
    items.push({ name: 'Handheld Controller', quantity: '×1', icon: 'controller' });
  }

  items.push(
    { name: 'Certificate of Conformity', quantity: '×1', icon: 'certificate' },
    { name: 'Warranty Card', quantity: '×1', icon: 'warranty' },
    { name: 'Packing List Sheet', quantity: '×1', icon: 'list' },
    { name: isCleaning ? 'Maintenance Tool Kit' : 'Tool Kit', quantity: '×1', icon: 'toolkit' }
  );

  return items;
}

function renderPackingIcon(icon?: PackingListItem['icon']) {
  const cls = 'w-7 h-7 text-[#333333] stroke-[1.6]';
  switch (icon) {
    case 'robot':
      return <Bot className={cls} />;
    case 'battery':
      return <BatteryCharging className={cls} />;
    case 'charger':
      return <Zap className={cls} />;
    case 'controller':
      return <Gamepad2 className={cls} />;
    case 'certificate':
      return <FileCheck2 className={cls} />;
    case 'warranty':
      return <Wrench className={cls} />;
    case 'list':
      return <ClipboardList className={cls} />;
    case 'toolkit':
    default:
      return <Briefcase className={cls} />;
  }
}

export default function ProductPackingList({ product }: ProductPackingListProps) {
  const items = getPackingListForProduct(product);

  return (
    <div id="packing-list-section" className="mt-14 scroll-mt-28">
      <h3 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight text-center mb-6">
        Packing List
      </h3>

      <div className="rounded-2xl bg-[#f6f7f9] px-6 py-8 sm:px-10 sm:py-10">
        <div
          className={`grid grid-cols-2 sm:grid-cols-3 ${
            items.length >= 7 ? 'lg:grid-cols-7' : 'lg:grid-cols-6'
          } gap-x-4 gap-y-7 items-start justify-items-center`}
        >
          {items.map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="flex flex-col items-center text-center max-w-[150px]"
            >
              <div className="flex items-center justify-center h-9 w-9">
                {renderPackingIcon(item.icon)}
              </div>
              <p className="mt-3 text-xs sm:text-[13px] font-medium text-[#222222] leading-snug">
                {item.name}
              </p>
              <span className="mt-1 text-xs text-[#666666] font-normal">
                {item.quantity}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
