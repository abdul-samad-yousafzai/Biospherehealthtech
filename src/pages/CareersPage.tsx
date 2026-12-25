import { useEffect, useState } from "react";
import { ArrowRight, BriefcaseBusiness, CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getPublicJobs, type Job } from "@/lib/jobs";

function formatDate(value: string | null) {
  if (!value) return "Open until filled";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(`${value}T00:00:00`));
}

export default function CareersPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getPublicJobs().then(setJobs).catch(() => setError("Unable to load current openings. Please try again later.")).finally(() => setLoading(false));
  }, []);

  return <div className="pt-24 lg:pt-28"><section className="relative overflow-hidden bg-neutral-50 py-20 md:py-28"><div className="absolute inset-0 hex-pattern opacity-70" /><div className="container relative"><SectionHeader headingAs="h1" eyebrow="Join Biosphere" title={<>Build the future of <span className="text-gradient">healthcare</span></>} subtitle="Explore opportunities to help bring trusted medical technology to healthcare providers across Pakistan." /></div></section><section className="bg-white py-20 md:py-28"><div className="container"><div className="mx-auto max-w-4xl">{loading && <p className="py-12 text-center text-sm text-neutral-500">Loading current openings...</p>}{error && <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center text-sm text-destructive">{error}</div>}{!loading && !error && jobs.length === 0 && <div className="rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-16 text-center"><BriefcaseBusiness className="mx-auto h-8 w-8 text-primary" /><h2 className="mt-4 font-syne text-2xl font-bold text-neutral-900">No current openings</h2><p className="mt-2 text-sm text-neutral-500">No current openings are available. Please check back later.</p></div>}<div className="space-y-5">{jobs.map((job) => <article key={job.id} className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-elegant md:p-8"><div className="flex flex-col justify-between gap-5 md:flex-row md:items-start"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{job.department}</p><h2 className="mt-2 font-syne text-2xl font-bold text-neutral-900">{job.title}</h2><p className="mt-3 line-clamp-2 text-sm leading-relaxed text-neutral-500">{job.description}</p></div><Link to={`/careers/${job.id}`} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5">View role <ArrowRight className="h-4 w-4" /></Link></div><div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-neutral-100 pt-5 text-sm text-neutral-600"><span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-accent" />{job.location}</span><span className="inline-flex items-center gap-2"><BriefcaseBusiness className="h-4 w-4 text-accent" />{job.employment_type}</span><span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-accent" />Deadline: {formatDate(job.application_deadline)}</span></div></article>)}</div></div></div></section></div>;
}