import { describe, expect, it } from "vitest";
import { ABOUT, COMPANY } from "@/constants/data";
import {
  applyFoundedYear,
  calculateYearsExperience,
  foundedYearSchema,
  getKarachiCurrentYear,
  parseFoundedYear,
} from "@/lib/foundedYear";
import {
  makeFallbackAboutStats,
  resolveAboutStats,
  siteStatSchema,
} from "@/lib/siteStats";

describe("founded year", () => {
  it("calculates years experience using a fixed current year with a minimum of one", () => {
    expect(calculateYearsExperience(2000, 2025)).toBe(25);
    expect(calculateYearsExperience(2024, 2025)).toBe(1);
    expect(calculateYearsExperience(2030, 2025)).toBe(1);
    expect(calculateYearsExperience(2025, 2025)).not.toBeLessThan(1);
  });

  it("replaces every founded-year token and leaves other text intact", () => {
    expect(
      applyFoundedYear("Founded {foundedYear}; since {foundedYear}.", 2025),
    ).toBe("Founded 2025; since 2025.");
    expect(applyFoundedYear("No year token here.", 2025)).toBe("No year token here.");
  });

  it("falls back to COMPANY.foundedYear for invalid stored values", () => {
    expect(parseFoundedYear("not a year", 2025)).toBe(COMPANY.foundedYear);
    expect(parseFoundedYear("1899", 2025)).toBe(COMPANY.foundedYear);
    expect(parseFoundedYear("2026", 2025)).toBe(COMPANY.foundedYear);
    expect(parseFoundedYear("2005", 2025)).toBe(2005);
  });

  it("validates founded years against the current Karachi year", () => {
    const currentYear = getKarachiCurrentYear();
    expect(foundedYearSchema.safeParse(1900).success).toBe(true);
    expect(foundedYearSchema.safeParse(currentYear).success).toBe(true);
    expect(foundedYearSchema.safeParse(currentYear + 1).success).toBe(false);
    expect(foundedYearSchema.safeParse(currentYear - 0.5).success).toBe(false);
  });

  it("falls back to ABOUT stats when no database stats are returned", () => {
    const stats = resolveAboutStats([], 2000, {}, 2025);
    expect(stats[0]).toEqual({
      value: 25,
      suffix: "+",
      label: "Years Experience",
      icon: "trophy",
    });
    expect(stats.slice(1).map(({ label, value }) => ({ label, value }))).toEqual(
      ABOUT.stats
        .filter((stat) => stat.label !== "Years Experience")
        .map(({ label, value }) => ({ label, value })),
    );
    expect(makeFallbackAboutStats(2030, 2025)[0].value).toBe(1);
  });

  it("validates stat values, suffixes, labels, and icons", () => {
    const valid = {
      source: "manual",
      value: 99999,
      suffix: "+++++",
      label: "Stat label",
      icon: "users",
      is_active: true,
      display_order: 0,
    };
    expect(siteStatSchema.safeParse(valid).success).toBe(true);
    expect(siteStatSchema.safeParse({ ...valid, value: 100000 }).success).toBe(false);
    expect(siteStatSchema.safeParse({ ...valid, value: -1 }).success).toBe(false);
    expect(siteStatSchema.safeParse({ ...valid, suffix: "++++++" }).success).toBe(false);
    expect(siteStatSchema.safeParse({ ...valid, label: "A" }).success).toBe(false);
    expect(siteStatSchema.safeParse({ ...valid, icon: "heart" }).success).toBe(false);
  });
});
