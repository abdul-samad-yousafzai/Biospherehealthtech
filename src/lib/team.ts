import { supabase } from "@/lib/supabase";
import { getPublicImageUrl, validateImage } from "@/lib/gallery";

export const TEAM_BUCKET = "team-images";

export type TeamMember = {
  id: string;
  name: string;
  position: string;
  bio: string | null;
  email: string | null;
  image_path: string | null;
  linkedin_url: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type TeamInput = Omit<TeamMember, "id" | "created_at" | "updated_at">;
export const teamImageUrl = (path: string | null) => getPublicImageUrl(TEAM_BUCKET, path);

const TEAM_PRIORITY = ["muhammad fahad", "faisal akram"];

export function sortTeamMembers(members: TeamMember[]) {
  return [...members].sort((left, right) => {
    const leftName = (left.name || "").trim().toLocaleLowerCase();
    const rightName = (right.name || "").trim().toLocaleLowerCase();
    const leftPriority = TEAM_PRIORITY.indexOf(leftName);
    const rightPriority = TEAM_PRIORITY.indexOf(rightName);
    const normalizedLeftPriority = leftPriority === -1 ? TEAM_PRIORITY.length : leftPriority;
    const normalizedRightPriority = rightPriority === -1 ? TEAM_PRIORITY.length : rightPriority;

    if (normalizedLeftPriority !== normalizedRightPriority) return normalizedLeftPriority - normalizedRightPriority;
    if (normalizedLeftPriority < TEAM_PRIORITY.length) return 0;
    return leftName.localeCompare(rightName, undefined, { sensitivity: "base" });
  });
}

function logTeam(operation: string, error?: { message?: string; code?: string; details?: string; hint?: string }) {
  if (!import.meta.env.DEV) return;
  const details = error ? { message: error.message, code: error.code, details: error.details, hint: error.hint } : undefined;
  (error ? console.error : console.info)(`[team] ${operation}`, details);
}

export async function getTeamMembers(publicOnly = false) {
  let query = supabase.from("team_members").select("*").order("display_order", { ascending: true }).order("created_at", { ascending: true });
  if (publicOnly) query = query.eq("is_published", true);
  const result = await query;
  if (result.error) {
    if (import.meta.env.DEV) console.error("[team] public query failed", { message: result.error.message, code: result.error.code, details: result.error.details, hint: result.error.hint });
    throw result.error;
  }
  return sortTeamMembers(result.data as TeamMember[]);
}

export async function getTeamCount(publicOnly = false) {
  let query = supabase.from("team_members").select("id", { count: "exact", head: true });
  if (publicOnly) query = query.eq("is_published", true);
  const result = await query;
  if (result.error) throw result.error;
  return result.count || 0;
}

export async function saveTeamMember(input: TeamInput, file?: File, id?: string) {
  const memberId = id || crypto.randomUUID();
  let imagePath = input.image_path;
  let uploadedPath: string | null = null;
  if (file) {
    const validationError = validateImage(file);
    if (validationError) throw new Error(validationError);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    uploadedPath = `team/${memberId}/${safeName}`;
    const upload = await supabase.storage.from(TEAM_BUCKET).upload(uploadedPath, file, { contentType: file.type, upsert: true });
    if (upload.error) { logTeam("image upload failed", upload.error); throw upload.error; }
    imagePath = uploadedPath;
  }
  const result = id
    ? await supabase.from("team_members").update({ ...input, image_path: imagePath }).eq("id", id).select().single()
    : await supabase.from("team_members").insert({ id: memberId, ...input, image_path: imagePath }).select().single();
  if (result.error) {
    logTeam("database save failed", result.error);
    if (uploadedPath) await supabase.storage.from(TEAM_BUCKET).remove([uploadedPath]);
    throw result.error;
  }
  if (id && uploadedPath && input.image_path && input.image_path !== uploadedPath) await supabase.storage.from(TEAM_BUCKET).remove([input.image_path]);
  return result.data as TeamMember;
}

export async function deleteTeamMember(member: TeamMember) {
  const result = await supabase.from("team_members").delete().eq("id", member.id);
  if (result.error) throw result.error;
  if (member.image_path) await supabase.storage.from(TEAM_BUCKET).remove([member.image_path]);
}
