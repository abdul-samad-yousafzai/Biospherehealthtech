import { z } from "zod";
import { COMPANY } from "@/constants/data";
import { supabase } from "@/lib/supabase";

export const COMPANY_FOUNDED_YEAR_KEY = "company.founded_year";

export function getKarachiCurrentYear(date = new Date()): number {
  return Number(
    new Intl.DateTimeFormat("en", {
      timeZone: "Asia/Karachi",
      year: "numeric",
    }).format(date),
  );
}

export function isValidFoundedYear(value: unknown, currentYear = getKarachiCurrentYear()): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1900 &&
    value <= currentYear
  );
}

export function parseFoundedYear(value: string | number | null | undefined, currentYear = getKarachiCurrentYear()): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return isValidFoundedYear(parsed, currentYear) ? parsed : COMPANY.foundedYear;
}

export const foundedYearSchema = (() => {
  const currentYear = getKarachiCurrentYear();
  return z.coerce
    .number()
    .int("Founded year must be a whole number.")
    .min(1900, "Enter a year between 1900 and the current year.")
    .max(currentYear, `Founded year cannot be later than ${currentYear}.`);
})();

export function calculateYearsExperience(foundedYear: number, currentYear = getKarachiCurrentYear()): number {
  return Math.max(1, currentYear - foundedYear);
}

export function applyFoundedYear(text: string, year: number): string {
  return text.replace(/\{foundedYear\}/g, String(year));
}

export async function getFoundedYear(): Promise<number> {
  try {
    const result = await supabase
      .from("site_content")
      .select("value")
      .eq("key", COMPANY_FOUNDED_YEAR_KEY)
      .maybeSingle();
    if (result.error) throw result.error;
    return parseFoundedYear(result.data?.value);
  } catch (error) {
    console.error("[founded-year] Unable to load founded year; using company default.", error);
    return COMPANY.foundedYear;
  }
}
