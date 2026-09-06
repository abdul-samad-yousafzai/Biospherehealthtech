/**
 * Centralized site content for Biosphere Healthtech.
 * Edit text here — never hardcode in JSX.
 */

export const COMPANY = {
  name: "Biosphere Healthtech",
  tagline: "Pakistan's Trusted Medical Equipment Partner",
  phone: "+92 3052197471",
  phone1: "+92 3330909102",
  phoneHref: "tel:+923052197471",
  phoneHref1: "tel:+923330909102",
  email: "biosphere.healthtech@gmail.com",
  emailHref: "mailto:biosphere.healthtech@gmail.com",
  address: "FF-708, Deans Trade Center, Peshawar",
  whatsappHref: "https://wa.me/923052197471",
  linkedinHref: "#",
  foundedYear: 2019,
};

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Services", href: "/services" },
  { label: "Why Us", href: "/why-us" },
  { label: "News & Events", href: "/news" },
  { label: "Gallery", href: "/gallery" },
  
  { label: "Team", href: "/team" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
  { label: "About", href: "/about" },
];

export const PRIMARY_NAV_LINKS = NAV_LINKS.filter((link) =>
  ["Home", "Products" ,"Services", "Why Us" ].includes(link.label),
);

export const MORE_NAV_LINKS = NAV_LINKS.filter((link) =>
  ["Team", "Gallery", "News & Events", "Careers", "About" ].includes(link.label),
);

export const HERO = {
  badge: "Pakistan's Trusted Medical Equipment Partner",
  titleStart: "Advanced",
  titleGradient: "Medical Equipment",
  titleEnd: "Solutions",
  subheading:
    "From diagnostic ultrasound to certified maintenance — Biosphere Healthtech delivers premium medical technology and lifetime support to clinics and hospitals across Khyber Pakhtunkhwa.",
  badges: ["ISO Certified Partners", "5+ Years Experience", "Peshawar's #1 Choice"],
};

export const ABOUT = {
  intro:
    "Founded in 2019, Biosphere Healthtech bridges the gap between world-class medical technology and the clinicians who depend on it. We supply, install, and maintain diagnostic equipment trusted by leading healthcare providers across Pakistan.",
  mission:
    "To modernize Pakistan's medical equipment supply chain with verified products, transparent pricing, and uncompromising after-sales care.",
  vision:
    "A future where every clinic — urban or rural — has reliable access to certified diagnostic technology and rapid technical support.",
  stats: [
    { value: 5, suffix: "+", label: "Years Experience", icon: "trophy" },
    { value: 200, suffix: "+", label: "Happy Clients", icon: "smile" },
    { value: 500, suffix: "+", label: "Equipment Installed", icon: "gear" },
  ],
};

export const SERVICES = [
  {
    id: "ultrasound",
    title: "Ultrasound Sales & Services",
    icon: "wave",
    description:
      "Supply, installation, and after-sales support for premium diagnostic ultrasound systems from certified global manufacturers.",
  },
  {
    id: "amc",
    title: "AMC & Maintenance",
    icon: "shield",
    description:
      "Annual maintenance contracts engineered for 99.9% uptime — preventive servicing, calibration, and priority response.",
  },
  {
    id: "thermal",
    title: "Thermal Printers & Consumables",
    icon: "printer",
    description:
      "Medical-grade thermal printers, paper rolls, and a reliable consumable supply chain — never run out mid-procedure.",
  },
  {
    id: "repair",
    title: "Repair & Installation",
    icon: "wrench",
    description:
      "On-site repair, calibration, and certified installation of medical devices by trained biomedical technicians.",
  },
];

export const FEATURES = [
  { icon: "doctor", title: "Professional Team", text: "Trained, certified technical specialists." },
  { icon: "clock", title: "Reliable Support", text: "Rapid response and ongoing after-sales care." },
  { icon: "medal", title: "Quality Equipment", text: "Only sourced from verified, certified manufacturers." },
  { icon: "bolt", title: "Fast Maintenance", text: "Same-day on-site service across Peshawar." },
  { icon: "handshake", title: "Trusted Solutions", text: "5+ years of proven healthcare partnerships." },
  { icon: "money", title: "Affordable Service", text: "Competitive pricing without compromising quality." },
];

export const TEAM = [
  {
    initials: "FA",
    name: "Faisal Akram",
    role: "Managing Director",
    accent: "primary" as const,
    bio: "Leading Biosphere Healthtech with a vision to modernize Pakistan's medical equipment supply chain.",
    linkedin: "#",
  },
  {
    initials: "MF",
    name: "Muhammad Fahad",
    role: "Director Operations",
    accent: "accent" as const,
    bio: "Strategic Partner at Biosphere Healthtech, contributing to innovative medical equipment solutions and healthcare technology services.",
    linkedin: "https://www.linkedin.com/in/fahad305?utm_source=share_via&utm_content=profile&utm_medium=member_android",
  },
];
