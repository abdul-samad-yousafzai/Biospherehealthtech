import { describe, expect, it } from "vitest";
import { createProductSlug, productCategoryLabel, selectFeaturedProducts, type Product } from "@/lib/products";

describe("product catalog helpers", () => {
  const product = (name: string, display_order: number, is_featured = false, is_published = true): Product => ({
    id: name,
    name,
    slug: name.toLowerCase(),
    short_description: null,
    description: null,
    category: null,
    price: null,
    image_path: null,
    is_featured,
    is_published,
    display_order,
    created_at: "",
    updated_at: "",
  });

  it("uses published featured products, or falls back to published display order", () => {
    const products = [
      product("Later fallback", 3),
      product("Hidden featured", 0, true, false),
      product("Featured", 2, true),
      product("First fallback", 1),
    ];

    expect(selectFeaturedProducts(products).map(({ name }) => name)).toEqual(["Featured"]);
    expect(
      selectFeaturedProducts(products.filter(({ is_featured }) => !is_featured)).map(({ name }) => name),
    ).toEqual(["First fallback", "Later fallback"]);
  });

  it("creates stable seo-friendly slugs from product names", () => {
    expect(createProductSlug("Portable Ultrasound Machine")).toBe("portable-ultrasound-machine");
    expect(createProductSlug("  ICU Monitor  " )).toBe("icu-monitor");
  });

  it("formats category labels sensibly", () => {
    expect(productCategoryLabel("diagnostic-imaging")).toBe("Diagnostic Imaging");
    expect(productCategoryLabel("" )).toBe("General");
  });
});
