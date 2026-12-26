import { useEffect, useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLink,
  FaLinkedinIn,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import type { IconType } from "react-icons";
import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { COMPANY, NAV_LINKS, SERVICES } from "@/constants/data";
import {
  buildMailtoHref,
  buildTelephoneHref,
  buildWhatsAppHref,
  COMPANY_CONTACT_DEFAULTS,
  getCompanyContactSettings,
  type CompanyContactSettings,
} from "@/lib/siteContent";
import { applyFoundedYear, getFoundedYear } from "@/lib/foundedYear";
import {
  getSocialLinks,
  type SocialLinkRecord,
  type SocialPlatform,
} from "@/lib/socialLinks";

const FOOTER_LINK_ORDER = ["Home", "About", "Products", "Services", "Careers", "Contact"];
const SOCIAL_ICONS: Record<SocialPlatform, IconType> = {
  whatsapp: FaWhatsapp,
  linkedin: FaLinkedinIn,
  facebook: FaFacebookF,
  instagram: FaInstagram,
  youtube: FaYoutube,
  x: FaXTwitter,
  tiktok: FaTiktok,
  other: FaLink,
};

/** Site-wide footer with brand, quick links, services, and contact info. */
export function Footer() {
  const [contact, setContact] = useState<CompanyContactSettings>(COMPANY_CONTACT_DEFAULTS);
  const [foundedYear, setFoundedYear] = useState(COMPANY.foundedYear);
  const [socialLinks, setSocialLinks] = useState<SocialLinkRecord[]>([]);

  useEffect(() => {
    let active = true;
    void getCompanyContactSettings().then((settings) => {
      if (active) setContact(settings);
    });
    void getFoundedYear().then((year) => {
      if (active) setFoundedYear(year);
    });
    void getSocialLinks()
      .then((links) => {
        if (active) setSocialLinks(links);
      })
      .catch((error) => {
        console.error("[social-links] Unable to load active social links.", error);
        if (active) setSocialLinks([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const emailHref = buildMailtoHref(contact.email);
  const phoneHref = buildTelephoneHref(contact.phone);
  const phone1Href = buildTelephoneHref(contact.phone1);
  const whatsappHref = buildWhatsAppHref(contact.whatsapp);

  return (
    <footer className="relative bg-neutral-900 text-white/80">
      <div className="absolute inset-0 grid-pattern opacity-40 pointer-events-none" />

      <div className="container relative pt-20 pb-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div>
            <h4 className="mb-5 font-syne text-lg font-bold text-white">Company Information</h4>
            <BrandLogo light />

            <p className="mt-5 text-sm leading-relaxed text-white/60">
              {applyFoundedYear("Medical equipment and healthcare solutions since {foundedYear}, Peshawar.", foundedYear)}
            </p>
            <p className="mt-4 flex gap-3 text-sm leading-relaxed text-white/70">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>{contact.address}</span>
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
                <span>{contact.address}</span>
              </li>
              <li className="flex gap-3">
                <Mail className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                {emailHref ? (
                  <a
                    href={emailHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition-colors break-all"
                  >
                    {contact.email}
                  </a>
                ) : (
                  <span className="break-all">{contact.email}</span>
                )}
              </li>
              <li className="flex gap-3">
                <Phone className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                {phoneHref ? (
                  <span className="flex items-center gap-2">
                    <a href={phoneHref} className="hover:text-accent transition-colors">
                      {contact.phone}
                    </a>
                    {whatsappHref && (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="WhatsApp"
                        className="text-accent transition-colors hover:text-white"
                      >
                        <FaWhatsapp className="h-4 w-4" />
                      </a>
                    )}
                  </span>
                ) : (
                  <span>{contact.phone}</span>
                )}
              </li>
              <li className="flex gap-3">
                <Phone className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                {phone1Href ? (
                  <span className="flex items-center gap-2">
                    <a href={phone1Href} className="hover:text-accent transition-colors">
                      {contact.phone1}
                    </a>
                    {whatsappHref && (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="WhatsApp"
                        className="text-accent transition-colors hover:text-white"
                      >
                        <FaWhatsapp className="h-4 w-4" />
                      </a>
                    )}
                  </span>
                ) : (
                  <span>{contact.phone1}</span>
                )}
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-5 font-syne text-lg font-bold text-white">Social Media Links</h4>
            <div className="flex items-center gap-3">
              {socialLinks.map((socialLink) => {
                const Icon = SOCIAL_ICONS[socialLink.platform];
                const href =
                  socialLink.platform === "whatsapp"
                    ? buildWhatsAppHref(contact.whatsapp)
                    : socialLink.url;
                if (!href) return null;
                const hoverStyle =
                  socialLink.platform === "whatsapp"
                    ? "hover:border-accent hover:bg-accent"
                    : "hover:border-primary hover:bg-primary";
                return (
                  <a
                    key={socialLink.id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={socialLink.label}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 transition-colors ${hoverStyle}`}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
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
