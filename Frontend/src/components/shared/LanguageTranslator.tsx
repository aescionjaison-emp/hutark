'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { languageStore, type SiteLang } from '@/services/languageStore';

const CACHE_KEY = 'hutark_zh_cache_v1';

const BUILTIN_ZH: Record<string, string> = {
  Home: '首页',
  Products: '产品中心',
  'R & D': '研发与技术',
  'About Us': '关于我们',
  News: '新闻动态',
  Contact: '联系我们',
  'Contact Us': '联系我们',
  Inquire: '立即咨询',
  'Inquire Now': '立即咨询',
  'Buy Now': '立即购买',
  'Contact Sales': '联系销售',
  English: 'English',
  'Explore Products': '探索产品',
  'Learn More': '了解更多',
  'Request SDK Access': '申请 SDK 访问',
  'Who We Are': '关于智元',
  'Mission & Vision': '使命与愿景',
  'Our Values': '核心价值观',
  Milestones: '发展历程',
  'Our Team': '核心团队',
  Leadership: '管理团队',
  'Opening Roles': '热招职位',
  'All Products': '全部产品',
  Image: '图片',
  Videos: '视频',
  'Submit Order Inquiry': '提交订购咨询',
  'Submit': '提交',
  'Full Name': '姓名',
  'Corporate Email': '企业邮箱',
  'Company / Organization': '公司 / 机构',
  'Phone Number': '联系电话',
  'Inquiry Details': '咨询详情',
};

function loadCache(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function saveCache(cache: Record<string, string>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage quota
  }
}

async function translateBatch(texts: string[]): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  if (texts.length === 0) return result;
  const CHUNK = 15;
  for (let i = 0; i < texts.length; i += CHUNK) {
    const slice = texts.slice(i, i + CHUNK);
    await Promise.all(
      slice.map(async (txt) => {
        try {
          const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=${encodeURIComponent(
            txt
          )}`;
          const res = await fetch(url);
          if (!res.ok) return;
          const data = (await res.json()) as unknown;
          if (Array.isArray(data) && Array.isArray(data[0])) {
            const translated = (data[0] as Array<[string]>)
              .map((seg) => seg[0])
              .join('');
            if (translated) result[txt] = translated;
          }
        } catch {
          // ignore network errors
        }
      })
    );
  }
  return result;
}

export function LanguageTranslator() {
  const pathname = usePathname();
  const origTextMap = useRef<WeakMap<Text, string>>(new WeakMap());
  const origPlaceholderMap = useRef<WeakMap<HTMLElement, string>>(new WeakMap());
  const cacheRef = useRef<Record<string, string>>({});
  const activeLangRef = useRef<SiteLang>('en');

  useEffect(() => {
    cacheRef.current = { ...BUILTIN_ZH, ...loadCache() };
    activeLangRef.current = languageStore.getLang();

    const applyTranslation = async () => {
      if (pathname?.startsWith('/admin')) return;
      const lang = languageStore.getLang();
      activeLangRef.current = lang;
      document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode(node) {
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            const tag = parent.tagName;
            if (
              tag === 'SCRIPT' ||
              tag === 'STYLE' ||
              tag === 'NOSCRIPT' ||
              tag === 'CODE' ||
              tag === 'PRE' ||
              parent.closest('[data-no-translate="true"]')
            ) {
              return NodeFilter.FILTER_REJECT;
            }
            const val = node.nodeValue?.trim();
            if (!val || val.length < 1) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          },
        }
      );

      const textNodes: Text[] = [];
      let cur = walker.nextNode();
      while (cur) {
        textNodes.push(cur as Text);
        cur = walker.nextNode();
      }

      const inputs = Array.from(
        document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
          'input[placeholder], textarea[placeholder]'
        )
      );

      if (lang === 'en') {
        textNodes.forEach((tn) => {
          const orig = origTextMap.current.get(tn);
          if (orig !== undefined && tn.nodeValue !== orig) {
            tn.nodeValue = orig;
          }
        });
        inputs.forEach((inp) => {
          const origPh = origPlaceholderMap.current.get(inp);
          if (origPh !== undefined) {
            inp.placeholder = origPh;
          }
        });
        return;
      }

      // lang === 'zh'
      const missing = new Set<string>();
      textNodes.forEach((tn) => {
        if (!origTextMap.current.has(tn)) {
          origTextMap.current.set(tn, tn.nodeValue || '');
        }
        const orig = origTextMap.current.get(tn) || '';
        const trimmed = orig.trim();
        if (!trimmed || /^[\d\s.,:%+\-/$()]+$/.test(trimmed)) return;
        // Skip already-Chinese strings
        if (/[\u4e00-\u9fff]/.test(trimmed)) return;

        const cached = cacheRef.current[trimmed];
        if (cached) {
          tn.nodeValue = orig.replace(trimmed, cached);
        } else {
          missing.add(trimmed);
        }
      });

      inputs.forEach((inp) => {
        if (!origPlaceholderMap.current.has(inp)) {
          origPlaceholderMap.current.set(inp, inp.placeholder);
        }
        const origPh = origPlaceholderMap.current.get(inp) || '';
        const trimmed = origPh.trim();
        if (!trimmed || /[\u4e00-\u9fff]/.test(trimmed)) return;
        const cached = cacheRef.current[trimmed];
        if (cached) {
          inp.placeholder = cached;
        } else {
          missing.add(trimmed);
        }
      });

      if (missing.size > 0) {
        const fetched = await translateBatch(Array.from(missing));
        if (Object.keys(fetched).length > 0) {
          cacheRef.current = { ...cacheRef.current, ...fetched };
          saveCache(cacheRef.current);
          if (activeLangRef.current === 'zh') {
            textNodes.forEach((tn) => {
              const orig = origTextMap.current.get(tn) || '';
              const trimmed = orig.trim();
              const tr = cacheRef.current[trimmed];
              if (tr) tn.nodeValue = orig.replace(trimmed, tr);
            });
            inputs.forEach((inp) => {
              const origPh = origPlaceholderMap.current.get(inp) || '';
              const tr = cacheRef.current[origPh.trim()];
              if (tr) inp.placeholder = tr;
            });
          }
        }
      }
    };

    const initTimer = setTimeout(() => {
      void applyTranslation();
    }, 120);

    let mutTimer: ReturnType<typeof setTimeout> | null = null;
    const observer = new MutationObserver(() => {
      if (activeLangRef.current !== 'zh') return;
      if (mutTimer) clearTimeout(mutTimer);
      mutTimer = setTimeout(() => {
        void applyTranslation();
      }, 180);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const unsub = languageStore.subscribe(() => {
      void applyTranslation();
    });

    return () => {
      clearTimeout(initTimer);
      if (mutTimer) clearTimeout(mutTimer);
      observer.disconnect();
      unsub();
    };
  }, [pathname]);

  return null;
}
