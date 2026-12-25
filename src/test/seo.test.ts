import { describe, expect, it } from "vitest";
import routeSeo from "@/constants/seo-routes.json";
import {
  mergeSeoSettingsRows,
  SEO_SETTINGS_DEFAULTS,
  seoSettingsSchema,
} from "@/lib/seo";

describe("SEO settings", () => {
  it("falls back to seo-routes.json when saved content is missing", () => {
    const settings = mergeSeoSettingsRows([]);

    expect(settings.home).toEqual(routeSeo["/"]);
    expect(settings["why-us"]).toEqual(routeSeo["/why-us"]);
    expect(settings.contact).toEqual(routeSeo["/contact"]);
  });

  it("enforces the title and description maximum lengths", () => {
    const base = SEO_SETTINGS_DEFAULTS;

    expect(
      seoSettingsSchema.safeParse({
        ...base,
        home: { ...base.home, title: "T".repeat(70), description: "D".repeat(160) },
      }).success,
    ).toBe(true);
    expect(
      seoSettingsSchema.safeParse({
        ...base,
        home: { ...base.home, title: "T".repeat(71) },
      }).success,
    ).toBe(false);
    expect(
      seoSettingsSchema.safeParse({
        ...base,
        home: { ...base.home, description: "D".repeat(161) },
      }).success,
    ).toBe(false);
  });
});
