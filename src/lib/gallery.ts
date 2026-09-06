import { supabase } from "@/lib/supabase";

export const GALLERY_BUCKET = "gallery-images";
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const IMAGE_MAX_SIZE = 5 * 1024 * 1024;

export type GalleryItem = {
  id: string;
  title: string;
  description: string | null;
  image_path: string;
  category: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type GalleryInput = Omit<GalleryItem, "id" | "created_at" | "updated_at">;

export function validateImage(file: File) {
  if (!IMAGE_TYPES.includes(file.type as (typeof IMAGE_TYPES)[number])) return "Upload a JPG, PNG, or WEBP image.";
  if (file.size > IMAGE_MAX_SIZE) return "Images must be 5 MB or smaller.";
  return null;
}

export function getPublicImageUrl(bucket: string, path: string | null) {
  return path ? supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl : null;
}

function logGallery(operation: string, error?: { message?: string; code?: string; details?: string; hint?: string }) {
  if (!import.meta.env.DEV) return;
  if (error) console.error(`[gallery] ${operation}`, error);
  else console.info(`[gallery] ${operation}`);
}

function galleryError(error: { message?: string; code?: string; details?: string; hint?: string }) {
  return { message: error.message, code: error.code, details: error.details, hint: error.hint };
}

export async function getGalleryItems(publicOnly = false) {
  let query = supabase.from("gallery_items").select("*").order("display_order", { ascending: true }).order("created_at", { ascending: false });
  if (publicOnly) query = query.eq("is_published", true);
  const result = await query;
  if (result.error) {
    if (import.meta.env.DEV) console.error("[gallery] public query failed", { message: result.error.message, code: result.error.code, details: result.error.details, hint: result.error.hint });
    throw result.error;
  }
  return result.data as GalleryItem[];
}

export async function getGalleryCount() {
  const result = await supabase.from("gallery_items").select("id", { count: "exact", head: true });
  if (result.error) throw result.error;
  return result.count || 0;
}

export async function saveGalleryItem(input: GalleryInput, file?: File, id?: string) {
  const imageId = id || crypto.randomUUID();
  let imagePath = input.image_path;
  let uploadedPath: string | null = null;
  if (file) {
    const validationError = validateImage(file);
    if (validationError) throw new Error(validationError);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    uploadedPath = `gallery/${imageId}/${safeName}`;
    const upload = await supabase.storage.from(GALLERY_BUCKET).upload(uploadedPath, file, { contentType: file.type, upsert: true });
    if (upload.error) { logGallery("image upload failed", galleryError(upload.error)); throw upload.error; }
    imagePath = uploadedPath;
  }
  const result = id
    ? await supabase.from("gallery_items").update({ ...input, image_path: imagePath }).eq("id", id).select().single()
    : await supabase.from("gallery_items").insert({ id: imageId, ...input, image_path: imagePath }).select().single();
  if (result.error) {
    logGallery("database save failed", galleryError(result.error));
    if (uploadedPath) await supabase.storage.from(GALLERY_BUCKET).remove([uploadedPath]);
    throw result.error;
  }
  if (id && uploadedPath && input.image_path && input.image_path !== uploadedPath) await supabase.storage.from(GALLERY_BUCKET).remove([input.image_path]);
  logGallery(id ? "item updated" : "item created");
  return result.data as GalleryItem;
}

export async function deleteGalleryItem(item: GalleryItem) {
  const result = await supabase.from("gallery_items").delete().eq("id", item.id);
  if (result.error) throw result.error;
  if (item.image_path) await supabase.storage.from(GALLERY_BUCKET).remove([item.image_path]);
}
