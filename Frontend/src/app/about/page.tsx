'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  Compass,
  Send,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Award,
  Rocket,
  Users,
  Box,
  GraduationCap,
  Sparkles,
  ArrowRight,
  X,
  CheckCircle2,
  User,
  Mail,
  Phone,
  Link as LinkIcon,
} from 'lucide-react';
import { siteContentStore, FullSiteContent, OpenRole } from '../../services/siteContentStore';
import { inquiryStore } from '../../services/inquiryStore';
import ResumeDropzone, { ResumeFileValue } from '../../components/common/ResumeDropzone';

const VALUE_ICONS = [Sparkles, Rocket, Users, Box, GraduationCap];

const MILESTONE_FALLBACK_IMAGES = [
  '/uploads/images/20261029/208c523904a5188395bf9b50f0c94334.jpg',
  '/uploads/images/20261029/33d570751012965d2455b2f1c9a6d43d.jpg',
  '/uploads/images/20261029/55303dc4864d9d5c35f52263a4dd2e46.jpg',
  '/uploads/images/20261030/3b46c5afb682b2c6798d153344ad4cc3.jpg',
  '/uploads/images/20261029/8abd115118551853b3212bf47db783a0.jpg',
];

export default function AboutPage() {
  const [aboutData, setAboutData] = useState<FullSiteContent['about']>(
    () => siteContentStore.getSiteContent().about
  );
  const [activeValueIndex, setActiveValueIndex] = useState(0);
  const [activeNavId, setActiveNavId] = useState('who-we-are');
  const [expandedRoleId, setExpandedRoleId] = useState<string | null>(null);
  const [applyingRole, setApplyingRole] = useState<OpenRole | null>(null);
  const [appSubmitted, setAppSubmitted] = useState(false);
  const [appSubmitting, setAppSubmitting] = useState(false);
  const [appForm, setAppForm] = useState({
    name: '',
    email: '',
    phone: '',
    portfolioUrl: '',
    coverNote: '',
  });
  const [resumeFile, setResumeFile] = useState<ResumeFileValue | null>(null);

  useEffect(() => {
    setAboutData(siteContentStore.getSiteContent().about);
    const unsub = siteContentStore.subscribe((sc) => {
      setAboutData(sc.about);
    });
    return () => unsub();
  }, []);

  const visibility = useMemo(
    () => ({
      whoWeAre: aboutData.sectionVisibility?.whoWeAre !== false,
      missionVision: aboutData.sectionVisibility?.missionVision !== false,
      values: aboutData.sectionVisibility?.values !== false,
      milestones: aboutData.sectionVisibility?.milestones !== false,
      awards:
        aboutData.sectionVisibility?.awards === true &&
        (aboutData.awards?.filter((a) => a.visible !== false).length || 0) > 0,
    }),
    [aboutData]
  );

  const visibleValues = useMemo(
    () => (aboutData.coreValues || []).filter((v) => v.visible !== false),
    [aboutData.coreValues]
  );

  const visibleMilestones = useMemo(
    () => (aboutData.milestones || []).filter((m) => m.visible !== false),
    [aboutData.milestones]
  );

  const visibleAwards = useMemo(
    () => (aboutData.awards || []).filter((a) => a.visible !== false),
    [aboutData.awards]
  );

  // Group milestones chronologically by year ascending (left-to-right timeline)
  const milestoneYears = useMemo(() => {
    const yearSet = new Set<string>();
    visibleMilestones.forEach((m) => yearSet.add(m.year));
    return Array.from(yearSet).sort((a, b) => Number(a) - Number(b));
  }, [visibleMilestones]);

  const [selectedYear, setSelectedYear] = useState<string>(milestoneYears[0] || '2026');
  const [autoCycleReset, setAutoCycleReset] = useState(0);

  useEffect(() => {
    if (milestoneYears.length > 0 && !milestoneYears.includes(selectedYear)) {
      setSelectedYear(milestoneYears[0]);
    }
  }, [milestoneYears, selectedYear]);

  // Automatic 5-second one-by-one cycling through milestones
  useEffect(() => {
    if (milestoneYears.length <= 1) return;
    const timer = setInterval(() => {
      setSelectedYear((prev) => {
        const idx = milestoneYears.indexOf(prev);
        const nextIdx = (idx + 1) % milestoneYears.length;
        return milestoneYears[nextIdx];
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [milestoneYears, autoCycleReset]);

  // Scroll-driven one-by-one progression while Milestones is sticky-pinned
  useEffect(() => {
    if (milestoneYears.length <= 1) return;
    let lastScrollIdx = -1;
    const handleMilestoneScroll = () => {
      const el = document.getElementById('milestones');
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const pinTop = 120;
      const scrollableDistance = el.offsetHeight - (window.innerHeight - pinTop);
      if (scrollableDistance <= 0) return;

      // Active while the section is pinned (rect.top <= pinTop && rect.bottom >= window.innerHeight)
      if (rect.top <= pinTop + 40 && rect.bottom >= window.innerHeight - 40) {
        const scrolled = Math.max(0, pinTop - rect.top);
        const rawProgress = Math.max(0, Math.min(0.9999, scrolled / scrollableDistance));
        const targetIdx = Math.min(
          milestoneYears.length - 1,
          Math.floor(rawProgress * milestoneYears.length)
        );
        if (targetIdx !== lastScrollIdx) {
          lastScrollIdx = targetIdx;
          setSelectedYear(milestoneYears[targetIdx]);
          setAutoCycleReset((c) => c + 1);
        }
      }
    };
    window.addEventListener('scroll', handleMilestoneScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleMilestoneScroll);
  }, [milestoneYears]);

  const activeYearEvents = useMemo(
    () => visibleMilestones.filter((m) => m.year === selectedYear),
    [visibleMilestones, selectedYear]
  );

  const navItems = useMemo(() => {
    const items: { id: string; label: string }[] = [];
    if (visibility.whoWeAre) items.push({ id: 'who-we-are', label: aboutData.whoWeAreHeading || 'Who We Are' });
    if (visibility.missionVision) items.push({ id: 'mission-vision', label: 'Mission & Vision' });
    if (visibility.values) items.push({ id: 'our-values', label: aboutData.valuesHeading || 'Our Values' });
    if (visibility.milestones) items.push({ id: 'milestones', label: aboutData.milestonesHeading || 'Milestones' });
    items.push({ id: 'our-team', label: 'Our Team' });
    items.push({ id: 'leadership', label: 'Leadership' });
    if (aboutData.openRoles && aboutData.openRoles.length > 0) {
      items.push({ id: 'careers', label: 'Opening Roles' });
    }
    if (visibility.awards) items.push({ id: 'awards', label: aboutData.awardsHeading || 'Awards & Honors' });
    return items;
  }, [visibility, aboutData]);

  // Track active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY + 220;
      for (let i = navItems.length - 1; i >= 0; i--) {
        const el = document.getElementById(navItems[i].id);
        if (el && el.offsetTop <= scrollY) {
          setActiveNavId(navItems[i].id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [navItems]);

  const horizontalTrackRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: storyScrollProgress } = useScroll({
    target: horizontalTrackRef,
    offset: ['start start', 'end end'],
  });

  const horizontalPanelIds = useMemo(() => {
    const ids: string[] = [];
    if (visibility.whoWeAre) ids.push('who-we-are');
    if (visibility.missionVision) ids.push('mission-vision');
    if (visibility.values && visibleValues.length > 0) ids.push('our-values');
    return ids;
  }, [visibility.whoWeAre, visibility.missionVision, visibility.values, visibleValues.length]);

  const horizontalX = useTransform(
    storyScrollProgress,
    [0, 1],
    ['0vw', `-${Math.max(0, horizontalPanelIds.length - 1) * 100}vw`]
  );

  const scrollToSection = (id: string) => {
    const hIdx = horizontalPanelIds.indexOf(id);
    if (
      hIdx !== -1 &&
      typeof window !== 'undefined' &&
      window.innerWidth >= 1024 &&
      horizontalTrackRef.current
    ) {
      const trackTop =
        horizontalTrackRef.current.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(
        0,
        horizontalTrackRef.current.offsetHeight - window.innerHeight
      );
      const ratio =
        horizontalPanelIds.length > 1
          ? hIdx / (horizontalPanelIds.length - 1)
          : 0;
      window.scrollTo({
        top: trackTop + ratio * maxScroll - 80,
        behavior: 'smooth',
      });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleYearStep = (dir: -1 | 1) => {
    if (milestoneYears.length === 0) return;
    const idx = milestoneYears.indexOf(selectedYear);
    const nextIdx = (idx + dir + milestoneYears.length) % milestoneYears.length;
    setSelectedYear(milestoneYears[nextIdx]);
    setAutoCycleReset((c) => c + 1);
  };

  return (
    <div className="bg-[#060d18] text-white min-h-screen selection:bg-[#0066cc] selection:text-white">
      {/* =========================================================================
          01. ABOUT HERO (.about-abnner — 100vh symmetric dark architectural backdrop)
          ========================================================================= */}
      <section
        className="relative w-full h-[100svh] min-h-[650px] flex items-center justify-center overflow-hidden bg-[#060d18]"
        aria-label="About HUTARK Hero"
      >
        <div className="absolute inset-0 z-0">
          <Image
            src={aboutData.heroImg || '/uploads/images/products/a3_cinematic_dark.jpg'}
            alt={aboutData.heroTitle || 'About HUTARK'}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-45"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(16,34,62,0.45) 0%, rgba(6,13,24,0.88) 72%, #060d18 100%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="text-[clamp(26px,2.5vw,48px)] font-bold uppercase tracking-[0.04em] leading-[1.3] text-white"
          >
            {aboutData.heroTitle || 'CREATE UNLIMITED PRODUCTIVITY VIA INTELLIGENT MACHINES'}
          </motion.h1>
        </div>

        {/* Bottom-Center Double Chevron Scroll Cue */}
        <button
          type="button"
          onClick={() => scrollToSection(navItems[0]?.id || 'who-we-are')}
          aria-label="Scroll to Who We Are"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 text-white/70 hover:text-white transition-colors animate-bounce cursor-pointer"
        >
          <div className="flex flex-col items-center -space-y-2.5">
            <ChevronDown className="w-6 h-6" />
            <ChevronDown className="w-6 h-6" />
          </div>
        </button>
      </section>

      {/* =========================================================================
          STICKY INTERNAL SECTION NAVIGATION BAR
          ========================================================================= */}
      {navItems.length > 0 && (
        <nav
          aria-label="About section navigation"
          className="sticky top-[72px] z-30 bg-[#060d18]/90 backdrop-blur-md border-y border-white/10"
        >
          <div className="max-w-[1400px] mx-auto px-6 flex items-center justify-center gap-6 sm:gap-12 overflow-x-auto no-scrollbar h-12">
            {navItems.map((item) => {
              const isActive = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`relative h-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isActive ? 'text-white' : 'text-white/55 hover:text-white/90'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[#0066cc]" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* =========================================================================
          02-04. WHO WE ARE -> MISSION & VISION -> OUR VALUES
          Desktop: Sticky Horizontal Scroll Track (Left-to-Right while scrolling)
          ========================================================================= */}
      {horizontalPanelIds.length > 0 && (
        <div
          ref={horizontalTrackRef}
          className="hidden lg:block relative w-full bg-[#060d18] overflow-x-clip"
          style={{ height: `${Math.max(1, horizontalPanelIds.length) * 100}vh` }}
        >
          <div className="sticky top-[120px] h-[calc(100vh-120px)] w-full overflow-hidden flex items-center bg-[#060d18]">
            <motion.div
              style={{ x: horizontalX }}
              className="flex h-full items-center"
            >
              {/* PANEL 1: WHO WE ARE */}
              {visibility.whoWeAre && (
                <section
                  id="who-we-are"
                  className="relative w-screen shrink-0 h-full flex items-center overflow-hidden bg-[#060d18]"
                >
                  <div className="absolute inset-0 z-0 pointer-events-none">
                    <div
                      className="absolute -bottom-1/3 right-[-10%] w-[110%] h-[90%] rounded-full opacity-35 blur-3xl"
                      style={{
                        background:
                          'radial-gradient(ellipse at center, rgba(24,119,242,0.35) 0%, rgba(11,55,115,0.2) 45%, transparent 75%)',
                      }}
                    />
                  </div>
                  <div className="relative z-10 max-w-[1400px] w-full mx-auto px-12 flex">
                    <div className="flex flex-col items-center mr-16 pt-1 select-none">
                      <div className="w-[1px] h-14 bg-white/15 mb-4" />
                      <span
                        className="text-[11px] font-semibold tracking-[0.28em] text-[#1890ff] uppercase"
                        style={{ writingMode: 'vertical-rl' }}
                      >
                        WHO WE ARE
                      </span>
                      <div className="w-[1px] flex-1 bg-white/10 mt-4" />
                    </div>
                    <div className="flex-1 max-w-[820px]">
                      <div className="inline-block mb-10">
                        <h2 className="text-[clamp(28px,2.3vw,44px)] font-bold text-white leading-tight">
                          {aboutData.whoWeAreHeading || 'Who We Are'}
                        </h2>
                        <div className="h-[5px] w-3/4 bg-[#0066cc] mt-1.5" />
                      </div>
                      <p className="text-[17px] text-white/80 leading-[1.85] font-normal">
                        {aboutData.whoWeAreText || aboutData.heroDesc}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* PANEL 2: MISSION & VISION */}
              {visibility.missionVision && (
                <section
                  id="mission-vision"
                  className="relative w-screen shrink-0 h-full flex items-center overflow-hidden bg-[#060d18]"
                >
                  <div className="relative z-10 max-w-[1400px] w-full mx-auto px-12 flex">
                    <div className="flex flex-col items-center mr-16 pt-1 select-none">
                      <div className="w-[1px] h-14 bg-white/15 mb-4" />
                      <span
                        className="text-[11px] font-semibold tracking-[0.28em] text-[#1890ff] uppercase"
                        style={{ writingMode: 'vertical-rl' }}
                      >
                        MISSION &amp; VISION
                      </span>
                      <div className="w-[1px] flex-1 bg-white/10 mt-4" />
                    </div>
                    <div className="flex-1">
                      <div className="inline-block mb-12">
                        <h2 className="text-[clamp(28px,2.3vw,44px)] font-bold text-white leading-tight">
                          Mission &amp; Vision
                        </h2>
                        <div className="h-[5px] w-3/4 bg-[#0066cc] mt-1.5" />
                      </div>
                      <div className="grid grid-cols-2 gap-12">
                        <div className="border border-white/15 rounded-[12px] bg-white/[0.02] hover:border-white/30 transition-colors px-8 py-14 min-h-[260px] flex flex-col items-center justify-center text-center">
                          <Compass className="w-10 h-10 text-white stroke-[1.4] mb-5" />
                          <h3 className="text-[26px] font-bold text-white mb-3">
                            {aboutData.missionTitle || 'Our Mission'}
                          </h3>
                          <p className="text-[15px] text-white/75 max-w-md leading-relaxed">
                            {aboutData.missionStatement ||
                              'Scale safe, capable, and economically accessible general-purpose embodied intelligence to every enterprise worldwide.'}
                          </p>
                        </div>
                        <div className="border border-white/15 rounded-[12px] bg-white/[0.02] hover:border-white/30 transition-colors px-8 py-14 min-h-[260px] flex flex-col items-center justify-center text-center">
                          <Send className="w-10 h-10 text-white stroke-[1.4] mb-5" />
                          <h3 className="text-[26px] font-bold text-white mb-3">
                            {aboutData.visionTitle || 'Our Vision'}
                          </h3>
                          <p className="text-[15px] text-white/75 max-w-md leading-relaxed">
                            {aboutData.visionStatement ||
                              'To build a global physical AI robotics ecosystem that liberates human labor and amplifies industrial productivity.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* PANEL 3: OUR VALUES */}
              {visibility.values && visibleValues.length > 0 && (
                <section
                  id="our-values"
                  className="relative w-screen shrink-0 h-full flex items-center overflow-hidden bg-[#060d18]"
                >
                  <div className="relative z-10 max-w-[1400px] w-full mx-auto px-12 flex">
                    <div className="flex flex-col items-center mr-16 pt-1 select-none">
                      <div className="w-[1px] h-14 bg-white/15 mb-4" />
                      <span
                        className="text-[11px] font-semibold tracking-[0.28em] text-[#1890ff] uppercase"
                        style={{ writingMode: 'vertical-rl' }}
                      >
                        OUR VALUES
                      </span>
                      <div className="w-[1px] flex-1 bg-white/10 mt-4" />
                    </div>
                    <div className="flex-1">
                      <div className="inline-block mb-10">
                        <h2 className="text-[clamp(28px,2.3vw,44px)] font-bold text-white leading-tight">
                          {aboutData.valuesHeading || 'Our Values'}
                        </h2>
                        <div className="h-[5px] w-3/4 bg-[#0066cc] mt-1.5" />
                      </div>
                      <div className="flex items-stretch gap-5 h-[400px]">
                        {visibleValues.map((val, idx) => {
                          const isActive = activeValueIndex === idx;
                          const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
                          const bullets =
                            val.statements && val.statements.length > 0
                              ? val.statements
                              : [val.desc];

                          return (
                            <div
                              key={idx}
                              onMouseEnter={() => setActiveValueIndex(idx)}
                              onClick={() => setActiveValueIndex(idx)}
                              className={`rounded-[12px] border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer overflow-hidden flex flex-col ${
                                isActive
                                  ? 'flex-[2.6] border-[#3b82f6]/50 p-9 justify-start text-left'
                                  : 'flex-1 border-white/15 bg-white/[0.02] hover:border-white/30 p-6 items-center justify-between text-center'
                              }`}
                              style={
                                isActive
                                  ? {
                                      background:
                                        'linear-gradient(180deg, rgba(14,38,76,0.88) 0%, rgba(16,68,140,0.94) 100%)',
                                    }
                                  : undefined
                              }
                            >
                              {isActive ? (
                                <div className="space-y-5">
                                  <h3 className="text-[22px] font-bold text-white">
                                    {val.title}
                                  </h3>
                                  <ul className="space-y-3 text-[14px] text-white/85 leading-relaxed">
                                    {bullets.map((line, bIdx) => (
                                      <li key={bIdx} className="flex items-start gap-2">
                                        <span className="text-white/60 mt-0.5">·</span>
                                        <span>{line}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ) : (
                                <>
                                  <div className="flex-1 flex items-center justify-center">
                                    <Icon className="w-9 h-9 text-white/90 stroke-[1.5]" />
                                  </div>
                                  <h3 className="text-[16px] font-medium text-white leading-snug pb-2">
                                    {val.title}
                                  </h3>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </motion.div>
          </div>
        </div>
      )}

      {/* Mobile / Tablet Vertical Fallback for 02-04 */}
      <div className="lg:hidden">
      {/* =========================================================================
          02. WHO WE ARE (.aboutTwo)
          ========================================================================= */}
      {visibility.whoWeAre && (
        <section
          id="who-we-are"
          className="relative w-full py-28 sm:py-40 lg:py-48 overflow-hidden bg-[#060d18]"
        >
          {/* Cosmic Horizon Backdrop */}
          <div className="absolute inset-0 z-0 pointer-events-none">
            <div
              className="absolute -bottom-1/3 right-[-10%] w-[110%] h-[90%] rounded-full opacity-35 blur-3xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(24,119,242,0.35) 0%, rgba(11,55,115,0.2) 45%, transparent 75%)',
              }}
            />
          </div>

          <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-12 flex">
            {/* Left Vertical Rail Label */}
            <div className="hidden md:flex flex-col items-center mr-12 lg:mr-16 pt-1 select-none">
              <div className="w-[1px] h-14 bg-white/15 mb-4" />
              <span
                className="text-[11px] font-semibold tracking-[0.28em] text-[#1890ff] uppercase"
                style={{ writingMode: 'vertical-rl' }}
              >
                WHO WE ARE
              </span>
              <div className="w-[1px] flex-1 bg-white/10 mt-4" />
            </div>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 max-w-[820px]"
            >
              <div className="inline-block mb-10">
                <h2 className="text-[clamp(28px,2.3vw,44px)] font-bold text-white leading-tight">
                  {aboutData.whoWeAreHeading || 'Who We Are'}
                </h2>
                <div className="h-[5px] w-3/4 bg-[#0066cc] mt-1.5" />
              </div>

              <p className="text-[15px] sm:text-[17px] text-white/80 leading-[1.85] font-normal">
                {aboutData.whoWeAreText || aboutData.heroDesc}
              </p>
            </motion.div>
          </div>
        </section>
      )}

      {/* =========================================================================
          03. MISSION & VISION (.aboutThree)
          ========================================================================= */}
      {visibility.missionVision && (
        <section
          id="mission-vision"
          className="relative w-full py-24 sm:py-36 overflow-hidden bg-[#060d18]"
        >
          <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-12 flex">
            {/* Left Vertical Rail Label */}
            <div className="hidden md:flex flex-col items-center mr-12 lg:mr-16 pt-1 select-none">
              <div className="w-[1px] h-14 bg-white/15 mb-4" />
              <span
                className="text-[11px] font-semibold tracking-[0.28em] text-[#1890ff] uppercase"
                style={{ writingMode: 'vertical-rl' }}
              >
                MISSION &amp; VISION
              </span>
              <div className="w-[1px] flex-1 bg-white/10 mt-4" />
            </div>

            <div className="flex-1">
              <div className="inline-block mb-12">
                <h2 className="text-[clamp(28px,2.3vw,44px)] font-bold text-white leading-tight">
                  Mission &amp; Vision
                </h2>
                <div className="h-[5px] w-3/4 bg-[#0066cc] mt-1.5" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                {/* Mission Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.65 }}
                  className="border border-white/15 rounded-[12px] bg-white/[0.02] hover:border-white/30 transition-colors px-8 py-14 min-h-[260px] flex flex-col items-center justify-center text-center"
                >
                  <Compass className="w-10 h-10 text-white stroke-[1.4] mb-5" />
                  <h3 className="text-[22px] sm:text-[26px] font-bold text-white mb-3">
                    {aboutData.missionTitle || 'Our Mission'}
                  </h3>
                  <p className="text-[15px] text-white/75 max-w-md leading-relaxed">
                    {aboutData.missionStatement ||
                      'Scale safe, capable, and economically accessible general-purpose embodied intelligence to every enterprise worldwide.'}
                  </p>
                </motion.div>

                {/* Vision Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.65, delay: 0.1 }}
                  className="border border-white/15 rounded-[12px] bg-white/[0.02] hover:border-white/30 transition-colors px-8 py-14 min-h-[260px] flex flex-col items-center justify-center text-center"
                >
                  <Send className="w-10 h-10 text-white stroke-[1.4] mb-5" />
                  <h3 className="text-[22px] sm:text-[26px] font-bold text-white mb-3">
                    {aboutData.visionTitle || 'Our Vision'}
                  </h3>
                  <p className="text-[15px] text-white/75 max-w-md leading-relaxed">
                    {aboutData.visionStatement ||
                      'To build a global physical AI robotics ecosystem that liberates human labor and amplifies industrial productivity.'}
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          04. OUR VALUES (.aboutSeven — Interactive Expanding Horizontal Panels)
          ========================================================================= */}
      {visibility.values && visibleValues.length > 0 && (
        <section
          id="our-values"
          className="relative w-full py-24 sm:py-32 overflow-hidden bg-[#060d18]"
        >
          <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-12 flex">
            {/* Left Vertical Rail Label */}
            <div className="hidden md:flex flex-col items-center mr-12 lg:mr-16 pt-1 select-none">
              <div className="w-[1px] h-14 bg-white/15 mb-4" />
              <span
                className="text-[11px] font-semibold tracking-[0.28em] text-[#1890ff] uppercase"
                style={{ writingMode: 'vertical-rl' }}
              >
                OUR VALUES
              </span>
              <div className="w-[1px] flex-1 bg-white/10 mt-4" />
            </div>

            <div className="flex-1">
              <div className="inline-block mb-12">
                <h2 className="text-[clamp(28px,2.3vw,44px)] font-bold text-white leading-tight">
                  {aboutData.valuesHeading || 'Our Values'}
                </h2>
                <div className="h-[5px] w-3/4 bg-[#0066cc] mt-1.5" />
              </div>

              {/* Desktop Expanding Accordion Panels */}
              <div className="hidden lg:flex items-stretch gap-5 h-[420px]">
                {visibleValues.map((val, idx) => {
                  const isActive = activeValueIndex === idx;
                  const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
                  const bullets =
                    val.statements && val.statements.length > 0 ? val.statements : [val.desc];

                  return (
                    <div
                      key={idx}
                      onMouseEnter={() => setActiveValueIndex(idx)}
                      onClick={() => setActiveValueIndex(idx)}
                      className={`rounded-[12px] border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer overflow-hidden flex flex-col ${
                        isActive
                          ? 'flex-[2.6] border-[#3b82f6]/50 p-9 justify-start text-left'
                          : 'flex-1 border-white/15 bg-white/[0.02] hover:border-white/30 p-6 items-center justify-between text-center'
                      }`}
                      style={
                        isActive
                          ? {
                              background:
                                'linear-gradient(180deg, rgba(14,38,76,0.88) 0%, rgba(16,68,140,0.94) 100%)',
                            }
                          : undefined
                      }
                    >
                      {isActive ? (
                        <div className="space-y-5">
                          <h3 className="text-[22px] font-bold text-white">{val.title}</h3>
                          <ul className="space-y-3 text-[14px] text-white/85 leading-relaxed">
                            {bullets.map((line, bIdx) => (
                              <li key={bIdx} className="flex items-start gap-2">
                                <span className="text-white/60 mt-0.5">·</span>
                                <span>{line}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <>
                          <div className="flex-1 flex items-center justify-center">
                            <Icon className="w-9 h-9 text-white/90 stroke-[1.5]" />
                          </div>
                          <h3 className="text-[16px] font-medium text-white leading-snug pb-2">
                            {val.title}
                          </h3>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Mobile / Tablet Expandable Stack */}
              <div className="lg:hidden space-y-3">
                {visibleValues.map((val, idx) => {
                  const isActive = activeValueIndex === idx;
                  const bullets =
                    val.statements && val.statements.length > 0 ? val.statements : [val.desc];

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveValueIndex(idx)}
                      className={`w-full text-left rounded-[12px] border p-5 transition-all cursor-pointer ${
                        isActive
                          ? 'border-[#3b82f6]/50 bg-[#0e2a54]/90'
                          : 'border-white/15 bg-white/[0.02]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-white">{val.title}</h3>
                        <ChevronDown
                          className={`w-4 h-4 text-white/70 transition-transform ${
                            isActive ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                      {isActive && (
                        <ul className="mt-3 space-y-2 text-sm text-white/80 leading-relaxed">
                          {bullets.map((line, bIdx) => (
                            <li key={bIdx}>· {line}</li>
                          ))}
                        </ul>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}
      </div>

      {/* =========================================================================
          05. MILESTONES (AEVA-Matched Editorial Stage + Floating Card + Timeline Bar)
          ========================================================================= */}
      {visibility.milestones && milestoneYears.length > 0 && (
        <section
          id="milestones"
          className="relative w-full bg-[#060709] overflow-x-clip"
          style={{ minHeight: `${Math.max(1, milestoneYears.length) * 85}vh` }}
        >
          <div className="sticky top-[120px] h-[calc(100vh-128px)] min-h-[420px] w-full flex items-center py-2 sm:py-4">
            <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-8">
              {/* Top Bordered Header Strip: // The Story of HUTARK + Diagonal Hatch */}
              <div className="flex items-center border border-white/10 bg-[#080a0e] px-4 py-2">
                <div className="flex items-center gap-3 pr-5 flex-shrink-0">
                  <span className="text-white/25 text-xs font-mono tracking-widest select-none">
                    //
                  </span>
                  <h2 className="text-xs sm:text-sm font-medium tracking-wide text-white">
                    {aboutData.milestonesHeading || 'The Story of HUTARK'}
                  </h2>
                </div>
                <div
                  className="flex-1 h-4"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(-45deg, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.09) 2px, transparent 2px, transparent 10px)',
                  }}
                />
              </div>

              {/* Full-Bleed Visual Stage */}
              <div className="relative w-full h-[min(580px,calc(100vh-200px))] min-h-[360px] overflow-hidden bg-[#060709] border-x border-b border-white/10">
                {/* Animated Full-Bleed Background Media */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`bg-${selectedYear}`}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={
                        (activeYearEvents[0] as { img?: string } | undefined)?.img ||
                        MILESTONE_FALLBACK_IMAGES[
                          Math.max(0, milestoneYears.indexOf(selectedYear)) %
                            MILESTONE_FALLBACK_IMAGES.length
                        ]
                      }
                      alt={`HUTARK Milestone ${selectedYear}`}
                      fill
                      sizes="(max-width: 1320px) 100vw, 1320px"
                      className="object-cover object-center"
                    />
                    {/* Dark Cinematic Vignette */}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(6,7,9,0.32) 0%, rgba(6,7,9,0.14) 45%, rgba(6,7,9,0.92) 100%)',
                      }}
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Bottom Overlay: Details Card Above Years + Horizontal Year Timeline Bar */}
                <div className="absolute bottom-0 inset-x-0 z-20 px-4 sm:px-12 pb-6 pt-20 bg-gradient-to-t from-[#060709] via-[#060709]/85 to-transparent">
                  {/* Milestone Details (Center-bottom of image, transparent background, directly above years) */}
                  <div className="mb-6 flex justify-center">
                    <motion.div
                      key={`card-${selectedYear}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full max-w-2xl bg-transparent text-center px-3"
                      style={{
                        fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', 'Inter', sans-serif",
                      }}
                    >
                      <div className="space-y-3 max-h-[200px] overflow-y-auto no-scrollbar">
                        {activeYearEvents.map((ev, idx) => (
                          <div
                            key={`${selectedYear}-ev-${idx}`}
                            className={idx > 0 ? 'pt-3 border-t border-white/15' : ''}
                          >
                            <div className="inline-flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/65 mb-1.5 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                              <span>{selectedYear}</span>
                              {ev.month && <span>· {ev.month}</span>}
                            </div>
                            <h3 className="text-lg sm:text-2xl font-semibold tracking-tight text-white leading-snug drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                              {ev.title}
                            </h3>
                            {ev.desc && (
                              <p className="mt-1.5 text-xs sm:text-[15px] font-light text-white/85 leading-relaxed drop-shadow-[0_1px_10px_rgba(0,0,0,0.95)]">
                                {ev.desc}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </div>

                  <div className="grid gap-3 sm:gap-6 items-end" style={{ gridTemplateColumns: `repeat(${milestoneYears.length}, minmax(0, 1fr))` }}>
                    {milestoneYears.map((yr) => {
                      const isActive = yr === selectedYear;
                      const firstEv = visibleMilestones.find((m) => m.year === yr);
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => {
                            setSelectedYear(yr);
                            setAutoCycleReset((c) => c + 1);
                          }}
                          className="group flex flex-col items-center text-center cursor-pointer focus:outline-none"
                        >
                          <div className="flex items-baseline gap-1.5">
                            <span
                              className={`transition-all duration-300 tracking-wide ${
                                isActive
                                  ? 'text-white font-semibold text-base sm:text-lg'
                                  : 'text-white/45 group-hover:text-white/75 font-normal text-sm sm:text-base'
                              }`}
                            >
                              {yr}
                            </span>
                            {firstEv?.month && (
                              <span
                                className={`hidden sm:inline text-[11px] font-medium transition-colors ${
                                  isActive ? 'text-white/80' : 'text-white/35'
                                }`}
                              >
                                {firstEv.month}
                              </span>
                            )}
                          </div>

                          <div className="relative w-full h-[2px] bg-white/15 mt-2.5 overflow-hidden">
                            {isActive && (
                              <motion.div
                                layoutId="aeva-milestone-underline"
                                className="absolute inset-0 bg-white shadow-[0_0_10px_rgba(255,255,255,0.65)]"
                                transition={{ type: 'spring', stiffness: 340, damping: 32 }}
                              />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          05B. OUR TEAM & SINGLE-CEO LEADERSHIP (AEVA Editorial Showcase)
          ========================================================================= */}
      <section
        id="our-team"
        className="relative w-full bg-[#060709] py-20 sm:py-24 border-t border-white/10"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
          <div className="text-xs sm:text-sm font-medium text-white/60 mb-3">
            Our Team
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-10">
            <h2
              className="lg:col-span-6 text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-white leading-[1.08]"
              style={{
                fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', 'Inter', sans-serif",
              }}
            >
              Crafted by Experts
              <br />
              for the Future
            </h2>

            <p className="lg:col-span-6 text-sm sm:text-[15px] text-white/70 leading-relaxed max-w-xl lg:ml-auto">
              We&apos;re a fast-growing team of robotics engineers, physical AI researchers, and industry leaders, all driven by the same goal: creating intelligent machines that set the robotics bar higher every time. HUTARK brings together deep expertise and relentless energy.
            </p>
          </div>

          <div className="relative w-full aspect-[16/8] sm:aspect-[16/7] overflow-hidden rounded-[4px] border border-white/10 bg-[#0b0e14]">
            <Image
              src={
                (aboutData as { teamImg?: string }).teamImg ||
                '/uploads/images/20261029/208c523904a5188395bf9b50f0c94334.jpg'
              }
              alt="HUTARK Robotics Team"
              fill
              sizes="(max-width: 1320px) 100vw, 1320px"
              className="object-cover object-center"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,7,9,0.2) 0%, rgba(6,7,9,0.08) 50%, rgba(6,7,9,0.75) 100%)',
              }}
            />
          </div>
        </div>
      </section>

      <section
        id="leadership"
        className="relative w-full bg-[#060709] pb-24"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
          {/* Top Bordered Header Strip: // Leadership + Diagonal Hatch */}
          <div className="flex items-center border border-white/10 bg-[#080a0e] px-4 py-2.5 mb-8">
            <div className="flex items-center gap-3 pr-5 flex-shrink-0">
              <span className="text-white/25 text-xs font-mono tracking-widest select-none">
                //
              </span>
              <h2 className="text-xs sm:text-sm font-medium tracking-wide text-white">
                Leadership
              </h2>
            </div>
            <div
              className="flex-1 h-4"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(-45deg, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.09) 2px, transparent 2px, transparent 10px)',
              }}
            />
          </div>

          {/* Single CEO & Leader Split Layout (Image Left, Bio Right) */}
          {aboutData.ceo && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              {/* Left: Leader Image */}
              <div className="md:col-span-5 flex justify-center md:justify-start">
                <div
                  className="group relative aspect-square w-full max-w-[400px] overflow-hidden bg-gradient-to-b from-[#1a2430] to-[#0c1016]"
                  style={{
                    clipPath:
                      'polygon(0 0, 100% 0, 100% calc(100% - 24px), calc(100% - 24px) 100%, 0 100%)',
                  }}
                >
                  <Image
                    src={aboutData.ceo.img || '/uploads/team/peng_zhihui.svg'}
                    alt={aboutData.ceo.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 400px"
                    className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>

              {/* Right: About Him / Executive Narrative */}
              <div className="md:col-span-7 space-y-4 text-left">
                <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-[#1890ff]">
                  Executive Leadership
                </span>
                <h3
                  className="text-2xl sm:text-4xl font-semibold text-white tracking-tight"
                  style={{
                    fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', 'Inter', sans-serif",
                  }}
                >
                  {aboutData.ceo.name}
                </h3>
                <p className="text-sm sm:text-base font-medium text-white/70">
                  {aboutData.ceo.role || 'Chairman of the Board & Chief Executive Officer'}
                </p>
                <div className="h-[2px] w-16 bg-[#0066cc]" />
                <p className="text-sm sm:text-base text-white/80 leading-[1.85] max-w-2xl">
                  {aboutData.ceo.bio ||
                    'Leading HUTARK’s global vision in general-purpose embodied artificial intelligence and humanoid robotics, uniting foundation physical AI models, precision actuation, and scalable commercial manufacturing to bring intelligent machines into every enterprise worldwide.'}
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* =========================================================================
          05C. OPENING ROLES / CAREERS
          ========================================================================= */}
      {aboutData.openRoles && aboutData.openRoles.length > 0 && (
        <section
          id="careers"
          className="relative w-full bg-[#060709] pb-24"
        >
          <div id="Careers" className="max-w-[1320px] mx-auto px-4 sm:px-8">
            {/* Top Bordered Header Strip: // Opening Roles + Diagonal Hatch */}
            <div className="flex items-center border border-white/10 bg-[#080a0e] px-4 py-2.5 mb-8">
              <div className="flex items-center gap-3 pr-5 flex-shrink-0">
                <span className="text-white/25 text-xs font-mono tracking-widest select-none">
                  //
                </span>
                <h2 className="text-xs sm:text-sm font-medium tracking-wide text-white">
                  Opening Roles
                </h2>
              </div>
              <div
                className="flex-1 h-4"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(-45deg, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.09) 2px, transparent 2px, transparent 10px)',
                }}
              />
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <h3
                  className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white"
                  style={{
                    fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', 'Inter', sans-serif",
                  }}
                >
                  Join Our Team
                </h3>
                <p className="mt-2 text-sm text-white/65 max-w-xl">
                  Simple, meaningful roles across AI, robotics hardware, and software.
                </p>
              </div>
              <span className="text-xs font-medium text-white/50">
                {aboutData.openRoles.length} Open Roles
              </span>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {aboutData.openRoles.map((role) => {
                const isOpen = expandedRoleId === role.id;
                return (
                  <div key={role.id} className="transition-colors">
                    <button
                      type="button"
                      data-hutark-no-drag="true"
                      onClick={() => setExpandedRoleId(isOpen ? null : role.id)}
                      className="w-full py-5 sm:py-6 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left hover:bg-white/[0.02] transition-colors cursor-pointer"
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <h4
                          className="text-lg sm:text-xl font-medium text-white"
                          style={{
                            fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', 'Inter', sans-serif",
                          }}
                        >
                          {role.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-white/65 max-w-2xl">
                          {role.summary}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-white/45">
                          <span className="text-[#60a5fa] font-medium">{role.department}</span>
                          <span>·</span>
                          <span>{role.location}</span>
                          <span>·</span>
                          <span>{role.type}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0 text-xs font-medium text-white/70">
                        <span>{isOpen ? 'Less' : 'Details'}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-white/60 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-6 sm:px-6 pt-4 border-t border-white/10 bg-[#07090d] grid grid-cols-1 md:grid-cols-2 gap-6">
                        {role.responsibilities && role.responsibilities.length > 0 && (
                          <div>
                            <h5 className="text-xs font-semibold uppercase tracking-wider text-white/80 mb-3">
                              Key Responsibilities
                            </h5>
                            <ul className="space-y-2 text-xs sm:text-sm text-white/65 leading-relaxed">
                              {role.responsibilities.map((item, rIdx) => (
                                <li key={rIdx} className="flex items-start gap-2">
                                  <span className="mt-2 w-1 h-1 rounded-full bg-[#60a5fa] flex-shrink-0" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {role.requirements && role.requirements.length > 0 && (
                          <div>
                            <h5 className="text-xs font-semibold uppercase tracking-wider text-white/80 mb-3">
                              Qualifications
                            </h5>
                            <ul className="space-y-2 text-xs sm:text-sm text-white/65 leading-relaxed">
                              {role.requirements.map((item, qIdx) => (
                                <li key={qIdx} className="flex items-start gap-2">
                                  <span className="mt-2 w-1 h-1 rounded-full bg-white/50 flex-shrink-0" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="md:col-span-2 pt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setAppSubmitted(false);
                              setApplyingRole(role);
                            }}
                            className="inline-flex items-center gap-2 rounded-full bg-white text-[#060709] hover:bg-white/90 text-xs sm:text-sm font-semibold px-6 py-2.5 transition-colors cursor-pointer"
                          >
                            <span>Apply for this Role</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          06. AWARDS & HONORS (CONDITIONAL — HIDDEN WHEN UNPUBLISHED / EMPTY)
          ========================================================================= */}
      {visibility.awards && (
        <section id="awards" className="relative w-full py-24 overflow-hidden bg-[#060d18]">
          <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-12 flex">
            <div className="hidden md:flex flex-col items-center mr-12 lg:mr-16 pt-1 select-none">
              <div className="w-[1px] h-14 bg-white/15 mb-4" />
              <span
                className="text-[11px] font-semibold tracking-[0.28em] text-[#1890ff] uppercase"
                style={{ writingMode: 'vertical-rl' }}
              >
                AWARDS &amp; HONORS
              </span>
              <div className="w-[1px] flex-1 bg-white/10 mt-4" />
            </div>

            <div className="flex-1">
              <div className="inline-block mb-12">
                <h2 className="text-[clamp(28px,2.3vw,44px)] font-bold text-white leading-tight">
                  {aboutData.awardsHeading || 'Awards & Honors'}
                </h2>
                <div className="h-[5px] w-3/4 bg-[#0066cc] mt-1.5" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {visibleAwards.map((aw, idx) => (
                  <div
                    key={idx}
                    className="border border-white/15 rounded-[12px] bg-white/[0.02] p-6 space-y-3"
                  >
                    {aw.img && (
                      <div className="relative w-full h-44 bg-black/30 rounded-lg overflow-hidden mb-3">
                        <Image src={aw.img} alt={aw.title} fill className="object-contain p-2" />
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs text-[#1890ff]">
                      <span>{aw.issuer}</span>
                      <span>{aw.year}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white">{aw.title}</h3>
                    {aw.desc && <p className="text-sm text-white/70 leading-relaxed">{aw.desc}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          TAILORED JOB APPLICATION MODAL (Based on selected role's description)
          ========================================================================= */}
      {applyingRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div
            onClick={() => setApplyingRole(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-5xl bg-white border border-gray-200 rounded-2xl shadow-2xl text-gray-900 z-10 overflow-hidden my-auto">
            <button
              type="button"
              onClick={() => setApplyingRole(null)}
              aria-label="Close application form"
              className="absolute top-5 right-5 z-20 p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {appSubmitted ? (
              <div className="text-center py-16 px-8 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  Application Submitted
                </h3>
                <p className="text-sm sm:text-base text-gray-600 max-w-lg mx-auto">
                  Thank you for applying for <strong className="text-gray-900">{applyingRole.title}</strong>. Our hiring team will review your application and contact you soon.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left: Selected Role Description Summary */}
                <div className="lg:col-span-5 bg-gradient-to-br from-[#0b101b] via-[#111827] to-[#0a0f1a] text-white p-7 sm:p-9 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="text-xs text-white/60">
                      {applyingRole.department} · {applyingRole.location}
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
                      {applyingRole.title}
                    </h3>
                    <p className="text-sm text-gray-300 leading-relaxed">
                      {applyingRole.summary}
                    </p>
                  </div>

                  {applyingRole.requirements && applyingRole.requirements.length > 0 && (
                    <div className="space-y-2.5 border-t border-white/10 pt-5">
                      <div className="text-xs font-semibold uppercase tracking-wider text-white/70">
                        Key Qualifications
                      </div>
                      <ul className="space-y-2 text-xs sm:text-sm text-gray-300">
                        {applyingRole.requirements.slice(0, 3).map((req, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="text-xs text-white/50">
                    {applyingRole.type} · {applyingRole.experience} experience
                  </div>
                </div>

                {/* Right: Tailored Application Form */}
                <div className="lg:col-span-7 p-7 sm:p-9 bg-white space-y-5">
                  <div>
                    <h4 className="text-xl sm:text-2xl font-bold text-gray-900">
                      Apply for {applyingRole.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Share your details and experience related to this role.
                    </p>
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setAppSubmitting(true);
                      try {
                        await inquiryStore.saveInquiry({
                          type: 'career_application',
                          name: appForm.name,
                          email: appForm.email,
                          phone: appForm.phone,
                          company: `${applyingRole.department} Candidate`,
                          productName: applyingRole.title,
                          industry: applyingRole.location,
                          message: [
                            `Role: ${applyingRole.title} (${applyingRole.department})`,
                            resumeFile ? `Resume File: ${resumeFile.name} (${resumeFile.type})` : null,
                            appForm.portfolioUrl ? `Portfolio / LinkedIn / GitHub: ${appForm.portfolioUrl}` : null,
                            appForm.coverNote ? `Relevant Experience: ${appForm.coverNote}` : null,
                          ]
                            .filter(Boolean)
                            .join('\n'),
                          status: 'new',
                        });
                      } catch (err) {
                        console.error('Failed to submit job application:', err);
                      } finally {
                        setAppSubmitting(false);
                        setAppSubmitted(true);
                        setTimeout(() => {
                          setApplyingRole(null);
                          setAppSubmitted(false);
                          setResumeFile(null);
                          setAppForm({
                            name: '',
                            email: '',
                            phone: '',
                            portfolioUrl: '',
                            coverNote: '',
                          });
                        }, 2400);
                      }
                    }}
                    className="space-y-4"
                  >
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
                            value={appForm.name}
                            onChange={(e) => setAppForm({ ...appForm, name: e.target.value })}
                            placeholder="Your full name"
                            className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                          Email Address *
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            required
                            value={appForm.email}
                            onChange={(e) => setAppForm({ ...appForm, email: e.target.value })}
                            placeholder="you@example.com"
                            className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                          Phone Number *
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            required
                            value={appForm.phone}
                            onChange={(e) => setAppForm({ ...appForm, phone: e.target.value })}
                            placeholder="+1 (555) 000-0000"
                            className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                          LinkedIn / GitHub / Portfolio URL (Optional)
                        </label>
                        <div className="relative">
                          <LinkIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="url"
                            value={appForm.portfolioUrl}
                            onChange={(e) => setAppForm({ ...appForm, portfolioUrl: e.target.value })}
                            placeholder="https://linkedin.com/in/..."
                            className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <ResumeDropzone value={resumeFile} onChange={setResumeFile} />

                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                        Why you&apos;re a strong fit for {applyingRole.title} *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={appForm.coverNote}
                        onChange={(e) => setAppForm({ ...appForm, coverNote: e.target.value })}
                        placeholder={`Tell us about your ${applyingRole.department.toLowerCase()} experience and projects...`}
                        className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl px-4 py-3 text-sm text-gray-900 outline-none resize-none"
                      />
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="submit"
                        disabled={appSubmitting}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0062c5] hover:bg-blue-700 disabled:opacity-50 text-white font-bold px-8 py-3.5 rounded-xl text-sm sm:text-base shadow-md transition-all cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>{appSubmitting ? 'Submitting...' : 'Submit Application'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
