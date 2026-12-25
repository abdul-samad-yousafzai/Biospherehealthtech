import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import routeSeo from "@/constants/seo-routes.json";

interface SeoMetadata {
  title: string;
  description: string;
}

const routeMetadata: Record<string, SeoMetadata> = routeSeo;
const siteUrl = "https://biospherehealthtech.vercel.app";

function updateMeta(selector: string, value: string) {
  const element = document.querySelector<HTMLMetaElement>(selector);
  if (element) element.content = value;
}

export function useRouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const metadata = routeMetadata[pathname];
    if (!metadata) return;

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
  }, [pathname]);
}
