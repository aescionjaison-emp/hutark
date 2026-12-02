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

interface ProductRobotPurchaseSectionProps {
  product: ProductData;
  onCustomPurchase?: () => void;
}

export default function ProductRobotPurchaseSection({
  product,
  onCustomPurchase,
}: ProductRobotPurchaseSectionProps) {
  // If admin toggled off the buy section for this robot, do not render
  if (product.buySectionEnabled === false) {
    return null;
  }

  const [isModalOpen, setIsModalOpen] = useState(false);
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
  const posX = typeof product.buyButtonPosX === 'number' ? product.buyButtonPosX : 40.0;
  const posY = typeof product.buyButtonPosY === 'number' ? product.buyButtonPosY : 80.2;
  const buttonScale = typeof product.buyButtonScale === 'number' ? product.buyButtonScale : 1.0;
  const isButtonVisible = product.buyButtonVisible !== false;
  const bgImage = product.buySectionImage || "/images/products/robot_buy_me_palm_rings_1920x1080.jpg";
  const bgZoom = typeof product.buySectionBgZoom === 'number' ? product.buySectionBgZoom : 1.0;
  const bgPosY = typeof product.buySectionBgPosY === 'number' ? product.buySectionBgPosY : 50;
  const buttonText = product.buyButtonText && product.buyButtonText.trim() !== '' 
    ? product.buyButtonText.trim() 
    : 'BUY ME';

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
    if (onCustomPurchase) {
      onCustomPurchase();
    } else {
      setIsModalOpen(true);
    }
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
        className="product-robot-section relative w-full w-screen h-screen min-h-screen min-h-[100vh] min-h-[100svh] overflow-hidden m-0 p-0 select-none bg-[#e8e8ea]"
        style={{
          width: '100%',
          minHeight: '100vh',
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
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            width: 'max(100vw, calc(100vh * (16 / 9)))',
            height: 'max(100vh, calc(100vw * (9 / 16)))',
          }}
        >
          {/* Edge-to-Edge 1920x1080 Showroom Asset with dynamic zoom and alignment */}
          <div 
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
                className="absolute pointer-events-auto z-20"
                style={{
                  left: `${posX}%`,
                  top: `${posY}%`,
                  width: '14.5%',
                  minWidth: '175px',
                  maxWidth: '280px',
                  transform: `translate(-50%, -50%) scale(${buttonScale})`,
                  transformOrigin: 'center center',
                  transition: 'left 0.2s ease, top 0.2s ease, transform 0.2s ease',
                }}
              >
                {/* Floating Animation Wrapper */}
                <motion.div
                  animate={{
                    y: isHovered ? -5 : [0, -2, 0],
                    scale: isHovered ? 1.05 : 1,
                  }}
                  transition={{
                    y: isHovered 
                      ? { duration: 0.2, ease: 'easeOut' }
                      : { repeat: Infinity, duration: 4.0, ease: 'easeInOut' },
                    scale: { duration: 0.2, ease: 'easeOut' }
                  }}
                  className="relative w-full flex items-center justify-center"
                >
                  {/* Subtle Frosted Glass Halo beneath capsule */}
                  <div 
                    className={`absolute -bottom-3 left-1/2 -translate-x-1/2 w-[86%] h-4 rounded-[100%] bg-gradient-to-r from-transparent via-white/75 to-transparent blur-[5px] pointer-events-none transition-all duration-300 ${
                      isHovered ? 'opacity-95 scale-110' : 'opacity-65 animate-pulse'
                    }`}
                    style={{
                      boxShadow: isHovered 
                        ? '0 0 28px rgba(255, 255, 255, 0.75), 0 0 46px rgba(186, 220, 255, 0.45)' 
                        : '0 0 16px rgba(255, 255, 255, 0.4)'
                    }}
                  />

                  {/* iOS Liquid Glass Capsule Button */}
                  <button
                    type="button"
                    onClick={handleButtonClick}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                    onFocus={() => setIsHovered(true)}
                    onBlur={() => setIsHovered(false)}
                    aria-label={`Buy ${product.name} Now`}
                    className="group relative w-full aspect-[3.25/1] rounded-full border border-white/60 hover:border-white/85 text-white font-semibold tracking-[0.2em] uppercase flex items-center justify-center transition-all duration-300 active:scale-[0.97] cursor-pointer overflow-hidden focus:outline-none focus:ring-4 focus:ring-white/40"
                    style={{
                      background: isHovered
                        ? 'linear-gradient(165deg, rgba(255, 255, 255, 0.42) 0%, rgba(226, 238, 255, 0.2) 42%, rgba(16, 22, 36, 0.34) 100%)'
                        : 'linear-gradient(165deg, rgba(255, 255, 255, 0.32) 0%, rgba(220, 234, 255, 0.14) 42%, rgba(14, 18, 28, 0.36) 100%)',
                      backdropFilter: 'blur(22px) saturate(185%)',
                      WebkitBackdropFilter: 'blur(22px) saturate(185%)',
                      boxShadow: isHovered
                        ? '0 18px 42px -8px rgba(0, 0, 0, 0.42), 0 0 32px rgba(255, 255, 255, 0.42), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.9), inset 0 -1.5px 3px rgba(255, 255, 255, 0.34), inset 1px 0 2px rgba(255, 255, 255, 0.35), inset -1px 0 2px rgba(255, 255, 255, 0.35)'
                        : '0 12px 32px -6px rgba(0, 0, 0, 0.34), 0 0 18px rgba(255, 255, 255, 0.24), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.78), inset 0 -1.5px 2.5px rgba(255, 255, 255, 0.24), inset 1px 0 2px rgba(255, 255, 255, 0.25), inset -1px 0 2px rgba(255, 255, 255, 0.25)',
                    }}
                  >
                    {/* Top Specular Glass Meniscus Reflection */}
                    <div className="absolute top-[2px] inset-x-[4px] h-[46%] bg-gradient-to-b from-white/50 via-white/15 to-transparent rounded-t-full pointer-events-none" />

                    {/* Inner Crisp Liquid-Glass Rim */}
                    <div className="absolute inset-[1px] rounded-full border border-white/25 pointer-events-none" />

                    {/* Subtle Bottom Caustic Light Edge */}
                    <div className="absolute bottom-[2px] inset-x-5 h-[1px] bg-gradient-to-r from-transparent via-white/75 to-transparent pointer-events-none" />

                    {/* Button Typography: Crisp White "BUY ME" with soft contrast shadow */}
                    <span className="relative z-10 text-sm sm:text-base md:text-lg lg:text-xl font-bold text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)] tracking-[0.18em] transition-transform duration-200 group-hover:scale-105 flex items-center justify-center space-x-1.5 px-3">
                      <span>{buttonText}</span>
                    </span>

                    {/* Hover Glass Sheen Sweep Animation */}
                    <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
                  </button>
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
                      <span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
                        {product.series}
                      </span>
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
