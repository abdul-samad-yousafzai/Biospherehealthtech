interface GradientBadgeProps {
  children: React.ReactNode;
  pulse?: boolean;
  variant?: "light" | "dark";
}

/** Pill chip with pulse dot — used in hero / above-the-fold accents. */
export function GradientBadge({ children, pulse = true, variant = "light" }: GradientBadgeProps) {
  const base =
    variant === "dark"
      ? "bg-white/5 border-white/15 text-white/90"
      : "bg-white/80 border-primary/15 text-neutral-800";
  return (
    <span className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide backdrop-blur-md ${base}`}>
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
        </span>
      )}
      {children}
    </span>
  );
}
