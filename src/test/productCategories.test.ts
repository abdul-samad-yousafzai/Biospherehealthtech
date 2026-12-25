import { describe, expect, it } from "vitest";
import {
  createProductCategorySlug,
  filterActiveProductCategories,
  type ProductCategoryRecord,
} from "@/lib/productCategories";

describe("product category helpers", () => {
  it("creates editable lowercase slugs from category names", () => {
    expect(createProductCategorySlug("Diagnostic Imaging")).toBe("diagnostic-imaging");
    expect(createProductCategorySlug("Thermal Printers & Supplies")).toBe("thermal-printers-supplies");
  });

  it("filters inactive categories from public category lists", () => {
    const categories: ProductCategoryRecord[] = [
      { id: "active", name: "Active category", slug: "active-category", is_active: true, display_order: 0, created_at: "" },
      { id: "inactive", name: "Inactive category", slug: "inactive-category", is_active: false, display_order: 1, created_at: "" },
    ];

    expect(filterActiveProductCategories(categories).map(({ slug }) => slug)).toEqual(["active-category"]);
  });
});
