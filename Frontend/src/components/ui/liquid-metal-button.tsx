'use client';

import { liquidMetalFragmentShader, ShaderMount } from '@paper-design/shaders';
import { Sparkles } from 'lucide-react';
import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';

export interface LiquidMetalShaderConfig {
  u_repetition?: number;
  u_softness?: number;
  u_shiftRed?: number;
  u_shiftBlue?: number;
  u_distortion?: number;
  u_contour?: number;
  u_angle?: number;
  u_scale?: number;
  u_shape?: number;
  u_offsetX?: number;
  u_offsetY?: number;
}

export interface LiquidMetalButtonProps {
  label?: string;
  onClick?: () => void;
  viewMode?: 'text' | 'icon';
  width?: number;
  height?: number;
  borderRadius?: number;
  borderThickness?: number;
  fontSize?: number;
  fontWeight?: number;
  textColor?: string;
  innerBgColor?: string;
  defaultSpeed?: number;
  hoverSpeed?: number;
  enableRipple?: boolean;
  enableHover?: boolean;
  opacity?: number;
  shadowIntensity?: number;
  shaderConfig?: LiquidMetalShaderConfig;
  className?: string;
  ariaLabel?: string;
}

export function LiquidMetalButton({
  label = 'Buy Now',
  onClick,
  viewMode = 'text',
  width,
  height,
  borderRadius = 100,
  borderThickness = 2,
  fontSize = 17,
  fontWeight = 600,
  textColor = '#f3f4f6',
  innerBgColor,
  defaultSpeed = 0.6,
  hoverSpeed = 1,
  enableRipple = true,
  enableHover = true,
  opacity = 1,
  shadowIntensity = 1,
  shaderConfig,
  className = '',
  ariaLabel,
}: LiquidMetalButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);
  const shaderRef = useRef<HTMLDivElement>(null);
  // biome-ignore lint/suspicious/noExplicitAny: External library without types
  const shaderMount = useRef<any>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rippleId = useRef(0);
  const timersRef = useRef<number[]>([]);
  const isHoveredRef = useRef(false);

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const effectiveDefaultSpeed = reducedMotion ? 0 : defaultSpeed;
  const effectiveHoverSpeed = reducedMotion ? 0 : hoverSpeed;

  const dimensions = useMemo(() => {
    const pad = Math.max(1, borderThickness) * 2;
    if (viewMode === 'icon') {
      const w = width ?? 46;
      const h = height ?? 46;
      return {
        width: w,
        height: h,
        innerWidth: Math.max(16, w - pad),
        innerHeight: Math.max(16, h - pad),
        shaderWidth: w,
        shaderHeight: h,
      };
    }
    const w = width ?? 196;
    const h = height ?? 58;
    return {
      width: w,
      height: h,
      innerWidth: Math.max(20, w - pad),
      innerHeight: Math.max(20, h - pad),
      shaderWidth: w,
      shaderHeight: h,
    };
  }, [viewMode, width, height, borderThickness]);

  const resolvedShaderUniforms = useMemo(
    () => ({
      u_repetition: shaderConfig?.u_repetition ?? 4,
      u_softness: shaderConfig?.u_softness ?? 0.5,
      u_shiftRed: shaderConfig?.u_shiftRed ?? 0.3,
      u_shiftBlue: shaderConfig?.u_shiftBlue ?? 0.3,
      u_distortion: shaderConfig?.u_distortion ?? 0,
      u_contour: shaderConfig?.u_contour ?? 0,
      u_angle: shaderConfig?.u_angle ?? 45,
      u_scale: shaderConfig?.u_scale ?? 8,
      u_shape: shaderConfig?.u_shape ?? 1,
      u_offsetX: shaderConfig?.u_offsetX ?? 0.1,
      u_offsetY: shaderConfig?.u_offsetY ?? -0.1,
    }),
    [shaderConfig]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const styleId = 'shader-canvas-style-exploded';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        .shader-container-exploded canvas {
          width: 100% !important;
          height: 100% !important;
          display: block !important;
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          border-radius: inherit !important;
        }
        @keyframes ripple-animation {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 0.6;
          }
          100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

    const loadShader = () => {
      try {
        if (shaderRef.current) {
          if (shaderMount.current?.destroy) {
            shaderMount.current.destroy();
          }

          shaderMount.current = new ShaderMount(
            shaderRef.current,
            liquidMetalFragmentShader,
            resolvedShaderUniforms,
            undefined,
            effectiveDefaultSpeed
          );
          setWebglFailed(false);
        }
      } catch (error) {
        console.error('[LiquidMetalButton] WebGL shader unavailable, using fallback:', error);
        setWebglFailed(true);
      }
    };

    loadShader();

    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
      if (shaderMount.current?.destroy) {
        shaderMount.current.destroy();
        shaderMount.current = null;
      }
    };
  }, [resolvedShaderUniforms, effectiveDefaultSpeed]);

  const handleMouseEnter = () => {
    if (!enableHover) return;
    isHoveredRef.current = true;
    setIsHovered(true);
    shaderMount.current?.setSpeed?.(effectiveHoverSpeed);
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    setIsHovered(false);
    setIsPressed(false);
    shaderMount.current?.setSpeed?.(effectiveDefaultSpeed);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (shaderMount.current?.setSpeed && !reducedMotion) {
      shaderMount.current.setSpeed(2.4);
      const speedTimer = window.setTimeout(() => {
        if (isHoveredRef.current && enableHover) {
          shaderMount.current?.setSpeed?.(effectiveHoverSpeed);
        } else {
          shaderMount.current?.setSpeed?.(effectiveDefaultSpeed);
        }
      }, 300);
      timersRef.current.push(speedTimer);
    }

    if (enableRipple && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
      const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
      const ripple = { x, y, id: rippleId.current++ };

      setRipples((prev) => [...prev, ripple]);
      const rippleTimer = window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
      }, 600);
      timersRef.current.push(rippleTimer);
    }

    onClick?.();
  };

  const radiusPx = `${borderRadius}px`;
  const innerBg = innerBgColor || 'linear-gradient(180deg, #202020 0%, #000000 100%)';

  return (
    <div className={`relative inline-block ${className}`} style={{ opacity }}>
      <div
        style={{
          perspective: '1000px',
          perspectiveOrigin: '50% 50%',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: `${dimensions.width}px`,
            height: `${dimensions.height}px`,
            transformStyle: 'preserve-3d',
            transition:
              'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease',
            transform: 'none',
          }}
        >
          {/* Layer 3: Text / Icon */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transformStyle: 'preserve-3d',
              transition:
                'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, gap 0.4s ease',
              transform: 'translateZ(20px)',
              zIndex: 30,
              pointerEvents: 'none',
            }}
          >
            {viewMode === 'icon' && (
              <Sparkles
                size={16}
                style={{
                  color: textColor,
                  filter: 'drop-shadow(0px 1px 2px rgba(0, 0, 0, 0.5))',
                  transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  transform: 'scale(1)',
                }}
              />
            )}
            {viewMode === 'text' && (
              <span
                style={{
                  fontSize: `${fontSize}px`,
                  color: textColor,
                  fontWeight,
                  letterSpacing: '0.04em',
                  textShadow: '0px 1px 4px rgba(0, 0, 0, 0.85)',
                  transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  transform: 'scale(1)',
                  whiteSpace: 'nowrap',
                }}
              >
                {label}
              </span>
            )}
          </div>

          {/* Layer 2: Inner Black Gradient Surface */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transformStyle: 'preserve-3d',
              transition:
                'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease',
              transform: `translateZ(10px) ${isPressed ? 'translateY(1px) scale(0.98)' : 'translateY(0) scale(1)'}`,
              zIndex: 20,
            }}
          >
            <div
              style={{
                width: `${dimensions.innerWidth}px`,
                height: `${dimensions.innerHeight}px`,
                margin: `${borderThickness}px`,
                borderRadius: radiusPx,
                background: innerBg,
                boxShadow: isPressed
                  ? 'inset 0px 2px 4px rgba(0, 0, 0, 0.4), inset 0px 1px 2px rgba(0, 0, 0, 0.3)'
                  : 'none',
                transition:
                  'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            />
          </div>

          {/* Layer 1: Liquid Metal Shader Border */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transformStyle: 'preserve-3d',
              transition:
                'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease',
              transform: `translateZ(0px) ${isPressed ? 'translateY(1px) scale(0.98)' : 'translateY(0) scale(1)'}`,
              zIndex: 10,
            }}
          >
            <div
              style={{
                height: `${dimensions.height}px`,
                width: `${dimensions.width}px`,
                borderRadius: radiusPx,
                boxShadow:
                  shadowIntensity <= 0
                    ? 'none'
                    : isPressed
                      ? '0px 0px 0px 1px rgba(0, 0, 0, 0.5), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)'
                      : isHovered
                        ? '0px 0px 0px 1px rgba(0, 0, 0, 0.4), 0px 12px 6px 0px rgba(0, 0, 0, 0.05), 0px 8px 5px 0px rgba(0, 0, 0, 0.1), 0px 4px 4px 0px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.2)'
                        : '0px 0px 0px 1px rgba(0, 0, 0, 0.3), 0px 36px 14px 0px rgba(0, 0, 0, 0.02), 0px 20px 12px 0px rgba(0, 0, 0, 0.08), 0px 9px 9px 0px rgba(0, 0, 0, 0.12), 0px 2px 5px 0px rgba(0, 0, 0, 0.15)',
                transition:
                  'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                background: webglFailed
                  ? 'linear-gradient(135deg, #f3f4f6 0%, #9ca3af 30%, #e5e7eb 55%, #4b5563 85%, #d1d5db 100%)'
                  : 'rgb(0 0 0 / 0)',
              }}
            >
              <div
                ref={shaderRef}
                className="shader-container-exploded"
                style={{
                  borderRadius: radiusPx,
                  overflow: 'hidden',
                  position: 'relative',
                  width: `${dimensions.shaderWidth}px`,
                  maxWidth: `${dimensions.shaderWidth}px`,
                  height: `${dimensions.shaderHeight}px`,
                  transition: 'width 0.4s ease, height 0.4s ease',
                }}
              />
            </div>
          </div>

          {/* Layer 4: Interactive Button Overlay */}
          <button
            ref={buttonRef}
            type="button"
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDown={() => setIsPressed(true)}
            onMouseUp={() => setIsPressed(false)}
            onFocus={handleMouseEnter}
            onBlur={handleMouseLeave}
            className="focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black/40"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              outline: 'none',
              zIndex: 40,
              transformStyle: 'preserve-3d',
              transform: 'translateZ(25px)',
              transition:
                'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease',
              overflow: 'hidden',
              borderRadius: radiusPx,
            }}
            aria-label={ariaLabel || label}
          >
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                style={{
                  position: 'absolute',
                  left: `${ripple.x}px`,
                  top: `${ripple.y}px`,
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 70%)',
                  pointerEvents: 'none',
                  animation: 'ripple-animation 0.6s ease-out',
                }}
              />
            ))}
          </button>
        </div>
      </div>
    </div>
  );
}
