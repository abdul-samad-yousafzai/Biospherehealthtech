import { SITE_CONTENT_DEFAULTS } from "@/constants/data";
import { supabase } from "@/lib/supabase";

export type SiteContentKey = keyof typeof SITE_CONTENT_DEFAULTS;
export type SiteContent = Record<SiteContentKey, string>;

type SiteContentRow = {
  key: string;
  value: string;
};

export function mergeSiteContentRows(rows: SiteContentRow[]): SiteContent {
  const content: SiteContent = { ...SITE_CONTENT_DEFAULTS };

  for (const row of rows) {
    if (isSiteContentKey(row.key) && row.value.trim()) {
      content[row.key] = row.value;
    }
  }

  return content;
}

export async function getSiteContentRows(): Promise<SiteContentRow[]> {
  const result = await supabase.from("site_content").select("key, value");
  if (result.error) throw result.error;
  return (result.data ?? []) as SiteContentRow[];
}

export async function getSiteContent(): Promise<SiteContent> {
  try {
    return mergeSiteContentRows(await getSiteContentRows());
  } catch (error) {
    console.error("[site-content] Unable to load content; using default text.", error);
    return mergeSiteContentRows([]);
  }
}

export async function saveSiteContent(content: SiteContent) {
  const rows = Object.entries(content).map(([key, value]) => ({ key, value: value.trim() }));
  const result = await supabase.from("site_content").upsert(rows, { onConflict: "key" });
  if (result.error) throw result.error;
}

function isSiteContentKey(key: string): key is SiteContentKey {
  return Object.prototype.hasOwnProperty.call(SITE_CONTENT_DEFAULTS, key);
}
