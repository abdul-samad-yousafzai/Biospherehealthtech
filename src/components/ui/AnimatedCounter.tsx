import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useCountUp } from "@/hooks/useCountUp";

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  duration?: number;
}

/** Animated number that counts up when scrolled into view (once). */
export function AnimatedCounter({ target, suffix = "", duration = 1800 }: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const value = useCountUp(target, duration, inView);

  return (
    <motion.span
      ref={ref}
      className="font-space font-bold tabular-nums"
    >
      {value}
      {suffix}
    </motion.span>
  );
}
