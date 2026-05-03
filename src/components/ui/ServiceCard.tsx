import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { fadeUp } from "@/lib/motion";

interface ServiceCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

/** Premium service card with gradient border + icon container. */
export function ServiceCard({ title, description, icon }: ServiceCardProps) {
  return (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      className="group relative rounded-3xl p-[1.5px] bg-gradient-to-br from-primary/20 via-transparent to-accent/20 hover:from-primary hover:to-accent transition-all duration-500"
    >
      <div className="relative h-full rounded-[calc(1.5rem-1px)] bg-card p-7 md:p-8 shadow-soft group-hover:shadow-elegant transition-shadow duration-500">
        <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-glow group-hover:scale-105 transition-transform duration-300">
          {icon}
        </div>
        <h3 className="font-syne font-bold text-xl md:text-2xl text-neutral-900 mb-3">{title}</h3>
        <p className="text-neutral-500 leading-relaxed mb-6">{description}</p>
        <Link
          to="/contact"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary group/link"
          aria-label={`Learn more about ${title}`}
        >
          Learn More
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1" />
        </Link>
      </div>
    </motion.article>
  );
}
