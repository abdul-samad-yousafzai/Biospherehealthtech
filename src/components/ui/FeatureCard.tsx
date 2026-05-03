import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  text: string;
}

/** Glassmorphic feature card for the dark "Why Us" section. */
export function FeatureCard({ icon, title, text }: FeatureCardProps) {
  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -6 }}
      className="group relative rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm transition-all duration-300 hover:bg-white/[0.08] hover:border-white/20 hover:shadow-glow"
    >
      <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-glow group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="font-syne font-bold text-xl text-white mb-2">{title}</h3>
      <p className="text-white/65 leading-relaxed">{text}</p>
    </motion.div>
  );
}
