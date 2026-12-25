import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";

interface SectionHeaderProps {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: string;
  align?: "center" | "left";
  light?: boolean;
  headingAs?: "h1" | "h2";
}

/**
 * SectionHeader — reusable eyebrow + title + subtitle block.
 */
export function SectionHeader({ eyebrow, title, subtitle, align = "center", light = false, headingAs: Heading = "h2" }: SectionHeaderProps) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : "text-left"} mb-14 md:mb-20`}
    >
      {eyebrow && (
        <div className={`inline-flex items-center gap-2 mb-4 text-xs font-medium uppercase tracking-[0.2em] ${light ? "text-accent" : "text-primary"}`}>
          <span className="h-px w-8 bg-current opacity-60" />
          {eyebrow}
          <span className="h-px w-8 bg-current opacity-60" />
        </div>
      )}
      <Heading className={`text-4xl md:text-5xl lg:text-6xl font-syne font-bold leading-[1.05] ${light ? "text-white" : "text-neutral-900"}`}>
        {title}
      </Heading>
      {subtitle && (
        <p className={`mt-5 text-lg leading-relaxed ${light ? "text-white/70" : "text-neutral-500"}`}>
          {subtitle}
        </p>
      )}
      <div className={`mt-6 h-1 w-16 rounded-full bg-gradient-brand ${align === "center" ? "mx-auto" : ""}`} />
    </motion.div>
  );
}
