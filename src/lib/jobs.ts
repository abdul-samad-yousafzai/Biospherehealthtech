import { supabase } from "@/lib/supabase";

export const EMPLOYMENT_TYPES = ["Full Time", "Part Time", "Contract", "Internship", "Remote"] as const;
export const JOB_STATUSES = ["draft", "published", "closed"] as const;

export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export type JobStatus = (typeof JOB_STATUSES)[number];

export type Job = {
  id: string;
  title: string;
  department: string;
  location: string;
  employment_type: EmploymentType;
  description: string;
  responsibilities: string;
  requirements: string;
  qualifications: string;
  salary: string | null;
  application_deadline: string | null;
  status: JobStatus;
  created_at: string;
  updated_at: string;
};

export type JobInput = Omit<Job, "id" | "created_at" | "updated_at">;

type SupabaseErrorShape = {
  message: string;
  code?: string;
  details?: string;
  hint?: string;
};

function logJobOperation(operation: "create" | "update", details: Record<string, unknown>) {
  if (import.meta.env.DEV) console.error(`[jobs] ${operation} failed`, details);
}

async function getJobAuthorizationContext() {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return {
      userId: userData.user?.id ?? null,
      authorized: false,
      error: userError ? { message: userError.message, code: userError.code, status: userError.status } : null,
    };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("id, role")
    .eq("id", userData.user.id)
    .maybeSingle();

  return {
    userId: userData.user.id,
    authorized: Boolean(admin?.id === userData.user.id && admin.role === "admin"),
    error: adminError ? { message: adminError.message, code: adminError.code, details: adminError.details, hint: adminError.hint } : null,
  };
}

function normalizeJobInput(input: JobInput): JobInput {
  return {
    ...input,
    title: input.title.trim(),
    department: input.department.trim(),
    location: input.location.trim(),
    description: input.description.trim(),
    responsibilities: input.responsibilities.trim(),
    requirements: input.requirements.trim(),
    qualifications: input.qualifications.trim(),
    salary: input.salary?.trim() || null,
    application_deadline: input.application_deadline || null,
  };
}

export async function getPublicJobs() {
  const result = await supabase.from("jobs").select("*").eq("status", "published").order("created_at", { ascending: false });
  if (result.error) throw result.error;
  return (result.data as Job[]).filter((job) => !job.application_deadline || job.application_deadline >= new Date().toISOString().slice(0, 10));
}

export async function getPublicJob(id: string) {
  const result = await supabase.from("jobs").select("*").eq("id", id).eq("status", "published").maybeSingle();
  if (result.error) throw result.error;
  if (!result.data) return null;
  const job = result.data as Job;
  if (job.application_deadline && job.application_deadline < new Date().toISOString().slice(0, 10)) return null;
  return job;
}

export async function getAdminJobs() {
  const result = await supabase.from("jobs").select("*").order("created_at", { ascending: false });
  if (result.error) throw result.error;
  return result.data as Job[];
}

export async function saveJob(input: JobInput, id?: string) {
  const operation = id ? "update" : "create";
  const payload = normalizeJobInput(input);
  const authorization = await getJobAuthorizationContext();
  const result = id
    ? await supabase.from("jobs").update(payload).eq("id", id).select().single()
    : await supabase.from("jobs").insert(payload).select().single();
  if (result.error) {
    const error = result.error as SupabaseErrorShape;
    logJobOperation(operation, {
      operation,
      userId: authorization.userId,
      authorized: authorization.authorized,
      authorizationError: authorization.error,
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
      jobId: id ?? null,
      payload: {
        ...payload,
        application_deadline: payload.application_deadline,
      },
    });
    throw result.error;
  }
  return result.data as Job;
}

export async function deleteJob(id: string) {
  const result = await supabase.from("jobs").delete().eq("id", id);
  if (result.error) throw result.error;
}