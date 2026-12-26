export const COMPANY = {
  name: "Biosphere Healthtech",
  tagline: "Medical Equipment & Healthcare Solutions in Pakistan",

  phone: "+92 3052197471",
  phone1: "+92 3330909102",

  phoneHref: "tel:+923052197471",
  phoneHref1: "tel:+923330909102",

  email: "biosphere.healthtech@gmail.com",
  emailHref:
    "https://mail.google.com/mail/?view=cm&fs=1&to=biosphere.healthtech@gmail.com",

  address: "FF-708, Deans Trade Center, Peshawar",

  whatsappHref: "https://wa.me/923052197471",

  linkedinHref:
    "https://www.linkedin.com/company/biosphere-healthtech/posts/?feedView=all",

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
  ["Home", "Products", "Services", "Why Us"].includes(link.label),
);

export const MORE_NAV_LINKS = NAV_LINKS.filter((link) =>
  ["Team", "Gallery", "News & Events", "Careers", "About"].includes(
    link.label,
  ),
);

export const HERO = {
  badge: "Medical Equipment & Healthcare Solutions",

  titleStart: "Advanced",
  titleGradient: "Medical Equipment",
  titleEnd: "Solutions",

  subheading:
    "Biosphere Healthtech supplies, installs, and maintains diagnostic medical equipment, including ultrasound systems, thermal printers, and related healthcare technology for clinics and hospitals in Peshawar and across Khyber Pakhtunkhwa.",

  badges: [
    "Serving Healthcare Providers Since {foundedYear}",
    "Ultrasound Sales & Service",
    "Maintenance & Technical Support",
  ],
};

export const ABOUT = {
  eyebrow: "About Us",
  titlePrefix: "About",
  titleBrand: "Biosphere Healthtech",
  missionHeading: "Our Mission",
  visionHeading: "Our Vision",

  intro:
    "Founded in {foundedYear}, Biosphere Healthtech provides medical equipment and healthcare technology services for clinics, hospitals, and healthcare providers. We supply, install, and maintain diagnostic equipment with a focus on dependable technical support and after-sales service.",

  mission:
    "To provide reliable medical equipment and innovative healthcare technology solutions while continuously improving healthcare services and accessibility.",

  vision:
    "To become a trusted name in the healthcare technology industry and expand into medical equipment manufacturing in the future through innovation, quality, and excellence.",

  stats: [
    {
      value: 5,
      suffix: "+",
      label: "Years Experience",
      icon: "trophy",
    },
    {
      value: 200,
      suffix: "+",
      label: "Happy Clients",
      icon: "smile",
    },
    {
      value: 500,
      suffix: "+",
      label: "Equipment Installed",
      icon: "gear",
    },
  ],
};

export const SITE_CONTENT_DEFAULTS = {
  "about.intro": ABOUT.intro,
  "about.mission": ABOUT.mission,
  "about.vision": ABOUT.vision,
  "about.eyebrow": ABOUT.eyebrow,
  "about.titlePrefix": ABOUT.titlePrefix,
  "about.titleBrand": ABOUT.titleBrand,
  "about.missionHeading": ABOUT.missionHeading,
  "about.visionHeading": ABOUT.visionHeading,
} as const;

export const SERVICES = [
  {
    id: "ultrasound",
    title: "Ultrasound Sales & Services",
    icon: "wave",
    description:
      "Supply, installation, maintenance, and after-sales support for diagnostic ultrasound systems from established healthcare suppliers.",
  },

  {
    id: "amc",
    title: "AMC & Maintenance",
    icon: "shield",
    description:
      "Annual maintenance contracts with preventive servicing, equipment checks, calibration support, and responsive technical assistance to help keep medical equipment operating reliably.",
  },

  {
    id: "thermal",
    title: "Thermal Printers & Consumables",
    icon: "printer",
    description:
      "Medical thermal printers, compatible paper rolls, and related consumables for diagnostic imaging and healthcare applications.",
  },

  {
    id: "repair",
    title: "Repair & Installation",
    icon: "wrench",
    description:
      "Professional installation, equipment inspection, repair, and technical maintenance services provided by trained biomedical and technical specialists.",
  },
];

export const FEATURES = [
  {
    icon: "doctor",
    title: "Professional Team",
    text: "Trained technical specialists supporting medical equipment installation and maintenance.",
  },

  {
    icon: "clock",
    title: "Reliable Support",
    text: "Responsive technical assistance and ongoing after-sales support for healthcare providers.",
  },

  {
    icon: "medal",
    title: "Quality Equipment",
    text: "Medical equipment sourced from established and verified suppliers.",
  },

  {
    icon: "bolt",
    title: "Responsive Maintenance",
    text: "Technical maintenance and on-site service support for healthcare providers in Peshawar.",
  },

  {
    icon: "handshake",
    title: "Healthcare Partnerships",
    text: "Supporting healthcare providers with medical equipment and technical services since {foundedYear}.",
  },

  {
    icon: "money",
    title: "Competitive Service",
    text: "Practical medical equipment solutions and service options for healthcare providers.",
  },
];

export const TEAM = [
  {
    initials: "FA",
    name: "Faisal Akram",
    role: "Managing Director",
    accent: "primary" as const,
    bio:
      "Leading Biosphere Healthtech with a focus on medical equipment solutions, healthcare technology, and dependable technical support.",
    linkedin: "#",
  },

  {
    initials: "MF",
    name: "Muhammad Fahad",
    role: "Co-Founder",
    accent: "accent" as const,
    bio:
      "Contributing to medical equipment solutions, healthcare technology services, and the continued development of Biosphere Healthtech.",
    linkedin:
      "https://www.linkedin.com/in/fahad305?utm_source=share_via&utm_content=profile&utm_medium=member_android",
  },
];
