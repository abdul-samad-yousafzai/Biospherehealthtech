import { motion, useMotionValue, useTransform } from "framer-motion";
import { Linkedin } from "lucide-react";
import { fadeUp } from "@/lib/motion";

interface TeamCardProps {
  initials: string;
  name: string;
  role: string;
  bio: string;
  accent: "primary" | "accent";
  linkedin: string;
  imageUrl?: string | null;
}

/** Team card with subtle 3D tilt on hover. */
export function TeamCard({ initials, name, role, bio, accent, linkedin, imageUrl }: TeamCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-50, 50], [6, -6]);
  const rotateY = useTransform(x, [-50, 50], [-6, 6]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left - rect.width / 2);
    y.set(e.clientY - rect.top - rect.height / 2);
  }
  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  const gradient = accent === "primary"
    ? "from-primary to-primary-light"
    : "from-accent to-primary-light";
  const badgeBg = accent === "primary"
    ? "bg-primary/10 text-primary border-primary/20"
    : "bg-accent/10 text-accent border-accent/20";

  return (
    <motion.div
      variants={fadeUp}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      className="relative rounded-3xl bg-card p-8 md:p-10 shadow-soft hover:shadow-elegant transition-shadow duration-500 border border-neutral-100"
    >
      <div className="flex flex-col items-center text-center">
        <div className={`mb-6 flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${gradient} text-white font-syne font-bold text-3xl shadow-glow`}>
          {imageUrl ? <img src={imageUrl} alt={name} className="h-full w-full object-cover" /> : initials}
        </div>
        <h3 className="font-syne font-bold text-2xl text-neutral-900">{name}</h3>
        <span className={`mt-3 inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${badgeBg}`}>
          {role}
        </span>
        <p className="mt-5 text-neutral-500 leading-relaxed max-w-sm">{bio}</p>
        <a
          href={linkedin}
          aria-label={`${name} on LinkedIn`}
          className="mt-6 inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 hover:bg-primary hover:text-white hover:border-primary transition-colors"
        >
          <Linkedin className="h-4 w-4" />
        </a>
      </div>
    </motion.div>
  );
}
