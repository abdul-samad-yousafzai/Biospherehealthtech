import { supabase } from "@/lib/supabase";

export type ProductCategoryRecord = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
};

export type ProductCategoryInput = Pick<
  ProductCategoryRecord,
  "name" | "slug" | "is_active" | "display_order"
>;

export function createProductCategorySlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "category";
}

export function filterActiveProductCategories(categories: ProductCategoryRecord[]) {
  return categories.filter((category) => category.is_active);
}

export async function getProductCategories(activeOnly = false) {
  let query = supabase
    .from("product_categories")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (activeOnly) query = query.eq("is_active", true);

  const result = await query;
  if (result.error) throw result.error;
  const categories = result.data as ProductCategoryRecord[];
  return activeOnly ? filterActiveProductCategories(categories) : categories;
}

export function getActiveProductCategories() {
  return getProductCategories(true);
}

export async function getProductCategoryCounts(categories: ProductCategoryRecord[]) {
  const results = await Promise.all(
    categories.map(async ({ slug }) => {
      const result = await supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("category", slug);
      if (result.error) throw result.error;
      return [slug, result.count ?? 0] as const;
    }),
  );

  return results.reduce<Record<string, number>>((counts, [slug, count]) => {
    counts[slug] = count;
    return counts;
  }, {});
}

export async function saveProductCategory(input: ProductCategoryInput, id?: string) {
  const result = id
    ? await supabase.from("product_categories").update(input).eq("id", id).select().single()
    : await supabase.from("product_categories").insert(input).select().single();
  if (result.error) throw result.error;
  return result.data as ProductCategoryRecord;
}

export async function deleteProductCategory(id: string) {
  const result = await supabase
    .from("product_categories")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (result.error) {
    if (result.error.code === "23503") {
      throw new Error("This category cannot be deleted while products use it. Turn it off to hide it.");
    }
    throw result.error;
  }
  if (!result.data) throw new Error("The category was not found or could not be deleted.");
}
