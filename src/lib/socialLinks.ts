import { z } from "zod";
import { supabase } from "@/lib/supabase";

export const SOCIAL_PLATFORMS = [
  "whatsapp",
  "linkedin",
  "facebook",
  "instagram",
  "youtube",
  "x",
  "tiktok",
  "other",
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export const socialLinkSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORMS),
  label: z
    .string()
    .trim()
    .min(2, "Label must be at least 2 characters.")
    .max(80, "Label must be no more than 80 characters."),
  url: z
    .string()
    .trim()
    .max(300, "URL must be no more than 300 characters.")
    .url("Enter a valid URL.")
    .refine((value) => value.startsWith("https://"), "URL must start with https://."),
  is_active: z.boolean(),
  display_order: z.number().int().min(0, "Display order must be zero or greater."),
});

export const socialLinksSchema = z.array(socialLinkSchema);
export type SocialLinkInput = z.infer<typeof socialLinkSchema>;
export type SocialLinkRecord = SocialLinkInput & { id: string };
export type SocialLinkSaveInput = SocialLinkInput & { id?: string };
export type SocialLinkPayload = SocialLinkInput;

export function buildSocialLinkPayload(link: SocialLinkSaveInput): {
  id?: string;
  payload: SocialLinkPayload;
} {
  const { id, ...values } = link;
  return id
    ? { id, payload: socialLinkSchema.parse(values) }
    : { payload: socialLinkSchema.parse(values) };
}

export function formatSupabaseError(error: unknown, fallback: string): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error
  ) {
    const code = String((error as { code?: unknown }).code ?? "");
    const message = String((error as { message?: unknown }).message ?? "");
    return code && message ? `${code}: ${message}` : message || code || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

export function isSocialPlatform(value: string): value is SocialPlatform {
  return SOCIAL_PLATFORMS.some((platform) => platform === value);
}

type SocialLinkRow = {
  id: unknown;
  platform: unknown;
  label: unknown;
  url: unknown;
  is_active: unknown;
  display_order: unknown;
};

export function parseSocialLinkRows(rows: unknown): SocialLinkRecord[] {
  if (!Array.isArray(rows)) return [];

  return rows.flatMap((row: SocialLinkRow) => {
    const { id, ...values } = row;
    const parsed = socialLinkSchema.safeParse(values);
    return typeof id === "string" && parsed.success ? [{ id, ...parsed.data }] : [];
  });
}

export async function getSocialLinks(includeInactive = false): Promise<SocialLinkRecord[]> {
  const query = supabase
    .from("social_links")
    .select("id, platform, label, url, is_active, display_order");
  const result = includeInactive
    ? await query.order("display_order", { ascending: true })
    : await query
        .eq("is_active", true)
        .order("display_order", { ascending: true });

  if (result.error) throw result.error;
  return parseSocialLinkRows(result.data);
}

export async function saveSocialLinks(links: SocialLinkSaveInput[]): Promise<SocialLinkRecord[]> {
  if (links.length === 0) return [];

  const saved: SocialLinkRecord[] = [];
  for (const link of links) {
    const { id, payload } = buildSocialLinkPayload(link);
    if (id) {
      const result = await supabase
        .from("social_links")
        .update(payload)
        .eq("id", id)
        .select("id, platform, label, url, is_active, display_order")
        .maybeSingle();
      if (result.error) throw result.error;
      if (!result.data) throw new Error("Social account not found or permission denied.");
      const parsed = parseSocialLinkRows([result.data]);
      if (parsed.length !== 1) throw new Error("Saved social account could not be loaded.");
      saved.push(parsed[0]);
    } else {
      const result = await supabase
        .from("social_links")
        .insert(payload)
        .select("id, platform, label, url, is_active, display_order")
        .single();
      if (result.error) throw result.error;
      const parsed = parseSocialLinkRows([result.data]);
      if (parsed.length !== 1) throw new Error("Saved social account could not be loaded.");
      saved.push(parsed[0]);
    }
  }
  return saved;
}

export async function deleteSocialLink(id: string): Promise<void> {
  const result = await supabase
    .from("social_links")
    .delete()
    .eq("id", id);
  if (result.error) throw result.error;
}
