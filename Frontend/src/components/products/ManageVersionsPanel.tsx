'use client';

import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Star,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Layers,
  Copy,
  Table,
  ExternalLink,
} from 'lucide-react';
import { ProductData, RobotVersion } from '../../types';
import MediaUploadZone from '../admin/MediaUploadZone';

interface ManageVersionsPanelProps {
  formData: ProductData;
  onChange: (next: ProductData) => void;
}

export default function ManageVersionsPanel({
  formData,
  onChange,
}: ManageVersionsPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    formData.versions?.[0]?.id || null
  );
  const versions = [...(formData.versions || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );

  const commitVersions = (nextList: RobotVersion[]) => {
    const normalized = nextList.map((v, idx) => ({ ...v, order: idx }));
    onChange({ ...formData, versions: normalized });
  };

  const handleAddVersion = () => {
    if (versions.length === 0) {
      const baseVer: RobotVersion = {
        id: `${formData.id}-std`,
        name: formData.name,
        price: formData.price || 'Price on request',
        tagline: formData.tagline,
        heroSubtitle: formData.heroSubtitle || formData.overview,
        overview: formData.overview,
        heroImg: formData.heroImg,
        heroVideo: formData.heroVideo,
        gallery: [...(formData.gallery || [])],
        specs: [...(formData.specs || [])],
        specRows: [...(formData.specRows || [])],
        features: [...(formData.features || [])],
        buyButtonConfig: formData.buyButtonConfig ? { ...formData.buyButtonConfig } : undefined,
        published: true,
        isDefault: true,
        order: 0,
      };
      const proVer: RobotVersion = {
        id: `${formData.id}-pro-${Date.now().toString().slice(-4)}`,
        name: `${formData.name} Pro`,
        price: 'Price on request',
        tagline: `${formData.tagline} (Pro Configuration)`,
        heroSubtitle: formData.heroSubtitle || formData.overview,
        overview: formData.overview,
        heroImg: formData.heroImg,
        heroVideo: formData.heroVideo,
        gallery: [...(formData.gallery || [])],
        specs: [...(formData.specs || [])],
        specRows: [...(formData.specRows || [])],
        features: [...(formData.features || [])],
        buyButtonConfig: formData.buyButtonConfig ? { ...formData.buyButtonConfig } : undefined,
        published: true,
        isDefault: false,
        order: 1,
      };
      commitVersions([baseVer, proVer]);
      setExpandedId(proVer.id);
      return;
    }

    const newVer: RobotVersion = {
      id: `${formData.id}-v${versions.length + 1}-${Date.now().toString().slice(-4)}`,
      name: `${formData.name} Edition ${versions.length + 1}`,
      price: formData.price || 'Price on request',
      tagline: formData.tagline,
      heroSubtitle: formData.heroSubtitle || formData.overview,
      overview: formData.overview,
      heroImg: formData.heroImg,
      heroVideo: formData.heroVideo,
      gallery: [...(formData.gallery || [])],
      specs: [...(formData.specs || [])],
      specRows: [...(formData.specRows || [])],
      features: [...(formData.features || [])],
      buyButtonConfig: formData.buyButtonConfig ? { ...formData.buyButtonConfig } : undefined,
      published: true,
      isDefault: false,
      order: versions.length,
    };
    commitVersions([...versions, newVer]);
    setExpandedId(newVer.id);
  };

  const updateVersion = (id: string, patch: Partial<RobotVersion>) => {
    commitVersions(versions.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  };

  const handleSetDefault = (id: string) => {
    commitVersions(versions.map((v) => ({ ...v, isDefault: v.id === id })));
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= versions.length) return;
    const copy = [...versions];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commitVersions(copy);
  };

  const handleDuplicate = (ver: RobotVersion) => {
    const copyId = `${formData.id}-copy-${Date.now().toString().slice(-4)}`;
    const duplicated: RobotVersion = {
      ...ver,
      id: copyId,
      parentProductId: formData.id,
      slug: `${ver.slug || 'variant'}-copy`,
      name: `${ver.name} (Copy)`,
      isDefault: false,
      order: versions.length,
    };
    commitVersions([...versions, duplicated]);
    setExpandedId(copyId);
  };

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete version "${name}" from ${formData.name}?`)) return;
    const remaining = versions.filter((v) => v.id !== id);
    if (remaining.length > 0 && !remaining.some((v) => v.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    commitVersions(remaining);
    if (expandedId === id) setExpandedId(remaining[0]?.id || null);
  };

  return (
    <div className="space-y-5">
      <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-white flex items-center space-x-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Manage Product Versions for {formData.name} ({versions.length})</span>
          </h4>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Only versions added here appear in {formData.name}&apos;s hero version selector. If 0 or 1 version is published, the version selector is hidden.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddVersion}
          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-sm cursor-pointer self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Version</span>
        </button>
      </div>

      {versions.length === 0 ? (
        <div className="bg-[#151922] border border-dashed border-white/15 rounded-2xl p-8 text-center space-y-3">
          <p className="text-xs text-gray-400">
            No model-specific versions configured yet for {formData.name}. Click &quot;+ Add Version&quot; to create variants (e.g. Standard, Pro, Pro Max).
          </p>
          <button
            type="button"
            onClick={handleAddVersion}
            className="inline-flex items-center space-x-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-cyan-300 border border-blue-500/40 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create First Versions</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {versions.map((ver, idx) => {
            const isExpanded = expandedId === ver.id;
            const isPublished = ver.published !== false;
            return (
              <div
                key={ver.id}
                className="bg-[#151922] border border-white/10 rounded-2xl overflow-hidden"
              >
                {/* Version Header Row */}
                <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-black/30">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : ver.id)}
                    className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    )}
                    <span className="text-xs font-bold text-white truncate">
                      {ver.name}
                    </span>
                    <span className="text-[10px] font-mono text-gray-400">
                      ({ver.price || 'Price on request'})
                    </span>
                    {ver.isDefault && (
                      <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40 px-2 py-0.5 rounded-full">
                        Default
                      </span>
                    )}
                    {!isPublished && (
                      <span className="text-[10px] font-bold bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">
                        Unpublished
                      </span>
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0}
                      title="Move Up"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === versions.length - 1}
                      title="Move Down"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetDefault(ver.id)}
                      title="Set as Default Version"
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        ver.isDefault
                          ? 'text-amber-400'
                          : 'text-gray-400 hover:text-amber-300'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateVersion(ver.id, { published: !isPublished })
                      }
                      title={isPublished ? 'Unpublish Version' : 'Publish Version'}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        isPublished
                          ? 'text-emerald-400 hover:text-emerald-300'
                          : 'text-gray-500 hover:text-emerald-400'
                      }`}
                    >
                      {isPublished ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(ver)}
                      title="Duplicate Version"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-cyan-300 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(ver.id, ver.name)}
                      title="Delete Version"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded Version Form */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 space-y-4 border-t border-white/10">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                          Version Name
                        </label>
                        <input
                          type="text"
                          value={ver.name}
                          onChange={(e) =>
                            updateVersion(ver.id, { name: e.target.value })
                          }
                          className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                          Price Label
                        </label>
                        <input
                          type="text"
                          value={ver.price || ''}
                          onChange={(e) =>
                            updateVersion(ver.id, { price: e.target.value })
                          }
                          placeholder="e.g. $49,000 or Price on request"
                          className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-cyan-300 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                          Enquiry Subject / Model Tag
                        </label>
                        <input
                          type="text"
                          value={ver.enquirySubject || ver.name}
                          onChange={(e) =>
                            updateVersion(ver.id, {
                              enquirySubject: e.target.value,
                            })
                          }
                          className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-gray-200"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                          Hero Description / Subtitle
                        </label>
                        <textarea
                          rows={2}
                          value={ver.heroSubtitle || ''}
                          onChange={(e) =>
                            updateVersion(ver.id, {
                              heroSubtitle: e.target.value,
                            })
                          }
                          className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-gray-200"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                          Product Overview
                        </label>
                        <textarea
                          rows={2}
                          value={ver.overview || ''}
                          onChange={(e) =>
                            updateVersion(ver.id, { overview: e.target.value })
                          }
                          className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-gray-200"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                          Version Slug (URL ?version=...)
                        </label>
                        <input
                          type="text"
                          value={ver.slug || ''}
                          onChange={(e) =>
                            updateVersion(ver.id, { slug: e.target.value })
                          }
                          placeholder="e.g. pro or pro-max"
                          className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-cyan-300 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                          Documentation / Brochure URL (Optional)
                        </label>
                        <input
                          type="text"
                          value={ver.brochureUrl || ''}
                          onChange={(e) =>
                            updateVersion(ver.id, { brochureUrl: e.target.value })
                          }
                          placeholder="https://... or /uploads/docs/..."
                          className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-gray-200 font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                        Configuration &amp; Delivery Details
                      </label>
                      <textarea
                        rows={2}
                        value={ver.configurationNote || ''}
                        onChange={(e) =>
                          updateVersion(ver.id, { configurationNote: e.target.value })
                        }
                        placeholder="Ships factory-calibrated with Link-U OS, power pack, and SDK..."
                        className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-gray-200"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <MediaUploadZone
                        label="Version Hero Image"
                        value={ver.heroImg || ''}
                        onChange={(url) =>
                          updateVersion(ver.id, { heroImg: url })
                        }
                        mediaType="image"
                      />
                      <MediaUploadZone
                        label="Version Hero Video"
                        value={ver.heroVideo || ''}
                        onChange={(url) =>
                          updateVersion(ver.id, { heroVideo: url })
                        }
                        mediaType="video"
                      />
                    </div>

                    {/* Buy Now Destination */}
                    <div className="bg-black/30 p-3.5 rounded-xl border border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                          Buy Now Button Label
                        </label>
                        <input
                          type="text"
                          value={ver.buyButtonConfig?.label || 'Buy Now'}
                          onChange={(e) =>
                            updateVersion(ver.id, {
                              buyButtonConfig: {
                                ...(ver.buyButtonConfig || {}),
                                label: e.target.value,
                              },
                            })
                          }
                          className="w-full bg-[#1b202c] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                          Buy Now Action
                        </label>
                        <select
                          value={ver.buyButtonConfig?.purchaseAction || 'modal'}
                          onChange={(e) =>
                            updateVersion(ver.id, {
                              buyButtonConfig: {
                                ...(ver.buyButtonConfig || {}),
                                purchaseAction: e.target.value as
                                  | 'modal'
                                  | 'url'
                                  | 'whatsapp'
                                  | 'contact',
                              },
                            })
                          }
                          className="w-full bg-[#1b202c] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        >
                          <option value="modal">Order / Enquiry Modal</option>
                          <option value="url">External Checkout URL</option>
                          <option value="contact">Contact Page</option>
                          <option value="whatsapp">WhatsApp Sales</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                          Destination URL (if URL/WhatsApp)
                        </label>
                        <input
                          type="text"
                          value={ver.buyButtonConfig?.purchaseUrl || ''}
                          onChange={(e) =>
                            updateVersion(ver.id, {
                              buyButtonConfig: {
                                ...(ver.buyButtonConfig || {}),
                                purchaseUrl: e.target.value,
                              },
                            })
                          }
                          placeholder="https://..."
                          className="w-full bg-[#1b202c] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-cyan-300 font-mono"
                        />
                      </div>
                    </div>

                    {/* Version Specs */}
                    <div className="bg-black/30 p-3.5 rounded-xl border border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-gray-300">
                          Version-Specific Specifications ({(ver.specRows || []).length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateVersion(ver.id, {
                              specRows: [
                                ...(ver.specRows || []),
                                {
                                  category: 'General',
                                  item: 'New Spec',
                                  value: 'Value',
                                },
                              ],
                            })
                          }
                          className="text-[11px] text-cyan-400 hover:underline font-bold cursor-pointer"
                        >
                          + Add Spec
                        </button>
                      </div>
                      <div className="max-h-44 overflow-y-auto space-y-1.5">
                        {(ver.specRows || []).map((row, rIdx) => (
                          <div key={rIdx} className="grid grid-cols-12 gap-1.5 items-center">
                            <input
                              type="text"
                              value={row.category}
                              onChange={(e) => {
                                const next = [...(ver.specRows || [])];
                                next[rIdx] = { ...next[rIdx], category: e.target.value };
                                updateVersion(ver.id, { specRows: next });
                              }}
                              className="col-span-3 bg-[#1b202c] border border-white/10 rounded px-2 py-1 text-[11px] text-gray-300"
                            />
                            <input
                              type="text"
                              value={row.item}
                              onChange={(e) => {
                                const next = [...(ver.specRows || [])];
                                next[rIdx] = { ...next[rIdx], item: e.target.value };
                                updateVersion(ver.id, { specRows: next });
                              }}
                              className="col-span-4 bg-[#1b202c] border border-white/10 rounded px-2 py-1 text-[11px] text-white"
                            />
                            <input
                              type="text"
                              value={row.value}
                              onChange={(e) => {
                                const next = [...(ver.specRows || [])];
                                next[rIdx] = { ...next[rIdx], value: e.target.value };
                                updateVersion(ver.id, { specRows: next });
                              }}
                              className="col-span-4 bg-[#1b202c] border border-white/10 rounded px-2 py-1 text-[11px] text-cyan-300 font-semibold"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateVersion(ver.id, {
                                  specRows: (ver.specRows || []).filter(
                                    (_, i) => i !== rIdx
                                  ),
                                })
                              }
                              className="col-span-1 text-gray-500 hover:text-red-400 flex justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Side-by-Side Spreadsheet Specification Editor */}
      {versions.length > 0 && (() => {
        const matrixKeys: { category: string; item: string }[] = [];
        const seen = new Set<string>();
        versions.forEach((v) => {
          (v.specRows || []).forEach((r) => {
            const cat = (r.category || 'General').trim();
            const item = (r.item || '').trim();
            if (!item) return;
            const k = `${cat.toLowerCase()}::${item.toLowerCase()}`;
            if (!seen.has(k)) {
              seen.add(k);
              matrixKeys.push({ category: cat, item });
            }
          });
        });

        const updateMatrixCell = (
          cat: string,
          item: string,
          versionId: string,
          newValue: string
        ) => {
          commitVersions(
            versions.map((v) => {
              if (v.id !== versionId) return v;
              const rows = [...(v.specRows || [])];
              const idx = rows.findIndex(
                (r) =>
                  (r.category || 'General').trim().toLowerCase() === cat.toLowerCase() &&
                  (r.item || '').trim().toLowerCase() === item.toLowerCase()
              );
              if (idx >= 0) {
                rows[idx] = { ...rows[idx], value: newValue };
              } else {
                rows.push({ category: cat, item, value: newValue });
              }
              return { ...v, specRows: rows };
            })
          );
        };

        const renameMatrixRow = (
          oldCat: string,
          oldItem: string,
          newCat: string,
          newItem: string
        ) => {
          commitVersions(
            versions.map((v) => ({
              ...v,
              specRows: (v.specRows || []).map((r) =>
                (r.category || 'General').trim().toLowerCase() === oldCat.toLowerCase() &&
                (r.item || '').trim().toLowerCase() === oldItem.toLowerCase()
                  ? { ...r, category: newCat, item: newItem }
                  : r
              ),
            }))
          );
        };

        const deleteMatrixRow = (cat: string, item: string) => {
          if (!window.confirm(`Remove "${item}" (${cat}) from all versions?`)) return;
          commitVersions(
            versions.map((v) => ({
              ...v,
              specRows: (v.specRows || []).filter(
                (r) =>
                  !(
                    (r.category || 'General').trim().toLowerCase() === cat.toLowerCase() &&
                    (r.item || '').trim().toLowerCase() === item.toLowerCase()
                  )
              ),
            }))
          );
        };

        const addMatrixRow = (defaultCategory = 'Basic Parameters') => {
          const itemLabel = `New Parameter ${matrixKeys.length + 1}`;
          commitVersions(
            versions.map((v) => ({
              ...v,
              specRows: [
                ...(v.specRows || []),
                { category: defaultCategory, item: itemLabel, value: '—' },
              ],
            }))
          );
        };

        return (
          <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Table className="w-4 h-4 text-cyan-400" />
                  <span>Side-by-Side Specification Comparison Matrix</span>
                </h4>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Edit technical specification values for all versions side by side. Changes sync directly to the public comparison table.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => addMatrixRow('Basic Parameters')}
                  className="px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-cyan-300 border border-blue-500/40 rounded-xl text-xs font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Parameter</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const catName = window.prompt('New Specification Category Name:', 'Environmental Conditions');
                    if (catName && catName.trim()) addMatrixRow(catName.trim());
                  }}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Category</span>
                </button>
                <a
                  href={`/products/${formData.id}#specifications-section`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-bold flex items-center space-x-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Preview Comparison</span>
                </a>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/30">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    <th className="py-2.5 px-3 w-36">Category</th>
                    <th className="py-2.5 px-3 w-44">Parameter</th>
                    {versions.map((v) => (
                      <th key={v.id} className="py-2.5 px-3 text-cyan-300">
                        {v.name}
                      </th>
                    ))}
                    <th className="py-2.5 px-2 w-10 text-center">Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {matrixKeys.map((mk, idx) => (
                    <tr key={`${mk.category}-${mk.item}-${idx}`} className="hover:bg-white/5">
                      <td className="p-2">
                        <input
                          type="text"
                          value={mk.category}
                          onChange={(e) =>
                            renameMatrixRow(mk.category, mk.item, e.target.value, mk.item)
                          }
                          className="w-full bg-[#1b202c] border border-white/10 rounded px-2 py-1 text-[11px] text-gray-300"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={mk.item}
                          onChange={(e) =>
                            renameMatrixRow(mk.category, mk.item, mk.category, e.target.value)
                          }
                          className="w-full bg-[#1b202c] border border-white/10 rounded px-2 py-1 text-[11px] text-white font-semibold"
                        />
                      </td>
                      {versions.map((v) => {
                        const match = (v.specRows || []).find(
                          (r) =>
                            (r.category || 'General').trim().toLowerCase() ===
                              mk.category.toLowerCase() &&
                            (r.item || '').trim().toLowerCase() === mk.item.toLowerCase()
                        );
                        return (
                          <td key={v.id} className="p-2">
                            <input
                              type="text"
                              value={match?.value || ''}
                              placeholder="—"
                              onChange={(e) =>
                                updateMatrixCell(mk.category, mk.item, v.id, e.target.value)
                              }
                              className="w-full bg-[#1b202c] border border-white/10 rounded px-2 py-1 text-[11px] text-cyan-200"
                            />
                          </td>
                        );
                      })}
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => deleteMatrixRow(mk.category, mk.item)}
                          className="text-gray-500 hover:text-red-400 cursor-pointer"
                          title="Delete parameter from all versions"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
