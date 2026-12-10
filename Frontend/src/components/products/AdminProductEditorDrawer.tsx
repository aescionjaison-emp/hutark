'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { 
  X, 
  Save, 
  RotateCcw, 
  Type, 
  Image as ImageIcon, 
  FileText, 
  Cpu, 
  Table, 
  Video, 
  Check, 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  Palette,
  ExternalLink,
  Sliders,
  ShoppingBag,
  Move,
  ZoomIn,
  Eye,
  EyeOff,
  Sparkles,
  Layers
} from 'lucide-react';
import { ProductData, SpecRowItem, HardwareModule, ApplicationScenario } from '../../types';
import { saveProductData, resetProductData } from '../../services/productStore';
import MediaUploadZone from '../admin/MediaUploadZone';
import BuyNowAdminPanel from './BuyNowAdminPanel';
import ManageVersionsPanel from './ManageVersionsPanel';

interface AdminProductEditorDrawerProps {
  product: ProductData;
  isOpen: boolean;
  onClose: () => void;
  onProductUpdated: (updated: ProductData) => void;
  initialTab?: TabKey;
}

type TabKey = 'styles' | 'versions' | 'buyme' | 'images' | 'videos' | 'content' | 'hardware' | 'specs';

export default function AdminProductEditorDrawer({
  product,
  isOpen,
  onClose,
  onProductUpdated,
  initialTab = 'styles',
}: AdminProductEditorDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [formData, setFormData] = useState<ProductData>(product);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync state whenever product or initialTab prop updates
  useEffect(() => {
    setFormData(product);
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [product, initialTab]);

  if (!isOpen) return null;

  // Preset Image Options for quick selection
  const imagePresets = [
    { label: 'Alpine Ridge Horizon', url: '/uploads/images/products/a3_hero_banner.jpg' },
    { label: 'Desert Highway Horizon', url: '/uploads/images/products/x2_hero_banner.jpg' },
    { label: 'Rocky Mountain Terrain', url: '/uploads/images/products/d1_hero_banner.jpg' },
    { label: 'G2 Reference Landscape', url: '/uploads/images/20261103/015bf1f9da95cc783f5e1e7363b3882c.png' },
    { label: 'A3 Dark Chamber', url: '/uploads/images/products/a3_cinematic_dark.jpg' },
    { label: 'X2 Dark Warehouse', url: '/uploads/images/products/x2_cinematic_dark.jpg' },
    { label: 'D1 Night Refinery', url: '/uploads/images/products/d1_cinematic_dark.jpg' },
    { label: 'G2 Dark Chamber', url: '/uploads/images/20261029/492548ce8722aa332e87aa47ce1019e5.png' },
    { label: 'Macro Hand on Glass', url: '/uploads/images/20261029/33d570751012965d2455b2f1c9a6d43d.jpg' },
    { label: 'Cognitive Head & Eyes', url: '/uploads/images/20261030/3b46c5afb682b2c6798d153344ad4cc3.jpg' },
    { label: 'A3 CAD Blueprint', url: '/uploads/images/products/a3_anatomy_diagram.jpg' },
    { label: 'X2 CAD Blueprint', url: '/uploads/images/products/x2_anatomy_diagram.jpg' },
    { label: 'D1 CAD Blueprint', url: '/uploads/images/products/d1_anatomy_diagram.jpg' },
    { label: 'G2 CAD Blueprint', url: '/uploads/images/20261029/62974a39fa9e903d8e47b2cd2befc16e.png' },
    { label: 'C5 CAD Blueprint', url: '/uploads/images/products/c5_anatomy_diagram.jpg' },
    { label: 'Cinematic Buy Me Hologram (1080p)', url: '/images/products/robot_buy_me_1920x1080.jpg' },
    { label: 'Cinematic Buy Me Hologram (Original)', url: '/images/products/robot_buy_me_cinematic.jpg' },
  ];

  // Font Family Presets
  const fontPresets = [
    { label: 'MiSans (AGIBOT Reference Default)', value: 'MiSans, "PingFang SC", "Microsoft YaHei", sans-serif' },
    { label: 'Inter (Clean Global Sans)', value: 'Inter, system-ui, -apple-system, sans-serif' },
    { label: 'Roboto (Google Standard)', value: 'Roboto, system-ui, sans-serif' },
    { label: 'Montserrat (Bold Industrial)', value: 'Montserrat, sans-serif' },
    { label: 'Space Grotesk (Futuristic Tech)', value: '"Space Grotesk", monospace, sans-serif' },
    { label: 'System UI / Helvetica', value: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif' },
  ];

  // Color Presets
  const colorPresets = [
    { label: 'AGIBOT Blue', value: '#0062c5' },
    { label: 'Electric Cyan', value: '#00b4d8' },
    { label: 'Deep Indigo', value: '#4338ca' },
    { label: 'Emerald Green', value: '#059669' },
    { label: 'Amber Gold', value: '#d97706' },
    { label: 'Charcoal Black', value: '#111827' },
  ];

  const handleSave = async () => {
    const success = await saveProductData(formData);
    if (success) {
      setSaveSuccess(true);
      onProductUpdated(formData);
      setTimeout(() => setSaveSuccess(false), 2500);
    }
  };

  const handleReset = () => {
    if (confirm(`Reset all customizations for ${product.name} back to factory reference defaults?`)) {
      resetProductData(product.id);
      window.location.reload();
    }
  };

  // Spec rows handlers
  const handleAddSpecRow = () => {
    const rows = [...(formData.specRows || [])];
    rows.push({ category: 'General Parameters', item: 'New Parameter', value: 'Value' });
    setFormData({ ...formData, specRows: rows });
  };

  const handleUpdateSpecRow = (index: number, field: keyof SpecRowItem, val: string) => {
    const rows = [...(formData.specRows || [])];
    rows[index] = { ...rows[index], [field]: val };
    setFormData({ ...formData, specRows: rows });
  };

  const handleDeleteSpecRow = (index: number) => {
    const rows = [...(formData.specRows || [])].filter((_, i) => i !== index);
    setFormData({ ...formData, specRows: rows });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-black/60 backdrop-blur-sm transition-opacity animate-fadeIn">
      <div className="w-full max-w-3xl bg-[#0f1219] text-gray-100 h-full flex flex-col shadow-2xl border-l border-white/10 animate-slideLeft">
        
        {/* DRAWER TOP BAR */}
        <div className="py-4 px-6 border-b border-white/10 flex items-center justify-between bg-[#161a24]">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-blue-600/20 text-cyan-400 border border-blue-500/30">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-base text-white">Product Admin Studio</h3>
                <span className="text-[11px] font-mono uppercase tracking-widest text-gray-400">
                  Live Customizer
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Editing: <span className="font-semibold text-white">{product.name}</span> ({product.id})
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleSave}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
                saveSuccess
                  ? 'bg-emerald-600 text-white shadow-emerald-500/30'
                  : 'bg-[#0062c5] hover:bg-blue-600 text-white shadow-blue-500/30'
              }`}
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Saved Live!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-1.5 px-6 py-3 bg-[#12151e] border-b border-white/10 text-xs font-semibold">
          {[
            { id: 'styles', label: 'Font & Theme', icon: Palette },
            { id: 'versions', label: 'Manage Versions', icon: Layers, isHighlight: true },
            { id: 'buyme', label: 'Buy Me Section', icon: ShoppingBag, isHighlight: true },
            { id: 'images', label: 'Backgrounds', icon: ImageIcon },
            { id: 'videos', label: 'Looping Videos', icon: Video, isSpecial: true },
            { id: 'content', label: 'Core Copy', icon: FileText },
            { id: 'hardware', label: 'Hardware', icon: Cpu },
            { id: 'specs', label: 'Specs Table', icon: Table },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabKey)}
                className={`flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl transition-all cursor-pointer text-center ${
                  isActive
                    ? tab.isHighlight
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50 shadow-md font-bold'
                      : 'bg-blue-600/30 text-cyan-300 border border-cyan-400/50 shadow-md font-bold'
                    : tab.isHighlight
                    ? 'bg-amber-950/30 text-amber-300 hover:bg-amber-900/50 border border-amber-500/30'
                    : tab.isSpecial
                    ? 'bg-red-900/30 text-red-400 hover:bg-red-900/50 border border-red-500/30'
                    : 'text-gray-300 hover:text-white bg-white/5 hover:bg-white/10'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${tab.isHighlight ? 'text-amber-400' : tab.isSpecial ? 'text-red-400' : 'text-gray-400'}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB PANELS CONTAINER */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* =========================================================================
              TAB 1: TYPOGRAPHY, FONT & THEME
              ========================================================================= */}
          {activeTab === 'styles' && (
            <div className="space-y-6">
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Type className="w-4 h-4 text-cyan-400" />
                  <span>Typography & Font Family</span>
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Select or input the font family for this product page. Will immediately apply to all headings, body text, and tables.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Preset Font Families</label>
                  <select
                    value={formData.customStyles?.fontFamily || 'MiSans, "PingFang SC", "Microsoft YaHei", sans-serif'}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        customStyles: { ...(formData.customStyles || {}), fontFamily: e.target.value },
                      })
                    }
                    className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    {fontPresets.map((f, i) => (
                      <option key={i} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Custom Font Family String</label>
                  <input
                    type="text"
                    value={formData.customStyles?.fontFamily || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        customStyles: { ...(formData.customStyles || {}), fontFamily: e.target.value },
                      })
                    }
                    placeholder="e.g. 'Space Grotesk', sans-serif"
                    className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* BRAND COLOR PALETTE */}
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Palette className="w-4 h-4 text-cyan-400" />
                  <span>Primary Brand Accent Color</span>
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Customize the buttons, highlight chips, active tabs, and primary metrics accent color.
                </p>

                <div className="flex items-center space-x-3">
                  {colorPresets.map((c, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          customStyles: { ...(formData.customStyles || {}), primaryColor: c.value },
                        })
                      }
                      style={{ backgroundColor: c.value }}
                      className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                        (formData.customStyles?.primaryColor || '#0062c5') === c.value
                          ? 'border-white scale-110 shadow-lg'
                          : 'border-transparent hover:scale-105'
                      }`}
                      title={c.label}
                    />
                  ))}

                  <input
                    type="color"
                    value={formData.customStyles?.primaryColor || '#0062c5'}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        customStyles: { ...(formData.customStyles || {}), primaryColor: e.target.value },
                      })
                    }
                    className="w-8 h-8 rounded-full border-0 cursor-pointer p-0 bg-transparent"
                    title="Choose custom hex color"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Hex Color Code</label>
                  <input
                    type="text"
                    value={formData.customStyles?.primaryColor || '#0062c5'}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        customStyles: { ...(formData.customStyles || {}), primaryColor: e.target.value },
                      })
                    }
                    placeholder="#0062c5"
                    className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
              </div>

              {/* HEADING SCALE */}
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-3">
                <h4 className="text-sm font-bold text-white">Heading Scale</h4>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'normal', label: 'Standard Reference' },
                    { id: 'large', label: 'Impactful (+15%)' },
                    { id: 'huge', label: 'Cinematic (+30%)' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          customStyles: { ...(formData.customStyles || {}), headingSize: s.id as any },
                        })
                      }
                      className={`p-3 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                        (formData.customStyles?.headingSize || 'normal') === s.id
                          ? 'bg-blue-950/80 border-cyan-400 text-cyan-300'
                          : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

          {activeTab === 'versions' && (
            <ManageVersionsPanel formData={formData} onChange={setFormData} />
          )}

          {/* =========================================================================
              TAB: FULL-SCREEN CINEMATIC BUY ME ROBOT & BUTTON CUSTOMIZER
              ========================================================================= */}
          {activeTab === 'buyme' && (
            <BuyNowAdminPanel formData={formData} onChange={setFormData} />
          )}

          {/* =========================================================================
              TAB 2: IMAGES & BACKGROUNDS
              ========================================================================= */}
          {activeTab === 'images' && (
            <div className="space-y-6">
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                  <ImageIcon className="w-4 h-4 text-cyan-400" />
                  <span>Section Background Images & Renders</span>
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Enter custom image URLs or choose from the generated 8K CGI renders and official reference assets.
                </p>

                {/* Hero Banner Background */}
                <MediaUploadZone
                  label="1. Hero Section Panoramic Background (heroBannerBg)"
                  description="Drag & drop high-res banner or browse from local file manager"
                  value={formData.heroBannerBg || ''}
                  onChange={(url) => setFormData({ ...formData, heroBannerBg: url })}
                  mediaType="image"
                />

                {/* Hero Robot Render */}
                <MediaUploadZone
                  label="2. Hero Robot Showcase PNG (heroImg)"
                  description="Cutout transparent PNG of robot standing pose"
                  value={formData.heroImg || ''}
                  onChange={(url) => setFormData({ ...formData, heroImg: url })}
                  mediaType="image"
                />

                {/* Cinematic Chamber Image */}
                <MediaUploadZone
                  label="3. Cinematic Dark Chamber Image (cinematicImg)"
                  description="Embodied intelligence dark chamber rendering"
                  value={formData.cinematicImg || ''}
                  onChange={(url) => setFormData({ ...formData, cinematicImg: url })}
                  mediaType="image"
                />

                {/* Macro Manipulation Image */}
                <MediaUploadZone
                  label="4. Macro Dexterous Manipulation Image (manipulationImg)"
                  description="Close-up dual-arm manipulation illustration"
                  value={formData.manipulationImg || ''}
                  onChange={(url) => setFormData({ ...formData, manipulationImg: url })}
                  mediaType="image"
                />

                {/* Cognitive Interaction Image */}
                <MediaUploadZone
                  label="5. Cognitive Dialogue Head Image (interactionImg)"
                  description="AI face / head interaction portrait"
                  value={formData.interactionImg || ''}
                  onChange={(url) => setFormData({ ...formData, interactionImg: url })}
                  mediaType="image"
                />

                {/* Matching List Blueprint Image */}
                <MediaUploadZone
                  label="6. Matching List CAD Blueprint Diagram (matchingListImg)"
                  description="Technical blueprint or callout diagram"
                  value={formData.matchingListImg || ''}
                  onChange={(url) => setFormData({ ...formData, matchingListImg: url })}
                  mediaType="image"
                />

              </div>

              {/* PRODUCT IMAGE GALLERY (ADD / DELETE) */}
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">Product Image Gallery ({(formData.gallery || []).length})</h4>
                    <p className="text-[11px] text-gray-400">Add or remove gallery images shown on this product page</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        gallery: [...(formData.gallery || []), formData.heroImg || '/images/hutark-mark.png'],
                      })
                    }
                    className="px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-cyan-300 border border-blue-500/40 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Image</span>
                  </button>
                </div>

                {(formData.gallery || []).length === 0 ? (
                  <div className="text-center py-6 border border-dashed border-white/10 rounded-xl text-xs text-gray-400">
                    No gallery images yet. Click &quot;+ Add Image&quot; to add one.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(formData.gallery || []).map((imgUrl, gIdx) => (
                      <div key={gIdx} className="bg-black/40 p-3.5 rounded-xl border border-white/10 flex items-start gap-3">
                        <div className="flex-1">
                          <MediaUploadZone
                            label={`Gallery Image #${gIdx + 1}`}
                            value={imgUrl}
                            onChange={(url) => {
                              const next = [...(formData.gallery || [])];
                              next[gIdx] = url;
                              setFormData({ ...formData, gallery: next });
                            }}
                            mediaType="image"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              gallery: (formData.gallery || []).filter((_, i) => i !== gIdx),
                            })
                          }
                          className="text-gray-400 hover:text-red-400 p-1.5 mt-5 cursor-pointer"
                          title="Delete Image"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* QUICK PRESET SELECTOR CAROUSEL */}
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-3">
                <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                  Quick Select from High-Resolution Asset Library
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto no-scrollbar">
                  {imagePresets.map((img, i) => (
                    <div
                      key={i}
                      className="bg-black/40 p-2.5 rounded-xl border border-white/10 hover:border-cyan-400 transition-colors text-left text-[11px]"
                    >
                      <span className="font-semibold text-white block truncate mb-1">{img.label}</span>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, heroBannerBg: img.url })}
                        className="text-[10px] text-cyan-400 hover:underline block cursor-pointer"
                      >
                        Set as Hero
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, cinematicImg: img.url })}
                        className="text-[10px] text-blue-400 hover:underline block cursor-pointer"
                      >
                        Set as Chamber
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* =========================================================================
              TAB 3: CORE CONTENT & TEXT
              ========================================================================= */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span>Hero Header Information</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">Product Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">Series Badge</label>
                    <input
                      type="text"
                      value={formData.series}
                      onChange={(e) => setFormData({ ...formData, series: e.target.value })}
                      className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Tagline</label>
                  <input
                    type="text"
                    value={formData.tagline}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Overview Description</label>
                  <textarea
                    rows={3}
                    value={formData.overview}
                    onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
                    className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="pt-2 border-t border-white/10">
                  <MediaUploadZone
                    label="Product Brochure / Datasheet (PDF or URL)"
                    description="Upload a separate downloadable brochure for this product"
                    value={formData.brochureUrl || ''}
                    onChange={(url) => setFormData({ ...formData, brochureUrl: url })}
                    mediaType="document"
                  />
                </div>
              </div>

              {/* CINEMATIC INTELLIGENCE SECTION */}
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-4">
                <h4 className="text-sm font-bold text-white">Section 2: Embodied Intelligence</h4>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Section Title</label>
                  <input
                    type="text"
                    value={formData.cinematicHeading || ''}
                    onChange={(e) => setFormData({ ...formData, cinematicHeading: e.target.value })}
                    className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Section Description</label>
                  <textarea
                    rows={2}
                    value={formData.cinematicDesc || ''}
                    onChange={(e) => setFormData({ ...formData, cinematicDesc: e.target.value })}
                    className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Metrics */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-gray-300">
                      Telemetry Highlight Metrics ({(formData.cinematicMetrics || []).length})
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          cinematicMetrics: [
                            ...(formData.cinematicMetrics || []),
                            { value: 'New Value', label: 'Metric Label' },
                          ],
                        })
                      }
                      className="px-2.5 py-1 bg-blue-600/30 hover:bg-blue-600/50 text-cyan-300 border border-blue-500/40 rounded-lg text-[11px] font-bold flex items-center space-x-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Metric</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(formData.cinematicMetrics || [
                      { value: '26 DoF', label: 'Active Articulation' },
                      { value: '5.0 kg', label: 'Single Arm Payload' },
                      { value: '1,652 Wh', label: 'Battery Capacity' },
                    ]).map((met, i) => (
                      <div key={i} className="bg-black/40 p-3 rounded-xl border border-white/10 space-y-2 relative">
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              cinematicMetrics: (formData.cinematicMetrics || []).filter((_, idx) => idx !== i),
                            })
                          }
                          className="absolute top-2 right-2 text-gray-500 hover:text-red-400 cursor-pointer"
                          title="Delete Metric"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="text"
                          value={met.value}
                          onChange={(e) => {
                            const updated = [...(formData.cinematicMetrics || [])];
                            updated[i] = { ...updated[i], value: e.target.value };
                            setFormData({ ...formData, cinematicMetrics: updated });
                          }}
                          placeholder="Value"
                          className="w-full bg-[#1b202c] border border-white/10 rounded-lg px-2.5 py-1 pr-7 text-xs text-cyan-300 font-bold"
                        />
                        <input
                          type="text"
                          value={met.label}
                          onChange={(e) => {
                            const updated = [...(formData.cinematicMetrics || [])];
                            updated[i] = { ...updated[i], label: e.target.value };
                            setFormData({ ...formData, cinematicMetrics: updated });
                          }}
                          placeholder="Label"
                          className="w-full bg-[#1b202c] border border-white/10 rounded-lg px-2.5 py-1 text-[11px] text-gray-400"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* KEY FEATURES (ADD / DELETE) */}
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">Key Product Features ({(formData.features || []).length})</h4>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        features: [
                          ...(formData.features || []),
                          { title: 'New Feature', description: 'Feature description.', img: formData.heroImg },
                        ],
                      })
                    }
                    className="px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-cyan-300 border border-blue-500/40 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Feature</span>
                  </button>
                </div>
                {(formData.features || []).length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4 border border-dashed border-white/10 rounded-xl">
                    No features added. Click &quot;+ Add Feature&quot; to add one.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {(formData.features || []).map((feat, fIdx) => (
                      <div key={fIdx} className="bg-black/40 p-3.5 rounded-xl border border-white/10 space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={feat.title}
                            onChange={(e) => {
                              const next = [...(formData.features || [])];
                              next[fIdx] = { ...next[fIdx], title: e.target.value };
                              setFormData({ ...formData, features: next });
                            }}
                            placeholder="Feature Title"
                            className="flex-1 bg-[#1b202c] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                features: (formData.features || []).filter((_, i) => i !== fIdx),
                              })
                            }
                            className="text-gray-400 hover:text-red-400 p-1 cursor-pointer"
                            title="Delete Feature"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={feat.description}
                          onChange={(e) => {
                            const next = [...(formData.features || [])];
                            next[fIdx] = { ...next[fIdx], description: e.target.value };
                            setFormData({ ...formData, features: next });
                          }}
                          placeholder="Feature Description"
                          className="w-full bg-[#1b202c] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-gray-300"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* APPLICATION SCENARIO CARDS (ADD / DELETE) */}
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">Application Scenarios ({(formData.applications || []).length})</h4>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        applications: [
                          ...(formData.applications || []),
                          { title: 'New Application', desc: 'Deployment scenario overview.', img: formData.heroImg },
                        ],
                      })
                    }
                    className="px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-cyan-300 border border-blue-500/40 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Card</span>
                  </button>
                </div>
                {(formData.applications || []).length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4 border border-dashed border-white/10 rounded-xl">
                    No application cards. Click &quot;+ Add Card&quot; to add one.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {(formData.applications || []).map((app, aIdx) => (
                      <div key={aIdx} className="bg-black/40 p-3.5 rounded-xl border border-white/10 space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={app.title}
                            onChange={(e) => {
                              const next = [...(formData.applications || [])];
                              next[aIdx] = { ...next[aIdx], title: e.target.value };
                              setFormData({ ...formData, applications: next });
                            }}
                            placeholder="Scenario Title"
                            className="flex-1 bg-[#1b202c] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                applications: (formData.applications || []).filter((_, i) => i !== aIdx),
                              })
                            }
                            className="text-gray-400 hover:text-red-400 p-1 cursor-pointer"
                            title="Delete Card"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={app.desc}
                          onChange={(e) => {
                            const next = [...(formData.applications || [])];
                            next[aIdx] = { ...next[aIdx], desc: e.target.value };
                            setFormData({ ...formData, applications: next });
                          }}
                          placeholder="Scenario Description"
                          className="w-full bg-[#1b202c] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-gray-300"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =========================================================================
              TAB 4: HARDWARE & SCENARIOS
              ========================================================================= */}
          {activeTab === 'hardware' && (
            <div className="space-y-6">
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                    <Cpu className="w-4 h-4 text-cyan-400" />
                    <span>Hardware Architecture ({(formData.hardwareModules || []).length} Cards)</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        hardwareModules: [
                          ...(formData.hardwareModules || []),
                          {
                            title: 'New Hardware Module',
                            subtitle: 'SUBSYSTEM SPEC',
                            desc: 'Detailed engineering architecture description.',
                            img: formData.heroImg || '/images/hutark-mark.png',
                          },
                        ],
                      })
                    }
                    className="px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-cyan-300 border border-blue-500/40 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Card</span>
                  </button>
                </div>

                <div className="space-y-4 max-h-[500px] overflow-y-auto no-scrollbar">
                  {(formData.hardwareModules || []).length === 0 ? (
                    <div className="text-center py-8 border border-dashed border-white/10 rounded-xl text-xs text-gray-400">
                      No hardware cards. Click &quot;+ Add Card&quot; to add one.
                    </div>
                  ) : (
                    (formData.hardwareModules || []).map((mod, i) => (
                      <div key={i} className="bg-black/40 p-4 rounded-xl border border-white/10 space-y-3">
                        <div className="flex items-center justify-between text-xs text-cyan-400 font-bold">
                          <span>Card #{i + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                hardwareModules: (formData.hardwareModules || []).filter((_, idx) => idx !== i),
                              })
                            }
                            className="text-gray-400 hover:text-red-400 p-1 cursor-pointer"
                            title="Delete Hardware Card"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={mod.title}
                          onChange={(e) => {
                            const mods = [...(formData.hardwareModules || [])];
                            mods[i] = { ...mods[i], title: e.target.value };
                            setFormData({ ...formData, hardwareModules: mods });
                          }}
                          placeholder="Module Title"
                          className="w-full bg-[#1b202c] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
                        />
                        <input
                          type="text"
                          value={mod.subtitle}
                          onChange={(e) => {
                            const mods = [...(formData.hardwareModules || [])];
                            mods[i] = { ...mods[i], subtitle: e.target.value };
                            setFormData({ ...formData, hardwareModules: mods });
                          }}
                          placeholder="Subtitle"
                          className="w-full bg-[#1b202c] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-blue-300"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={mod.desc}
                        onChange={(e) => {
                          const mods = [...(formData.hardwareModules || [])];
                          mods[i] = { ...mods[i], desc: e.target.value };
                          setFormData({ ...formData, hardwareModules: mods });
                        }}
                        placeholder="Description"
                        className="w-full bg-[#1b202c] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-gray-300"
                      />
                      <MediaUploadZone
                        label="Module Graphic"
                        description="Drag & drop module render from file manager"
                        value={mod.img}
                        onChange={(url) => {
                          const mods = [...(formData.hardwareModules || [])];
                          mods[i] = { ...mods[i], img: url };
                          setFormData({ ...formData, hardwareModules: mods });
                        }}
                        mediaType="image"
                      />
                    </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
              TAB 5: PRODUCT SPECIFICATIONS TABLE
              ========================================================================= */}
          {activeTab === 'specs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                    <Table className="w-4 h-4 text-cyan-400" />
                    <span>Specification Parameters Matrix</span>
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Add, edit, or remove technical specifications displayed in the specifications table.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddSpecRow}
                  className="px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-cyan-300 border border-blue-500/40 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Row</span>
                </button>
              </div>

              <div className="bg-[#151922] rounded-2xl border border-white/10 overflow-hidden">
                <div className="max-h-[460px] overflow-y-auto divide-y divide-white/5">
                  {(formData.specRows || []).map((row, i) => (
                    <div key={i} className="p-3 grid grid-cols-12 gap-2 items-center hover:bg-white/5">
                      <div className="col-span-3">
                        <input
                          type="text"
                          value={row.category}
                          onChange={(e) => handleUpdateSpecRow(i, 'category', e.target.value)}
                          placeholder="Category"
                          className="w-full bg-[#1b202c] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-gray-400 font-semibold"
                        />
                      </div>
                      <div className="col-span-4">
                        <input
                          type="text"
                          value={row.item}
                          onChange={(e) => handleUpdateSpecRow(i, 'item', e.target.value)}
                          placeholder="Parameter Name"
                          className="w-full bg-[#1b202c] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white"
                        />
                      </div>
                      <div className="col-span-4">
                        <input
                          type="text"
                          value={row.value}
                          onChange={(e) => handleUpdateSpecRow(i, 'value', e.target.value)}
                          placeholder="Technical Value"
                          className="w-full bg-[#1b202c] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-cyan-300 font-bold"
                        />
                      </div>
                      <div className="col-span-1 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteSpecRow(i)}
                          className="text-gray-500 hover:text-red-400 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* PACKING LIST ITEMS (ADD / DELETE) */}
              <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">Packing List Items ({(formData.packingList || []).length})</h4>
                    <p className="text-[11px] text-gray-400">Leave empty to auto-generate from product specs, or add custom items.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        packingList: [
                          ...(formData.packingList || []),
                          { name: 'New Packing Item', quantity: '×1', icon: 'toolkit' },
                        ],
                      })
                    }
                    className="px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-cyan-300 border border-blue-500/40 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>
                {(formData.packingList || []).map((item, pIdx) => (
                  <div key={pIdx} className="grid grid-cols-12 gap-2 items-center bg-black/40 p-2.5 rounded-xl border border-white/10">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => {
                        const next = [...(formData.packingList || [])];
                        next[pIdx] = { ...next[pIdx], name: e.target.value };
                        setFormData({ ...formData, packingList: next });
                      }}
                      placeholder="Item Name"
                      className="col-span-6 bg-[#1b202c] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={item.quantity}
                      onChange={(e) => {
                        const next = [...(formData.packingList || [])];
                        next[pIdx] = { ...next[pIdx], quantity: e.target.value };
                        setFormData({ ...formData, packingList: next });
                      }}
                      placeholder="×1"
                      className="col-span-3 bg-[#1b202c] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-cyan-300 font-bold"
                    />
                    <select
                      value={item.icon || 'toolkit'}
                      onChange={(e) => {
                        const next = [...(formData.packingList || [])];
                        next[pIdx] = { ...next[pIdx], icon: e.target.value as any };
                        setFormData({ ...formData, packingList: next });
                      }}
                      className="col-span-2 bg-[#1b202c] border border-white/10 rounded-lg px-1.5 py-1 text-[11px] text-gray-300"
                    >
                      <option value="robot">Robot</option>
                      <option value="battery">Battery</option>
                      <option value="charger">Charger</option>
                      <option value="controller">Controller</option>
                      <option value="certificate">Certificate</option>
                      <option value="warranty">Warranty</option>
                      <option value="list">Sheet</option>
                      <option value="toolkit">Toolkit</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          packingList: (formData.packingList || []).filter((_, i) => i !== pIdx),
                        })
                      }
                      className="col-span-1 text-gray-400 hover:text-red-400 flex justify-center cursor-pointer"
                      title="Delete Packing Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =========================================================================
              TAB 6: YOUTUBE VIDEO SLIDES (COPY & PASTE METHOD)
              ========================================================================= */}
          {activeTab === 'videos' && (
            <div className="space-y-6">
              {/* SECTION 0: PRODUCT HERO VIDEO GALLERY SLIDES */}
              {(() => {
                const heroSlides =
                  formData.heroVideos && formData.heroVideos.length > 0
                    ? formData.heroVideos
                    : formData.heroVideo
                      ? [{ title: `${formData.name} Overview`, url: formData.heroVideo }]
                      : [];
                const updateHeroSlides = (nextSlides: Array<{ title?: string; url: string }>) => {
                  setFormData({
                    ...formData,
                    heroVideos: nextSlides,
                    heroVideo: nextSlides[0]?.url || formData.heroVideo,
                  });
                };
                return (
                  <div className="bg-[#151922] border border-emerald-500/30 p-6 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                          <Video className="w-4 h-4 text-emerald-400" />
                          <span>Product Hero Video Slides ({heroSlides.length})</span>
                        </h4>
                        <p className="text-[11px] text-gray-400 mt-1">
                          Edit or add video slides shown in the Hero &quot;Videos&quot; tab on the product page.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateHeroSlides([
                            ...heroSlides,
                            {
                              title: `${formData.name} Video ${heroSlides.length + 1}`,
                              url: '/static/index/en/video/index2/index2_One-v1.mp4',
                            },
                          ])
                        }
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Video Slide</span>
                      </button>
                    </div>
                    {heroSlides.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-gray-500">
                        No custom hero video slides yet. Click &quot;+ Add Video Slide&quot; to add one.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {heroSlides.map((slide, sIdx) => (
                          <div
                            key={`hero-vid-${sIdx}`}
                            className="rounded-xl border border-white/10 bg-[#1b202c]/50 p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <input
                                type="text"
                                value={slide.title || ''}
                                onChange={(e) => {
                                  const next = [...heroSlides];
                                  next[sIdx] = { ...slide, title: e.target.value };
                                  updateHeroSlides(next);
                                }}
                                placeholder={`Video Slide #${sIdx + 1} Title`}
                                className="flex-1 bg-[#151922] border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateHeroSlides(heroSlides.filter((_, i) => i !== sIdx))
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 text-[11px] font-semibold"
                              >
                                Delete
                              </button>
                            </div>
                            <MediaUploadZone
                              label={`Hero Video Slide #${sIdx + 1}`}
                              value={slide.url || ''}
                              onChange={(url) => {
                                const next = [...heroSlides];
                                next[sIdx] = { ...slide, url };
                                updateHeroSlides(next);
                              }}
                              mediaType="video"
                              allowUrlToggle={true}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* SECTION 1: HERO WATCH VIDEO MODAL */}
              <div className="bg-[#151922] border border-blue-500/30 p-6 rounded-2xl space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                    <Video className="w-4 h-4 text-blue-400" />
                    <span>Section 1 — Hero &quot;Click to Watch Video&quot; Modal ({formData.name})</span>
                  </h4>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Plays when visitors click &quot;Click to Watch Video&quot; in the hero section for {formData.name}.
                  </p>
                </div>
                <MediaUploadZone
                  label="Hero Modal Video (MP4 / WebM / MOV)"
                  description="Drag & drop video, select from file manager/folder, or paste video URL"
                  placeholder="Drop hero video here, browse file manager, or select from folder"
                  value={formData.heroVideo || ''}
                  onChange={(url) => setFormData({ ...formData, heroVideo: url })}
                  mediaType="video"
                  allowUrlToggle={true}
                />
              </div>

              {/* SECTION 2: AMBIENT INTRO LOOPING VIDEO */}
              <div className="bg-[#151922] border border-cyan-500/30 p-6 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                      <Video className="w-4 h-4 text-cyan-400" />
                      <span>Section 2 — Full-Bleed Ambient Intro Looping Video</span>
                    </h4>
                    <p className="text-[11px] text-gray-400 mt-1">
                      Plays automatically in a continuous muted loop behind the product introduction title.
                    </p>
                  </div>
                </div>
                <MediaUploadZone
                  label="Ambient Intro Video (MP4 / WebM / MOV)"
                  description="Drag & drop video, select from file/folder, or paste video URL"
                  placeholder="Drop looping intro video here, browse file, or select from folder"
                  value={formData.cinematicVideo || ''}
                  onChange={(url) => setFormData({ ...formData, cinematicVideo: url })}
                  mediaType="video"
                  allowUrlToggle={true}
                />
              </div>

              {/* SECTION 3: CAPABILITY CAROUSEL LOOPING VIDEO SLIDES */}
              {(() => {
                const activeFeatureSlides = formData.featureSlides || [
                  {
                    title: formData.cinematicHeading || '24/7 Autonomous Operation · Your Reliable Around-the-Clock Partner',
                    video: formData.cinematicVideo || '/static/index/en/video/index2/index2_One-v1.mp4',
                    image: formData.cinematicImg || formData.heroImg,
                    tags: ['360° All-Domain Perception', '700 TOPS Full-Performance Compute'],
                  },
                  {
                    title: formData.manipulationHeading || 'Versatile Task Execution · A Capable Autonomous Partner',
                    video: '/static/index/en/video/index2/index2_One-v2.mp4',
                    image: formData.heroImg,
                    tags: ['Perception-Control Fusion', 'Sub-Millimeter Dexterous Manipulation'],
                  },
                  {
                    title: formData.interactionHeading || 'Comprehensive Safety · A Trusted, Gentle Companion',
                    video: '/static/index/en/video/index2/index2_One-v3.mp4',
                    image: formData.heroImg,
                    tags: ['Four-Layer Safety Protection', 'Proprietary Carbon Fiber-Reinforced Composite'],
                  },
                ];

                return (
              <div className="bg-[#151922] border border-amber-500/30 p-6 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                      <Video className="w-4 h-4 text-amber-400" />
                      <span>Section 3 — Active Capability Looping Slides ({activeFeatureSlides.length})</span>
                    </h4>
                    <p className="text-[11px] text-gray-400 mt-1">
                      Each slide plays its video in a loop when centered in the peeking capability carousel.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = [
                        ...activeFeatureSlides,
                        {
                          title: `${formData.name} Autonomous Capability ${activeFeatureSlides.length + 1}`,
                          video: '/static/index/en/video/index2/index2_One-v1.mp4',
                          image: formData.cinematicImg || formData.heroImg,
                          tags: ['360° Perception', 'Continuous Loop Operation'],
                        },
                      ];
                      setFormData({ ...formData, featureSlides: next });
                    }}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold flex items-center space-x-1.5 border border-amber-500/30 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Slide</span>
                  </button>
                </div>

                {/* Quick Drag & Drop to Add New Capability Video Slide */}
                <MediaUploadZone
                  label="Quick Add Capability Video Slide"
                  description="Drag & drop or select a video file/folder to immediately add a new looping slide"
                  placeholder="Drop video here, browse file, or select from folder to add slide"
                  value=""
                  onChange={(url) => {
                    if (!url) return;
                    const next = [
                      ...activeFeatureSlides,
                      {
                        title: `${formData.name} Capability ${activeFeatureSlides.length + 1}`,
                        video: url,
                        image: formData.cinematicImg || formData.heroImg,
                        tags: ['Autonomous Operation', 'Real-Time Control'],
                      },
                    ];
                    setFormData({ ...formData, featureSlides: next });
                  }}
                  mediaType="video"
                  allowUrlToggle={true}
                />

                {/* Editable List of Capability Video Slides */}
                <div className="space-y-4">
                  {activeFeatureSlides.map((slide, sIdx) => (
                    <div key={sIdx} className="bg-black/40 p-4 rounded-xl border border-white/10 space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold border-b border-white/10 pb-2">
                        <span className="text-amber-300">CAPABILITY SLIDE {String(sIdx + 1).padStart(2, '0')}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = activeFeatureSlides.filter((_, i) => i !== sIdx);
                            setFormData({ ...formData, featureSlides: next });
                          }}
                          className="text-gray-400 hover:text-red-400 flex items-center space-x-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div>
                        <label className="block text-[11px] text-gray-400 mb-1">Slide Headline</label>
                        <input
                          type="text"
                          value={slide.title}
                          onChange={(e) => {
                            const next = [...activeFeatureSlides];
                            next[sIdx] = { ...slide, title: e.target.value };
                            setFormData({ ...formData, featureSlides: next });
                          }}
                          className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <MediaUploadZone
                        label="Looping Video (Drag & Drop or Select File/Folder)"
                        value={slide.video || ''}
                        onChange={(url) => {
                          const next = [...activeFeatureSlides];
                          next[sIdx] = { ...slide, video: url };
                          setFormData({ ...formData, featureSlides: next });
                        }}
                        mediaType="video"
                        allowUrlToggle={true}
                      />

                      <div>
                        <label className="block text-[11px] text-gray-400 mb-1">Highlight Tags (comma-separated)</label>
                        <input
                          type="text"
                          value={(slide.tags || []).join(', ')}
                          onChange={(e) => {
                            const next = [...activeFeatureSlides];
                            next[sIdx] = {
                              ...slide,
                              tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                            };
                            setFormData({ ...formData, featureSlides: next });
                          }}
                          className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
                );
              })()}
            </div>
          )}

        </div>

        {/* DRAWER FOOTER */}
        <div className="py-4 px-6 border-t border-white/10 bg-[#161a24] flex items-center justify-between">
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-gray-400 hover:text-red-400 transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Factory Defaults</span>
          </button>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:bg-white/10 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="bg-[#0062c5] hover:bg-blue-600 text-white font-bold px-6 py-2 rounded-xl text-xs transition-all shadow-md cursor-pointer"
            >
              Save & Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
