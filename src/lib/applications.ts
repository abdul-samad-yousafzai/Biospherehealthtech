import { supabase } from "@/lib/supabase";
import type { Job } from "@/lib/jobs";

export const APPLICATION_STATUSES = ["new", "under_review", "shortlisted", "interview", "selected", "rejected"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export type ApplicationInput = {
  job_id: string;
  full_name: string;
  email: string;
  phone: string;
  education: string;
  experience: string;
  cover_letter: string;
};

export type Application = ApplicationInput & {
  id: string;
  cv_path: string;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
  jobs?: Pick<Job, "title"> | null;
};

const CV_BUCKET = "cv-files";
const CV_MAX_SIZE = 5 * 1024 * 1024;
const CV_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

type SupabaseErrorShape = {
  message: string;
  code?: string;
  details?: string;
  hint?: string;
};

function logApplication(operation: string, details: Record<string, unknown>, level: "info" | "error" = "info") {
  if (!import.meta.env.DEV) return;
  const logger = level === "error" ? console.error : console.info;
  logger(`[applications] ${operation}`, details);
}

function errorDetails(error: SupabaseErrorShape | null) {
  if (!error) return null;
  return { message: error.message, code: error.code, details: error.details, hint: error.hint };
}

export function validateCv(file: File) {
  const extension = file.name.toLowerCase().split(".").pop();
  const typeValid = CV_TYPES.includes(file.type);
  const extensionValid = Boolean(extension && ["pdf", "doc", "docx"].includes(extension));
  logApplication("CV validation", { exists: Boolean(file), type: file.type || null, size: file.size, extension, typeValid, extensionValid });
  if (!extensionValid || !typeValid) return "Upload a PDF, DOC, or DOCX file.";
  if (file.size > CV_MAX_SIZE) return "Your CV must be 5 MB or smaller.";
  return null;
}

export async function submitApplication(input: ApplicationInput, file: File) {
  const validationError = validateCv(file);
  if (validationError) {
    logApplication("CV validation failed", { message: validationError }, "error");
    throw new Error(validationError);
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  logApplication("submission session", {
    authenticated: Boolean(sessionData.session),
    userId: sessionData.session?.user.id ?? null,
    error: errorDetails(sessionError),
  });

  const applicationId = crypto.randomUUID();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const cvPath = `applications/${applicationId}/${safeName}`;
  logApplication("CV upload started", { operation: "storage upload", bucket: CV_BUCKET, path: cvPath, size: file.size, type: file.type });
  const upload = await supabase.storage.from(CV_BUCKET).upload(cvPath, file, { contentType: file.type, upsert: false });
  if (upload.error) {
    logApplication("CV upload failed", { operation: "storage upload", bucket: CV_BUCKET, path: cvPath, error: errorDetails(upload.error) }, "error");
    throw upload.error;
  }
  logApplication("CV upload succeeded", { operation: "storage upload", bucket: CV_BUCKET, path: cvPath });

  logApplication("application insert started", { operation: "database insert", applicationId, jobId: input.job_id, cvPath });
  const payload = { id: applicationId, ...input, cv_path: cvPath, status: "new" as const };
  const result = await supabase.from("applications").insert(payload);
  if (result.error) {
    logApplication("application insert failed", { operation: "database insert", applicationId, jobId: input.job_id, error: errorDetails(result.error) }, "error");
    const cleanup = await supabase.storage.from(CV_BUCKET).remove([cvPath]);
    logApplication("CV cleanup after insert failure", { operation: "storage cleanup", path: cvPath, error: errorDetails(cleanup.error) }, cleanup.error ? "error" : "info");
    throw result.error;
  }
  logApplication("application insert succeeded", { operation: "database insert", applicationId, jobId: input.job_id });
  return payload as Application;
}

export async function getAdminApplications() {
  const result = await supabase.from("applications").select("*, jobs(title)").order("created_at", { ascending: false });
  if (result.error) throw result.error;
  return result.data as Application[];
}

export async function updateApplicationStatus(id: string, status: ApplicationStatus) {
  const result = await supabase.from("applications").update({ status }).eq("id", id).select().single();
  if (result.error) throw result.error;
  return result.data as Application;
}

export async function createCvSignedUrl(path: string) {
  const result = await supabase.storage.from(CV_BUCKET).createSignedUrl(path, 60 * 5);
  if (result.error) throw result.error;
  return result.data.signedUrl;
}

export async function getDashboardCounts() {
  const [jobs, activeJobs, applications, newApplications] = await Promise.all([
    supabase.from("jobs").select("id", { count: "exact", head: true }),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("applications").select("id", { count: "exact", head: true }),
    supabase.from("applications").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);
  const failed = [jobs, activeJobs, applications, newApplications].find((result) => result.error);
  if (failed?.error) throw failed.error;
  return { jobs: jobs.count || 0, activeJobs: activeJobs.count || 0, applications: applications.count || 0, newApplications: newApplications.count || 0 };
}