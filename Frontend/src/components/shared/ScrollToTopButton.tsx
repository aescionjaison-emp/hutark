'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUp } from 'lucide-react';

function parseRgbLuminance(bg: string): number | null {
  const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!match) return null;
  const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
  if (alpha < 0.15) return null;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function ScrollToTopButton() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [onDarkBg, setOnDarkBg] = useState(false);

  const detectBackground = useCallback(() => {
    if (typeof window === 'undefined') return;
    const isVis = window.scrollY > 280;
    setVisible(isVis);
    if (!isVis) return;

    const x = Math.max(0, window.innerWidth - 46);
    const y = Math.max(0, window.innerHeight - 46);
    const stack = document.elementsFromPoint(x, y);
    for (const el of stack) {
      if ((el as HTMLElement).dataset?.scrollTopBtn === 'true') continue;
      if (el.tagName === 'VIDEO') {
        setOnDarkBg(true);
        return;
      }
      const cs = window.getComputedStyle(el);
      const lum = parseRgbLuminance(cs.backgroundColor);
      if (lum !== null) {
        setOnDarkBg(lum < 0.48);
        return;
      }
    }
    setOnDarkBg(false);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const scheduleDetect = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        detectBackground();
      });
    };
    detectBackground();
    window.addEventListener('scroll', scheduleDetect, { passive: true });
    window.addEventListener('resize', scheduleDetect, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleDetect);
      window.removeEventListener('resize', scheduleDetect);
    };
  }, [detectBackground, pathname]);

  if (pathname?.startsWith('/admin') || !visible) return null;

  return (
    <button
      type="button"
      data-scroll-top-btn="true"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border shadow-xl backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
        onDarkBg
          ? 'border-white/30 bg-white/95 text-slate-900 hover:bg-[#0062c5] hover:text-white hover:border-[#0062c5]'
          : 'border-slate-900/15 bg-slate-900/90 text-white hover:bg-[#0062c5] hover:border-[#0062c5]'
      }`}
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
