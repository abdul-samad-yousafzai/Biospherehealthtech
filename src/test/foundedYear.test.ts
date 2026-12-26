import { describe, expect, it, vi } from "vitest";
import { ABOUT, COMPANY } from "@/constants/data";
import {
  applyFoundedYear,
  calculateYearsExperience,
  foundedYearSchema,
  getKarachiCurrentYear,
  parseFoundedYear,
} from "@/lib/foundedYear";
import {
  filterYearsExperience,
  makeFallbackAboutStats,
  parseSiteStatRows,
  resolveAboutStats,
  shouldShowYearsExperience,
  siteStatSchema,
  type DisplayStat,
  type SiteStatRecord,
} from "@/lib/siteStats";

describe("founded year", () => {
  it("calculates years experience for founded years 2019, 2025, and 2026", () => {
    expect(calculateYearsExperience(2019, 2026)).toBe(7);
    expect(calculateYearsExperience(2025, 2026)).toBe(1);
    expect(calculateYearsExperience(2026, 2026)).toBe(1);
    expect(calculateYearsExperience(2030, 2026)).toBe(1);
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
      kind: "number",
      text_value: null,
    });
    expect(stats.slice(1).map(({ label, value }) => ({ label, value }))).toEqual(
      ABOUT.stats
        .filter((stat) => stat.label !== "Years Experience")
        .map(({ label, value }) => ({ label, value })),
    );
    expect(makeFallbackAboutStats(2030, 2025)[0].value).toBe(1);
  });

  it("ignores database rows labeled Years Experience regardless of case", () => {
    const rows: SiteStatRecord[] = [
      {
        id: "duplicate-years",
        kind: "number",
        text_value: null,
        source: "manual",
        value: 999,
        suffix: "+",
        label: "yEaRs ExPeRiEnCe",
        icon: "smile",
        is_active: true,
        display_order: 0,
      },
      {
        id: "clients",
        kind: "number",
        text_value: null,
        source: "manual",
        value: 200,
        suffix: "+",
        label: "Happy Clients",
        icon: "smile",
        is_active: true,
        display_order: 1,
      },
    ];

    const stats = resolveAboutStats(rows, 2019, {}, 2026);
    expect(stats).toEqual([
      {
        value: 7,
        suffix: "+",
        label: "Years Experience",
        icon: "trophy",
        kind: "number",
        text_value: null,
      },
      {
        value: 200,
        suffix: "+",
        label: "Happy Clients",
        icon: "smile",
        kind: "number",
        text_value: null,
        source: "manual",
      },
    ]);
  });

  it("reflows stats when Years Experience is hidden and places it first when shown", () => {
    const stats: DisplayStat[] = [
      { value: 200, suffix: "+", label: "Happy Clients", icon: "smile", kind: "number", text_value: null },
      { value: 7, suffix: "+", label: "Years Experience", icon: "trophy", kind: "number", text_value: null },
      { value: 500, suffix: "+", label: "Equipment Installed", icon: "gear", kind: "number", text_value: null },
    ];

    expect(shouldShowYearsExperience("false")).toBe(false);
    expect(filterYearsExperience(stats, false).map(({ label }) => label)).toEqual([
      "Happy Clients",
      "Equipment Installed",
    ]);
    expect(shouldShowYearsExperience("true")).toBe(true);
    expect(filterYearsExperience(stats, true).map(({ label }) => label)).toEqual([
      "Years Experience",
      "Happy Clients",
      "Equipment Installed",
    ]);
  });

  it("returns no stats when Years Experience is hidden and no other stats exist", () => {
    expect(
      filterYearsExperience(
        [{
          value: 7,
          suffix: "+",
          label: "Years Experience",
          icon: "trophy",
          kind: "number",
          text_value: null,
        }],
        false,
      ),
    ).toEqual([]);
    expect(resolveAboutStats([], 2019, {}, 2026, false)).toEqual([]);
  });

  it("warns and excludes invalid rows so they cannot render empty stat cards", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const rows = parseSiteStatRows([
        {
          id: "invalid-stat",
          kind: "number",
          text_value: null,
          source: "manual",
          value: Number.NaN,
          suffix: "+",
          label: "Broken",
          icon: "smile",
          is_active: true,
          display_order: 0,
        },
        {
          id: "valid-stat",
          kind: "number",
          text_value: null,
          source: "manual",
          value: 200,
          suffix: "+",
          label: "Happy Clients",
          icon: "smile",
          is_active: true,
          display_order: 1,
        },
      ]);

      expect(warn).toHaveBeenCalledWith(
        "[site-stats] Dropped invalid site stat row.",
        expect.objectContaining({
          id: "invalid-stat",
          reason: expect.stringContaining("value"),
        }),
      );
      const visibleStats = resolveAboutStats(rows, 2019, {}, 2026);
      expect(visibleStats.map(({ label }) => label)).toEqual([
        "Years Experience",
        "Happy Clients",
      ]);
      expect(visibleStats.every(({ label }) => label.trim().length > 0)).toBe(true);
    } finally {
      warn.mockRestore();
    }
  });

  it("validates stat values, suffixes, labels, and icons", () => {
    const valid = {
      kind: "number",
      text_value: null,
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
    const invalidNumber = siteStatSchema.safeParse({
      ...valid,
      value: Number.NaN,
    });
    expect(invalidNumber.success).toBe(false);
    if (!invalidNumber.success) {
      expect(invalidNumber.error.issues.map((issue) => issue.path)).toEqual(
        expect.arrayContaining([["value"]]),
      );
    }
    expect(siteStatSchema.safeParse({ ...valid, suffix: "++++++" }).success).toBe(false);
    expect(siteStatSchema.safeParse({ ...valid, label: "A" }).success).toBe(true);
    expect(siteStatSchema.safeParse({ ...valid, label: "x".repeat(41) }).success).toBe(false);
    expect(siteStatSchema.safeParse({ ...valid, icon: "heart" }).success).toBe(false);
  });
});
