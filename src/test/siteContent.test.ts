import { describe, expect, it } from "vitest";
import { ABOUT, SITE_CONTENT_DEFAULTS } from "@/constants/data";
import { mergeSiteContentRows } from "@/lib/siteContent";

describe("site content defaults", () => {
  it("uses the original About text when the table is empty", () => {
    expect(mergeSiteContentRows([])).toEqual(SITE_CONTENT_DEFAULTS);
    expect(mergeSiteContentRows([])["about.intro"]).toBe(ABOUT.intro);
    expect(mergeSiteContentRows([])["about.mission"]).toBe(
      "To provide reliable medical equipment and innovative healthcare technology solutions while continuously improving healthcare services and accessibility.",
    );
    expect(mergeSiteContentRows([])["about.vision"]).toBe(
      "To become a trusted name in the healthcare technology industry and expand into medical equipment manufacturing in the future through innovation, quality, and excellence.",
    );
  });

  it("uses defaults for missing or blank rows while applying saved text", () => {
    const content = mergeSiteContentRows([
      { key: "about.intro", value: "Updated introduction.\nSecond line." },
      { key: "about.mission", value: "   " },
    ]);

    expect(content["about.intro"]).toBe("Updated introduction.\nSecond line.");
    expect(content["about.mission"]).toBe(ABOUT.mission);
    expect(content["about.vision"]).toBe(ABOUT.vision);
  });
});
