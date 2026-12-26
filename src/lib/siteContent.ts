import { z } from "zod";
import { COMPANY, SITE_CONTENT_DEFAULTS } from "@/constants/data";
import { COMPANY_FOUNDED_YEAR_KEY, foundedYearSchema } from "@/lib/foundedYear";
import { supabase } from "@/lib/supabase";

export type SiteContentKey = keyof typeof SITE_CONTENT_DEFAULTS;
export type SiteContent = Record<SiteContentKey, string>;

export type SiteContentRow = {
  key: string;
  value: string;
};

const phoneNumberSchema = z
  .string()
  .trim()
  .max(200, "Maximum length is 200 characters.")
  .refine(
    (value) => /^\+[1-9]\d{7,14}$/.test(value.replace(/[ ().-]/g, "")),
    "Include a country code, for example +92.",
  );

export const companyContactSchema = z.object({
  phone: phoneNumberSchema,
  phone1: phoneNumberSchema,
  email: z
    .string()
    .trim()
    .email("Enter a valid email.")
    .max(200, "Maximum length is 200 characters."),
  address: z
    .string()
    .trim()
    .min(1, "Address is required.")
    .max(200, "Maximum length is 200 characters."),
  whatsapp: phoneNumberSchema,
  foundedYear: foundedYearSchema,
});

export type CompanyContactSettings = z.infer<typeof companyContactSchema>;

const whatsappNumber = COMPANY.whatsappHref.match(/wa\.me\/(\d+)/)?.[1];
if (!whatsappNumber) {
  throw new Error("COMPANY.whatsappHref must contain an international WhatsApp number.");
}

export const COMPANY_CONTACT_DEFAULTS: CompanyContactSettings = {
  phone: COMPANY.phone,
  phone1: COMPANY.phone1,
  email: COMPANY.email,
  address: COMPANY.address,
  whatsapp: `+${whatsappNumber}`,
  foundedYear: COMPANY.foundedYear,
};

const contactFieldByKey: Record<string, keyof CompanyContactSettings> = {
  "contact.phone": "phone",
  "contact.phone1": "phone1",
  "contact.email": "email",
  "contact.address": "address",
  "contact.whatsapp": "whatsapp",
  [COMPANY_FOUNDED_YEAR_KEY]: "foundedYear",
};

const contactFieldSchemas = {
  phone: phoneNumberSchema,
  phone1: phoneNumberSchema,
  email: companyContactSchema.shape.email,
  address: companyContactSchema.shape.address,
  whatsapp: phoneNumberSchema,
};

export function mergeCompanyContactRows(rows: SiteContentRow[]): CompanyContactSettings {
  const contact = { ...COMPANY_CONTACT_DEFAULTS };

  for (const row of rows) {
    const field = contactFieldByKey[row.key];
    if (!field) continue;

    const value = row.value.trim();
    if (field === "foundedYear") {
      const parsed = foundedYearSchema.safeParse(value);
      if (parsed.success) contact.foundedYear = parsed.data;
      continue;
    }
    if (value && contactFieldSchemas[field].safeParse(value).success) {
      contact[field] = value;
    }
  }

  return contact;
}

export function mergeSiteContentRows(rows: SiteContentRow[]): SiteContent {
  const content: SiteContent = { ...SITE_CONTENT_DEFAULTS };

  for (const row of rows) {
    if (isSiteContentKey(row.key) && row.value.trim()) {
      content[row.key] = row.value;
    }
  }

  return content;
}

export function getChangedSiteContentRows(
  original: SiteContent,
  updated: SiteContent,
): SiteContentRow[] {
  return (Object.keys(SITE_CONTENT_DEFAULTS) as SiteContentKey[])
    .filter((key) => original[key].trim() !== updated[key].trim())
    .map((key) => ({ key, value: updated[key].trim() }));
}

export async function getSiteContentRows(): Promise<SiteContentRow[]> {
  const result = await supabase.from("site_content").select("key, value");
  if (result.error) throw result.error;
  return (result.data ?? []) as SiteContentRow[];
}

export async function getCompanyContactSettings(): Promise<CompanyContactSettings> {
  try {
    return mergeCompanyContactRows(await getSiteContentRows());
  } catch (error) {
    console.error("[site-content] Unable to load contact settings; using company defaults.", error);
    return mergeCompanyContactRows([]);
  }
}

export function buildTelephoneHref(value: string): string | undefined {
  const parsed = phoneNumberSchema.safeParse(value);
  if (!parsed.success) return undefined;
  return `tel:${value.trim().replace(/[ ().-]/g, "")}`;
}

export function buildWhatsAppHref(value: string): string | undefined {
  const parsed = phoneNumberSchema.safeParse(value);
  if (!parsed.success) return undefined;
  return `https://wa.me/${value.replace(/\D/g, "")}`;
}

export function buildMailtoHref(value: string): string | undefined {
  const parsed = companyContactSchema.shape.email.safeParse(value);
  if (!parsed.success) return undefined;
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(value.trim())}`;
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
  await saveSiteContentRows(rows);
}

export async function saveSiteContentRows(rows: SiteContentRow[]) {
  const result = await supabase.from("site_content").upsert(rows, { onConflict: "key" });
  if (result.error) throw result.error;
}

function isSiteContentKey(key: string): key is SiteContentKey {
  return Object.prototype.hasOwnProperty.call(SITE_CONTENT_DEFAULTS, key);
}
