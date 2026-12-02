'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Plus,
  Bookmark,
  ChevronDown,
  Image as ImageIcon,
  Film,
} from 'lucide-react';
import type {
  StudioSection,
  StudioComponent,
  StudioAnimationPreset,
} from '@/services/studioStore';

export type StudioViewport = 'desktop' | 'laptop' | 'tablet' | 'mobile';

interface StudioSectionRendererProps {
  sections: StudioSection[];
  isEditor?: boolean;
  viewport?: StudioViewport;
  selectedSectionId?: string | null;
  selectedComponentId?: string | null;
  onSelectSection?: (sectionId: string) => void;
  onSelectComponent?: (sectionId: string, componentId: string) => void;
  onUpdateComponentText?: (
    sectionId: string,
    componentId: string,
    newText: string
  ) => void;
  onMoveSection?: (sectionId: string, direction: 'up' | 'down') => void;
  onDuplicateSection?: (sectionId: string) => void;
  onDeleteSection?: (sectionId: string) => void;
  onToggleSectionHidden?: (sectionId: string) => void;
  onToggleSectionLocked?: (sectionId: string) => void;
  onSaveSectionTemplate?: (sectionId: string) => void;
  onAddComponentToSection?: (sectionId: string) => void;
  onMoveComponent?: (
    sectionId: string,
    componentId: string,
    direction: 'up' | 'down'
  ) => void;
  onDuplicateComponent?: (sectionId: string, componentId: string) => void;
  onDeleteComponent?: (sectionId: string, componentId: string) => void;
  onDropMediaOnComponent?: (
    sectionId: string,
    componentId: string,
    media: { url: string; type: 'image' | 'video'; name?: string }
  ) => void;
}

function getMotionVariants(preset?: StudioAnimationPreset) {
  switch (preset) {
    case 'fade-in':
      return { initial: { opacity: 0 }, animate: { opacity: 1 } };
    case 'slide-up':
      return { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 } };
    case 'slide-left':
      return { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 } };
    case 'scale-in':
      return {
        initial: { opacity: 0, scale: 0.94 },
        animate: { opacity: 1, scale: 1 },
      };
    case 'blur-reveal':
      return {
        initial: { opacity: 0, filter: 'blur(8px)' },
        animate: { opacity: 1, filter: 'blur(0px)' },
      };
    default:
      return { initial: {}, animate: {} };
  }
}

function isHiddenForViewport(
  comp: StudioComponent,
  viewport: StudioViewport
): boolean {
  if (!comp.responsive) return false;
  if (viewport === 'mobile' && comp.responsive.hiddenOnMobile) return true;
  if (viewport === 'tablet' && comp.responsive.hiddenOnTablet) return true;
  if (
    (viewport === 'desktop' || viewport === 'laptop') &&
    comp.responsive.hiddenOnDesktop
  )
    return true;
  return false;
}

export function StudioSectionRenderer({
  sections,
  isEditor = false,
  viewport = 'desktop',
  selectedSectionId,
  selectedComponentId,
  onSelectSection,
  onSelectComponent,
  onUpdateComponentText,
  onMoveSection,
  onDuplicateSection,
  onDeleteSection,
  onToggleSectionHidden,
  onToggleSectionLocked,
  onSaveSectionTemplate,
  onAddComponentToSection,
  onMoveComponent,
  onDuplicateComponent,
  onDeleteComponent,
  onDropMediaOnComponent,
}: StudioSectionRendererProps) {
  const [editingComponentId, setEditingComponentId] = useState<string | null>(
    null
  );
  const [editingDraftText, setEditingDraftText] = useState('');
  const [openFaqKey, setOpenFaqKey] = useState<string | null>(null);
  const [dragOverCompId, setDragOverCompId] = useState<string | null>(null);

  const visibleSections = isEditor
    ? sections
    : sections.filter((s) => !s.hidden);

  const startInlineEdit = (comp: StudioComponent) => {
    if (!isEditor || comp.locked) return;
    if (
      comp.type === 'heading' ||
      comp.type === 'subheading' ||
      comp.type === 'paragraph' ||
      comp.type === 'button' ||
      comp.type === 'card' ||
      comp.type === 'cta'
    ) {
      setEditingComponentId(comp.id);
      setEditingDraftText(
        comp.type === 'button'
          ? comp.content.buttonLabel || ''
          : comp.content.text || ''
      );
    }
  };

  const commitInlineEdit = (sectionId: string, compId: string) => {
    if (onUpdateComponentText && editingComponentId === compId) {
      onUpdateComponentText(sectionId, compId, editingDraftText);
    }
    setEditingComponentId(null);
  };

  const renderComponentContent = (
    section: StudioSection,
    comp: StudioComponent
  ) => {
    const isEditingThis = isEditor && editingComponentId === comp.id;
    const baseStyle: React.CSSProperties = {
      color: comp.style.textColor,
      backgroundColor: comp.style.backgroundColor,
      backgroundImage: comp.style.backgroundGradient,
      fontSize:
        viewport === 'mobile' && comp.responsive?.mobileFontSize
          ? `${comp.responsive.mobileFontSize}px`
          : comp.style.fontSize
            ? `${comp.style.fontSize}px`
            : undefined,
      fontWeight: comp.style.fontWeight,
      textAlign: comp.style.textAlign,
      padding:
        comp.style.padding !== undefined ? `${comp.style.padding}px` : undefined,
      borderRadius:
        comp.style.borderRadius !== undefined
          ? `${comp.style.borderRadius}px`
          : undefined,
      borderColor: comp.style.borderColor,
      borderWidth: comp.style.borderWidth
        ? `${comp.style.borderWidth}px`
        : undefined,
      borderStyle: comp.style.borderWidth ? 'solid' : undefined,
      opacity: comp.style.opacity ?? 1,
      transform:
        comp.style.x || comp.style.y
          ? `translate(${comp.style.x || 0}px, ${comp.style.y || 0}px)`
          : undefined,
      zIndex: comp.style.zIndex,
    };

    if (isEditingThis) {
      return (
        <div
          className="relative z-30"
          onClick={(e) => e.stopPropagation()}
        >
          <textarea
            autoFocus
            value={editingDraftText}
            onChange={(e) => setEditingDraftText(e.target.value)}
            onBlur={() => commitInlineEdit(section.id, comp.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                commitInlineEdit(section.id, comp.id);
              }
              if (e.key === 'Escape') {
                setEditingComponentId(null);
              }
            }}
            rows={comp.type === 'paragraph' ? 3 : 1}
            className="w-full rounded-lg border-2 border-blue-500 bg-white/95 px-3 py-2 text-slate-900 shadow-lg outline-none"
            style={{
              fontSize: baseStyle.fontSize,
              fontWeight: baseStyle.fontWeight,
              textAlign: baseStyle.textAlign,
            }}
          />
          <span className="mt-1 block text-[11px] font-medium text-blue-500">
            Press Enter to save, Esc to cancel
          </span>
        </div>
      );
    }

    switch (comp.type) {
      case 'heading':
        return (
          <h2
            style={baseStyle}
            className="leading-tight tracking-tight"
          >
            {comp.content.text || 'Heading'}
          </h2>
        );

      case 'subheading':
        return (
          <h3 style={baseStyle} className="leading-snug tracking-tight">
            {comp.content.text || 'Subheading'}
          </h3>
        );

      case 'paragraph':
        return (
          <p style={baseStyle} className="leading-relaxed">
            {comp.content.text || 'Paragraph text'}
          </p>
        );

      case 'button': {
        const btn = (
          <span
            style={{
              ...baseStyle,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            className="cursor-pointer font-semibold shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {comp.content.buttonLabel || 'Action Button'}
          </span>
        );
        if (isEditor || !comp.content.buttonHref) {
          return (
            <div style={{ textAlign: comp.style.textAlign || 'left' }}>
              {btn}
            </div>
          );
        }
        return (
          <div style={{ textAlign: comp.style.textAlign || 'left' }}>
            <Link href={comp.content.buttonHref}>{btn}</Link>
          </div>
        );
      }

      case 'media': {
        const isVideo = comp.content.mediaType === 'video';
        const url = comp.content.mediaUrl;
        return (
          <div
            onDragOver={(e) => {
              if (!isEditor) return;
              e.preventDefault();
              setDragOverCompId(comp.id);
            }}
            onDragLeave={() => setDragOverCompId(null)}
            onDrop={(e) => {
              if (!isEditor) return;
              e.preventDefault();
              setDragOverCompId(null);
              const raw = e.dataTransfer.getData('application/x-hutark-media');
              if (raw && onDropMediaOnComponent) {
                try {
                  const parsed = JSON.parse(raw);
                  if (parsed?.url && parsed?.type) {
                    onDropMediaOnComponent(section.id, comp.id, parsed);
                  }
                } catch {
                  // ignore invalid drop payload
                }
              }
            }}
            style={{
              borderRadius:
                comp.style.borderRadius !== undefined
                  ? `${comp.style.borderRadius}px`
                  : '16px',
              width: comp.style.width || '100%',
              height: comp.style.height || 'auto',
            }}
            className={`relative overflow-hidden bg-slate-900/10 ${
              dragOverCompId === comp.id
                ? 'ring-4 ring-blue-500 ring-offset-2'
                : ''
            }`}
          >
            {url ? (
              isVideo ? (
                <video
                  src={url}
                  autoPlay={comp.content.autoplay ?? true}
                  loop={comp.content.loop ?? true}
                  muted={comp.content.muted ?? true}
                  playsInline
                  controls={!isEditor}
                  className="h-full w-full"
                  style={{
                    objectFit: comp.content.objectFit || 'cover',
                    maxHeight: comp.style.height || '460px',
                  }}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={url}
                  alt={comp.content.mediaAlt || comp.name}
                  className="h-full w-full"
                  style={{
                    objectFit: comp.content.objectFit || 'cover',
                    maxHeight: comp.style.height || '460px',
                  }}
                />
              )
            ) : (
              <div className="flex h-52 flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-300 text-slate-400">
                {isVideo ? (
                  <Film className="h-8 w-8" />
                ) : (
                  <ImageIcon className="h-8 w-8" />
                )}
                <span className="text-xs font-medium">
                  Drop media here or select from Inspector
                </span>
              </div>
            )}
            {isEditor && (
              <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                {isVideo ? 'Video' : 'Image'}
              </span>
            )}
          </div>
        );
      }

      case 'card':
        return (
          <div style={baseStyle} className="shadow-sm transition-shadow hover:shadow-md">
            {comp.content.mediaUrl && (
              <div className="mb-4 overflow-hidden rounded-xl">
                {comp.content.mediaType === 'video' ? (
                  <video
                    src={comp.content.mediaUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={comp.content.mediaUrl}
                    alt={comp.content.text || 'Card media'}
                    className="h-44 w-full object-cover"
                  />
                )}
              </div>
            )}
            <h4 className="text-lg font-bold">
              {comp.content.text || 'Card Title'}
            </h4>
            {comp.content.subtext && (
              <p className="mt-2 text-sm opacity-80">{comp.content.subtext}</p>
            )}
            {comp.content.buttonLabel && (
              <div className="mt-4">
                {isEditor || !comp.content.buttonHref ? (
                  <span className="inline-block rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white">
                    {comp.content.buttonLabel}
                  </span>
                ) : (
                  <Link
                    href={comp.content.buttonHref}
                    className="inline-block rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    {comp.content.buttonLabel}
                  </Link>
                )}
              </div>
            )}
          </div>
        );

      case 'cta':
        return (
          <div
            style={baseStyle}
            className="flex flex-col items-center justify-between gap-6 md:flex-row"
          >
            <div>
              <h3 className="text-2xl font-bold">
                {comp.content.text || 'Ready to deploy?'}
              </h3>
              {comp.content.subtext && (
                <p className="mt-1 text-sm opacity-85">{comp.content.subtext}</p>
              )}
            </div>
            {comp.content.buttonLabel &&
              (isEditor || !comp.content.buttonHref ? (
                <span className="shrink-0 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow">
                  {comp.content.buttonLabel}
                </span>
              ) : (
                <Link
                  href={comp.content.buttonHref}
                  className="shrink-0 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow transition hover:bg-slate-100"
                >
                  {comp.content.buttonLabel}
                </Link>
              ))}
          </div>
        );

      case 'faq': {
        const items = comp.content.faqItems || [
          {
            q: 'How is this section managed?',
            a: 'Directly from HUTARK Admin Studio.',
          },
        ];
        return (
          <div style={baseStyle} className="divide-y divide-slate-200">
            {items.map((item, idx) => {
              const key = `${comp.id}-${idx}`;
              const isOpen = openFaqKey === key;
              return (
                <div key={key} className="py-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenFaqKey(isOpen ? null : key);
                    }}
                    className="flex w-full items-center justify-between text-left font-semibold text-slate-900"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-sm text-slate-600">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        );
      }

      case 'divider':
        return (
          <hr
            style={{
              borderColor: comp.style.borderColor || '#e2e8f0',
              borderTopWidth: comp.style.borderWidth || 1,
            }}
            className="my-2 w-full"
          />
        );

      case 'spacer':
        return (
          <div
            style={{ height: comp.style.height || '32px' }}
            className={
              isEditor
                ? 'flex items-center justify-center rounded border border-dashed border-slate-300 text-[10px] uppercase tracking-wider text-slate-400'
                : ''
            }
          >
            {isEditor ? `Spacer (${comp.style.height || '32px'})` : null}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full">
      {visibleSections.map((section, sectionIdx) => {
        const isSectionSelected = isEditor && selectedSectionId === section.id;
        const secMotion = getMotionVariants(section.animation?.preset);
        const bgStyle: React.CSSProperties = {
          paddingTop: `${section.layout.paddingY}px`,
          paddingBottom: `${section.layout.paddingY}px`,
          backgroundColor:
            section.background.type === 'solid'
              ? section.background.color || '#ffffff'
              : undefined,
          backgroundImage:
            section.background.type === 'gradient'
              ? section.background.gradient
              : section.background.type === 'image' && section.background.mediaUrl
                ? `url(${section.background.mediaUrl})`
                : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        };

        const gridColsClass =
          viewport === 'mobile'
            ? 'grid-cols-1'
            : section.layout.columns === 3
              ? 'grid-cols-1 md:grid-cols-3'
              : section.layout.columns === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1';

        return (
          <section
            key={section.id}
            style={bgStyle}
            onClick={(e) => {
              if (!isEditor) return;
              e.stopPropagation();
              onSelectSection?.(section.id);
            }}
            className={`relative overflow-hidden transition-all ${
              section.hidden && isEditor ? 'opacity-45' : ''
            } ${
              isEditor
                ? isSectionSelected
                  ? 'ring-2 ring-inset ring-blue-500'
                  : 'hover:ring-1 hover:ring-inset hover:ring-blue-300'
                : ''
            }`}
          >
            {section.background.type === 'video' &&
              section.background.mediaUrl && (
                <video
                  src={section.background.mediaUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
              )}

            {(section.background.type === 'image' ||
              section.background.type === 'video') &&
              (section.background.overlayOpacity ?? 0) > 0 && (
                <div
                  className="pointer-events-none absolute inset-0 bg-slate-950"
                  style={{ opacity: section.background.overlayOpacity }}
                />
              )}

            {isEditor && (
              <div
                onClick={(e) => e.stopPropagation()}
                className={`absolute left-3 top-2 z-20 flex flex-wrap items-center gap-1 rounded-lg border px-2 py-1 text-xs shadow-md backdrop-blur-md transition-opacity ${
                  isSectionSelected
                    ? 'border-blue-500 bg-slate-900 text-white opacity-100'
                    : 'border-slate-200 bg-white/90 text-slate-700 opacity-80 hover:opacity-100'
                }`}
              >
                <span className="mr-1 font-semibold">{section.name}</span>
                {section.locked && <Lock className="h-3 w-3 text-amber-400" />}
                <button
                  type="button"
                  title="Move Section Up"
                  disabled={sectionIdx === 0}
                  onClick={() => onMoveSection?.(section.id, 'up')}
                  className="rounded p-1 hover:bg-white/15 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Move Section Down"
                  disabled={sectionIdx === visibleSections.length - 1}
                  onClick={() => onMoveSection?.(section.id, 'down')}
                  className="rounded p-1 hover:bg-white/15 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Add Component"
                  onClick={() => onAddComponentToSection?.(section.id)}
                  className="rounded p-1 hover:bg-white/15"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Duplicate Section"
                  onClick={() => onDuplicateSection?.(section.id)}
                  className="rounded p-1 hover:bg-white/15"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Save as Reusable Template"
                  onClick={() => onSaveSectionTemplate?.(section.id)}
                  className="rounded p-1 hover:bg-white/15"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title={section.hidden ? 'Show Section' : 'Hide Section'}
                  onClick={() => onToggleSectionHidden?.(section.id)}
                  className="rounded p-1 hover:bg-white/15"
                >
                  {section.hidden ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  title={section.locked ? 'Unlock Section' : 'Lock Section'}
                  onClick={() => onToggleSectionLocked?.(section.id)}
                  className="rounded p-1 hover:bg-white/15"
                >
                  {section.locked ? (
                    <Unlock className="h-3.5 w-3.5" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  title="Move Section to Recycle Bin"
                  onClick={() => onDeleteSection?.(section.id)}
                  className="rounded p-1 text-rose-400 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <motion.div
              initial={isEditor ? false : secMotion.initial}
              whileInView={isEditor ? undefined : secMotion.animate}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: section.animation?.duration ?? 0.5 }}
              style={{
                maxWidth: section.layout.maxWidth || '1200px',
                gap: `${section.layout.gap}px`,
              }}
              className={`relative z-10 mx-auto grid px-6 ${gridColsClass}`}
            >
              {section.components.map((comp, compIdx) => {
                if (!isEditor && comp.hidden) return null;
                if (!isEditor && isHiddenForViewport(comp, viewport)) return null;

                const isCompSelected =
                  isEditor &&
                  selectedSectionId === section.id &&
                  selectedComponentId === comp.id;

                const compMotion = getMotionVariants(comp.animation?.preset);

                return (
                  <motion.div
                    key={comp.id}
                    initial={isEditor ? false : compMotion.initial}
                    whileInView={isEditor ? undefined : compMotion.animate}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                      duration: comp.animation?.duration ?? 0.45,
                      delay: comp.animation?.delay ?? 0,
                    }}
                    onClick={(e) => {
                      if (!isEditor) return;
                      e.stopPropagation();
                      onSelectComponent?.(section.id, comp.id);
                    }}
                    onDoubleClick={(e) => {
                      if (!isEditor) return;
                      e.stopPropagation();
                      startInlineEdit(comp);
                    }}
                    className={`relative transition-all ${
                      comp.hidden && isEditor ? 'opacity-40' : ''
                    } ${
                      isEditor
                        ? isCompSelected
                          ? 'rounded-lg ring-2 ring-blue-500 ring-offset-2'
                          : 'rounded-lg hover:ring-1 hover:ring-blue-300'
                        : ''
                    }`}
                  >
                    {isEditor && isCompSelected && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute -top-8 right-0 z-30 flex items-center gap-1 rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-medium text-white shadow"
                      >
                        <span className="mr-1">{comp.name}</span>
                        <button
                          type="button"
                          disabled={compIdx === 0}
                          onClick={() =>
                            onMoveComponent?.(section.id, comp.id, 'up')
                          }
                          className="rounded p-0.5 hover:bg-white/20 disabled:opacity-40"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={compIdx === section.components.length - 1}
                          onClick={() =>
                            onMoveComponent?.(section.id, comp.id, 'down')
                          }
                          className="rounded p-0.5 hover:bg-white/20 disabled:opacity-40"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onDuplicateComponent?.(section.id, comp.id)
                          }
                          className="rounded p-0.5 hover:bg-white/20"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onDeleteComponent?.(section.id, comp.id)
                          }
                          className="rounded p-0.5 hover:bg-rose-500"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                    {renderComponentContent(section, comp)}
                  </motion.div>
                );
              })}
            </motion.div>
          </section>
        );
      })}
    </div>
  );
}
