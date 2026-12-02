'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Cpu, Layers, GitBranch, Terminal, Shield, Zap, ArrowRight, Download } from 'lucide-react';
import { siteContentStore } from '../../services/siteContentStore';

const TECH_PILLARS = [
  {
    icon: Cpu,
    title: "Link-U OS",
    subtitle: "Embodied Robot Operating System",
    desc: "A hard real-time, microsecond-deterministic robotics operating system built on a microkernel architecture. Link-U OS coordinates joint actuation, sensor fusion, SLAM navigation, and neural policy execution."
  },
  {
    icon: Zap,
    title: "AHA3 Bio-Inspired Hardware",
    subtitle: "High-Torque Density Modular Actuators",
    desc: "Proprietary Powerflow planetary actuators deliver up to 380 N·m peak torque with integrated absolute optical encoders and high-overload impact compliance."
  },
  {
    icon: Layers,
    title: "GO-3 Foundation Model",
    subtitle: "Multimodal Vision-Language-Action Neural System",
    desc: "Trained on hundreds of thousands of hours of high-fidelity robotic telemetry. GO-3 processes spatial video and high-rate proprioception to synthesize continuous end-effector actions zero-shot."
  },
  {
    icon: GitBranch,
    title: "Digital Twin & Sim2Real",
    subtitle: "Photorealistic Physics Simulation",
    desc: "Isaac Lab and MuJoCo verified simulation models allow developers to train and test manipulation skills in parallel across thousands of synthetic environments before zero-shot hardware deployment."
  }
];

export default function TechnologyPage() {
  const [rdContent, setRdContent] = useState(() => siteContentStore.getSiteContent().rd);

  useEffect(() => {
    const unsub = siteContentStore.subscribe((content) => {
      setRdContent(content.rd);
    });
    return () => unsub();
  }, []);

  const pillars = rdContent?.pillars && rdContent.pillars.length > 0 ? rdContent.pillars : TECH_PILLARS;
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
            {rdContent?.heroDesc || 'HUTARK bridges hardware engineering and artificial intelligence through Link-U OS, modular compliance actuators, and foundation physical neural models.'}
          </p>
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
    </div>
  );
}

