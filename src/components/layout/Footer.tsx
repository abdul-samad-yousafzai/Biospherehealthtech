import { Mail, MapPin, Phone } from "lucide-react";
import { FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { COMPANY, NAV_LINKS, SERVICES } from "@/constants/data";

const FOOTER_LINK_ORDER = ["Home", "About", "Products", "Services", "Careers", "Contact"];

/** Site-wide footer with brand, quick links, services, and contact info. */
export function Footer() {
  return (
    <footer className="relative bg-neutral-900 text-white/80">
      <div className="absolute inset-0 grid-pattern opacity-40 pointer-events-none" />

      <div className="container relative pt-20 pb-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div>
            <h4 className="mb-5 font-syne text-lg font-bold text-white">Company Information</h4>
            <BrandLogo light />

            <p className="mt-5 text-sm leading-relaxed text-white/60">
              Medical equipment and healthcare solutions since {COMPANY.foundedYear}, Peshawar.
            </p>
            <p className="mt-4 flex gap-3 text-sm leading-relaxed text-white/70">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>{COMPANY.address}</span>
            </p>
          </div>

          <div>
            <h4 className="mb-5 font-syne text-lg font-bold text-white">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              {NAV_LINKS.filter((l) => FOOTER_LINK_ORDER.includes(l.label))
                .sort(
                  (a, b) =>
                    FOOTER_LINK_ORDER.indexOf(a.label) - FOOTER_LINK_ORDER.indexOf(b.label),
                )
                .map((l) => (
                  <li key={l.href}>
                    <Link
                      to={l.href}
                      className="text-white/65 hover:text-accent transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5 font-syne text-lg font-bold text-white">Products &amp; Services</h4>
            <ul className="space-y-3 text-sm">
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <Link
                    to="/services"
                    className="text-white/65 hover:text-accent transition-colors"
                  >
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5 font-syne text-lg font-bold text-white">Contact Information</h4>
            <ul className="space-y-4 text-sm text-white/70">
              <li className="flex gap-3">
                <MapPin className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <span>{COMPANY.address}</span>
              </li>
              <li className="flex gap-3">
                <Mail className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <a
                  href={COMPANY.emailHref}
                  className="hover:text-accent transition-colors break-all"
                >
                  {COMPANY.email}
                </a>
              </li>
              <li className="flex gap-3">
                <Phone className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <a
                  href={COMPANY.phoneHref}
                  className="hover:text-accent transition-colors"
                >
                  {COMPANY.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <Phone className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <a
                  href={COMPANY.phoneHref1}
                  className="hover:text-accent transition-colors"
                >
                  {COMPANY.phone1}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-5 font-syne text-lg font-bold text-white">Social Media Links</h4>
            <div className="flex items-center gap-3">
              <a
                href={COMPANY.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-accent hover:bg-accent"
              >
                <FaWhatsapp className="h-4 w-4" />
              </a>
              <a
                href={COMPANY.linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-primary hover:bg-primary"
              >
                <FaLinkedinIn className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/10 text-sm text-white/50">
          <div className="flex flex-col items-start justify-between gap-2 md:flex-row">
            <p>Made by Abdul Samad</p>
            <p>A Vyntrix Nova Company</p>
          </div>
          <div className="mt-4 flex flex-col items-start justify-between gap-2 md:flex-row">
            <p>© {new Date().getFullYear()} Biosphere Healthtech. All rights reserved.</p>
            <Link to="/privacy-policy" className="transition-colors hover:text-accent">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
