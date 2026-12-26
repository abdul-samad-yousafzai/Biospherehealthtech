import { z } from "zod";
import { ABOUT } from "@/constants/data";
import { supabase } from "@/lib/supabase";
import { getProductsCount } from "@/lib/products";
import { getTeamCount } from "@/lib/team";
import {
  calculateYearsExperience,
  getKarachiCurrentYear,
} from "@/lib/foundedYear";

export const SITE_STAT_SOURCES = ["manual", "products", "team"] as const;
export const SITE_STAT_ICONS = ["trophy", "smile", "gear", "box", "users"] as const;
export const SITE_STAT_KINDS = ["number", "text"] as const;
export const SITE_STATS_SHOW_YEARS_KEY = "stats.showYears";

export type SiteStatSource = (typeof SITE_STAT_SOURCES)[number];
export type SiteStatIcon = (typeof SITE_STAT_ICONS)[number];
export type SiteStatKind = (typeof SITE_STAT_KINDS)[number];
export type SiteStatInput = {
  kind: SiteStatKind;
  text_value: string | null;
  source: SiteStatSource;
  value: number;
  suffix: string;
  label: string;
  icon: SiteStatIcon;
  is_active: boolean;
  display_order: number;
};
export type SiteStatRecord = SiteStatInput & { id: string };
export type SiteStatSaveInput = SiteStatInput & { id?: string };
export type DisplayStat = Omit<SiteStatInput, "source" | "is_active" | "display_order"> & {
  source?: SiteStatSource;
};

const siteStatFields = {
  source: z.enum(SITE_STAT_SOURCES),
  value: z.number().int().min(0).max(99999),
  suffix: z.string().max(5),
  label: z.preprocess(
    (value) => (value === null || value === undefined ? "" : value),
    z.string().trim().max(40),
  ),
  icon: z.enum(SITE_STAT_ICONS),
  is_active: z.boolean(),
  display_order: z.number().int().min(0),
};

export const siteStatSchema = z
  .discriminatedUnion("kind", [
    z.object({
      ...siteStatFields,
      kind: z.literal("number"),
      text_value: z.unknown().optional(),
    }),
    z.object({
      ...siteStatFields,
      kind: z.literal("text"),
      text_value: z.string().trim().min(1, "Text is required.").max(40),
    }),
  ])
  .transform((stat) =>
    stat.kind === "number" ? { ...stat, text_value: null } : stat,
  );

export const siteStatsSchema = z.array(siteStatSchema);
type ParsedSiteStat = z.infer<typeof siteStatSchema>;

function isCompleteSiteStat(value: ParsedSiteStat): value is SiteStatInput {
  return (
    value.source !== undefined &&
    value.kind !== undefined &&
    (value.text_value === null || typeof value.text_value === "string") &&
    value.value !== undefined &&
    value.suffix !== undefined &&
    value.label !== undefined &&
    value.icon !== undefined &&
    value.is_active !== undefined &&
    value.display_order !== undefined
  );
}

const selectFields = "id, kind, text_value, source, value, suffix, label, icon, is_active, display_order";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isYearsExperienceLabel(label: string): boolean {
  return label.trim().toLocaleLowerCase() === "years experience";
}

export function shouldShowYearsExperience(value: string | null | undefined): boolean {
  return value?.trim().toLocaleLowerCase() !== "false";
}

export function filterYearsExperience(
  stats: DisplayStat[],
  showYears: boolean,
): DisplayStat[] {
  const years = stats.filter((stat) => isYearsExperienceLabel(stat.label));
  const remaining = stats.filter((stat) => !isYearsExperienceLabel(stat.label));
  return showYears ? [...years.slice(0, 1), ...remaining] : remaining;
}

export function parseSiteStatRows(rows: unknown): SiteStatRecord[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row: unknown) => {
    if (!isRecord(row)) {
      console.warn("[site-stats] Dropped invalid site stat row.", {
        id: undefined,
        reason: "Expected an object row.",
      });
      return [];
    }

    const { id, ...values } = row;
    const parsed = siteStatSchema.safeParse(values);
    if (typeof id !== "string") {
      console.warn("[site-stats] Dropped invalid site stat row.", {
        id,
        reason: "Missing or invalid id.",
      });
      return [];
    }
    if (!parsed.success) {
      console.warn("[site-stats] Dropped invalid site stat row.", {
        id,
        reason: parsed.error.issues
          .map((issue) => `${issue.path.join(".") || "row"}: ${issue.message}`)
          .join("; "),
      });
      return [];
    }
    if (!isCompleteSiteStat(parsed.data)) {
      console.warn("[site-stats] Dropped invalid site stat row.", {
        id,
        reason: "Required stat fields are missing.",
      });
      return [];
    }
    return [{ id, ...parsed.data }];
  });
}

export async function getShowYearsExperience(): Promise<boolean> {
  try {
    const result = await supabase
      .from("site_content")
      .select("value")
      .eq("key", SITE_STATS_SHOW_YEARS_KEY)
      .maybeSingle();
    if (result.error) throw result.error;
    return shouldShowYearsExperience(result.data?.value);
  } catch (error) {
    console.error("[site-stats] Unable to load Years Experience visibility; showing it by default.", error);
    return true;
  }
}

export function makeFallbackAboutStats(foundedYear: number, currentYear = getKarachiCurrentYear()): DisplayStat[] {
  const years = calculateYearsExperience(foundedYear, currentYear);
  return [
    {
      value: years,
      suffix: "+",
      label: "Years Experience",
      icon: "trophy",
      kind: "number",
      text_value: null,
    },
    ...ABOUT.stats
      .filter((stat) => !isYearsExperienceLabel(stat.label))
      .map(({ value, suffix, label, icon }) => ({
        value,
        suffix,
        label,
        icon: SITE_STAT_ICONS.includes(icon as SiteStatIcon) ? (icon as SiteStatIcon) : "trophy",
        kind: "number" as const,
        text_value: null,
      })),
  ];
}

export function resolveAboutStats(
  rows: SiteStatRecord[],
  foundedYear: number,
  counts: Partial<Record<"products" | "team", number>> = {},
  currentYear = getKarachiCurrentYear(),
  showYearsExperience = true,
): DisplayStat[] {
  if (rows.length === 0) {
    return showYearsExperience ? makeFallbackAboutStats(foundedYear, currentYear) : [];
  }
  return [
    {
      value: calculateYearsExperience(foundedYear, currentYear),
      suffix: "+",
      label: "Years Experience",
      icon: "trophy",
      kind: "number",
      text_value: null,
    },
    ...rows
      .filter((stat) => stat.is_active && !isYearsExperienceLabel(stat.label))
      .sort((first, second) => first.display_order - second.display_order)
      .map((stat) => ({
        value:
          stat.source === "products" || stat.source === "team"
            ? counts[stat.source] ?? stat.value
            : stat.value,
        suffix: stat.suffix,
        label: stat.label,
        icon: stat.icon,
        kind: stat.kind,
        text_value: stat.text_value,
        source: stat.source,
      })),
  ];
}

export async function getSiteStats(includeInactive = false): Promise<SiteStatRecord[]> {
  let query = supabase.from("site_stats").select(selectFields);
  if (!includeInactive) query = query.eq("is_active", true);
  const result = await query.order("display_order", { ascending: true });
  if (result.error) throw result.error;
  return parseSiteStatRows(result.data);
}

export async function getSiteStatCounts(
  stats: SiteStatRecord[],
): Promise<Partial<Record<"products" | "team", number>>> {
  const sources = new Set(
    stats
      .filter((stat) => stat.source === "products" || stat.source === "team")
      .map((stat) => stat.source),
  );
  const [products, team] = await Promise.all([
    sources.has("products") ? getProductsCount(true) : Promise.resolve(undefined),
    sources.has("team") ? getTeamCount(true) : Promise.resolve(undefined),
  ]);
  return {
    ...(products === undefined ? {} : { products }),
    ...(team === undefined ? {} : { team }),
  };
}

export async function getPublicAboutStats(
  foundedYear: number,
  showYearsExperience = true,
): Promise<DisplayStat[]> {
  try {
    const rows = await getSiteStats();
    if (rows.length === 0) {
      return resolveAboutStats(rows, foundedYear, {}, getKarachiCurrentYear(), showYearsExperience);
    }
    const counts = await getSiteStatCounts(rows.filter((row) => row.is_active));
    return resolveAboutStats(
      rows,
      foundedYear,
      counts,
      getKarachiCurrentYear(),
      showYearsExperience,
    );
  } catch (error) {
    console.error("[site-stats] Unable to load stats.", error);
    return showYearsExperience ? makeFallbackAboutStats(foundedYear) : [];
  }
}

export async function saveSiteStats(stats: SiteStatSaveInput[]): Promise<SiteStatRecord[]> {
  const saved: SiteStatRecord[] = [];
  for (const stat of stats) {
    const { id, ...values } = stat;
    const validation = siteStatSchema.safeParse(values);
    if (!validation.success) throw validation.error;
    const payload: SiteStatInput = {
      ...values,
      label: values.label.trim(),
      text_value:
        values.kind === "number" ? null : values.text_value?.trim() ?? "",
    };
    const result = id
      ? await supabase
          .from("site_stats")
          .update(payload)
          .eq("id", id)
          .select(selectFields)
          .maybeSingle()
      : await supabase.from("site_stats").insert(payload).select(selectFields).single();

    if (result.error) throw result.error;
    if (!result.data) throw new Error("Site stat not found or permission denied.");
    const parsed = parseSiteStatRows([result.data]);
    if (parsed.length !== 1) throw new Error("Saved site stat could not be loaded.");
    saved.push(parsed[0]);
  }
  return saved;
}

export async function deleteSiteStat(id: string): Promise<void> {
  const result = await supabase.from("site_stats").delete().eq("id", id);
  if (result.error) throw result.error;
}
