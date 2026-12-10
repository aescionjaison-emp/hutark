'use client';

import { NEWS_ARTICLES } from '../data/news';
import type { NewsArticle } from '../types';

export interface HeroSlide {
  title: string;
  titleFormatted: string;
  img: string;
  link: string;
}

export interface IntelligenceCard {
  title: string;
  subtitle: string;
  desc: string;
  video: string;
  poster: string;
}

export interface HomeProductItem {
  name: string;
  img: string;
  link: string;
}

export interface NewsItem {
  title: string;
  date: string;
  img: string;
  link: string;
}

export interface TechPillar {
  title: string;
  subtitle: string;
  desc: string;
  iconName?: string;
}

export interface CoreValue {
  title: string;
  desc: string;
  statements?: string[];
  visible?: boolean;
}

export interface Milestone {
  year: string;
  month?: string;
  title: string;
  desc: string;
  img?: string;
  visible?: boolean;
}

export interface AwardItem {
  title: string;
  issuer: string;
  year: string;
  desc?: string;
  img?: string;
  visible?: boolean;
}

export interface LeaderProfile {
  name: string;
  role: string;
  bio: string;
  department?: string;
  img?: string;
  tags?: string[];
  education?: string;
}

export interface CeoProfile {
  name: string;
  role: string;
  quote: string;
  bio: string;
  achievements: string[];
  img: string;
  stats: { label: string; value: string }[];
}

export interface OpenRole {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
}

export interface LinkItem {
  label: string;
  href: string;
}

export interface ContactDetailItem {
  label: string;
  value: string;
  href?: string;
}

export interface GlobalSiteSettings {
  siteName: string;
  logoUrl: string;
  fontFamily: string;
  accentColor: string;
  contactEmail: string;
  contactEmails?: string[];
  contactPhone: string;
  footerCopyright: string;
  navLinks?: LinkItem[];
  footerLinks?: LinkItem[];
  socialLinks?: LinkItem[];
  contactDetails?: ContactDetailItem[];
}

export interface OngoingResearchItem {
  title: string;
  img: string;
  desc: string;
}

export interface NewsPageContent {
  badge: string;
  heroTitle: string;
  heroDesc: string;
  categories: string[];
  articles: NewsArticle[];
}

export interface FullSiteContent {
  global: GlobalSiteSettings;
  home: {
    heroSlides: HeroSlide[];
    intelligences: IntelligenceCard[];
    productsGrid: HomeProductItem[];
    featuredNews: NewsItem;
    newsList: NewsItem[];
  };
  rd: {
    badge: string;
    heroTitle: string;
    heroDesc: string;
    ongoingHeading?: string;
    ongoingDesc?: string;
    ongoingResearch?: OngoingResearchItem[];
    pillars: TechPillar[];
    ctaHeading?: string;
    ctaDesc?: string;
    ctaButtonText?: string;
    researchRoles?: string[];
  };
  about: {
    badge: string;
    heroTitle: string;
    heroDesc: string;
    heroImg?: string;
    whoWeAreHeading?: string;
    whoWeAreText?: string;
    whoWeAreImg?: string;
    missionTitle?: string;
    missionStatement?: string;
    visionTitle?: string;
    visionStatement?: string;
    valuesHeading?: string;
    milestonesHeading?: string;
    awardsHeading?: string;
    awards?: AwardItem[];
    sectionVisibility?: {
      whoWeAre?: boolean;
      missionVision?: boolean;
      values?: boolean;
      milestones?: boolean;
      awards?: boolean;
    };
    seoTitle?: string;
    seoDescription?: string;
    coreValues: CoreValue[];
    milestones: Milestone[];
    ceo: CeoProfile;
    leadership: LeaderProfile[];
    openRoles: OpenRole[];
  };
  productsPage: ProductsPageContent;
  newsPage?: NewsPageContent;
}

export interface ProductsPageStat {
  value: string;
  label: string;
}

export interface DexterousHandItem {
  id: string;
  name: string;
  series: string;
  dof: string;
  payload: string;
  tactile: string;
  img: string;
  desc: string;
  features: string[];
}

export interface ProductsPageContent {
  heroTitle: string;
  heroDesc: string;
  kpiStats: ProductsPageStat[];
  handsHeading: string;
  handsSubheading: string;
  handsDesc: string;
  handsList: DexterousHandItem[];
  tableHeading: string;
  tableSubheading: string;
  tableDesc: string;
  ctaBadge: string;
  ctaHeading: string;
  ctaDesc: string;
  ctaPrimaryBtnText: string;
  ctaPrimaryBtnLink: string;
  ctaSecondaryBtnText: string;
  ctaSecondaryBtnLink: string;
}

export const DEFAULT_PRODUCTS_PAGE_CONTENT: ProductsPageContent = {
  heroTitle: 'Autonomous Embodied Robots & Dexterous Platforms',
  heroDesc: 'From flagship dynamic bipedal humanoids and high-speed wheeled manipulators to agile quadruped robots and sub-millimeter tactile hands. Every model is engineered for commercial enterprise scale and continuous physical AI deployment.',
  kpiStats: [
    { value: '14 Models', label: 'Bipedal, Wheeled & Quadruped' },
    { value: '44 DoF', label: 'Flagship Peak Articulation' },
    { value: '380 N·m', label: 'Powerflow Joint Torque' },
    { value: '±0.03 mm', label: 'Sub-Millimeter Repeatability' },
    { value: 'GO-3 AI', label: 'Vision-Language-Action Core' },
  ],
  handsHeading: 'AGILINK High-Precision Dexterous End-Effectors',
  handsSubheading: 'Sub-Millimeter Tactile Manipulation',
  handsDesc: 'Engineered for human-grade fine motor control, delicate assembly, and high-frequency tool manipulation across diverse humanoid robotic limbs.',
  handsList: [
    {
      id: 'omnihand-ultra-t',
      name: "OmniHand Ultra-T",
      series: "AGILINK Tactile Matrix",
      dof: "20 Active DoF",
      payload: "15.0 kg Grip Force",
      tactile: "0.01 N Sensitivity Optical-Tactile Arrays",
      img: "/uploads/images/20261029/a8f6153c54f1851135bef57ff7a62e92.png",
      desc: "Flagship humanoid dexterous hand featuring dense optical-tactile fingertip arrays, sub-millimeter trajectory repeatability, and adaptive impedance control for delicate semiconductor and wire harness handling.",
      features: ["Sub-millimeter ±0.03 mm repeatability", "Dense multi-axis shear force sensors", "Integrated high-speed CAN-FD bus", "Compatible with A3 Ultra & X2 bipedal arms"]
    },
    {
      id: 'omnihand-ultra',
      name: "OmniHand Ultra",
      series: "AGILINK High-Payload",
      dof: "16 Active DoF",
      payload: "12.0 kg Grip Force",
      tactile: "Multi-Zone Dynamic Pressure Points",
      img: "/uploads/images/20261029/ab417d4fd3a44c0f004c2bdf554ff9d1.png",
      desc: "Industrial-grade five-finger manipulator designed for heavy automotive assembly, power tool manipulation, and continuous high-torque industrial manufacturing operations.",
      features: ["All-metal titanium-reinforced tendons", "High impact overload absorption", "Zero-backlash planetary fingertip actuators", "Dual thermal and current overload protections"]
    },
    {
      id: 'omnihand-standard',
      name: "OmniHand Standard",
      series: "AGILINK Research & Edu",
      dof: "12 Active DoF",
      payload: "8.0 kg Grip Force",
      tactile: "Resistive Tactile Sensor Tips",
      img: "/uploads/images/20261029/a3ef97f9da1cc8fa12c180e795e0775e.png",
      desc: "Versatile anthropomorphic hand optimized for AI reinforcement learning research, university embodied AI labs, and sim2real manipulation model transfer.",
      features: ["Open ROS2 & Isaac Lab teleoperation drivers", "Fast interchangeable fingertip pads", "Embedded micro-controller for closed-loop grasp", "Low maintenance brushless coreless motors"]
    },
    {
      id: 'omnihand-lite',
      name: "OmniHand Lite",
      series: "AGILINK High-Speed",
      dof: "6 Active DoF",
      payload: "5.0 kg Grip Force",
      tactile: "Tip Contact Confirmation Sensor",
      img: "/uploads/images/20261029/88cbcbd68744e1f44ea1359d5eda61dc.png",
      desc: "Lightweight, ultra-fast dexterous gripper configured for high-speed conveyor sorting, laboratory sample handling, and repetitive pick-and-place tasks.",
      features: ["0.15s open/close cycle time", "Ultra-lightweight 420g carbon structure", "Direct wrist mounting for standard industrial arms", "Plug-and-play USB/Ethernet teleoperation interface"]
    }
  ],
  tableHeading: 'Fleet Engineering Specifications Matrix',
  tableSubheading: 'Technical Architecture Comparison',
  tableDesc: 'Side-by-side engineering specifications across all active HUTARK robot models for research, manufacturing, and commercial procurement.',
  ctaBadge: 'Enterprise & Research Acquisition',
  ctaHeading: 'Procure Evaluation Kits or Deploy Volume Fleets',
  ctaDesc: 'Contact our solutions engineering team for developer SDKs, ROS2 / Isaac Sim models, academic research grants, and dedicated SLA volume manufacturing schedules.',
  ctaPrimaryBtnText: 'Inquire Enterprise Fleet',
  ctaPrimaryBtnLink: '/contact',
  ctaSecondaryBtnText: 'Our R&D Mission',
  ctaSecondaryBtnLink: '/about'
};

export const DEFAULT_SITE_CONTENT: FullSiteContent = {
  global: {
    siteName: 'HUTARK Robotics',
    logoUrl: '/static/index/en/images/logo.png',
    fontFamily: 'Inter, system-ui, sans-serif',
    accentColor: '#0062c5',
    contactEmail: 'sales@hutark.com',
    contactEmails: ['sales@hutark.com'],
    contactPhone: '+86 (021) 8000-8888',
    footerCopyright: 'Copyright © 2023-2026 HUTARK Innovation Technology Co., Ltd. All rights reserved.'
  },
  home: {
    heroSlides: [
      {
        title: "HUTARK Tops Both the Gold Medal and Overall Medal Standings",
        titleFormatted: "HUTARK Tops Both the Gold Medal <br /> and Overall Medal Standings",
        img: "/uploads/images/20261103/710faba11315ce158d297edc209d14bf.png",
        link: "/news"
      },
      {
        title: "The 20,000th General-purpose Embodied Robot Rolled off the Production Line",
        titleFormatted: "The 20,000th General-purpose Embodied <br /> Robot Rolled off the Production Line",
        img: "/uploads/images/20261029/492548ce8722aa332e87aa47ce1019e5.png",
        link: "/products/A3Ultra"
      },
      {
        title: "2026 HUTARK Innovation Day: Witness Embodied AI Latest Advances",
        titleFormatted: "2026 HUTARK Innovation Day <br /> Witness Embodied AI Latest Advances",
        img: "/uploads/images/20261103/015bf1f9da95cc783f5e1e7363b3882c.png",
        link: "/news"
      },
      {
        title: "APC 2026: Keynote Speech by Deng Taihua",
        titleFormatted: "APC 2026 <br /> Keynote Speech by Deng Taihua",
        img: "/uploads/images/20261029/33d570751012965d2455b2f1c9a6d43d.jpg",
        link: "/about"
      }
    ],
    intelligences: [
      {
        title: "Locomotion Intelligence",
        subtitle: "Robust Dynamic Locomotion & Terrain Adaptation",
        desc: "Robust bipedal balance, high-speed agile gait generation, and zero-shot terrain adaptation over stairs, gravel, ice, and steep inclines.",
        video: "/static/index/en/video/index2/index2_One-v1.mp4",
        poster: "/static/index/en/video/index2/index2_One-v1-img.jpg"
      },
      {
        title: "Interactive Intelligence",
        subtitle: "Multimodal Intent & Conversational Reasoning",
        desc: "Multimodal audio-visual perception, spatial intention recognition, expressive non-verbal gestures, and emotional conversational reasoning.",
        video: "/static/index/en/video/index2/index2_One-v2.mp4",
        poster: "/static/index/en/video/index2/index2_One-v2-img.jpg"
      },
      {
        title: "Manipulation Intelligence",
        subtitle: "Sub-Millimeter Dexterity & Tactile Feedback",
        desc: "Sub-millimeter dexterous dual-arm coordination, force-feedback tactile sensing, and generalist foundation vision-to-action manipulation policies.",
        video: "/static/index/en/video/index2/index2_One-v3.mp4",
        poster: "/static/index/en/video/index2/index2_One-v3-img.jpg"
      }
    ],
    productsGrid: [
      { name: "HUTARK A3 Ultra", img: "/uploads/images/20261029/a45cd3ea1909796be5cca32223c71fac.jpg", link: "/products/A3Ultra" },
      { name: "HUTARK X2", img: "/uploads/images/20261029/82066bacdbeb17a0674ca29cd13d5b12.jpg", link: "/products/X2" },
      { name: "HUTARK G2", img: "/uploads/images/20261029/55303dc4864d9d5c35f52263a4dd2e46.jpg", link: "/products/G2" },
      { name: "HUTARK D1 Max", img: "/uploads/images/20261029/62974a39fa9e903d8e47b2cd2befc16e.png", link: "/products/D1_Max" },
      { name: "HUTARK A2 Ultra", img: "/uploads/images/20250922/7528a0359f8f7e09788972bdb5c35c2a.png", link: "/products/A2_Ultra" },
      { name: "HUTARK C5", img: "/uploads/images/20261029/8abd115118551853b3212bf47db783a0.jpg", link: "/products/C5" }
    ],
    featuredNews: {
      title: "Six HUTARK G2 Robots Complete 1,730 Tasks in 24-Hour Shanghai Convenience Store Trial",
      date: "2026-11-06",
      img: "/uploads/images/20261106/86677c2f141fe941919f878558713c2d.png",
      link: "/news"
    },
    newsList: [
      { title: "HUTARK Unveils GO-3 Preview, Takes Top Spot on Three Embodied AI Benchmarks", date: "2026-10-30", img: "/uploads/images/20261029/33d570751012965d2455b2f1c9a6d43d.jpg", link: "/news" },
      { title: "World Robot Conference 2026: A3 Ultra Demonstrates Whole-Body Obstacle Negotiation", date: "2026-08-25", img: "/uploads/images/20261029/492548ce8722aa332e87aa47ce1019e5.png", link: "/news" },
      { title: "Strategic Partnership Signed for Mass Deployment of Humanoid Robots in Smart Logistics", date: "2026-07-12", img: "/uploads/images/20261030/3b46c5afb682b2c6798d153344ad4cc3.jpg", link: "/news" }
    ]
  },
  rd: {
    badge: "R & D & Innovation",
    heroTitle: "R & D: The Physical AI Architecture",
    heroDesc: "HUTARK bridges hardware engineering and artificial intelligence through Link-U OS, modular compliance actuators, and foundation physical neural models.",
    ongoingHeading: "Ongoing Robotics Research & Innovations",
    ongoingDesc: "Breakthrough hardware and embodied AI programs currently in active development inside HUTARK laboratories.",
    ongoingResearch: [
      {
        title: "Next-Gen Vision-Language-Action (GO-3 VLA)",
        img: "/uploads/images/20261030/3b46c5afb682b2c6798d153344ad4cc3.jpg",
        desc: "Training robots to understand natural spoken instructions, adapt to new tools on the fly, and complete multi-step tasks without manual reprogramming."
      },
      {
        title: "Sub-Millimeter Optical-Tactile Skin",
        img: "/uploads/images/20261029/33d570751012965d2455b2f1c9a6d43d.jpg",
        desc: "High-density fingertip sensor arrays capable of detecting 0.01 N micro-forces for delicate electronics, glass handling, and flexible cable insertion."
      },
      {
        title: "High-Dynamic Whole-Body Balance",
        img: "/uploads/images/20261029/55303dc4864d9d5c35f52263a4dd2e46.jpg",
        desc: "Zero-shot terrain generalization enabling bipedal and wheeled-bipedal humanoids to climb stairs, cross uneven floors, and recover from external impacts at 3.8 m/s."
      },
      {
        title: "Compliant Bio-Actuators & Thermal Cooling",
        img: "/uploads/images/20261029/8abd115118551853b3212bf47db783a0.jpg",
        desc: "Ultra-compact planetary joint drives delivering 380 N·m peak torque with integrated thermal management for quiet, continuous industrial operation."
      }
    ],
    ctaHeading: "Build Next-Generation Robots With Us",
    ctaDesc: "We are looking for curious researchers, mechanical engineers, and systems builders to shape the future of physical AI.",
    ctaButtonText: "Join with our R&D team",
    researchRoles: [
      "Physical AI & Deep Learning",
      "Robotics Hardware & Actuators",
      "Embedded Systems & Link-U OS",
      "Computer Vision & SLAM",
      "Sim2Real & Physics Simulation",
      "Human-Robot Safety & Testing"
    ],
    pillars: [
      {
        title: "Link-U OS",
        subtitle: "Embodied Robot Operating System",
        desc: "A hard real-time, microsecond-deterministic robotics operating system built on a microkernel architecture. Link-U OS coordinates joint actuation, sensor fusion, SLAM navigation, and neural policy execution."
      },
      {
        title: "AHA3 Bio-Inspired Hardware",
        subtitle: "High-Torque Density Modular Actuators",
        desc: "Proprietary Powerflow planetary actuators deliver up to 380 N·m peak torque with integrated absolute optical encoders and high-overload impact compliance."
      },
      {
        title: "GO-3 Foundation Model",
        subtitle: "Multimodal Vision-Language-Action Neural System",
        desc: "Trained on hundreds of thousands of hours of high-fidelity robotic telemetry. GO-3 processes spatial video and high-rate proprioception to synthesize continuous end-effector actions zero-shot."
      },
      {
        title: "Digital Twin & Sim2Real",
        subtitle: "Photorealistic Physics Simulation",
        desc: "Isaac Lab and MuJoCo verified simulation models allow developers to train and test manipulation skills in parallel across thousands of synthetic environments before zero-shot hardware deployment."
      }
    ]
  },
  about: {
    badge: "About HUTARK",
    heroTitle: "CREATE UNLIMITED PRODUCTIVITY VIA INTELLIGENT MACHINES",
    heroDesc: "HUTARK is a global pioneer dedicated to researching, manufacturing, and deploying general-purpose humanoid robots and embodied foundation models.",
    heroImg: "/uploads/images/products/a3_cinematic_dark.jpg",
    whoWeAreHeading: "Who We Are",
    whoWeAreText: "HUTARK is a global pioneer in general-purpose AI robotics, with embodied intelligence as our core technological focus. Built on three foundational pillars—high-performance robotic platforms, physical AI algorithms, and an open developer ecosystem—we engineer an integrated hardware-software system designed for real-world industrial production, logistics, inspection, and commercial service.",
    whoWeAreImg: "/uploads/images/products/a3_hero_banner.jpg",
    missionTitle: "Our Mission",
    missionStatement: "Scale safe, capable, and economically accessible general-purpose embodied intelligence to every enterprise worldwide.",
    visionTitle: "Our Vision",
    visionStatement: "To build a global physical AI robotics ecosystem that liberates human labor and amplifies industrial productivity.",
    valuesHeading: "Our Values",
    milestonesHeading: "Milestones",
    awardsHeading: "Awards & Honors",
    awards: [],
    sectionVisibility: {
      whoWeAre: true,
      missionVision: true,
      values: true,
      milestones: true,
      awards: false,
    },
    seoTitle: "About HUTARK — General-Purpose Embodied AI & Humanoid Robotics",
    seoDescription: "Learn about HUTARK's mission, vision, core values, and engineering milestones in general-purpose embodied robotics.",
    coreValues: [
      {
        title: "Pursuit of Excellence",
        desc: "We pursue frontier breakthroughs from bio-inspired harmonic actuation to foundation vision-language-action AI.",
        statements: [
          "Choose what is difficult but right. Set ambitious engineering goals and stay committed for the long term.",
          "Strive for precision in every actuator, sensor, and policy network so system-wide performance excels.",
          "Maintain high standards in commercial delivery, making every deployment reliable and dependable."
        ],
        visible: true
      },
      {
        title: "Customer First",
        desc: "We focus on solving real-world physical automation bottlenecks with uncompromising reliability and rapid deployment cycles.",
        statements: [
          "Prioritize real customer production bottlenecks across automotive, electronics, and logistics workcells.",
          "Deliver rapid, safe, and economically measurable ROI from day-one pilot through volume fleet scaling."
        ],
        visible: true
      },
      {
        title: "Practical Dedication",
        desc: "General-purpose robots must prove their economic value on production lines, cleanrooms, and commercial floors every single day.",
        statements: [
          "Validate every capability on real shop floors under continuous multi-shift workloads.",
          "Engineer modular, maintainable hardware built for industrial uptime."
        ],
        visible: true
      },
      {
        title: "Execution & Efficiency",
        desc: "Fast iteration from simulation to physical hardware deployment drives continuous operational advantage.",
        statements: [
          "Compress sim-to-real transfer cycles using closed-loop telemetry and physical foundation models.",
          "Streamline manufacturing quality control for scalable commercial delivery."
        ],
        visible: true
      },
      {
        title: "Open Collaboration",
        desc: "We build an open ecosystem with Link-U OS, sharing developer SDKs and simulation environments with global robotics researchers.",
        statements: [
          "Empower partners and researchers with ROS 2, C++, and Python secondary development SDKs.",
          "Collaborate across global universities and Tier-1 industrial ecosystems."
        ],
        visible: true
      }
    ],
    milestones: [
      { year: "2026", month: "09", title: "20,000th Robot & GO-3 Foundation Model", desc: "Celebrated mass production milestone and rolled out the AHA3 compliance architecture and Link-U OS 1.0 globally.", visible: true },
      { year: "2025", month: "10", title: "Commercial Fleet Deployments", desc: "Deployed hundreds of HUTARK A3 and X2 units across automotive, electronics, and micro-fulfillment facilities.", visible: true },
      { year: "2024", month: "08", title: "Bipedal Locomotion Breakthrough", desc: "Debuted full-body bipedal dynamic balance with real-time push recovery and blind terrain adaptation.", visible: true },
      { year: "2023", month: "02", title: "Foundation of HUTARK", desc: "Established with the vision of accelerating embodied artificial intelligence into physical reality.", visible: true }
    ],
    ceo: {
      name: "Deng Taihua",
      role: "Chairman of the Board & Chief Executive Officer",
      quote: "The convergence of physical foundation AI, microsecond-deterministic motor dynamics, and sub-millimeter dexterity is the defining technological renaissance of our generation. At HUTARK, our mission is to scale safe, capable, and economically accessible general-purpose humanoid intelligence to every enterprise worldwide.",
      bio: "Deng Taihua has over 25 years of global executive leadership in telecommunications, computing infrastructure, and intelligent hardware systems. Prior to leading HUTARK, he served as a Senior Vice President at Huawei, directing multi-billion-dollar global product lines across wireless networks and smart computing architectures. At HUTARK, Deng leads corporate strategy, global supply chain scaling, commercialization of general-purpose humanoid fleets, and the mission to liberate human labor through physical AI.",
      achievements: [
        "Spearheaded HUTARK's scaling to 20,000+ general-purpose embodied robots produced",
        "Architected global expansion across Asian, European, and North American industrial hubs",
        "Pioneered enterprise deployments across Tier-1 automotive and cleanroom electronics sectors"
      ],
      img: "/uploads/images/20261029/33d570751012965d2455b2f1c9a6d43d.jpg",
      stats: [
        { label: "Robots Produced", value: "20,000+" },
        { label: "Core AI Patents", value: "300+" },
        { label: "R&D Engineers", value: "80%" }
      ]
    },
    leadership: [
      {
        name: "Dr. Peng Zhihui",
        role: "Chief Technology Officer & Co-Founder",
        department: "Hardware & Actuator Dynamics",
        bio: "Pioneering roboticist and embedded hardware designer. Directs AHA3 modular compliance joints, harmonic drive dynamics, and full-body dynamic balance architectures.",
        img: "/uploads/team/peng_zhihui.svg",
        tags: ["AHA3 Actuation", "Bipedal Control", "Embedded HW"],
        education: "M.S. & Ph.D. in Robotics and Information Systems"
      },
      {
        name: "Dr. Lin Chen",
        role: "Chief Scientist — Physical AI",
        department: "AI Research & Sim2Real",
        bio: "Architect of the GO-3 multimodal vision-language-action foundation model. Leads reinforcement learning, cross-embodiment policy transfer, and synthetic simulation scaling.",
        img: "/uploads/team/lin_chen.svg",
        tags: ["GO-3 Model", "Reinforcement Learning", "Sim2Real"],
        education: "Ph.D. in Computer Science & Robotics (Postdoc Stanford)"
      },
      {
        name: "Dr. Katherine Zhao",
        role: "VP of Hardware Engineering",
        department: "Mechanical & Structural Dynamics",
        bio: "Directs mechanical structural engineering, titanium-aluminum composite chassis design, and planetary reducer thermal dissipation across the A and X humanoid series.",
        img: "/uploads/team/katherine_zhao.svg",
        tags: ["Harmonic Reducers", "Thermal Systems", "Structural Mechanics"],
        education: "Ph.D. in Mechanical Engineering"
      },
      {
        name: "Marcus Vance",
        role: "VP of Global Enterprise Deployment",
        department: "Commercial Operations & Fleet Delivery",
        bio: "Leads global commercial operations, enterprise SLA delivery, and industrial manufacturing line integrations across automotive, electronics, and micro-fulfillment clients.",
        img: "/uploads/team/marcus_vance.svg",
        tags: ["Enterprise Fleet", "Tier-1 Auto", "Global Operations"],
        education: "M.S. in Industrial Engineering & Operations Research"
      },
      {
        name: "Sofia Patel",
        role: "Head of Human-Robot Collaboration & Safety",
        department: "Safety Standards & Compliance",
        bio: "Directs whole-body collision mitigation, soft-skin compliance, force-limiting algorithms, and international ISO 13482 functional safety certification.",
        img: "/uploads/team/sofia_patel.svg",
        tags: ["ISO 13482", "Safe Collaboration", "Ergonomics"],
        education: "Ph.D. in Robotics Safety & Biomechanics"
      },
      {
        name: "Dr. Ethan Wei",
        role: "Director of Link-U OS & Systems",
        department: "Real-Time Embedded Systems",
        bio: "Directs the microsecond-deterministic Link-U Robot Operating System, real-time CAN-FD bus scheduling, and 3D semantic neural mapping on heterogeneous neural compute.",
        img: "/uploads/team/ethan_wei.svg",
        tags: ["Link-U OS", "Real-Time Microkernel", "Spatial SLAM"],
        education: "Ph.D. in Computer Engineering & Real-Time Kernels"
      }
    ],
    openRoles: [
      {
        id: "role-ai-policy",
        title: "Senior AI Robotics Researcher",
        department: "AI & Software",
        location: "Shanghai / Hybrid",
        type: "Full-Time",
        experience: "5+ Years",
        summary: "Teach our robots to see, learn, and complete everyday tasks safely.",
        responsibilities: [
          "Train AI models that help robots handle objects smoothly.",
          "Test new robot skills in simulation before running them on hardware.",
          "Work with hardware engineers to make AI models run fast on the robot."
        ],
        requirements: [
          "Master's or Ph.D. in Computer Science, Robotics, or AI.",
          "Strong experience with PyTorch and robot learning.",
          "Hands-on experience deploying models onto real robots."
        ]
      },
      {
        id: "role-actuator-mech",
        title: "Lead Mechanical & Actuator Engineer",
        department: "Hardware",
        location: "Shanghai",
        type: "Full-Time",
        experience: "5+ Years",
        summary: "Design compact, high-power joints and precision robot limbs.",
        responsibilities: [
          "Design lightweight, high-torque joints for humanoid robots.",
          "Run strength, heat, and durability tests on mechanical parts.",
          "Partner with manufacturing teams for mass production."
        ],
        requirements: [
          "Degree in Mechanical Engineering or Mechatronics.",
          "Experience designing motors, gears, or precision actuators.",
          "Proficiency in SolidWorks, Creo, or NX."
        ]
      },
      {
        id: "role-kernel-os",
        title: "Embedded Systems Engineer",
        department: "Software & OS",
        location: "Beijing",
        type: "Full-Time",
        experience: "3+ Years",
        summary: "Build fast, reliable real-time software that controls robot movement.",
        responsibilities: [
          "Develop core real-time software for Link-U OS.",
          "Keep communication fast and stable across all robot joints.",
          "Support secure over-the-air software updates."
        ],
        requirements: [
          "Degree in Computer Science or Electrical Engineering.",
          "Strong C/C++ skills and real-time OS experience.",
          "Experience with embedded hardware and motor buses."
        ]
      },
      {
        id: "role-fleet-solutions",
        title: "Robotics Deployment Engineer",
        department: "Customer Solutions",
        location: "Munich / Hybrid",
        type: "Full-Time",
        experience: "3+ Years",
        summary: "Help factories and warehouses set up and run HUTARK robot fleets.",
        responsibilities: [
          "Connect HUTARK robots with customer factory systems.",
          "Set up robot workflows on-site and optimize daily performance.",
          "Train and support customer engineering teams."
        ],
        requirements: [
          "Degree in Robotics, Automation, or Systems Engineering.",
          "Experience with ROS2, industrial APIs, or warehouse automation.",
          "Fluent in English and willing to travel to customer sites."
        ]
      },
      {
        id: "role-vision-slam",
        title: "Computer Vision Engineer",
        department: "AI & Perception",
        location: "Shanghai",
        type: "Full-Time",
        experience: "3+ Years",
        summary: "Help robots understand 3D spaces, avoid obstacles, and navigate smoothly.",
        responsibilities: [
          "Build fast 3D mapping and obstacle detection using cameras and LiDAR.",
          "Improve robot navigation in busy indoor spaces.",
          "Optimize vision pipelines for real-time speed."
        ],
        requirements: [
          "Master's or Ph.D. in Computer Vision or Robotics.",
          "Strong C++, CUDA, and OpenCV skills.",
          "Experience working with cameras, IMUs, or LiDAR sensors."
        ]
      },
      {
        id: "role-safety-lead",
        title: "Robot Safety Engineer",
        department: "Safety & Quality",
        location: "Shanghai / Hybrid",
        type: "Full-Time",
        experience: "4+ Years",
        summary: "Ensure every robot meets global safety standards around people.",
        responsibilities: [
          "Lead safety testing and risk reviews for all robot models.",
          "Design emergency-stop and safe-force control checks.",
          "Work with global certification partners (CE, UL, TÜV)."
        ],
        requirements: [
          "Degree in Electrical, Mechatronics, or Safety Engineering.",
          "Knowledge of robotics safety standards (ISO 13482 / ISO 10218).",
          "Experience testing industrial or collaborative robots."
        ]
      }
    ]
  },
  productsPage: DEFAULT_PRODUCTS_PAGE_CONTENT
};

const SITE_STORAGE_KEY = 'hutark_site_content';
const SITE_CONTENT_VERSION_KEY = 'hutark_site_content_version';
const SITE_CONTENT_VERSION = '2026-12-03-v1';
const SITE_CONTENT_EVENT = 'hutark_site_content_updated';

export const siteContentStore = {
  getSiteContent(): FullSiteContent {
    if (typeof window === 'undefined') return DEFAULT_SITE_CONTENT;
    try {
      const storedVersion = localStorage.getItem(SITE_CONTENT_VERSION_KEY);
      if (storedVersion !== SITE_CONTENT_VERSION) {
        localStorage.removeItem(SITE_STORAGE_KEY);
        localStorage.setItem(SITE_CONTENT_VERSION_KEY, SITE_CONTENT_VERSION);
        return DEFAULT_SITE_CONTENT;
      }
      const stored = localStorage.getItem(SITE_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Deep merge with defaults to ensure all keys exist
        const parsedAbout = parsed.about || {};
        const aboutMerged = {
          ...DEFAULT_SITE_CONTENT.about,
          ...parsedAbout,
          ceo: parsedAbout.ceo ? { ...DEFAULT_SITE_CONTENT.about.ceo, ...parsedAbout.ceo } : DEFAULT_SITE_CONTENT.about.ceo,
          openRoles: Array.isArray(parsedAbout.openRoles) ? parsedAbout.openRoles : DEFAULT_SITE_CONTENT.about.openRoles,
          leadership: Array.isArray(parsedAbout.leadership) ? parsedAbout.leadership : DEFAULT_SITE_CONTENT.about.leadership,
        };

        const parsedProductsPage = parsed.productsPage || {};
        const productsPageMerged: ProductsPageContent = {
          ...DEFAULT_SITE_CONTENT.productsPage,
          ...parsedProductsPage,
          kpiStats: Array.isArray(parsedProductsPage.kpiStats) ? parsedProductsPage.kpiStats : DEFAULT_SITE_CONTENT.productsPage.kpiStats,
          handsList: Array.isArray(parsedProductsPage.handsList) ? parsedProductsPage.handsList : DEFAULT_SITE_CONTENT.productsPage.handsList,
        };

        const parsedNewsPage = parsed.newsPage || {};
        const newsPageMerged: NewsPageContent = {
          badge: parsedNewsPage.badge || 'Newsroom & Events',
          heroTitle: parsedNewsPage.heroTitle || 'Latest News & Announcements',
          heroDesc: parsedNewsPage.heroDesc || 'Stay up to date with product launches, manufacturing milestones, academic research papers, and corporate achievements.',
          categories: Array.isArray(parsedNewsPage.categories) ? parsedNewsPage.categories : ['Events', 'Corporate', 'Achievements'],
          articles: Array.isArray(parsedNewsPage.articles) ? parsedNewsPage.articles : NEWS_ARTICLES,
        };

        return {
          global: { ...DEFAULT_SITE_CONTENT.global, ...(parsed.global || {}) },
          home: { ...DEFAULT_SITE_CONTENT.home, ...(parsed.home || {}) },
          rd: {
            ...DEFAULT_SITE_CONTENT.rd,
            ...(parsed.rd || {}),
            ongoingResearch: Array.isArray(parsed.rd?.ongoingResearch) ? parsed.rd.ongoingResearch : DEFAULT_SITE_CONTENT.rd.ongoingResearch,
            researchRoles: Array.isArray(parsed.rd?.researchRoles) ? parsed.rd.researchRoles : DEFAULT_SITE_CONTENT.rd.researchRoles,
            pillars: Array.isArray(parsed.rd?.pillars) ? parsed.rd.pillars : DEFAULT_SITE_CONTENT.rd.pillars,
          },
          about: aboutMerged,
          productsPage: productsPageMerged,
          newsPage: newsPageMerged
        };
      }
    } catch (e) {
      console.warn('Failed to parse site content from localStorage:', e);
    }
    return {
      ...DEFAULT_SITE_CONTENT,
      newsPage: {
        badge: 'Newsroom & Events',
        heroTitle: 'Latest News & Announcements',
        heroDesc: 'Stay up to date with product launches, manufacturing milestones, academic research papers, and corporate achievements.',
        categories: ['Events', 'Corporate', 'Achievements'],
        articles: NEWS_ARTICLES,
      },
    };
  },

  saveSiteContent(content: FullSiteContent): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(SITE_CONTENT_VERSION_KEY, SITE_CONTENT_VERSION);
      localStorage.setItem(SITE_STORAGE_KEY, JSON.stringify(content));
      window.dispatchEvent(new CustomEvent(SITE_CONTENT_EVENT, { detail: content }));
    } catch (e) {
      console.error('Failed to save site content:', e);
    }
  },

  resetSiteContent(): FullSiteContent {
    if (typeof window === 'undefined') return DEFAULT_SITE_CONTENT;
    try {
      localStorage.removeItem(SITE_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent(SITE_CONTENT_EVENT, { detail: DEFAULT_SITE_CONTENT }));
    } catch (e) {}
    return {
      ...DEFAULT_SITE_CONTENT,
      newsPage: {
        badge: 'Newsroom & Events',
        heroTitle: 'Latest News & Announcements',
        heroDesc: 'Stay up to date with product launches, manufacturing milestones, academic research papers, and corporate achievements.',
        categories: ['Events', 'Corporate', 'Achievements'],
        articles: NEWS_ARTICLES,
      },
    };
  },

  subscribe(callback: (content: FullSiteContent) => void): () => void {
    if (typeof window === 'undefined') return () => {};
    callback(siteContentStore.getSiteContent());

    const handler = (e: any) => {
      callback(e.detail || siteContentStore.getSiteContent());
    };

    window.addEventListener(SITE_CONTENT_EVENT, handler);
    window.addEventListener('storage', (e) => {
      if (e.key === SITE_STORAGE_KEY) {
        callback(siteContentStore.getSiteContent());
      }
    });

    return () => {
      window.removeEventListener(SITE_CONTENT_EVENT, handler);
    };
  }
};
