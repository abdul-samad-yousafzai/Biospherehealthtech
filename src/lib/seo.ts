import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { z } from "zod";
import routeSeo from "@/constants/seo-routes.json";
import { COMPANY } from "@/constants/data";
import { applyFoundedYear, getFoundedYear } from "@/lib/foundedYear";
import { getSiteContentRows } from "@/lib/siteContent";

export const SEO_PAGES = [
  { key: "home", path: "/", label: "Home" },
  { key: "about", path: "/about", label: "About" },
  { key: "products", path: "/products", label: "Products" },
  { key: "services", path: "/services", label: "Services" },
  { key: "why-us", path: "/why-us", label: "Why Us" },
  { key: "team", path: "/team", label: "Team" },
  { key: "gallery", path: "/gallery", label: "Gallery" },
  { key: "news", path: "/news", label: "News & Events" },
  { key: "careers", path: "/careers", label: "Careers" },
  { key: "contact", path: "/contact", label: "Contact" },
] as const;

export type SeoPageKey = (typeof SEO_PAGES)[number]["key"];
export type SeoMetadata = { title: string; description: string };

const seoPageSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(70, "Maximum length is 70 characters."),
  description: z
    .string()
    .trim()
    .min(1, "Description is required.")
    .max(160, "Maximum length is 160 characters."),
});

export const seoSettingsSchema = z.object({
  home: seoPageSchema,
  about: seoPageSchema,
  products: seoPageSchema,
  services: seoPageSchema,
  "why-us": seoPageSchema,
  team: seoPageSchema,
  gallery: seoPageSchema,
  news: seoPageSchema,
  careers: seoPageSchema,
  contact: seoPageSchema,
});

export type SeoSettingsForm = Record<SeoPageKey, SeoMetadata>;
type SiteContentSeoRow = { key: string; value: string };

export const SEO_SETTINGS_DEFAULTS: SeoSettingsForm = {
  home: routeSeo["/"],
  about: routeSeo["/about"],
  products: routeSeo["/products"],
  services: routeSeo["/services"],
  "why-us": routeSeo["/why-us"],
  team: routeSeo["/team"],
  gallery: routeSeo["/gallery"],
  news: routeSeo["/news"],
  careers: routeSeo["/careers"],
  contact: routeSeo["/contact"],
};

const routeMetadata: Record<string, SeoMetadata> = routeSeo;
const siteUrl = "https://biospherehealthtech.vercel.app";

export function mergeSeoSettingsRows(rows: SiteContentSeoRow[]): SeoSettingsForm {
  const settings: SeoSettingsForm = { ...SEO_SETTINGS_DEFAULTS };

  for (const { key } of SEO_PAGES) {
    const title = rows.find((row) => row.key === `seo.${key}.title`)?.value.trim();
    const description = rows.find((row) => row.key === `seo.${key}.description`)?.value.trim();
    settings[key] = {
      title: title || SEO_SETTINGS_DEFAULTS[key].title,
      description: description || SEO_SETTINGS_DEFAULTS[key].description,
    };
  }

  return settings;
}

function updateMeta(selector: string, value: string) {
  const element = document.querySelector<HTMLMetaElement>(selector);
  if (element) element.content = value;
}

function applyRouteMetadata(pathname: string, metadata: SeoMetadata) {
  const canonicalUrl = new URL(pathname, `${siteUrl}/`).href;
  document.title = metadata.title;
  updateMeta('meta[name="description"]', metadata.description);
  updateMeta('meta[property="og:title"]', metadata.title);
  updateMeta('meta[property="og:description"]', metadata.description);
  updateMeta('meta[property="og:url"]', canonicalUrl);
  updateMeta('meta[name="twitter:title"]', metadata.title);
  updateMeta('meta[name="twitter:description"]', metadata.description);

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.href = canonicalUrl;
}

export function useRouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const defaults = routeMetadata[pathname];
    if (!defaults) return;

    applyRouteMetadata(pathname, {
      title: applyFoundedYear(defaults.title, COMPANY.foundedYear),
      description: applyFoundedYear(defaults.description, COMPANY.foundedYear),
    });

    let active = true;
    void Promise.all([getSiteContentRows(), getFoundedYear()])
      .then(([rows, foundedYear]) => {
        if (!active) return;
        const metadata = mergeSeoSettingsRows(rows);
        const page = SEO_PAGES.find((entry) => entry.path === pathname);
        if (page) {
          const pageMetadata = metadata[page.key];
          applyRouteMetadata(pathname, {
            title: applyFoundedYear(pageMetadata.title, foundedYear),
            description: applyFoundedYear(pageMetadata.description, foundedYear),
          });
        }
      })
      .catch((error) => {
        console.error("[seo] Unable to load SEO settings; using seo-routes.json.", error);
      });

    return () => {
      active = false;
    };
  }, [pathname]);
}
