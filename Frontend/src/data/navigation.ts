import { NavColumn } from '../types';

export const TECHNOLOGY_MENU: NavColumn[] = [
  {
    heading: "HUTARK A Series",
    viewAllHref: "/products?series=A%20Series",
    viewAllLabel: "View Full A Series",
    items: [
      { title: "HUTARK A3 Ultra", href: "/products/A3Ultra", img: "/uploads/images/20261019/d000d7c155d324f34dde6ae2d90e04b8.png" },
      { title: "HUTARK A3", href: "/products/A3", img: "/uploads/images/20260429/a657e46f829152dbed8c7cd370ef8054.png" },
      { title: "HUTARK A2 Ultra", href: "/products/A2_Ultra", img: "/uploads/images/20250922/7528a0359f8f7e09788972bdb5c35c2a.png" },
      { title: "HUTARK A2 Lite", href: "/products/A2_Pro", img: "/uploads/images/20250924/07684c1e0bf74d8cec9aab593d3afa8a.png" },
    ]
  },
  {
    heading: "HUTARK X Series",
    viewAllHref: "/products?series=X%20Series",
    viewAllLabel: "View Full X Series",
    items: [
      { title: "HUTARK X2", href: "/products/X2", img: "/uploads/images/20250924/bcdaf302f10439090f551e9906ef7285.png" },
      { title: "HUTARK X1", href: "/products/X1", img: "/uploads/images/20250115/93ff145215289a6030b2e08d06815827.png" },
    ]
  },
  {
    heading: "HUTARK G Series",
    viewAllHref: "/products?series=G%20Series",
    viewAllLabel: "View Full G Series",
    items: [
      { title: "HUTARK G2", href: "/products/G2", img: "/uploads/images/20251031/afa47f3a6d43c28b95a1534ed8310ad7.png" },
      { title: "HUTARK G1 Max", href: "/products/G1_MAX", img: "/uploads/images/20240911/f3a327b21c97a466b04d58503326cfad.png" },
      { title: "HUTARK G1", href: "/products/G1", img: "/uploads/images/20241230/1968be56db5f4f93c2d514a82df24944.png" },
    ]
  },
  {
    heading: "Models & Platforms",
    items: [
      { title: "Genie Studio", href: "https://genie.agibot.com", tag: "Platform" },
      { title: "Data Service", href: "https://www.maniformer.ai/en", tag: "AI Service" },
    ]
  },
  {
    heading: "HUTARK D Series",
    viewAllHref: "/products?series=D%20Series",
    viewAllLabel: "View Full D Series",
    items: [
      { title: "D1 Pro/Edu", href: "/products/D1_Pro", img: "/uploads/images/20250924/e044a723bc5ab5aa5b3a8e0a09bd51e0.png" },
      { title: "D1 Ultra", href: "/products/D1Ultra", img: "/uploads/images/20250924/833452d6caa40f2728dae867dcdcfc2a.png" },
      { title: "D1 Max", href: "/products/D1_Max", img: "/uploads/images/20260429/6cc43e41089201e697d1bb7de197b8e8.png" },
      { title: "D1 MaxPro", href: "/products/D1_MaxPro", img: "/uploads/images/20260429/f8c7c25c4ee29d792692196a875d0b91.png" },
    ]
  },
  {
    heading: "AGILINK Dexterous Hands",
    viewAllHref: "/products?series=hands",
    viewAllLabel: "View Full Hands Series",
    items: [
      { title: "OmniHand Ultra-T", href: "https://www.agilink-ai.com/omni-hand3-ultra-t.html", img: "/uploads/images/20261029/a8f6153c54f1851135bef57ff7a62e92.png" },
      { title: "OmniHand Ultra", href: "https://www.agilink-ai.com/ultra-m.html", img: "/uploads/images/20261029/ab417d4fd3a44c0f004c2bdf554ff9d1.png" },
      { title: "OmniHand", href: "https://www.agilink-ai.com/omni-hand3.html", img: "/uploads/images/20261029/a3ef97f9da1cc8fa12c180e795e0775e.png" },
      { title: "OmniHand Lite", href: "https://www.agilink-ai.com/omni-hand3-lite.html", img: "/uploads/images/20261029/88cbcbd68744e1f44ea1359d5eda61dc.png" },
    ]
  },
  {
    heading: "HUTARK C Series",
    viewAllHref: "/products?series=C%20Series",
    viewAllLabel: "View Full C Series",
    items: [
      { title: "HUTARK C5 Cleaning", href: "/products/C5", img: "/uploads/images/20251023/d59c5681d6db5d368849ac13334e98e9.png" },
    ]
  },
  {
    heading: "Documentation & Ecosystem",
    items: [
      { title: "Link-U OS", href: "/technology" },
      { title: "Product Brochures", href: "/products" },
      { title: "Security & Trust", href: "/about" },
    ]
  }
];

export const ABOUT_MENU = [
  {
    heading: "About HUTARK",
    items: [
      { title: "Who We Are", href: "/about#Identity" },
      { title: "Mission & Vision", href: "/about#Purpose" },
      { title: "Our Values", href: "/about#Ethos" },
      { title: "Milestones & Journey", href: "/about#Journey" },
      { title: "Our Team & CEO", href: "/about#Team" },
      { title: "Opening Roles (Careers)", href: "/about#Careers" },
    ]
  },
  {
    heading: "News & Events",
    items: [
      { title: "Newsroom", href: "/news" },
      { title: "Annual Partner Conference (APC)", href: "/news/apc-2026" },
    ]
  }
];

export const PRODUCTS_MENU: NavColumn[] = TECHNOLOGY_MENU;

