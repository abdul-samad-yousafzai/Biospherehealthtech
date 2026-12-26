import { supabase } from "@/lib/supabase";
import { getPublicImageUrl, validateImage } from "@/lib/gallery";
import { getActiveProductCategories } from "@/lib/productCategories";

export const PRODUCTS_BUCKET = "product-images";

export type ProductCategory =
  | "diagnostic-imaging"
  | "patient-monitoring"
  | "surgical-equipment"
  | "laboratory"
  | "support-services";

export type Product = {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  category: ProductCategory | string | null;
  price: string | null;
  image_path: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type ProductInput = Omit<Product, "id" | "created_at" | "updated_at">;

export function selectFeaturedProducts(products: Product[]) {
  const published = products.filter((product) => product.is_published);
  const featured = published.filter((product) => product.is_featured);
  return (featured.length > 0 ? featured : published).sort(
    (first, second) => first.display_order - second.display_order,
  );
}

export function createProductSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "product";
}

export function productCategoryLabel(value?: string | null) {
  if (!value) return "General";
  return value
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export const productImageUrl = (path: string | null) => getPublicImageUrl(PRODUCTS_BUCKET, path);

export async function getProducts(publicOnly = false) {
  let query = supabase
    .from("products")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (publicOnly) {
    const activeCategories = await getActiveProductCategories();
    const activeSlugs = activeCategories.map((category) => category.slug);
    if (activeSlugs.length === 0) return [];
    query = query.eq("is_published", true).in("category", activeSlugs);
  }

  const result = await query;
  if (result.error) throw result.error;
  return result.data as Product[];
}

export async function getPublicProductBySlug(slug: string) {
  const activeCategories = await getActiveProductCategories();
  const activeSlugs = activeCategories.map((category) => category.slug);
  if (activeSlugs.length === 0) return null;

  const result = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .in("category", activeSlugs)
    .maybeSingle();
  if (result.error) throw result.error;
  return result.data as Product | null;
}

export async function getProductsCount(publicOnly = false) {
  let query = supabase.from("products").select("id", { count: "exact", head: true });
  if (publicOnly) query = query.eq("is_published", true);
  const result = await query;
  if (result.error) throw result.error;
  return result.count || 0;
}

export async function saveProduct(input: ProductInput, file?: File, id?: string) {
  const productId = id || crypto.randomUUID();
  let imagePath = input.image_path;
  let uploadedPath: string | null = null;

  if (file) {
    const validationError = validateImage(file);
    if (validationError) throw new Error(validationError);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    uploadedPath = `products/${productId}/${safeName}`;
    const upload = await supabase.storage.from(PRODUCTS_BUCKET).upload(uploadedPath, file, { contentType: file.type, upsert: true });
    if (upload.error) throw upload.error;
    imagePath = uploadedPath;
  }

  const payload = { ...input, image_path: imagePath };
  const result = id
    ? await supabase.from("products").update(payload).eq("id", id).select().single()
    : await supabase.from("products").insert({ id: productId, ...payload }).select().single();

  if (result.error) {
    if (uploadedPath) await supabase.storage.from(PRODUCTS_BUCKET).remove([uploadedPath]);
    throw result.error;
  }

  if (id && uploadedPath && input.image_path && input.image_path !== uploadedPath) {
    await supabase.storage.from(PRODUCTS_BUCKET).remove([input.image_path]);
  }

  return result.data as Product;
}

export async function deleteProduct(product: Product) {
  const result = await supabase.from("products").delete().eq("id", product.id);
  if (result.error) throw result.error;
  if (product.image_path) await supabase.storage.from(PRODUCTS_BUCKET).remove([product.image_path]);
}
