'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  CheckCircle2, 
  Mail, 
  Phone, 
  Building2, 
  User, 
  PackageCheck
} from 'lucide-react';
import { ProductData } from '../../types';
import { inquiryStore } from '../../services/inquiryStore';
import { LiquidMetalButton } from '../ui/liquid-metal-button';

interface ProductRobotPurchaseSectionProps {
  product: ProductData;
  onCustomPurchase?: () => void;
  externalOpenSignal?: number;
}

export default function ProductRobotPurchaseSection({
  product,
  onCustomPurchase,
  externalOpenSignal = 0,
}: ProductRobotPurchaseSectionProps) {
  // If admin toggled off the buy section for this robot, do not render
  if (product.buySectionEnabled === false) {
    return null;
  }

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (externalOpenSignal > 0) {
      setIsModalOpen(true);
    }
  }, [externalOpenSignal]);
  const [isHovered, setIsHovered] = useState(false);
  const [deploymentType, setDeploymentType] = useState<'pilot' | 'fleet' | 'research'>('pilot');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    notes: '',
  });

  // Dynamic admin-customized parameters with robust defaults
  const btnCfg = product.buyButtonConfig;
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  useEffect(() => {
    const updateViewport = () => {
      if (window.innerWidth < 640) setViewport('mobile');
      else if (window.innerWidth < 1024) setViewport('tablet');
      else setViewport('desktop');
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const basePosX = typeof product.buyButtonPosX === 'number' ? product.buyButtonPosX : 40.0;
  const basePosY = typeof product.buyButtonPosY === 'number' ? product.buyButtonPosY : 80.2;
  const posX =
    viewport === 'mobile' && typeof btnCfg?.mobilePosX === 'number'
      ? btnCfg.mobilePosX
      : viewport === 'mobile'
      ? 35.5
      : viewport === 'tablet' && typeof btnCfg?.tabletPosX === 'number'
      ? btnCfg.tabletPosX
      : viewport === 'tablet'
      ? 38.0
      : basePosX;
  const posY =
    viewport === 'mobile' && typeof btnCfg?.mobilePosY === 'number'
      ? btnCfg.mobilePosY
      : viewport === 'mobile'
      ? 81.5
      : viewport === 'tablet' && typeof btnCfg?.tabletPosY === 'number'
      ? btnCfg.tabletPosY
      : viewport === 'tablet'
      ? 80.8
      : basePosY;

  const buttonScale = typeof product.buyButtonScale === 'number' ? product.buyButtonScale : 1.0;
  const responsiveButtonScale =
    viewport === 'mobile'
      ? buttonScale * 0.64
      : viewport === 'tablet'
        ? buttonScale * 0.84
        : buttonScale;
  const isButtonVisible = product.buyButtonVisible !== false;
  const bgImage = product.buySectionImage || "/images/products/robot_buy_me_palm_rings_1920x1080.jpg";
  const bgZoom = typeof product.buySectionBgZoom === 'number' ? product.buySectionBgZoom : 1.0;
  const bgPosY = typeof product.buySectionBgPosY === 'number' ? product.buySectionBgPosY : 50;
  const buttonText =
    btnCfg?.label && btnCfg.label.trim() !== ''
      ? btnCfg.label.trim()
      : product.buyButtonText && product.buyButtonText.trim() !== ''
      ? product.buyButtonText.trim()
      : 'Buy Now';

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isModalOpen) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const handleButtonClick = () => {
    if (isModalOpen) return;
    if (onCustomPurchase) {
      onCustomPurchase();
      return;
    }

    const action = btnCfg?.purchaseAction || 'modal';
    const targetUrl = btnCfg?.purchaseUrl?.trim();

    if (action === 'url' && targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (action === 'whatsapp') {
      const waUrl =
        targetUrl ||
        `https://wa.me/?text=${encodeURIComponent(`Hi HUTARK team, I would like to buy ${product.name}.`)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (action === 'contact') {
      window.location.href = targetUrl || '/contact';
      return;
    }

    setIsModalOpen(true);
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);

    try {
      await inquiryStore.saveInquiry({
        type: 'buy_me_order',
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        productName: product.name,
        productId: product.id,
        deploymentTier:
          deploymentType === 'pilot'
            ? 'Evaluation Unit (Fast Dispatch)'
            : deploymentType === 'fleet'
            ? 'Commercial Fleet (5-50 units)'
            : 'R&D / Academic Grant',
        message: formData.notes || `Direct enterprise order inquiry for ${product.name}`,
        status: 'new',
      });
    } catch (err) {
      console.error('Failed to save order to inquiry store:', err);
    }

    setTimeout(() => {
      setTimeout(() => {
        setIsModalOpen(false);
        setFormSubmitted(false);
        setFormData({ name: '', company: '', email: '', phone: '', notes: '' });
      }, 2500);
    }, 500);
  };

  const scrollToContact = () => {
    setIsModalOpen(false);
    const target = document.getElementById('contact-section');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* =========================================================================
          FULL-SCREEN CINEMATIC ROBOT BUY ME SECTION
          True 100vw x 100vh edge-to-edge showroom environment with ZERO margins
          ========================================================================= */}
      <section
        id="robot-buy-section"
        aria-label={`Purchase ${product.name}`}
        className="product-robot-section relative w-full h-[64svh] min-h-[420px] sm:h-[78svh] lg:h-screen lg:min-h-[100svh] overflow-hidden m-0 p-0 select-none bg-[#e8e8ea]"
        style={{
          width: '100%',
          background: 'linear-gradient(135deg, #ffffff 0%, #e9e9eb 55%, #c9c9ce 100%)',
        }}
      >
        {/* Soft cinematic studio illumination & radial ambient lighting */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[1400px] h-[90vh] max-h-[1000px] bg-gradient-to-tr from-white/90 via-white/40 to-transparent rounded-full blur-[130px] pointer-events-none" />

        {/* Ambient floor shadow blend */}
        <div className="absolute bottom-0 inset-x-0 h-44 bg-gradient-to-t from-[#c5c6ca]/50 via-transparent to-transparent pointer-events-none" />

        {/* =========================================================================
            TRUE 16:9 EDGE-TO-EDGE FULLSCREEN STAGE WRAPPER
            Uses CSS max(100vw, 100vh * 16/9) to fill 100% of the screen without borders,
            while keeping the 1920x1080 coordinate system locked with 0.00px deviation.
            ========================================================================= */}
        <div
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            left:
              viewport === 'mobile'
                ? '55%'
                : viewport === 'tablet'
                  ? '52%'
                  : '50%',
            width:
              viewport === 'mobile' || viewport === 'tablet'
                ? 'max(100vw, calc(100% * (16 / 9)))'
                : 'max(100vw, calc(100vh * (16 / 9)))',
            height:
              viewport === 'mobile' || viewport === 'tablet'
                ? 'max(100%, calc(100vw * (9 / 16)))'
                : 'max(100vh, calc(100vw * (9 / 16)))',
          }}
        >
          {/* Edge-to-Edge 1920x1080 Showroom Asset with dynamic zoom and alignment */}
          <div 
            data-hutark-id="buy-me-robot-stage"
            data-hutark-label="Robot Hand & Palm"
            className="relative w-full h-full overflow-hidden"
            style={{
              transform: `scale(${bgZoom})`,
              transformOrigin: `50% ${bgPosY}%`,
              transition: 'transform 0.3s ease',
            }}
          >
            <Image
              src={bgImage}
              alt={`${product.name} - Buy Me`}
              fill
              priority
              sizes="100vw"
              style={{
                objectFit: 'cover',
                objectPosition: `50% ${bgPosY}%`,
              }}
              className="pointer-events-none select-none"
            />

            {/* =====================================================================
                REAL "BUY ME" CAPSULE BUTTON NESTLED ON HAND
                Positioned directly on the robot's open palm & glowing holographic rings
                Center: X = posX %, Y = posY % (Default: 40.00%, 80.20%)
                ===================================================================== */}
            {isButtonVisible && (
              <div
                data-hutark-id="buy-me-button-wrapper"
                data-hutark-label="Buy Now Button"
                className="absolute pointer-events-auto flex items-center justify-center"
                style={{
                  left: `${posX}%`,
                  top: `${posY}%`,
                  zIndex: btnCfg?.zIndex ?? 20,
                  transform: `translate(-50%, -50%) scale(${responsiveButtonScale})`,
                  transformOrigin: 'center center',
                  transition: 'left 0.2s ease, top 0.2s ease, transform 0.2s ease',
                }}
              >
                {/* Floating Animation Wrapper */}
                <motion.div
                  animate={{
                    y: isHovered ? -4 : [0, -2, 0],
                  }}
                  transition={{
                    y: isHovered
                      ? { duration: 0.2, ease: 'easeOut' }
                      : { repeat: Infinity, duration: 4.0, ease: 'easeInOut' },
                  }}
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                  className="relative flex items-center justify-center"
                >
                  {/* Golden Palm Energy Halo beneath Liquid Metal button */}
                  <div
                    className={`absolute -bottom-3 left-1/2 -translate-x-1/2 w-[92%] h-4 rounded-[100%] bg-gradient-to-r from-transparent via-[#fff1dc] to-transparent blur-[4px] pointer-events-none transition-all duration-300 ${
                      isHovered ? 'opacity-100 scale-110' : 'opacity-80 animate-pulse'
                    }`}
                    style={{
                      boxShadow: isHovered
                        ? '0 0 28px rgba(255, 230, 180, 0.9), 0 0 46px rgba(255, 255, 255, 0.7)'
                        : '0 0 18px rgba(255, 220, 175, 0.6)',
                    }}
                  />

                  <LiquidMetalButton
                    label={buttonText}
                    viewMode="text"
                    onClick={handleButtonClick}
                    ariaLabel={`Buy ${product.name} Now`}
                    width={btnCfg?.width}
                    height={btnCfg?.height}
                    borderRadius={btnCfg?.borderRadius}
                    borderThickness={btnCfg?.borderThickness}
                    fontSize={btnCfg?.fontSize}
                    fontWeight={btnCfg?.fontWeight}
                    textColor={btnCfg?.textColor}
                    innerBgColor={btnCfg?.innerBgColor}
                    defaultSpeed={btnCfg?.defaultSpeed}
                    hoverSpeed={btnCfg?.hoverSpeed}
                    enableRipple={btnCfg?.enableRipple}
                    enableHover={btnCfg?.enableHover}
                    opacity={btnCfg?.opacity}
                    shadowIntensity={btnCfg?.shadowIntensity}
                    shaderConfig={
                      btnCfg
                        ? {
                            u_repetition: btnCfg.shaderRepetition,
                            u_softness: btnCfg.shaderSoftness,
                            u_shiftRed: btnCfg.shaderShiftRed,
                            u_shiftBlue: btnCfg.shaderShiftBlue,
                            u_distortion: btnCfg.shaderDistortion,
                            u_contour: btnCfg.shaderContour,
                            u_angle: btnCfg.shaderAngle,
                            u_scale: btnCfg.shaderScale,
                          }
                        : undefined
                    }
                  />
                </motion.div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================================
          CLEAN, WHITE, PROFESSIONAL ENTERPRISE PURCHASE MODAL
          Direct purchase workflow for the currently viewed robot
          ========================================================================= */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            />

            {/* Modal Dialog Card: Wide Rectangular Modern Enterprise Layout */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="relative w-full max-w-5xl bg-white border border-gray-200/80 rounded-2xl shadow-2xl text-gray-900 z-10 overflow-hidden my-auto"
            >
              {/* Close Button */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-5 right-5 z-20 p-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>

              {formSubmitted ? (
                /* Success State */
                <div className="text-center py-16 px-8 space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 tracking-tight">
                    Order Request Received
                  </h3>
                  <p className="text-base text-gray-600 max-w-lg mx-auto leading-relaxed">
                    Thank you for choosing <strong className="text-gray-900">{product.name}</strong>. Our team will reach out within 24 hours with pricing, delivery timeline, and next steps.
                  </p>
                  <div className="pt-3">
                    <span className="text-sm text-gray-600 font-mono bg-gray-100 px-4 py-1.5 rounded-lg border border-gray-200">
                      Reference: HTK-{product.id}-{Date.now().toString().slice(-6)}
                    </span>
                  </div>
                </div>
              ) : (
                /* Wide Rectangular Two-Column Purchase Form */
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Left Dark Showcase Column */}
                  <div className="lg:col-span-5 bg-gradient-to-br from-[#0b101b] via-[#111827] to-[#0a0f1a] text-white p-7 sm:p-9 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <h3 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                        Order {product.name}
                      </h3>
                      <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                        Pick your order option and fill in your details. Our team will reply within 24 hours.
                      </p>
                    </div>

                    {product.heroImg && (
                      <div className="relative h-48 sm:h-56 w-full rounded-xl bg-white/[0.04] border border-white/10 overflow-hidden p-4">
                        <Image
                          src={product.heroImg}
                          alt={product.name}
                          fill
                          sizes="(max-width: 1024px) 100vw, 400px"
                          className="object-contain p-3"
                        />
                      </div>
                    )}

                    <ul className="space-y-2.5 text-sm text-gray-300">
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-blue-400 flex-shrink-0" />
                        <span>Direct factory pricing &amp; fast shipping</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-blue-400 flex-shrink-0" />
                        <span>Full SDK, setup guide &amp; enterprise warranty</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-blue-400 flex-shrink-0" />
                        <span>Dedicated engineering support</span>
                      </li>
                    </ul>
                  </div>

                  {/* Right Form Column */}
                  <div className="lg:col-span-7 p-7 sm:p-9 space-y-6 bg-white">
                    <div>
                      <div className="text-sm font-bold text-gray-800 mb-3">
                        1. Choose Order Type
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          {
                            id: 'pilot',
                            title: 'Single Unit',
                            badge: 'Fast Dispatch',
                            desc: '1 robot kit with SDK & quick delivery.',
                          },
                          {
                            id: 'fleet',
                            title: 'Business Fleet',
                            badge: '5–50 Units',
                            desc: 'Volume order with priority support.',
                          },
                          {
                            id: 'research',
                            title: 'Research & Lab',
                            badge: 'Academic',
                            desc: 'Built for universities & AI labs.',
                          },
                        ].map((tier) => {
                          const isSelected = deploymentType === tier.id;
                          return (
                            <button
                              key={tier.id}
                              type="button"
                              onClick={() => setDeploymentType(tier.id as any)}
                              className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-blue-50/70 border-2 border-[#0062c5] text-gray-900 shadow-sm'
                                  : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-100/70'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-gray-900">
                                  {tier.title}
                                </span>
                              </div>
                              <span
                                className={`inline-block mt-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                                  isSelected
                                    ? 'bg-blue-100 text-[#0062c5]'
                                    : 'bg-gray-200/80 text-gray-700'
                                }`}
                              >
                                {tier.badge}
                              </span>
                              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                                {tier.desc}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Inquiry Form */}
                    <form onSubmit={handleSubmitInquiry} className="space-y-4">
                      <div className="text-sm font-bold text-gray-800">
                        2. Your Contact Details
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                            Full Name *
                          </label>
                          <div className="relative">
                            <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              required
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              placeholder="Your full name"
                              className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                            Company / Organization *
                          </label>
                          <div className="relative">
                            <Building2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              required
                              value={formData.company}
                              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                              placeholder="Company name"
                              className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                            Work Email *
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="email"
                              required
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              placeholder="name@company.com"
                              className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                            Phone Number *
                          </label>
                          <div className="relative">
                            <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="tel"
                              required
                              value={formData.phone}
                              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                              placeholder="+1 (555) 000-0000"
                              className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                          Notes or Requirements (Optional)
                        </label>
                        <textarea
                          rows={2}
                          value={formData.notes}
                          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                          placeholder={`How do you plan to use ${product.name}?`}
                          className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all outline-none resize-none"
                        />
                      </div>

                      <div className="pt-2 flex items-center justify-end">
                        <button
                          type="submit"
                          className="w-full sm:w-auto bg-[#0062c5] hover:bg-blue-700 text-white font-bold px-8 py-3.5 rounded-xl text-sm sm:text-base flex items-center justify-center space-x-2 shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
                        >
                          <PackageCheck className="w-5 h-5" />
                          <span>Submit Order Inquiry</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
