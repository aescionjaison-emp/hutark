'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { adminAuth } from '@/services/adminAuth';
import {
  visualOverrideStore,
  type ElementOverride,
  type InsertedElement,
} from '@/services/visualOverrideStore';
import { studioStore } from '@/services/studioStore';

interface SelectedBox {
  id: string;
  label: string;
  tagName: string;
  rect: { top: number; left: number; width: number; height: number };
  isMedia: boolean;
  mediaType?: 'image' | 'video';
  mediaUrl?: string;
  text?: string;
  href?: string;
  computedStyle: {
    color: string;
    backgroundColor: string;
    fontSize: number;
    fontWeight: number;
    textAlign: string;
    borderRadius: number;
    padding: number;
    opacity: number;
  };
}

export interface PageTreeNode {
  id: string;
  label: string;
  tagName: string;
  depth: number;
}

const EDITABLE_SELECTOR =
  'header, header a, header button, footer, footer a, footer button, main section, main h1, main h2, main h3, main h4, main h5, main h6, main p, main span, main li, main td, main th, main figcaption, main blockquote, main button, main a, img, video, main iframe, [data-hutark-id]';

function extractEditableText(el: HTMLElement): string | undefined {
  const tag = el.tagName.toLowerCase();
  if (tag === 'img' || tag === 'video' || tag === 'iframe' || tag === 'section' || tag === 'header' || tag === 'footer') {
    return undefined;
  }
  if (el.children.length === 0) {
    return el.textContent || '';
  }
  const hasBr = Array.from(el.children).some((c) => c.tagName.toLowerCase() === 'br');
  if (hasBr) {
    const parts: string[] = [];
    el.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        parts.push(node.textContent || '');
      } else if ((node as HTMLElement).tagName?.toLowerCase() === 'br') {
        parts.push('\n');
      } else {
        parts.push(node.textContent || '');
      }
    });
    return parts.join('').trim();
  }
  const textSpan = Array.from(el.querySelectorAll<HTMLElement>('span')).find(
    (sp) => sp.children.length === 0 && (sp.textContent || '').trim().length > 0
  );
  if (textSpan) return textSpan.textContent || '';
  const textNode = Array.from(el.childNodes).find(
    (n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim().length > 0
  );
  if (textNode) return textNode.textContent || '';
  return undefined;
}

function applyEditableText(el: HTMLElement, newText: string): void {
  if (el.children.length === 0) {
    if (el.dataset.hutarkOrigText === undefined) {
      el.dataset.hutarkOrigText = el.textContent || '';
    }
    if (el.childNodes.length === 1 && el.childNodes[0].nodeType === Node.TEXT_NODE) {
      el.childNodes[0].textContent = newText;
    } else if (el.childNodes.length > 1) {
      const textNodes = Array.from(el.childNodes).filter(
        (n) => n.nodeType === Node.TEXT_NODE
      ) as Text[];
      if (textNodes.length > 0) {
        textNodes[0].textContent = newText;
        for (let i = 1; i < textNodes.length; i++) {
          textNodes[i].textContent = '';
        }
      } else {
        el.textContent = newText;
      }
    } else {
      el.textContent = newText;
    }
    return;
  }
  const hasBr = Array.from(el.children).some((c) => c.tagName.toLowerCase() === 'br');
  if (hasBr) {
    // Update existing TEXT_NODEs in place without destroying React-managed <br> nodes
    const textNodes = Array.from(el.childNodes).filter(
      (n) => n.nodeType === Node.TEXT_NODE
    ) as Text[];
    if (textNodes.length > 0) {
      const lines = newText.split('\n');
      textNodes.forEach((tn, idx) => {
        if (idx < textNodes.length - 1) {
          tn.textContent = lines[idx] ?? '';
        } else {
          tn.textContent = lines.slice(idx).join(' ');
        }
      });
    }
    return;
  }
  const textSpan = Array.from(el.querySelectorAll<HTMLElement>('span')).find(
    (sp) => sp.children.length === 0 && (sp.textContent || '').trim().length > 0
  );
  if (textSpan) {
    if (textSpan.dataset.hutarkOrigText === undefined) {
      textSpan.dataset.hutarkOrigText = textSpan.textContent || '';
    }
    textSpan.textContent = newText;
    return;
  }
  const textNode = Array.from(el.childNodes).find(
    (n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim().length > 0
  ) as Text | undefined;
  if (textNode) {
    if (el.dataset.hutarkOrigText === undefined) {
      el.dataset.hutarkOrigText = textNode.textContent || '';
    }
    textNode.textContent = newText;
    return;
  }
  // Never wipe React-managed child DOM nodes on multi-element containers
}

function getFriendlyLabel(el: HTMLElement): string {
  const custom = el.getAttribute('data-hutark-label');
  if (custom) return custom;
  const tag = el.tagName.toLowerCase();
  if (tag === 'header') return 'Site Header';
  if (tag === 'footer') return 'Site Footer';
  if (tag === 'section') {
    const aria = el.getAttribute('aria-label');
    if (aria) return aria;
    const h = el.querySelector('h1, h2, h3');
    if (h?.textContent?.trim()) {
      return `Section: ${h.textContent.trim().slice(0, 28)}`;
    }
    return 'Section';
  }
  if (tag === 'img') return `Image (${el.getAttribute('alt') || 'Media'})`;
  if (tag === 'video') return 'Video';
  if (tag === 'iframe') return 'Embedded Video';
  if (tag === 'button' || tag === 'a') {
    return `${tag === 'button' ? 'Button' : 'Link'}: ${(el.textContent || '')
      .trim()
      .slice(0, 22)}`;
  }
  if (/^h[1-6]$/.test(tag)) {
    return `${tag.toUpperCase()}: ${(el.textContent || '').trim().slice(0, 26)}`;
  }
  return `${tag}: ${(el.textContent || '').trim().slice(0, 24)}`;
}

function assignStableIds(): HTMLElement[] {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>(EDITABLE_SELECTOR)
  ).filter(
    (el) =>
      !el.closest('[data-hutark-editor-ui="true"]') &&
      !el.closest('[data-hutark-inserted-wrapper]')
  );

  const counters: Record<string, number> = {};
  nodes.forEach((el) => {
    const explicit = el.getAttribute('data-hutark-id');
    if (explicit) {
      el.setAttribute('data-hutark-node', explicit);
      return;
    }
    const tag = el.tagName.toLowerCase();
    const idx = counters[tag] || 0;
    counters[tag] = idx + 1;
    el.setAttribute('data-hutark-node', `${tag}-${idx}`);
  });
  return nodes;
}

function rgbToHex(rgb: string): string {
  const match = rgb.match(/\d+/g);
  if (!match || match.length < 3) return '#000000';
  const [r, g, b] = match.slice(0, 3).map((n) => Number(n));
  return (
    '#' +
    [r, g, b]
      .map((x) => Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function VisualEditorBridge() {
  const pathname = usePathname();
  const [isEditMode, setIsEditMode] = useState(false);
  const [isPreviewDraft, setIsPreviewDraft] = useState(false);
  const [isInteractMode, setIsInteractMode] = useState(false);
  const [selectedBox, setSelectedBox] = useState<SelectedBox | null>(null);
  const [dragDropTargetId, setDragDropTargetId] = useState<string | null>(null);
  const bypassClickRef = useRef(false);
  const [hoverBox, setHoverBox] = useState<{
    id: string;
    label: string;
    rect: { top: number; left: number; width: number; height: number };
  } | null>(null);
  const selectedElRef = useRef<HTMLElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    mode: 'drag' | 'resize';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    elementId: string;
  } | null>(null);

  // Detect ?hutark_visual_edit=1, ?hutark_visual_preview=1, or active iframe edit session
  useEffect(() => {
    selectedElRef.current = null;
    dragStateRef.current = null;
    setSelectedBox(null);
    setHoverBox(null);
    setDragDropTargetId(null);

    if (typeof window === 'undefined') return;
    if (pathname?.startsWith('/admin')) {
      setIsEditMode(false);
      setIsPreviewDraft(false);
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const wantsEdit = params.get('hutark_visual_edit') === '1';
    const wantsPreview = params.get('hutark_visual_preview') === '1';
    const inIframe = window.self !== window.top;
    if (wantsPreview) {
      sessionStorage.removeItem('hutark_visual_edit_iframe');
      setIsEditMode(false);
      setIsPreviewDraft(adminAuth.isAuthenticated());
      return;
    }
    setIsPreviewDraft(false);
    if (wantsEdit && inIframe) {
      sessionStorage.setItem('hutark_visual_edit_iframe', '1');
    } else if (!inIframe && !wantsEdit) {
      sessionStorage.removeItem('hutark_visual_edit_iframe');
    }
    const hasIframeSession =
      inIframe && sessionStorage.getItem('hutark_visual_edit_iframe') === '1';

    if ((wantsEdit || hasIframeSession) && adminAuth.isAuthenticated()) {
      setIsEditMode(true);
      if (inIframe && window.parent !== window) {
        window.parent.postMessage(
          { type: 'HUTARK_ROUTE_CHANGED', route: pathname || '/' },
          window.location.origin
        );
      }
    } else {
      setIsEditMode(false);
    }
  }, [pathname]);

  const applyAllOverrides = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (pathname?.startsWith('/admin')) return;
    try {
      const useDraft = isEditMode || isPreviewDraft;
      const pageData = visualOverrideStore.getPageOverrides(
        pathname || '/',
        useDraft
      );
      const hasOverrides =
        Object.keys(pageData.elements).length > 0 || pageData.inserted.length > 0;
      if (!isEditMode && !hasOverrides) return;

      const nodes = assignStableIds();
      const width = window.innerWidth;
      const isMobile = width <= 768;
      const isTablet = width > 768 && width <= 1024;

      nodes.forEach((el) => {
        if (!el.isConnected) return;
        const id = el.getAttribute('data-hutark-node');
        if (!id) return;
        const ov: ElementOverride | undefined = pageData.elements[id];

      // Restore original text if reset
      if (!ov?.text && el.dataset.hutarkOrigText !== undefined) {
        if (el.children.length === 0) {
          el.textContent = el.dataset.hutarkOrigText;
        }
        delete el.dataset.hutarkOrigText;
      }

      // Restore original srcset if reset
      if (!ov?.mediaUrl && el.dataset.hutarkOrigSrcset !== undefined) {
        el.setAttribute('srcset', el.dataset.hutarkOrigSrcset);
        delete el.dataset.hutarkOrigSrcset;
      }

      // Restore swapped media if reset
      const swappedSibling = el.parentElement?.querySelector<HTMLElement>(
        `[data-hutark-swap-for="${id}"]`
      );
      if (!ov?.mediaUrl && swappedSibling) {
        swappedSibling.remove();
        el.style.display = '';
      }

      if (!ov) {
        if (el.dataset.hutarkStyled === '1') {
          el.style.backgroundColor = '';
          el.style.backgroundImage = '';
          el.style.color = '';
          el.style.fontSize = '';
          el.style.fontWeight = '';
          el.style.textAlign = '';
          el.style.padding = '';
          el.style.borderRadius = '';
          el.style.opacity = '';
          el.style.width = '';
          el.style.height = '';
          el.style.transform = '';
          el.style.marginLeft = '';
          el.style.marginTop = '';
          el.style.zIndex = '';
          el.style.display = '';
          el.style.filter = '';
          delete el.dataset.hutarkStyled;
        }
        return;
      }

      if (ov.text !== undefined) {
        applyEditableText(el, ov.text);
      }

      if (ov.href !== undefined) {
        const tag = el.tagName.toLowerCase();
        if (tag === 'a') {
          if (el.dataset.hutarkOrigHref === undefined) {
            el.dataset.hutarkOrigHref = el.getAttribute('href') || '';
          }
          el.setAttribute('href', ov.href);
        } else if (tag === 'button') {
          el.setAttribute('data-hutark-href', ov.href);
        }
      }

      // Media replacement (including Image <-> Video swap)
      if (ov.mediaUrl) {
        const tag = el.tagName.toLowerCase();
        const targetType = ov.mediaType || (tag === 'video' ? 'video' : 'image');

        if (
          (tag === 'img' && targetType === 'image') ||
          (tag === 'video' && targetType === 'video')
        ) {
          if (swappedSibling) swappedSibling.remove();
          el.style.display = '';
          if (tag === 'img' && el.hasAttribute('srcset')) {
            if (el.dataset.hutarkOrigSrcset === undefined) {
              el.dataset.hutarkOrigSrcset = el.getAttribute('srcset') || '';
            }
            el.removeAttribute('srcset');
          }
          if (el.getAttribute('src') !== ov.mediaUrl) {
            el.setAttribute('src', ov.mediaUrl);
            if (tag === 'video') {
              const vid = el as HTMLVideoElement;
              vid.querySelectorAll('source').forEach((s) => {
                s.setAttribute('src', ov.mediaUrl!);
              });
              vid.load();
              vid.play().catch(() => {});
            }
          }
          if (ov.objectFit) el.style.objectFit = ov.objectFit;
        } else if (tag === 'img' || tag === 'video' || tag === 'iframe') {
          el.style.display = 'none';
          let swap = swappedSibling;
          if (!swap || swap.tagName.toLowerCase() !== targetType) {
            if (swap) swap.remove();
            swap = document.createElement(
              targetType === 'video' ? 'video' : 'img'
            );
            swap.setAttribute('data-hutark-swap-for', id);
            swap.className = el.className;
            el.insertAdjacentElement('afterend', swap);
          }
          swap.setAttribute('src', ov.mediaUrl);
          swap.style.objectFit = ov.objectFit || 'cover';
          if (targetType === 'video') {
            const vid = swap as HTMLVideoElement;
            vid.autoplay = ov.autoplay ?? true;
            vid.loop = ov.loop ?? true;
            vid.muted = ov.muted ?? true;
            vid.playsInline = true;
            vid.load();
            vid.play().catch(() => {});
          }
        } else {
          // Container element (section, header, footer, etc.) media replacement
          if (targetType === 'image') {
            el.style.setProperty('background-image', `url(${ov.mediaUrl})`, 'important');
            el.style.setProperty('background-size', ov.objectFit || 'cover', 'important');
            el.style.setProperty('background-position', 'center', 'important');
            const bgImg = el.querySelector<HTMLImageElement>('img');
            if (bgImg) {
              bgImg.removeAttribute('srcset');
              bgImg.setAttribute('src', ov.mediaUrl);
            }
          } else if (targetType === 'video') {
            const bgVid = el.querySelector<HTMLVideoElement>('video');
            if (bgVid) {
              bgVid.setAttribute('src', ov.mediaUrl);
              bgVid.querySelectorAll('source').forEach((s) => s.setAttribute('src', ov.mediaUrl!));
              bgVid.load();
              bgVid.play().catch(() => {});
            }
          }
        }
      }

      const baseStyle = ov.style || {};
      const deviceStyle = isMobile
        ? ov.responsive?.mobile || {}
        : isTablet
          ? ov.responsive?.tablet || {}
          : {};
      const s = { ...baseStyle, ...deviceStyle };

      el.dataset.hutarkStyled = '1';
      if (s.backgroundColor)
        el.style.setProperty('background-color', s.backgroundColor, 'important');
      if (s.backgroundGradient) {
        el.style.setProperty('background-image', s.backgroundGradient, 'important');
      } else if (s.backgroundImage) {
        el.style.setProperty(
          'background-image',
          `url(${s.backgroundImage})`,
          'important'
        );
        el.style.setProperty('background-size', 'cover', 'important');
        el.style.setProperty('background-position', 'center', 'important');
      }
      if (s.color) el.style.setProperty('color', s.color, 'important');
      if (s.fontSize)
        el.style.setProperty('font-size', `${s.fontSize}px`, 'important');
      if (s.fontWeight)
        el.style.setProperty('font-weight', String(s.fontWeight), 'important');
      if (s.textAlign)
        el.style.setProperty('text-align', s.textAlign, 'important');
      if (s.padding !== undefined)
        el.style.setProperty('padding', `${s.padding}px`, 'important');
      if (s.borderRadius !== undefined)
        el.style.setProperty('border-radius', `${s.borderRadius}px`, 'important');
      if (s.opacity !== undefined)
        el.style.setProperty('opacity', String(s.opacity), 'important');
      if (s.blur !== undefined)
        el.style.setProperty('filter', `blur(${s.blur}px)`, 'important');
      if (s.width) el.style.setProperty('width', s.width, 'important');
      if (s.height) el.style.setProperty('height', s.height, 'important');
      if (s.zIndex !== undefined)
        el.style.setProperty('z-index', String(s.zIndex), 'important');
      if (s.hidden) {
        el.style.setProperty('display', 'none', 'important');
      } else if (el.style.display === 'none' && !ov.mediaUrl) {
        el.style.removeProperty('display');
      }
      if (
        (s.x || s.y || (s.scale && s.scale !== 1)) &&
        !el.closest('[data-hutark-no-drag="true"]')
      ) {
        if (el.getAttribute('data-hutark-id') === 'buy-me-button-wrapper') {
          el.style.marginLeft = `${s.x || 0}px`;
          el.style.marginTop = `${s.y || 0}px`;
        } else {
          el.style.transform = `translate(${s.x || 0}px, ${s.y || 0}px) scale(${
            s.scale || 1
          })`;
        }
      }
    });

    // Mount inserted components
    document
      .querySelectorAll('[data-hutark-inserted-wrapper="true"]')
      .forEach((n) => n.remove());

    pageData.inserted.forEach((item: InsertedElement) => {
      const anchor = document.querySelector<HTMLElement>(
        `[data-hutark-node="${item.anchorId}"]`
      );
      if (!anchor) return;
      const wrapper = document.createElement('div');
      wrapper.setAttribute('data-hutark-inserted-wrapper', 'true');
      wrapper.setAttribute('data-hutark-inserted-id', item.id);
      wrapper.style.margin = '16px auto';
      wrapper.style.maxWidth = '1200px';
      wrapper.style.padding = '0 24px';

      const comp = item.component;
      if (comp.type === 'heading' || comp.type === 'subheading') {
        const h = document.createElement(comp.type === 'heading' ? 'h2' : 'h3');
        h.textContent = comp.content.text || 'New Heading';
        h.style.fontSize = `${comp.style.fontSize || 32}px`;
        h.style.fontWeight = String(comp.style.fontWeight || 700);
        h.style.color = comp.style.textColor || '#0f172a';
        wrapper.appendChild(h);
      } else if (comp.type === 'paragraph') {
        const p = document.createElement('p');
        p.textContent = comp.content.text || 'New paragraph text';
        p.style.fontSize = `${comp.style.fontSize || 16}px`;
        p.style.color = comp.style.textColor || '#334155';
        wrapper.appendChild(p);
      } else if (comp.type === 'button') {
        const a = document.createElement('a');
        a.textContent = comp.content.buttonLabel || 'Action Button';
        a.href = comp.content.buttonHref || '#';
        a.style.display = 'inline-block';
        a.style.backgroundColor = comp.style.backgroundColor || '#0062c5';
        a.style.color = comp.style.textColor || '#ffffff';
        a.style.padding = '12px 24px';
        a.style.borderRadius = '9999px';
        a.style.fontWeight = '600';
        wrapper.appendChild(a);
      } else if (comp.type === 'media') {
        const isVid = comp.content.mediaType === 'video';
        const media = document.createElement(isVid ? 'video' : 'img');
        media.setAttribute(
          'src',
          comp.content.mediaUrl || '/uploads/images/20241230/1968be56db5f4f93c2d514a82df24944.png'
        );
        media.style.width = '100%';
        media.style.maxHeight = '480px';
        media.style.objectFit = comp.content.objectFit || 'cover';
        media.style.borderRadius = `${comp.style.borderRadius ?? 16}px`;
        if (isVid) {
          const v = media as HTMLVideoElement;
          v.autoplay = true;
          v.loop = true;
          v.muted = true;
          v.playsInline = true;
        }
        wrapper.appendChild(media);
      } else if (comp.type === 'card') {
        const card = document.createElement('div');
        card.style.backgroundColor = comp.style.backgroundColor || '#f8fafc';
        card.style.border = '1px solid #e2e8f0';
        card.style.borderRadius = '16px';
        card.style.padding = '24px';
        const title = document.createElement('h4');
        title.textContent = comp.content.text || 'Feature Card';
        title.style.fontWeight = '700';
        title.style.fontSize = '18px';
        const sub = document.createElement('p');
        sub.textContent =
          comp.content.subtext || 'Custom feature card added via Visual Editor.';
        sub.style.marginTop = '8px';
        sub.style.color = '#475569';
        card.appendChild(title);
        card.appendChild(sub);
        wrapper.appendChild(card);
      }

      if (item.position === 'before') {
        if (anchor.isConnected && anchor.parentNode) {
          anchor.insertAdjacentElement('beforebegin', wrapper);
        }
      } else if (item.position === 'inside') {
        if (anchor.isConnected) {
          anchor.appendChild(wrapper);
        }
      } else {
        if (anchor.isConnected && anchor.parentNode) {
          anchor.insertAdjacentElement('afterend', wrapper);
        }
      }
    });

    if (isEditMode && window.parent !== window) {
      const tree: PageTreeNode[] = nodes.slice(0, 500).map((n) => ({
        id: n.getAttribute('data-hutark-node') || '',
        label: getFriendlyLabel(n),
        tagName: n.tagName.toLowerCase(),
        depth: n.tagName.toLowerCase() === 'section' ? 0 : 1,
      }));
      window.parent.postMessage(
        { type: 'HUTARK_PAGE_TREE', route: pathname || '/', tree },
        window.location.origin
      );
    }
    } catch (err) {
      console.warn('[VisualEditorBridge] applyAllOverrides skipped:', err);
    }
  }, [pathname, isEditMode, isPreviewDraft]);

  useEffect(() => {
    const timer = setTimeout(applyAllOverrides, 250);
    visualOverrideStore.hydrate().then(() => {
      applyAllOverrides();
    });
    const unsub = visualOverrideStore.subscribe(() => {
      applyAllOverrides();
      if (isEditMode && window.parent !== window) {
        window.parent.postMessage(
          { type: 'HUTARK_DRAFT_UPDATED', state: visualOverrideStore.getState() },
          window.location.origin
        );
      }
    });
    let mutTimer: ReturnType<typeof setTimeout> | null = null;
    const observer = new MutationObserver((mutations) => {
      const pageData = visualOverrideStore.getPageOverrides(
        pathname || '/',
        isEditMode || isPreviewDraft
      );
      if (
        !isEditMode &&
        Object.keys(pageData.elements).length === 0 &&
        pageData.inserted.length === 0
      ) {
        return;
      }
      const hasExternalDomChange = mutations.some((m) => {
        const target = m.target as HTMLElement | null;
        return (
          target &&
          !target.closest?.('[data-hutark-editor-ui="true"]') &&
          !target.hasAttribute?.('data-hutark-inserted-wrapper')
        );
      });
      if (!hasExternalDomChange) return;
      if (mutTimer) clearTimeout(mutTimer);
      mutTimer = setTimeout(() => {
        applyAllOverrides();
      }, 150);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      clearTimeout(timer);
      if (mutTimer) clearTimeout(mutTimer);
      observer.disconnect();
      unsub();
    };
  }, [applyAllOverrides]);

  const selectDomElement = useCallback(
    (el: HTMLElement) => {
      const id = el.getAttribute('data-hutark-node');
      if (!id) return;
      selectedElRef.current = el;
      const r = el.getBoundingClientRect();
      const cs = window.getComputedStyle(el);
      const tag = el.tagName.toLowerCase();
      const isMedia = tag === 'img' || tag === 'video' || tag === 'iframe';
      const box: SelectedBox = {
        id,
        label: getFriendlyLabel(el),
        tagName: tag,
        rect: { top: r.top, left: r.left, width: r.width, height: r.height },
        isMedia,
        mediaType:
          tag === 'video' || tag === 'iframe'
            ? 'video'
            : tag === 'img'
              ? 'image'
              : undefined,
        mediaUrl: isMedia
          ? el.getAttribute('src') ||
            el.querySelector('source')?.getAttribute('src') ||
            (el as HTMLVideoElement | HTMLImageElement).currentSrc ||
            ''
          : undefined,
        text: extractEditableText(el),
        href:
          tag === 'a'
            ? el.getAttribute('href') || ''
            : tag === 'button'
              ? el.getAttribute('data-hutark-href') || ''
              : undefined,
        computedStyle: {
          color: rgbToHex(cs.color),
          backgroundColor: rgbToHex(cs.backgroundColor),
          fontSize: parseInt(cs.fontSize, 10) || 16,
          fontWeight: parseInt(cs.fontWeight, 10) || 400,
          textAlign: cs.textAlign || 'left',
          borderRadius: parseInt(cs.borderRadius, 10) || 0,
          padding: parseInt(cs.paddingTop, 10) || 0,
          opacity: parseFloat(cs.opacity) || 1,
        },
      };
      setSelectedBox(box);
      if (window.parent !== window) {
        window.parent.postMessage(
          { type: 'HUTARK_ELEMENT_SELECTED', route: pathname || '/', element: box },
          window.location.origin
        );
      }
    },
    [pathname]
  );

  // Listen to commands from parent LiveVisualEditor (active in both Edit & Preview modes)
  useEffect(() => {
    if (!isEditMode && !isPreviewDraft) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'HUTARK_SELECT_NODE' && data.id && isEditMode) {
        const el = document.querySelector<HTMLElement>(
          `[data-hutark-node="${data.id}"]`
        );
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => selectDomElement(el), 220);
        }
      } else if (data.type === 'HUTARK_REFRESH_OVERRIDES') {
        if (data.state) {
          visualOverrideStore.syncFromMemory(data.state);
        }
        applyAllOverrides();
        if (isEditMode && selectedElRef.current && selectedElRef.current.isConnected) {
          selectDomElement(selectedElRef.current);
        }
      } else if (data.type === 'HUTARK_SET_INTERACT_MODE' && isEditMode) {
        setIsInteractMode(Boolean(data.interact));
        if (data.interact) {
          setHoverBox(null);
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isEditMode, isPreviewDraft, applyAllOverrides, selectDomElement]);

  // Disable native video controls & iframe pointer capture during Select mode
  useEffect(() => {
    if (!isEditMode) return;
    const syncInteractiveLocks = () => {
      document.querySelectorAll<HTMLVideoElement>('video').forEach((v) => {
        if (!isInteractMode) {
          if (v.hasAttribute('controls')) {
            v.dataset.hutarkHadControls = '1';
            v.removeAttribute('controls');
          }
        } else if (v.dataset.hutarkHadControls === '1') {
          v.setAttribute('controls', 'true');
        }
      });
      document.querySelectorAll<HTMLIFrameElement>('main iframe').forEach((f) => {
        f.style.pointerEvents = isInteractMode ? '' : 'none';
      });
    };
    syncInteractiveLocks();
    let lockTimer: ReturnType<typeof setTimeout> | null = null;
    const obs = new MutationObserver(() => {
      if (lockTimer) clearTimeout(lockTimer);
      lockTimer = setTimeout(syncInteractiveLocks, 150);
    });
    obs.observe(document.body, { childList: true, subtree: true });
    return () => {
      if (lockTimer) clearTimeout(lockTimer);
      obs.disconnect();
    };
  }, [isEditMode, isInteractMode, pathname]);

  // Interactive mouse handlers when isEditMode === true
  useEffect(() => {
    if (!isEditMode) {
      const onPublicBtnClick = (e: MouseEvent) => {
        const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>(
          'button[data-hutark-href]'
        );
        const href = btn?.getAttribute('data-hutark-href');
        if (href && href.trim()) {
          e.preventDefault();
          if (href.startsWith('http://') || href.startsWith('https://')) {
            window.open(href, '_blank', 'noopener,noreferrer');
          } else {
            window.location.href = href;
          }
        }
      };
      document.addEventListener('click', onPublicBtnClick);
      return () => document.removeEventListener('click', onPublicBtnClick);
    }

    const resolveTargetAtPoint = (
      e: MouseEvent | DragEvent
    ): HTMLElement | null => {
      const raw = e.target as HTMLElement | null;
      if (!raw || raw.closest('[data-hutark-editor-ui="true"]')) return null;
      const buyBtnWrapper = raw.closest<HTMLElement>(
        '[data-hutark-id="buy-me-button-wrapper"]'
      );
      if (buyBtnWrapper) return buyBtnWrapper;
      const direct = raw.closest<HTMLElement>('[data-hutark-node]');
      if (direct) {
        const tag = direct.tagName.toLowerCase();
        if (
          direct.hasAttribute('data-hutark-id') ||
          tag === 'img' ||
          tag === 'video' ||
          tag === 'button' ||
          tag === 'a' ||
          tag === 'p' ||
          tag === 'span' ||
          tag === 'li' ||
          tag === 'td' ||
          tag === 'th' ||
          tag === 'figcaption' ||
          tag === 'blockquote' ||
          /^h[1-6]$/.test(tag)
        ) {
          return direct;
        }
      }
      // Check if cursor is over an img/video/iframe covered by an overlay or pointer-events-none
      const mediaNodes = Array.from(
        document.querySelectorAll<HTMLElement>(
          'img[data-hutark-node], video[data-hutark-node], iframe[data-hutark-node]'
        )
      );
      let bestMedia: HTMLElement | null = null;
      let bestArea = Infinity;
      for (const m of mediaNodes) {
        if (m.style.display === 'none') continue;
        const r = m.getBoundingClientRect();
        if (
          r.width > 0 &&
          r.height > 0 &&
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom
        ) {
          const area = r.width * r.height;
          if (area < bestArea) {
            bestArea = area;
            bestMedia = m;
          }
        }
      }
      return bestMedia || direct;
    };

    const handleMouseOver = (e: MouseEvent) => {
      if (isInteractMode) return;
      const target = resolveTargetAtPoint(e);
      if (!target) {
        setHoverBox(null);
        return;
      }
      const r = target.getBoundingClientRect();
      setHoverBox({
        id: target.getAttribute('data-hutark-node') || '',
        label: getFriendlyLabel(target),
        rect: { top: r.top, left: r.left, width: r.width, height: r.height },
      });
    };

    const handleMouseDownDoc = (e: MouseEvent) => {
      if (isInteractMode || e.altKey || e.button !== 0 || bypassClickRef.current)
        return;
      const raw = e.target as HTMLElement | null;
      if (!raw || raw.closest('[data-hutark-editor-ui="true"]')) return;
      const target = resolveTargetAtPoint(e);
      if (!target) return;
      const tag = target.tagName.toLowerCase();
      // Don't hijack drag on top-level structural wrappers unless already selected
      if (
        ((tag === 'section' || tag === 'header' || tag === 'footer') &&
          selectedElRef.current !== target) ||
        target.closest('[data-hutark-no-drag="true"]')
      ) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      selectDomElement(target);
      const id = target.getAttribute('data-hutark-node');
      if (!id) return;
      const pageData = visualOverrideStore.getPageOverrides(
        pathname || '/',
        true
      );
      const cur = pageData.elements[id]?.style;
      const r = target.getBoundingClientRect();
      dragStateRef.current = {
        active: true,
        mode: 'drag',
        startX: e.clientX,
        startY: e.clientY,
        origX: cur?.x || 0,
        origY: cur?.y || 0,
        origW: r.width,
        origH: r.height,
        elementId: id,
      };
    };

    const handleClick = (e: MouseEvent) => {
      if (isInteractMode || e.altKey || bypassClickRef.current) return;
      const raw = e.target as HTMLElement | null;
      if (raw?.closest('[data-hutark-editor-ui="true"]')) return;
      if (raw?.closest('a')) {
        e.preventDefault();
      }
      const target = resolveTargetAtPoint(e);
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      selectDomElement(target);
    };

    const handleDoubleClick = (e: MouseEvent) => {
      if (isInteractMode) return;
      const target = (e.target as HTMLElement)?.closest<HTMLElement>(
        '[data-hutark-node]'
      );
      if (!target || target.children.length > 0) return;
      e.preventDefault();
      e.stopPropagation();
      const id = target.getAttribute('data-hutark-node');
      if (!id) return;
      target.contentEditable = 'true';
      target.focus();
      const finish = () => {
        target.contentEditable = 'false';
        const nextText = target.textContent || '';
        visualOverrideStore.upsertElementOverride(pathname || '/', id, {
          text: nextText,
        });
        selectDomElement(target);
        target.removeEventListener('blur', finish);
      };
      target.addEventListener('blur', finish);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const ds = dragStateRef.current;
      if (!ds || !ds.active || !selectedElRef.current || !selectedElRef.current.isConnected) return;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      const el = selectedElRef.current;
      if (ds.mode === 'drag') {
        const nx = Math.round(ds.origX + dx);
        const ny = Math.round(ds.origY + dy);
        el.style.transition = 'none';
        if (el.getAttribute('data-hutark-id') === 'buy-me-button-wrapper') {
          el.style.marginLeft = `${nx}px`;
          el.style.marginTop = `${ny}px`;
        } else {
          el.style.transform = `translate(${nx}px, ${ny}px)`;
        }
      } else {
        const nw = Math.max(40, Math.round(ds.origW + dx));
        const nh = Math.max(24, Math.round(ds.origH + dy));
        el.style.width = `${nw}px`;
        el.style.height = `${nh}px`;
      }
      const r = el.getBoundingClientRect();
      setSelectedBox((prev) =>
        prev
          ? {
              ...prev,
              rect: { top: r.top, left: r.left, width: r.width, height: r.height },
            }
          : null
      );
    };

    const handleMouseUp = (e: MouseEvent) => {
      const ds = dragStateRef.current;
      if (!ds || !ds.active) return;
      ds.active = false;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      if (ds.mode === 'drag') {
        visualOverrideStore.upsertElementOverride(pathname || '/', ds.elementId, {
          style: {
            x: Math.round(ds.origX + dx),
            y: Math.round(ds.origY + dy),
          },
        });
      } else {
        visualOverrideStore.upsertElementOverride(pathname || '/', ds.elementId, {
          style: {
            width: `${Math.max(40, Math.round(ds.origW + dx))}px`,
            height: `${Math.max(24, Math.round(ds.origH + dy))}px`,
          },
        });
      }
      if (selectedElRef.current && selectedElRef.current.isConnected) {
        selectDomElement(selectedElRef.current);
      }
    };

    const handleScroll = () => {
      if (selectedElRef.current && selectedElRef.current.isConnected) {
        const r = selectedElRef.current.getBoundingClientRect();
        setSelectedBox((prev) =>
          prev
            ? {
                ...prev,
                rect: {
                  top: r.top,
                  left: r.left,
                  width: r.width,
                  height: r.height,
                },
              }
            : null
        );
      }
    };

    const handleDragOver = (e: DragEvent) => {
      if (isInteractMode) return;
      const target = resolveTargetAtPoint(e);
      if (!target) return;
      e.preventDefault();
      setDragDropTargetId(target.getAttribute('data-hutark-node'));
    };

    const handleDragLeave = () => {
      setDragDropTargetId(null);
    };

    const handleDrop = (e: DragEvent) => {
      if (isInteractMode) return;
      const target = resolveTargetAtPoint(e);
      setDragDropTargetId(null);
      if (!target) return;
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      e.preventDefault();
      e.stopPropagation();
      const id = target.getAttribute('data-hutark-node');
      if (!id) return;
      const isVideo = file.type.startsWith('video/');
      const reader = new FileReader();
      reader.onload = () => {
        const url = typeof reader.result === 'string' ? reader.result : '';
        if (!url) return;
        const st = studioStore.getState();
        studioStore.saveDraftState({
          ...st,
          mediaLibrary: [
            {
              id: `media-${Date.now().toString(36)}`,
              name: file.name,
              url,
              type: isVideo ? 'video' : 'image',
              folder: 'Uploads',
              uploadedAt: new Date().toISOString(),
            },
            ...st.mediaLibrary,
          ],
        });
        const tag = target.tagName.toLowerCase();
        if (tag === 'img' || tag === 'video' || tag === 'iframe') {
          visualOverrideStore.upsertElementOverride(pathname || '/', id, {
            mediaType: isVideo ? 'video' : 'image',
            mediaUrl: url,
          });
        } else {
          visualOverrideStore.upsertElementOverride(pathname || '/', id, {
            style: { backgroundImage: url },
          });
        }
        applyAllOverrides();
        selectDomElement(target);
      };
      reader.readAsDataURL(file);
    };

    document.addEventListener('mouseover', handleMouseOver, true);
    document.addEventListener('mousedown', handleMouseDownDoc, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('dblclick', handleDoubleClick, true);
    document.addEventListener('dragover', handleDragOver, true);
    document.addEventListener('dragleave', handleDragLeave, true);
    document.addEventListener('drop', handleDrop, true);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      document.removeEventListener('mouseover', handleMouseOver, true);
      document.removeEventListener('mousedown', handleMouseDownDoc, true);
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('dblclick', handleDoubleClick, true);
      document.removeEventListener('dragover', handleDragOver, true);
      document.removeEventListener('dragleave', handleDragLeave, true);
      document.removeEventListener('drop', handleDrop, true);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isEditMode, isInteractMode, pathname, selectDomElement, applyAllOverrides]);

  if (!isEditMode) return null;

  return (
    <div
      data-hutark-editor-ui="true"
      className="pointer-events-none fixed inset-0 z-[9999]"
    >
      {hoverBox && hoverBox.id !== selectedBox?.id && (
        <div
          style={{
            top: hoverBox.rect.top,
            left: hoverBox.rect.left,
            width: hoverBox.rect.width,
            height: hoverBox.rect.height,
          }}
          className="fixed border border-dashed border-blue-500 bg-blue-500/5"
        >
          <span
            className={`absolute rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap ${
              hoverBox.rect.top < 24 ? 'top-full mt-0.5' : '-top-5'
            } ${
              typeof window !== 'undefined' && hoverBox.rect.left > window.innerWidth - 180
                ? 'right-0'
                : 'left-0'
            }`}
          >
            {hoverBox.label}
          </span>
        </div>
      )}

      {selectedBox && (
        <div
          style={{
            top: selectedBox.rect.top,
            left: selectedBox.rect.left,
            width: selectedBox.rect.width,
            height: selectedBox.rect.height,
          }}
          className="fixed border-2 border-blue-600 shadow-[0_0_0_1px_rgba(255,255,255,0.8)]"
        >
          <div
            className={`pointer-events-auto absolute flex flex-wrap items-center gap-1 whitespace-nowrap rounded bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white shadow-lg max-w-[calc(100vw-16px)] ${
              selectedBox.rect.top >= 40
                ? 'bottom-full mb-1'
                : typeof window !== 'undefined' &&
                    selectedBox.rect.top + selectedBox.rect.height + 44 <= window.innerHeight
                  ? 'top-full mt-1'
                  : 'top-2'
            } ${
              typeof window !== 'undefined' && selectedBox.rect.left > window.innerWidth - 320
                ? 'right-0'
                : 'left-0'
            }`}
          >
            <span>{selectedBox.label}</span>
            {selectedBox.isMedia && (
              <label
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                className="ml-1 cursor-pointer rounded bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-slate-950 hover:bg-amber-400"
              >
                Replace {selectedBox.mediaType === 'video' ? 'Video' : 'Image'}
                <input
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    const el = selectedElRef.current;
                    if (!file || !el) return;
                    const id = el.getAttribute('data-hutark-node');
                    if (!id) return;
                    const isVideo = file.type.startsWith('video/');
                    const reader = new FileReader();
                    reader.onload = () => {
                      const url = typeof reader.result === 'string' ? reader.result : '';
                      if (!url) return;
                      visualOverrideStore.upsertElementOverride(pathname || '/', id, {
                        mediaType: isVideo ? 'video' : 'image',
                        mediaUrl: url,
                      });
                      applyAllOverrides();
                      selectDomElement(el);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
            )}
            <button
              type="button"
              title="Click / Open this button or link (or Alt+Click)"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const el = selectedElRef.current;
                if (!el) return;
                bypassClickRef.current = true;
                const clickable =
                  el.getAttribute('data-hutark-id') === 'buy-me-button-wrapper'
                    ? el.querySelector<HTMLElement>('button') || el
                    : el;
                clickable.click();
                setTimeout(() => {
                  bypassClickRef.current = false;
                  applyAllOverrides();
                }, 150);
              }}
              className="ml-1 rounded bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-emerald-400"
            >
              Click / Open
            </button>
            <button
              type="button"
              title="Drag to move element"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const pageData = visualOverrideStore.getPageOverrides(
                  pathname || '/',
                  true
                );
                const cur = pageData.elements[selectedBox.id]?.style;
                dragStateRef.current = {
                  active: true,
                  mode: 'drag',
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: cur?.x || 0,
                  origY: cur?.y || 0,
                  origW: selectedBox.rect.width,
                  origH: selectedBox.rect.height,
                  elementId: selectedBox.id,
                };
              }}
              className="ml-1 cursor-move rounded bg-white/20 px-1.5 py-0.5 text-[10px] hover:bg-white/30"
            >
              Move
            </button>
          </div>

          {/* Corner Resize Handle */}
          <div
            title="Drag to resize"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              dragStateRef.current = {
                active: true,
                mode: 'resize',
                startX: e.clientX,
                startY: e.clientY,
                origX: 0,
                origY: 0,
                origW: selectedBox.rect.width,
                origH: selectedBox.rect.height,
                elementId: selectedBox.id,
              };
            }}
            className="pointer-events-auto absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 cursor-nwse-resize rounded-sm border border-white bg-blue-600 shadow"
          />
        </div>
      )}
    </div>
  );
}
