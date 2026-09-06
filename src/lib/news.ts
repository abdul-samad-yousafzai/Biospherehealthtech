import { supabase } from "@/lib/supabase";
import { getPublicImageUrl, validateImage } from "@/lib/gallery";

export const NEWS_BUCKET = "news-images";

export type NewsEvent = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featured_image_path: string | null;
  category: string | null;
  event_date: string | null;
  author: string | null;
  is_event: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type NewsInput = Omit<NewsEvent, "id" | "created_at" | "updated_at">;
export const newsImageUrl = (path: string | null) => getPublicImageUrl(NEWS_BUCKET, path);

function logNews(operation: string, error?: { message?: string; code?: string; details?: string; hint?: string }) {
  if (!import.meta.env.DEV) return;
  const details = error ? { message: error.message, code: error.code, details: error.details, hint: error.hint } : undefined;
  (error ? console.error : console.info)(`[news] ${operation}`, details);
}

export function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function getNewsEvents(publicOnly = false) {
  let query = supabase.from("news_events").select("*").order("created_at", { ascending: false });
  if (publicOnly) query = query.eq("is_published", true);
  const result = await query;
  if (result.error) {
    if (import.meta.env.DEV) console.error("[news] public query failed", { message: result.error.message, code: result.error.code, details: result.error.details, hint: result.error.hint });
    throw result.error;
  }
  return result.data as NewsEvent[];
}

export async function getPublishedNewsCount() {
  const result = await supabase.from("news_events").select("id", { count: "exact", head: true }).eq("is_published", true);
  if (result.error) throw result.error;
  return result.count || 0;
}

export async function getPublicNewsEvent(slug: string) {
  const result = await supabase.from("news_events").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
  if (result.error) {
    if (import.meta.env.DEV) console.error("[news] public detail query failed", { message: result.error.message, code: result.error.code, details: result.error.details, hint: result.error.hint });
    throw result.error;
  }
  return result.data as NewsEvent | null;
}

export async function saveNewsEvent(input: NewsInput, file?: File, id?: string) {
  const itemId = id || crypto.randomUUID();
  let imagePath = input.featured_image_path;
  let uploadedPath: string | null = null;
  if (file) {
    const validationError = validateImage(file);
    if (validationError) throw new Error(validationError);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    uploadedPath = `news/${itemId}/${safeName}`;
    const upload = await supabase.storage.from(NEWS_BUCKET).upload(uploadedPath, file, { contentType: file.type, upsert: true });
    if (upload.error) { logNews("image upload failed", upload.error); throw upload.error; }
    imagePath = uploadedPath;
  }
  const payload = { ...input, featured_image_path: imagePath };
  const result = id
    ? await supabase.from("news_events").update(payload).eq("id", id).select().single()
    : await supabase.from("news_events").insert({ id: itemId, ...payload }).select().single();
  if (result.error) {
    logNews("database save failed", result.error);
    if (uploadedPath) await supabase.storage.from(NEWS_BUCKET).remove([uploadedPath]);
    throw result.error;
  }
  if (id && uploadedPath && input.featured_image_path && input.featured_image_path !== uploadedPath) await supabase.storage.from(NEWS_BUCKET).remove([input.featured_image_path]);
  return result.data as NewsEvent;
}

export async function deleteNewsEvent(item: NewsEvent) {
  const result = await supabase.from("news_events").delete().eq("id", item.id);
  if (result.error) throw result.error;
  if (item.featured_image_path) await supabase.storage.from(NEWS_BUCKET).remove([item.featured_image_path]);
}
