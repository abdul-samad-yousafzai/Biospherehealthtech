import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowRight, Phone, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { COMPANY, HERO } from "@/constants/data";
import { fadeUp, stagger } from "@/lib/motion";
import { applyFoundedYear, getFoundedYear } from "@/lib/foundedYear";

/** Custom medical SVG illustration — ECG pulse, ultrasound arcs, DNA helix, cross. */
function MedicalIllustration() {
  return (
    <svg viewBox="0 0 520 520" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="g1" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="hsl(210 100% 62%)" />
          <stop offset="100%" stopColor="hsl(161 100% 38%)" />
        </linearGradient>
        <linearGradient id="g2" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="hsl(210 100% 62%)" stopOpacity="0" />
          <stop offset="50%" stopColor="hsl(210 100% 62%)" />
          <stop offset="100%" stopColor="hsl(161 100% 38%)" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="hsl(210 100% 62%)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="hsl(210 100% 62%)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer glow */}
      <circle cx="260" cy="260" r="220" fill="url(#glow)" />

      {/* Concentric ultrasound arcs */}
      {[140, 175, 210].map((r, i) => (
        <motion.circle
          key={r}
          cx="260" cy="260" r={r}
          fill="none"
          stroke="url(#g1)"
          strokeWidth="1.2"
          strokeDasharray="4 8"
          opacity={0.35 - i * 0.08}
          initial={{ rotate: 0 }}
          animate={{ rotate: 360 }}
          transition={{ duration: 40 + i * 10, ease: "linear", repeat: Infinity }}
          style={{ transformOrigin: "260px 260px" }}
        />
      ))}

      {/* Central hex frame */}
      <motion.polygon
        points="260,110 380,180 380,340 260,410 140,340 140,180"
        fill="none"
        stroke="url(#g1)"
        strokeWidth="1.5"
        opacity="0.6"
        initial={{ rotate: 0 }}
        animate={{ rotate: -360 }}
        transition={{ duration: 60, ease: "linear", repeat: Infinity }}
        style={{ transformOrigin: "260px 260px" }}
      />

      {/* Medical cross */}
      <g transform="translate(260 260)">
        <rect x="-18" y="-60" width="36" height="120" rx="6" fill="url(#g1)" opacity="0.95" />
        <rect x="-60" y="-18" width="120" height="36" rx="6" fill="url(#g1)" opacity="0.95" />
        <circle cx="0" cy="0" r="10" fill="white" />
      </g>

      {/* ECG line */}
      <motion.path
        d="M 60 380 L 130 380 L 150 360 L 170 410 L 200 320 L 230 420 L 260 380 L 460 380"
        fill="none"
        stroke="url(#g2)"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.4, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.6 }}
      />

      {/* DNA helix dots */}
      {Array.from({ length: 10 }).map((_, i) => {
        const y = 80 + i * 36;
        const x1 = 260 + Math.sin(i * 0.7) * 90;
        const x2 = 260 - Math.sin(i * 0.7) * 90;
        return (
          <g key={i}>
            <circle cx={x1} cy={y} r="3.5" fill="hsl(161 100% 50%)" opacity="0.55" />
            <circle cx={x2} cy={y} r="3.5" fill="hsl(210 100% 65%)" opacity="0.55" />
            <line x1={x1} y1={y} x2={x2} y2={y} stroke="white" strokeOpacity="0.06" />
          </g>
        );
      })}
    </svg>
  );
}

function FloatingCard({
  children,
  className,
  delay = 0,
}: { children: React.ReactNode; className: string; delay?: number }) {
  return (
    <motion.div
      animate={{ y: [0, -12, 0] }}
      transition={{ duration: 5, ease: "easeInOut", repeat: Infinity, delay }}
      className={`absolute z-10 rounded-2xl glass px-4 py-3 text-white text-sm font-medium shadow-glow ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function Hero() {
  const [foundedYear, setFoundedYear] = useState(COMPANY.foundedYear);

  useEffect(() => {
    let active = true;
    void getFoundedYear().then((year) => {
      if (active) setFoundedYear(year);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="home" className="relative min-h-screen overflow-hidden bg-gradient-dark pt-24 lg:pt-28">
      {/* Mesh blobs */}
      <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-primary/30 blur-3xl opacity-60" />
      <div className="absolute top-1/3 -right-40 h-[500px] w-[500px] rounded-full bg-accent/25 blur-3xl opacity-50" />
      <div className="absolute inset-0 grid-pattern opacity-60" />

      <div className="container relative grid lg:grid-cols-2 gap-12 lg:gap-8 items-center pb-20 lg:pb-28">
        {/* Left */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="relative z-10"
        >
          <motion.div variants={fadeUp}>
            <GradientBadge variant="dark">⚕ {HERO.badge}</GradientBadge>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="mt-6 font-syne font-bold text-white text-5xl sm:text-6xl lg:text-[5rem] leading-[1.02] tracking-tight"
          >
            {HERO.titleStart}{" "}
            <span className="text-gradient bg-size-200 animate-gradient">{HERO.titleGradient}</span>{" "}
            {HERO.titleEnd}
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-xl text-lg text-white/70 leading-relaxed"
          >
            {HERO.subheading}
          </motion.p>

          <motion.div variants={fadeUp} className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-brand px-7 py-3.5 text-sm font-semibold text-white shadow-glow hover:shadow-glow-accent hover:-translate-y-0.5 transition-all"
            >
              Explore Products
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 backdrop-blur-md px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              <Phone className="h-4 w-4" />
              Contact Us
            </Link>
          </motion.div>

          <motion.ul
            variants={fadeUp}
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/70"
          >
            {HERO.badges.map((b) => (
              <li key={b} className="flex items-center gap-2">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent/20 text-accent">
                  <Check className="h-3 w-3" />
                </span>
                {applyFoundedYear(b, foundedYear)}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        {/* Right illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
          className="relative aspect-square w-full max-w-[560px] mx-auto"
        >
          <MedicalIllustration />
          <FloatingCard className="top-6 right-2 md:right-6" delay={0}>
            🫀 Ultrasound Ready
          </FloatingCard>
          <FloatingCard className="bottom-10 left-0 md:left-4" delay={1.2}>
            ✅ Equipment Certified
          </FloatingCard>
          <FloatingCard className="top-1/2 -translate-y-1/2 right-0 md:-right-4" delay={2.4}>
            🛠 Technical Maintenance
          </FloatingCard>
        </motion.div>
      </div>
    </section>
  );
}
