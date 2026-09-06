import { describe, expect, it } from "vitest";
import { createProductSlug, productCategoryLabel } from "@/lib/products";

describe("product catalog helpers", () => {
  it("creates stable seo-friendly slugs from product names", () => {
    expect(createProductSlug("Portable Ultrasound Machine")).toBe("portable-ultrasound-machine");
    expect(createProductSlug("  ICU Monitor  " )).toBe("icu-monitor");
  });

  it("formats category labels sensibly", () => {
    expect(productCategoryLabel("diagnostic-imaging")).toBe("Diagnostic Imaging");
    expect(productCategoryLabel("" )).toBe("General");
  });
});
