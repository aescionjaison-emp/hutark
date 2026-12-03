'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { StudioCustomSections } from '@/components/studio/StudioCustomSections';
import {
  Cpu,
  Layers,
  GitBranch,
  Zap,
  ArrowRight,
  X,
  CheckCircle2,
  User,
  Mail,
  Phone,
  Link as LinkIcon,
  Briefcase,
  Send,
} from 'lucide-react';
import { siteContentStore } from '../../services/siteContentStore';
import { inquiryStore } from '../../services/inquiryStore';
import ResumeDropzone, { ResumeFileValue } from '../../components/common/ResumeDropzone';

const TECH_PILLARS = [
  {
    icon: Cpu,
    title: 'Link-U OS',
    subtitle: 'Embodied Robot Operating System',
    desc: 'A hard real-time, microsecond-deterministic robotics operating system built on a microkernel architecture. Link-U OS coordinates joint actuation, sensor fusion, SLAM navigation, and neural policy execution.',
  },
  {
    icon: Zap,
    title: 'AHA3 Bio-Inspired Hardware',
    subtitle: 'High-Torque Density Modular Actuators',
    desc: 'Proprietary Powerflow planetary actuators deliver up to 380 N·m peak torque with integrated absolute optical encoders and high-overload impact compliance.',
  },
  {
    icon: Layers,
    title: 'GO-3 Foundation Model',
    subtitle: 'Multimodal Vision-Language-Action Neural System',
    desc: 'Trained on hundreds of thousands of hours of high-fidelity robotic telemetry. GO-3 processes spatial video and high-rate proprioception to synthesize continuous end-effector actions zero-shot.',
  },
  {
    icon: GitBranch,
    title: 'Digital Twin & Sim2Real',
    subtitle: 'Photorealistic Physics Simulation',
    desc: 'Isaac Lab and MuJoCo verified simulation models allow developers to train and test manipulation skills in parallel across thousands of synthetic environments before zero-shot hardware deployment.',
  },
];

const ONGOING_RESEARCH = [
  {
    title: 'Next-Gen Vision-Language-Action (GO-3 VLA)',
    img: '/uploads/images/20261030/3b46c5afb682b2c6798d153344ad4cc3.jpg',
    desc: 'Training robots to understand natural spoken instructions, adapt to new tools on the fly, and complete multi-step tasks without manual reprogramming.',
  },
  {
    title: 'Sub-Millimeter Optical-Tactile Skin',
    img: '/uploads/images/20261029/33d570751012965d2455b2f1c9a6d43d.jpg',
    desc: 'High-density fingertip sensor arrays capable of detecting 0.01 N micro-forces for delicate electronics, glass handling, and flexible cable insertion.',
  },
  {
    title: 'High-Dynamic Whole-Body Balance',
    img: '/uploads/images/20261029/55303dc4864d9d5c35f52263a4dd2e46.jpg',
    desc: 'Zero-shot terrain generalization enabling bipedal and wheeled-bipedal humanoids to climb stairs, cross uneven floors, and recover from external impacts at 3.8 m/s.',
  },
  {
    title: 'Compliant Bio-Actuators & Thermal Cooling',
    img: '/uploads/images/20261029/8abd115118551853b3212bf47db783a0.jpg',
    desc: 'Ultra-compact planetary joint drives delivering 380 N·m peak torque with integrated thermal management for quiet, continuous industrial operation.',
  },
];

const RESEARCH_ROLES = [
  'Physical AI & Deep Learning',
  'Robotics Hardware & Actuators',
  'Embedded Systems & Link-U OS',
  'Computer Vision & SLAM',
  'Sim2Real & Physics Simulation',
  'Human-Robot Safety & Testing',
];

export default function TechnologyPage() {
  const [rdContent, setRdContent] = useState(() => siteContentStore.getSiteContent().rd);
  const [isInterviewOpen, setIsInterviewOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: RESEARCH_ROLES[0],
    portfolioUrl: '',
    experience: '',
  });
  const [resumeFile, setResumeFile] = useState<ResumeFileValue | null>(null);

  useEffect(() => {
    const unsub = siteContentStore.subscribe((content) => {
      setRdContent(content.rd);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isInterviewOpen) {
        setIsInterviewOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInterviewOpen]);

  const handleInterviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await inquiryStore.saveInquiry({
        type: 'career_application',
        name: form.name,
        email: form.email,
        phone: form.phone,
        company: 'R&D Interview Candidate',
        productName: form.role,
        industry: 'R&D & Innovation',
        message: [
          `Target Area: ${form.role}`,
          resumeFile ? `Resume File: ${resumeFile.name} (${resumeFile.type})` : null,
          form.portfolioUrl ? `Portfolio / LinkedIn: ${form.portfolioUrl}` : null,
          form.experience ? `Experience & Summary: ${form.experience}` : null,
        ]
          .filter(Boolean)
          .join('\n'),
        status: 'new',
      });
    } catch (err) {
      console.error('Failed to submit R&D interview application:', err);
    } finally {
      setSubmitting(false);
      setSubmitted(true);
      setTimeout(() => {
        setIsInterviewOpen(false);
        setSubmitted(false);
        setResumeFile(null);
        setForm({
          name: '',
          email: '',
          phone: '',
          role: RESEARCH_ROLES[0],
          portfolioUrl: '',
          experience: '',
        });
      }, 2600);
    }
  };

  const pillars = rdContent?.pillars ?? TECH_PILLARS;
  const ongoingResearch = rdContent?.ongoingResearch ?? ONGOING_RESEARCH;
  const researchRoles = rdContent?.researchRoles && rdContent.researchRoles.length > 0 ? rdContent.researchRoles : RESEARCH_ROLES;
  const pillarIcons = [Cpu, Zap, Layers, GitBranch];

  return (
    <div className="bg-white text-[#333333] pt-20 min-h-screen">
      {/* =========================================================================
          HERO BANNER
          ========================================================================= */}
      <section className="py-24 bg-gradient-to-b from-gray-50 via-white to-white border-b border-gray-100">
        <div className="site-container max-w-4xl text-center space-y-5">
          <span className="block text-xs font-bold uppercase tracking-widest text-gray-500">
            {rdContent?.badge || 'R & D & Innovation'}
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight">
            {rdContent?.heroTitle || 'R & D: The Physical AI Architecture'}
          </h1>
          <p className="text-base sm:text-lg text-gray-600 font-light max-w-2xl mx-auto leading-relaxed">
            {rdContent?.heroDesc ||
              'HUTARK bridges hardware engineering and artificial intelligence through Link-U OS, modular compliance actuators, and foundation physical neural models.'}
          </p>
        </div>
      </section>

      {/* =========================================================================
          ONGOING ROBOTICS RESEARCH & INNOVATIONS (FIRST AFTER HERO)
          ========================================================================= */}
      <section className="py-24 bg-[#f8f9fc] border-b border-gray-100">
        <div className="site-container">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              {rdContent?.ongoingHeading || 'Ongoing Robotics Research & Innovations'}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 font-light">
              {rdContent?.ongoingDesc || 'Breakthrough hardware and embodied AI programs currently in active development inside HUTARK laboratories.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {ongoingResearch.map((item, idx) => (
              <div
                key={idx}
                className="group bg-white rounded-3xl border border-gray-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="relative h-64 sm:h-72 w-full bg-[#111827] overflow-hidden">
                  <Image
                    src={item.img}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-7 sm:p-8 space-y-2.5 flex-1">
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed font-light">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          FOUR PILLARS OF R & D
          ========================================================================= */}
      <section className="py-24 bg-white border-b border-gray-100">
        <div className="site-container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {pillars.map((pillar, idx) => {
              const Icon = pillarIcons[idx % pillarIcons.length] || Cpu;
              return (
                <div
                  key={idx}
                  className="bg-[#f8f8f8] p-10 sm:p-12 rounded-3xl border border-gray-200/80 hover:border-blue-300 hover:shadow-lg transition-all space-y-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-brand-blue flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mt-1">
                      {pillar.title}
                    </h3>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed font-light">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          JOIN WITH OUR R&D TEAM CTA
          ========================================================================= */}
      <section className="py-20 bg-white">
        <div className="site-container">
          <div className="bg-gradient-to-r from-gray-900 via-[#10192e] to-gray-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {rdContent?.ctaHeading || 'Build Next-Generation Robots With Us'}
              </h2>
              <p className="text-sm text-gray-300 font-light leading-relaxed">
                {rdContent?.ctaDesc || 'We are looking for curious researchers, mechanical engineers, and systems builders to shape the future of physical AI.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsInterviewOpen(true)}
              className="inline-flex items-center justify-center gap-2 bg-[#0062c5] hover:bg-blue-600 text-white text-sm sm:text-base font-bold px-8 py-4 rounded-full shadow-lg transition-all active:scale-95 cursor-pointer flex-shrink-0"
            >
              <span>{rdContent?.ctaButtonText || 'Join with our R&D team'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================================
          R&D INTERVIEW APPLICATION FORM MODAL
          ========================================================================= */}
      {isInterviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div
            onClick={() => setIsInterviewOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-3xl bg-white border border-gray-200 rounded-2xl shadow-2xl p-6 sm:p-10 text-gray-900 z-10 my-auto">
            <button
              type="button"
              onClick={() => setIsInterviewOpen(false)}
              aria-label="Close interview form"
              className="absolute top-5 right-5 p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {submitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  Application Received
                </h3>
                <p className="text-sm sm:text-base text-gray-600 max-w-md mx-auto">
                  Thank you for applying to the HUTARK R&amp;D team. Our research leads will review your profile and reach out to schedule an interview.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                    R&amp;D Team Interview Application
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Share your background and preferred research track to schedule an interview with our engineering team.
                  </p>
                </div>

                <form onSubmit={handleInterviewSubmit} className="space-y-4">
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
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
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
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="+1 (555) 000-0000"
                          className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                        Research Track / Role *
                      </label>
                      <div className="relative">
                        <Briefcase className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <select
                          value={form.role}
                          onChange={(e) => setForm({ ...form, role: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 outline-none"
                        >
                          {researchRoles.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <ResumeDropzone value={resumeFile} onChange={setResumeFile} />

                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                      GitHub / LinkedIn / Google Scholar Link (Optional)
                    </label>
                    <div className="relative">
                      <LinkIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        value={form.portfolioUrl}
                        onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                        placeholder="https://github.com/username or LinkedIn URL"
                        className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                      Research Experience &amp; Projects *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={form.experience}
                      onChange={(e) => setForm({ ...form, experience: e.target.value })}
                      placeholder="Briefly describe your robotics, AI, or hardware experience..."
                      className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#0062c5] focus:ring-2 focus:ring-blue-100 rounded-xl px-4 py-3 text-sm text-gray-900 outline-none resize-none"
                    />
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0062c5] hover:bg-blue-700 disabled:opacity-50 text-white font-bold px-8 py-3.5 rounded-xl text-sm sm:text-base shadow-md transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Submitting...' : 'Submit Interview Application'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
      <StudioCustomSections pageId="rd" />
    </div>
  );
}
