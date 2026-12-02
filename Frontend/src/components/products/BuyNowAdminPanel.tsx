'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import {
  ShoppingBag,
  Move,
  Eye,
  EyeOff,
  RotateCcw,
  Undo2,
  Redo2,
  MousePointerClick,
  Sliders,
  Monitor,
  Tablet,
  Smartphone,
} from 'lucide-react';
import { ProductData, BuyNowButtonConfig } from '../../types';
import { LiquidMetalButton } from '../ui/liquid-metal-button';

interface BuyNowAdminPanelProps {
  formData: ProductData;
  onChange: (next: ProductData) => void;
}

const DEFAULT_CONFIG: Required<BuyNowButtonConfig> = {
  label: 'Buy Now',
  width: 196,
  height: 58,
  fontSize: 17,
  fontWeight: 600,
  textColor: '#f3f4f6',
  innerBgColor: '',
  borderThickness: 2,
  borderRadius: 100,
  opacity: 1,
  shadowIntensity: 1,
  defaultSpeed: 0.6,
  hoverSpeed: 1,
  enableRipple: true,
  enableHover: true,
  zIndex: 20,
  tabletPosX: 40,
  tabletPosY: 80.2,
  mobilePosX: 50,
  mobilePosY: 80.2,
  purchaseAction: 'modal',
  purchaseUrl: '',
  shaderRepetition: 4,
  shaderSoftness: 0.5,
  shaderShiftRed: 0.3,
  shaderShiftBlue: 0.3,
  shaderDistortion: 0,
  shaderContour: 0,
  shaderAngle: 45,
  shaderScale: 8,
};

export default function BuyNowAdminPanel({
  formData,
  onChange,
}: BuyNowAdminPanelProps) {
  const [editorMode, setEditorMode] = useState<'edit' | 'test'>('edit');
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [history, setHistory] = useState<ProductData[]>([]);
  const [redoStack, setRedoStack] = useState<ProductData[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [testClickedCount, setTestClickedCount] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const cfg: BuyNowButtonConfig = formData.buyButtonConfig || {};
  const merged = { ...DEFAULT_CONFIG, ...cfg };

  const activePosX =
    device === 'mobile' && typeof cfg.mobilePosX === 'number'
      ? cfg.mobilePosX
      : device === 'tablet' && typeof cfg.tabletPosX === 'number'
      ? cfg.tabletPosX
      : typeof formData.buyButtonPosX === 'number'
      ? formData.buyButtonPosX
      : 40;

  const activePosY =
    device === 'mobile' && typeof cfg.mobilePosY === 'number'
      ? cfg.mobilePosY
      : device === 'tablet' && typeof cfg.tabletPosY === 'number'
      ? cfg.tabletPosY
      : typeof formData.buyButtonPosY === 'number'
      ? formData.buyButtonPosY
      : 80.2;

  const pushUpdate = (next: ProductData) => {
    setHistory((prev) => [...prev.slice(-19), formData]);
    setRedoStack([]);
    onChange(next);
  };

  const updateConfig = (patch: Partial<BuyNowButtonConfig>) => {
    pushUpdate({
      ...formData,
      buyButtonText: patch.label !== undefined ? patch.label : formData.buyButtonText,
      buyButtonConfig: {
        ...cfg,
        ...patch,
      },
    });
  };

  const updatePosition = (x: number, y: number) => {
    const clampedX = Math.round(Math.max(5, Math.min(95, x)) * 10) / 10;
    const clampedY = Math.round(Math.max(10, Math.min(95, y)) * 10) / 10;

    if (device === 'mobile') {
      updateConfig({ mobilePosX: clampedX, mobilePosY: clampedY });
    } else if (device === 'tablet') {
      updateConfig({ tabletPosX: clampedX, tabletPosY: clampedY });
    } else {
      pushUpdate({
        ...formData,
        buyButtonPosX: clampedX,
        buyButtonPosY: clampedY,
      });
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setRedoStack((r) => [formData, ...r]);
    onChange(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setRedoStack(redoStack.slice(1));
    setHistory((h) => [...h, formData]);
    onChange(next);
  };

  const handleResetButton = () => {
    pushUpdate({
      ...formData,
      buySectionEnabled: true,
      buyButtonVisible: true,
      buyButtonText: 'Buy Now',
      buyButtonPosX: 40,
      buyButtonPosY: 80.2,
      buyButtonScale: 1,
      buyButtonConfig: { ...DEFAULT_CONFIG },
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || editorMode !== 'edit' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    updatePosition(xPct, yPct);
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Controls */}
      <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-blue-400" />
              <span>Liquid Metal Buy Now Customizer</span>
            </h4>
            <p className="text-xs text-gray-400 mt-1">
              Drag the Liquid Metal button in Visual Mode or fine-tune every parameter below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-gray-300 hover:text-white disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              title="Undo"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className="px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-gray-300 hover:text-white disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              title="Redo"
            >
              <Redo2 className="w-3.5 h-3.5" />
              <span>Redo</span>
            </button>
            <button
              type="button"
              onClick={handleResetButton}
              className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-amber-300 hover:bg-amber-500/10 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </button>
          </div>
        </div>

        {/* Section & Button Visibility + Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditorMode('edit')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                editorMode === 'edit'
                  ? 'bg-[#0062c5] text-white'
                  : 'bg-black/40 text-gray-400 hover:text-white border border-white/10'
              }`}
            >
              <Move className="w-3.5 h-3.5" />
              <span>Visual Drag Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorMode('test')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                editorMode === 'test'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-black/40 text-gray-400 hover:text-white border border-white/10'
              }`}
            >
              <MousePointerClick className="w-3.5 h-3.5" />
              <span>Test Click Preview</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {(['desktop', 'tablet', 'mobile'] as const).map((d) => {
              const Icon = d === 'desktop' ? Monitor : d === 'tablet' ? Tablet : Smartphone;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDevice(d)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs capitalize flex items-center gap-1 cursor-pointer ${
                    device === d
                      ? 'bg-white text-gray-900 font-semibold'
                      : 'bg-black/40 text-gray-400 hover:text-white border border-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{d}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Visual Stage */}
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setIsDragging(false)}
          onPointerLeave={() => setIsDragging(false)}
          className="relative w-full aspect-video rounded-xl overflow-hidden border border-white/15 bg-[#e8e8ea] select-none"
        >
          <Image
            src={
              formData.buySectionImage ||
              '/images/products/robot_buy_me_palm_rings_1920x1080.jpg'
            }
            alt="Buy Now Robot Preview"
            fill
            className="object-cover pointer-events-none"
          />

          {/* Status Pill */}
          <div className="absolute top-3 left-3 z-30 bg-black/75 text-white text-[11px] px-3 py-1 rounded-full border border-white/15">
            {editorMode === 'edit'
              ? `Drag button to position (${device}: ${activePosX}%, ${activePosY}%)`
              : `Test Mode Active (Clicks tested: ${testClickedCount})`}
          </div>

          {formData.buyButtonVisible !== false && (
            <div
              onPointerDown={(e) => {
                if (editorMode === 'edit') {
                  e.preventDefault();
                  setIsDragging(true);
                }
              }}
              style={{
                position: 'absolute',
                left: `${activePosX}%`,
                top: `${activePosY}%`,
                zIndex: merged.zIndex,
                transform: `translate(-50%, -50%) scale(${formData.buyButtonScale ?? 1})`,
                cursor: editorMode === 'edit' ? (isDragging ? 'grabbing' : 'grab') : 'pointer',
              }}
            >
              <div
                className={editorMode === 'edit' ? 'ring-2 ring-blue-500 ring-offset-2 rounded-full' : ''}
              >
                <LiquidMetalButton
                  label={merged.label}
                  width={merged.width}
                  height={merged.height}
                  borderRadius={merged.borderRadius}
                  borderThickness={merged.borderThickness}
                  fontSize={merged.fontSize}
                  fontWeight={merged.fontWeight}
                  textColor={merged.textColor}
                  innerBgColor={merged.innerBgColor || undefined}
                  defaultSpeed={merged.defaultSpeed}
                  hoverSpeed={merged.hoverSpeed}
                  enableRipple={merged.enableRipple}
                  enableHover={merged.enableHover}
                  opacity={merged.opacity}
                  shadowIntensity={merged.shadowIntensity}
                  shaderConfig={{
                    u_repetition: merged.shaderRepetition,
                    u_softness: merged.shaderSoftness,
                    u_shiftRed: merged.shaderShiftRed,
                    u_shiftBlue: merged.shaderShiftBlue,
                    u_distortion: merged.shaderDistortion,
                    u_contour: merged.shaderContour,
                    u_angle: merged.shaderAngle,
                    u_scale: merged.shaderScale,
                  }}
                  onClick={() => {
                    if (editorMode === 'test') {
                      setTestClickedCount((c) => c + 1);
                    }
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Visibility & Quick Alignment */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updatePosition(40, 80.2)}
              className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-gray-300 hover:text-white cursor-pointer"
            >
              Palm Default (40%, 80.2%)
            </button>
            <button
              type="button"
              onClick={() => updatePosition(50, activePosY)}
              className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-gray-300 hover:text-white cursor-pointer"
            >
              Center X
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                pushUpdate({
                  ...formData,
                  buyButtonVisible: formData.buyButtonVisible === false,
                })
              }
              className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-gray-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
            >
              {formData.buyButtonVisible !== false ? (
                <>
                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Button Visible</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-red-400" />
                  <span>Button Hidden</span>
                </>
              )}
            </button>

            <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.buySectionEnabled !== false}
                onChange={(e) =>
                  pushUpdate({ ...formData, buySectionEnabled: e.target.checked })
                }
                className="w-4 h-4 rounded"
              />
              <span>Section Enabled</span>
            </label>
          </div>
        </div>
      </div>

      {/* Manual Settings Panel */}
      <div className="bg-[#151922] p-5 rounded-2xl border border-white/10 space-y-5">
        <h4 className="text-sm font-bold text-white flex items-center gap-2">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <span>Manual Buy Now Button Settings</span>
        </h4>

        {/* Label, Dimensions, Typography */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Button Label</label>
            <input
              type="text"
              value={merged.label}
              onChange={(e) => updateConfig({ label: e.target.value })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Width (px)</label>
            <input
              type="number"
              min={80}
              max={320}
              value={merged.width}
              onChange={(e) => updateConfig({ width: Number(e.target.value) || 142 })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Height (px)</label>
            <input
              type="number"
              min={32}
              max={100}
              value={merged.height}
              onChange={(e) => updateConfig({ height: Number(e.target.value) || 46 })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Font Size (px)</label>
            <input
              type="number"
              min={10}
              max={28}
              value={merged.fontSize}
              onChange={(e) => updateConfig({ fontSize: Number(e.target.value) || 14 })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Font Weight</label>
            <select
              value={merged.fontWeight}
              onChange={(e) => updateConfig({ fontWeight: Number(e.target.value) })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value={400}>400 (Regular)</option>
              <option value={500}>500 (Medium)</option>
              <option value={600}>600 (Semibold)</option>
              <option value={700}>700 (Bold)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Text Color</label>
            <input
              type="color"
              value={merged.textColor}
              onChange={(e) => updateConfig({ textColor: e.target.value })}
              className="w-full h-9 bg-[#1b202c] border border-white/15 rounded-xl px-1.5 py-1 cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Inner Background</label>
            <input
              type="text"
              placeholder="Default black gradient"
              value={merged.innerBgColor}
              onChange={(e) => updateConfig({ innerBgColor: e.target.value })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        {/* Border, Opacity, Shadow, Speeds */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Border Thickness (px)</label>
            <input
              type="number"
              min={1}
              max={8}
              value={merged.borderThickness}
              onChange={(e) => updateConfig({ borderThickness: Number(e.target.value) || 2 })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Border Radius (px)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={merged.borderRadius}
              onChange={(e) => updateConfig({ borderRadius: Number(e.target.value) })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Default Speed ({merged.defaultSpeed})</label>
            <input
              type="range"
              min={0}
              max={2}
              step={0.1}
              value={merged.defaultSpeed}
              onChange={(e) => updateConfig({ defaultSpeed: Number(e.target.value) })}
              className="w-full accent-[#0062c5]"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Hover Speed ({merged.hoverSpeed})</label>
            <input
              type="range"
              min={0}
              max={3}
              step={0.1}
              value={merged.hoverSpeed}
              onChange={(e) => updateConfig({ hoverSpeed: Number(e.target.value) })}
              className="w-full accent-[#0062c5]"
            />
          </div>
        </div>

        {/* Position, Scale, Z-Index */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">{device} X (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={activePosX}
              onChange={(e) => updatePosition(Number(e.target.value), activePosY)}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">{device} Y (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={activePosY}
              onChange={(e) => updatePosition(activePosX, Number(e.target.value))}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Scale ({formData.buyButtonScale ?? 1})</label>
            <input
              type="range"
              min={0.6}
              max={1.8}
              step={0.05}
              value={formData.buyButtonScale ?? 1}
              onChange={(e) =>
                pushUpdate({ ...formData, buyButtonScale: Number(e.target.value) })
              }
              className="w-full accent-[#0062c5]"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Z-Index</label>
            <input
              type="number"
              min={1}
              max={50}
              value={merged.zIndex}
              onChange={(e) => updateConfig({ zIndex: Number(e.target.value) || 20 })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        {/* Opacity, Shadow, Toggles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Opacity ({merged.opacity})</label>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.05}
              value={merged.opacity}
              onChange={(e) => updateConfig({ opacity: Number(e.target.value) })}
              className="w-full accent-[#0062c5]"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Shadow ({merged.shadowIntensity})</label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.5}
              value={merged.shadowIntensity}
              onChange={(e) => updateConfig({ shadowIntensity: Number(e.target.value) })}
              className="w-full accent-[#0062c5]"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer pt-4">
            <input
              type="checkbox"
              checked={merged.enableRipple}
              onChange={(e) => updateConfig({ enableRipple: e.target.checked })}
              className="w-4 h-4 rounded"
            />
            <span>Click Ripple</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer pt-4">
            <input
              type="checkbox"
              checked={merged.enableHover}
              onChange={(e) => updateConfig({ enableHover: e.target.checked })}
              className="w-4 h-4 rounded"
            />
            <span>Hover Effect</span>
          </label>
        </div>

        {/* Shader Uniforms */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-white/10">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Repetition</label>
            <input
              type="number"
              step={0.5}
              value={merged.shaderRepetition}
              onChange={(e) => updateConfig({ shaderRepetition: Number(e.target.value) })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Softness</label>
            <input
              type="number"
              step={0.1}
              value={merged.shaderSoftness}
              onChange={(e) => updateConfig({ shaderSoftness: Number(e.target.value) })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Shader Angle</label>
            <input
              type="number"
              value={merged.shaderAngle}
              onChange={(e) => updateConfig({ shaderAngle: Number(e.target.value) })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Shader Scale</label>
            <input
              type="number"
              value={merged.shaderScale}
              onChange={(e) => updateConfig({ shaderScale: Number(e.target.value) })}
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        {/* Purchase Action & URL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/10">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Purchase Action</label>
            <select
              value={merged.purchaseAction}
              onChange={(e) =>
                updateConfig({
                  purchaseAction: e.target.value as BuyNowButtonConfig['purchaseAction'],
                })
              }
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="modal">Open Order {formData.name} Modal</option>
              <option value="url">Redirect to Custom URL</option>
              <option value="whatsapp">Open WhatsApp</option>
              <option value="contact">Go to Contact Page</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Purchase / WhatsApp URL (Optional)</label>
            <input
              type="text"
              value={merged.purchaseUrl}
              onChange={(e) => updateConfig({ purchaseUrl: e.target.value })}
              placeholder="https://... or /contact"
              className="w-full bg-[#1b202c] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
