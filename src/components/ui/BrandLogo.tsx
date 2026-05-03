import { Link } from "react-router-dom";

interface BrandLogoProps {
  light?: boolean;
}

/** Biosphere Healthtech wordmark with pulse-icon SVG. */
export function BrandLogo({ light = false }: BrandLogoProps) {
  return (
    <Link to="/" className="flex items-center gap-2.5 group" aria-label="Biosphere Healthtech home">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-brand shadow-glow">
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-white" aria-hidden="true">
          <path
            d="M2 12h3l2-6 4 12 3-9 2 4h6"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="absolute inset-0 rounded-xl bg-accent/40 animate-pulse-slow blur-md -z-10" />
      </span>
      <span className="font-syne font-bold text-lg tracking-tight">
        <span className={light ? "text-white" : "text-neutral-900"}>Biosphere</span>
        <span className="text-gradient ml-1">Healthtech</span>
      </span>
    </Link>
  );
}
