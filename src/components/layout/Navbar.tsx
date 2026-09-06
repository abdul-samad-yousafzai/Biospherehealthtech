import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { MORE_NAV_LINKS, PRIMARY_NAV_LINKS } from "@/constants/data";

/** Sticky, blur-glass navbar that morphs after 80px scroll. */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const location = useLocation();
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
    setMobileMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) setMoreOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMoreOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Hero page (/) has dark backdrop — keep navbar transparent text until scroll.
  const onHero = location.pathname === "/" && !scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/85 backdrop-blur-xl shadow-soft border-b border-neutral-100"
          : "bg-transparent"
      }`}
    >
      <div className="container flex h-16 md:h-20 items-center justify-between">
        <BrandLogo light={onHero} />

        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
          {PRIMARY_NAV_LINKS.filter((link) => link.label !== "Contact").map((l) => (
            <NavLink
              key={l.href}
              to={l.href}
              end={l.href === "/"}
              className={({ isActive }) =>
                `underline-slide text-sm font-medium transition-colors ${
                  isActive
                    ? "text-primary"
                    : onHero
                    ? "text-white/80 hover:text-white"
                    : "text-neutral-700 hover:text-primary"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
              <div ref={moreMenuRef} className="relative">
                <button
                  type="button"
                  aria-expanded={moreOpen}
                  aria-haspopup="menu"
                  onClick={() => setMoreOpen((value) => !value)}
                  className={`underline-slide inline-flex items-center gap-1 text-sm font-medium transition-colors ${
                    MORE_NAV_LINKS.some((link) => location.pathname === link.href || location.pathname.startsWith(`${link.href}/`))
                      ? "text-primary"
                      : onHero ? "text-white/80 hover:text-white" : "text-neutral-700 hover:text-primary"
                  }`}
                >
                  More <ChevronDown className={`h-4 w-4 transition-transform ${moreOpen ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {moreOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      role="menu"
                      className="absolute left-1/2 top-full mt-4 w-52 -translate-x-1/2 rounded-2xl border border-neutral-100 bg-white p-2 shadow-elegant"
                    >
                      {MORE_NAV_LINKS.map((link) => (
                        <NavLink
                          key={link.href}
                          to={link.href}
                          role="menuitem"
                          onClick={() => setMoreOpen(false)}
                          className={({ isActive }) => `block rounded-xl px-3 py-2.5 text-sm transition-colors ${isActive || location.pathname.startsWith(`${link.href}/`) ? "bg-primary/10 font-semibold text-primary" : "text-neutral-700 hover:bg-neutral-50 hover:text-primary"}`}
                        >
                          {link.label}
                        </NavLink>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <NavLink
                to="/contact"
                className={({ isActive }) => `underline-slide text-sm font-medium transition-colors ${isActive ? "text-primary" : onHero ? "text-white/80 hover:text-white" : "text-neutral-700 hover:text-primary"}`}
              >
                Contact
              </NavLink>
            </nav>

        <button
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={`lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border ${
            onHero
              ? "border-white/20 bg-white/10 text-white"
              : "border-neutral-200 bg-white/80 text-neutral-800"
          }`}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden absolute inset-x-0 top-full bg-white/95 backdrop-blur-xl border-t border-neutral-100 shadow-elegant"
          >
            <motion.nav
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
              className="container flex flex-col py-6"
            >
              {PRIMARY_NAV_LINKS.filter((link) => link.label !== "Contact").map((l) => (
                <motion.div
                  key={l.href}
                  variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
                >
                  <NavLink
                    to={l.href}
                    end={l.href === "/"}
                    className={({ isActive }) =>
                      `block py-3 text-base font-medium border-b border-neutral-100 ${
                        isActive ? "text-primary" : "text-neutral-800"
                      }`
                    }
                  >
                    {l.label}
                  </NavLink>
                </motion.div>
              ))}
              <button
                type="button"
                aria-expanded={mobileMoreOpen}
                aria-controls="mobile-more-menu"
                onClick={() => setMobileMoreOpen((value) => !value)}
                className="flex items-center justify-between border-b border-neutral-100 py-3 text-left text-base font-medium text-neutral-800"
              >
                More <ChevronDown className={`h-4 w-4 transition-transform ${mobileMoreOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence initial={false}>
                {mobileMoreOpen && (
                  <motion.div id="mobile-more-menu" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pl-4">
                    {MORE_NAV_LINKS.map((link) => (
                      <NavLink key={link.href} to={link.href} onClick={() => setMobileMoreOpen(false)} className={({ isActive }) => `block border-b border-neutral-100 py-3 text-sm ${isActive || location.pathname.startsWith(`${link.href}/`) ? "font-semibold text-primary" : "text-neutral-700"}`}>
                        {link.label}
                      </NavLink>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
              <NavLink
                to="/contact"
                className={({ isActive }) => `block border-b border-neutral-100 py-3 text-base font-medium ${isActive ? "text-primary" : "text-neutral-800"}`}
              >
                Contact
              </NavLink>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
