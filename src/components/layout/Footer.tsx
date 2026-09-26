import { Mail, MapPin, Phone } from "lucide-react";
import { FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { COMPANY, NAV_LINKS, SERVICES } from "@/constants/data";

/** Site-wide footer with brand, quick links, services, and contact info. */
export function Footer() {
  return (
    <footer className="relative bg-neutral-900 text-white/80">
      <div className="absolute inset-0 grid-pattern opacity-40 pointer-events-none" />

      <div className="container relative pt-20 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div>
            <BrandLogo light />

            <p className="mt-5 text-sm text-white/60 leading-relaxed">
              Pakistan's trusted medical equipment partner since{" "}
              {COMPANY.foundedYear}. Premium technology, certified service.
            </p>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-3">

              {/* WhatsApp */}
              <a
                href={COMPANY.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 hover:bg-accent hover:border-accent transition-colors"
              >
                <FaWhatsapp className="h-4 w-4" />
              </a>

              {/* Email */}
              <a
                href={COMPANY.emailHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Email"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 hover:bg-primary hover:border-primary transition-colors"
              >
                <Mail className="h-4 w-4" />
              </a>

              {/* LinkedIn */}
              <a
                href={COMPANY.linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 hover:bg-primary hover:border-primary transition-colors"
              >
                <FaLinkedinIn className="h-4 w-4" />
              </a>

            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-syne font-bold text-white text-lg mb-5">
              Quick Links
            </h4>

            <ul className="space-y-3 text-sm">
              {NAV_LINKS.map((l) => (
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

          {/* Services */}
          <div>
            <h4 className="font-syne font-bold text-white text-lg mb-5">
              Our Services
            </h4>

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

          {/* Contact Info */}
          <div>
            <h4 className="font-syne font-bold text-white text-lg mb-5">
              Contact Info
            </h4>

            <ul className="space-y-4 text-sm text-white/70">

              {/* Address */}
              <li className="flex gap-3">
                <MapPin className="h-4 w-4 text-accent shrink-0 mt-0.5" />

                <span>{COMPANY.address}</span>
              </li>

              {/* Email */}
              <li className="flex gap-3">
                <Mail className="h-4 w-4 text-accent shrink-0 mt-0.5" />

                <a
                  href={COMPANY.emailHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent transition-colors break-all"
                >
                  {COMPANY.email}
                </a>
              </li>

              {/* Phone 1 */}
              <li className="flex gap-3">
                <Phone className="h-4 w-4 text-accent shrink-0 mt-0.5" />

                <a
                  href={COMPANY.phoneHref}
                  className="hover:text-accent transition-colors"
                >
                  {COMPANY.phone}
                </a>
              </li>

              {/* Phone 2 */}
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
        </div>

        {/* Copyright */}
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/50">
          <p>
            © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
          </p>

          <p>Made by Abdul Samad</p>
        </div>
      </div>
    </footer>
  );
}
