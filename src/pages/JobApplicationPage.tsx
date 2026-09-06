import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle2, FileUp, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import { getPublicJob, type Job } from "@/lib/jobs";
import { submitApplication, validateCv } from "@/lib/applications";

const applicationSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required").max(160),
  email: z.string().trim().email("Enter a valid email address").max(320),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(40),
  education: z.string().max(500).optional(),
  experience: z.string().max(2000).optional(),
  cover_letter: z.string().max(5000).optional(),
  cv: z.custom<FileList>().refine((files) => files?.length === 1, "Your CV is required"),
});

type ApplicationValues = z.infer<typeof applicationSchema>;
const inputClass = "w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function JobApplicationPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loadingJob, setLoadingJob] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedCv, setSelectedCv] = useState<File | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);
  const cvInputRef = useRef<HTMLInputElement | null>(null);
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<ApplicationValues>({ resolver: zodResolver(applicationSchema) });
  const cvRegistration = register("cv");

  useEffect(() => {
    if (!jobId) return;
    getPublicJob(jobId).then(setJob).catch(() => setJob(null)).finally(() => setLoadingJob(false));
  }, [jobId]);

  async function onSubmit(values: ApplicationValues) {
    if (!jobId || !values.cv?.[0]) return;
    setSubmitError(null);
    try {
      await submitApplication({ job_id: jobId, full_name: values.full_name, email: values.email, phone: values.phone, education: values.education || "", experience: values.experience || "", cover_letter: values.cover_letter || "" }, values.cv[0]);
      setSubmitted(true);
    } catch {
      setSubmitError("Unable to submit your application. Please check your CV and try again.");
    }
  }

  function handleCvChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] || null;
    setCvError(null);
    setSelectedCv(null);
    if (!file) return;

    const validationError = validateCv(file);
    if (validationError) {
      setCvError(validationError);
      return;
    }

    setSelectedCv(file);
  }

  function removeCv() {
    if (cvInputRef.current) cvInputRef.current.value = "";
    setValue("cv", undefined as unknown as FileList, { shouldValidate: true });
    setSelectedCv(null);
    setCvError(null);
  }

  if (loadingJob) return <div className="min-h-screen bg-neutral-50 px-6 pb-20 pt-36 text-center text-sm text-neutral-500">Loading application...</div>;
  if (!job) return <div className="min-h-screen bg-neutral-50 px-6 pb-20 pt-36 text-center"><h1 className="font-syne text-3xl font-bold text-neutral-900">Applications are closed</h1><Link to="/careers" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="h-4 w-4" />Back to Careers</Link></div>;
  if (submitted) return <div className="min-h-screen bg-neutral-50 px-6 pb-20 pt-36"><div className="mx-auto max-w-xl rounded-3xl border border-neutral-100 bg-white p-8 text-center shadow-elegant md:p-12"><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent/10 text-accent"><CheckCircle2 className="h-8 w-8" /></div><h1 className="mt-6 font-syne text-3xl font-bold text-neutral-900">Application submitted</h1><p className="mt-4 text-sm leading-relaxed text-neutral-500">Your application has been submitted successfully. Thank you for your interest in Biosphere HealthTech.</p><Link to="/careers" className="mt-8 inline-flex rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-glow">Back to Careers</Link></div></div>;

  return <div className="pt-24 lg:pt-28"><section className="bg-gradient-dark py-16 text-white md:py-20"><div className="container"><Link to={`/careers/${job.id}`} className="inline-flex items-center gap-2 text-sm text-white/70 transition hover:text-white"><ArrowLeft className="h-4 w-4" />Back to role</Link><p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-accent">Application</p><h1 className="mt-3 font-syne text-4xl font-bold">{job.title}</h1></div></section><section className="bg-neutral-50 py-12 md:py-20"><div className="container"><form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto max-w-3xl rounded-3xl border border-neutral-100 bg-white p-6 shadow-elegant md:p-10"><p className="text-sm text-neutral-500">Fields marked with * are required.</p><div className="mt-7 grid gap-5 sm:grid-cols-2"><Field label="Full Name *" error={errors.full_name?.message}><input {...register("full_name")} className={inputClass} placeholder="Your full name" /></Field><Field label="Email *" error={errors.email?.message}><input type="email" {...register("email")} className={inputClass} placeholder="you@example.com" /></Field><Field label="Phone *" error={errors.phone?.message}><input type="tel" {...register("phone")} className={inputClass} placeholder="+92 ..." /></Field><Field label="Education" error={errors.education?.message}><input {...register("education")} className={inputClass} placeholder="Degree or qualification" /></Field></div><div className="mt-5 space-y-5"><Field label="Experience" error={errors.experience?.message}><textarea {...register("experience")} rows={4} className={`${inputClass} resize-none`} placeholder="Tell us about your relevant experience" /></Field><Field label="Cover Letter" error={errors.cover_letter?.message}><textarea {...register("cover_letter")} rows={6} className={`${inputClass} resize-none`} placeholder="Why would you be a good fit?" /></Field><Field label="CV / Resume *" error={cvError || errors.cv?.message}>{selectedCv ? <div className="flex items-center justify-between gap-3 rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-accent"><span className="min-w-0 truncate">&#10003; CV selected: <span className="font-semibold">{selectedCv.name}</span> <span className="whitespace-nowrap">({formatFileSize(selectedCv.size)})</span></span><button type="button" onClick={removeCv} aria-label="Remove selected CV" className="shrink-0 rounded-lg p-1.5 text-accent transition hover:bg-accent/10"><X className="h-4 w-4" /></button></div> : <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-neutral-300 px-4 py-4 text-sm text-neutral-500 transition hover:border-primary hover:bg-primary/5"><FileUp className="h-5 w-5 shrink-0 text-primary" /><span>Choose PDF, DOC, or DOCX (max 5 MB)</span><input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" {...cvRegistration} ref={(element) => { cvRegistration.ref(element); cvInputRef.current = element; }} onChange={(event) => { void cvRegistration.onChange(event); handleCvChange(event); }} className="sr-only" /></label>}</Field></div>{submitError && <p role="alert" className="mt-5 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{submitError}</p>}<button type="submit" disabled={isSubmitting} className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-brand px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70">{isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}{isSubmitting ? "Submitting application..." : "Submit application"}</button></form></div></section></div>;
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <div><label className="mb-2 block text-sm font-medium text-neutral-700">{label}</label>{children}{error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}</div>;
}