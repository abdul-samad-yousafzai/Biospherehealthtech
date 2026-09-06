import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CalendarDays, CheckCircle2, MapPin } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getPublicJob, type Job } from "@/lib/jobs";

function formatDate(value: string | null) {
  if (!value) return "Open until filled";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(`${value}T00:00:00`));
}

function DetailList({ title, value }: { title: string; value: string }) {
  return <section><h2 className="font-syne text-xl font-bold text-neutral-900">{title}</h2><div className="mt-3 whitespace-pre-line text-sm leading-7 text-neutral-600">{value}</div></section>;
}

export default function JobDetailsPage() {
  const { jobId } = useParams();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!jobId) return;
    getPublicJob(jobId).then(setJob).catch(() => setError(true)).finally(() => setLoading(false));
  }, [jobId]);

  if (loading) return <div className="min-h-screen bg-neutral-50 px-6 pb-20 pt-36 text-center text-sm text-neutral-500">Loading role details...</div>;
  if (error || !job) return <div className="min-h-screen bg-neutral-50 px-6 pb-20 pt-36 text-center"><h1 className="font-syne text-3xl font-bold text-neutral-900">Role not available</h1><p className="mt-3 text-sm text-neutral-500">This opening may have closed or is no longer available.</p><Link to="/careers" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="h-4 w-4" />Back to Careers</Link></div>;

  return <div className="pt-24 lg:pt-28"><section className="bg-gradient-dark py-16 text-white md:py-24"><div className="container"><Link to="/careers" className="inline-flex items-center gap-2 text-sm text-white/70 transition hover:text-white"><ArrowLeft className="h-4 w-4" />All openings</Link><p className="mt-12 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{job.department}</p><h1 className="mt-3 max-w-3xl font-syne text-4xl font-bold leading-tight md:text-6xl">{job.title}</h1><div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/70"><span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-accent" />{job.location}</span><span className="inline-flex items-center gap-2"><BriefcaseBusiness className="h-4 w-4 text-accent" />{job.employment_type}</span><span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-accent" />Apply by {formatDate(job.application_deadline)}</span></div></div></section><section className="bg-white py-16 md:py-24"><div className="container grid gap-12 lg:grid-cols-[1fr_320px]"><div className="space-y-10"><DetailList title="About the role" value={job.description} /><DetailList title="Responsibilities" value={job.responsibilities} /><DetailList title="Requirements" value={job.requirements} /><DetailList title="Qualifications" value={job.qualifications} /></div><aside className="h-fit rounded-3xl border border-neutral-100 bg-neutral-50 p-6 shadow-soft"><div className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-accent" /><span className="text-sm font-semibold text-neutral-800">Applications are open</span></div>{job.salary && <div className="mt-5 border-t border-neutral-200 pt-5"><p className="text-xs uppercase tracking-wider text-neutral-500">Compensation</p><p className="mt-1 font-medium text-neutral-900">{job.salary}</p></div>}<Link to={`/careers/${job.id}/apply`} className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-brand px-5 py-3.5 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5">Apply now <ArrowRight className="h-4 w-4" /></Link></aside></div></section></div>;
}