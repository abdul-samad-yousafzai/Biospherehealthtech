import { useEffect, useState } from "react";
import { Activity, BriefcaseBusiness, FileText, Images, Newspaper, Package, Users } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getAdminApplications, getDashboardCounts, type Application } from "@/lib/applications";
import { getGalleryCount } from "@/lib/gallery";
import { getPublishedNewsCount } from "@/lib/news";
import { getProductsCount } from "@/lib/products";
import { getTeamCount } from "@/lib/team";

const METRICS = [
  { key: "jobs", label: "Total jobs", icon: BriefcaseBusiness },
  { key: "activeJobs", label: "Active jobs", icon: BriefcaseBusiness },
  { key: "products", label: "Products", icon: Package },
  { key: "applications", label: "Applications", icon: FileText },
  { key: "newApplications", label: "New applications", icon: Users },
  { key: "galleryItems", label: "Gallery items", icon: Images },
  { key: "teamMembers", label: "Team members", icon: Users },
  { key: "publishedNews", label: "Published news/events", icon: Newspaper },
] as const;

export default function AdminDashboardPage() {
  const { admin, session } = useAuth();
  const [counts, setCounts] = useState<Record<(typeof METRICS)[number]["key"], number> | null>(null);
  const [recentApplications, setRecentApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getDashboardCounts(), getAdminApplications(), getGalleryCount(), getTeamCount(), getPublishedNewsCount(), getProductsCount()])
      .then(([nextCounts, applications, galleryItems, teamMembers, publishedNews, products]) => {
        setCounts({ ...nextCounts, galleryItems, teamMembers, publishedNews, products });
        setRecentApplications(applications.slice(0, 5));
      })
      .catch(() => setError("Unable to load dashboard metrics. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  return <main className="p-5 sm:p-8"><div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Dashboard</p><h1 className="mt-2 font-syne text-3xl font-bold text-neutral-900">Welcome back{admin?.email ? `, ${admin.email}` : ""}</h1><p className="mt-2 text-sm text-neutral-500">Your Biosphere Healthtech content workspace.</p></div><div className="inline-flex items-center gap-2 self-start rounded-full bg-accent-muted px-3 py-2 text-xs font-semibold text-accent"><Activity className="h-3.5 w-3.5" />Authenticated session</div></div>{error && <p className="mt-6 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}<div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{METRICS.map(({ key, label, icon: Icon }) => <div key={key} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-soft"><div className="flex items-center justify-between"><span className="text-sm text-neutral-500">{label}</span><Icon className="h-5 w-5 text-primary" /></div><p className="mt-5 font-space text-3xl font-bold text-neutral-900">{loading ? "..." : counts?.[key] ?? 0}</p><p className="mt-1 text-xs text-neutral-400">Live database count</p></div>)}</div><section className="mt-6 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]"><div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-soft"><h2 className="font-syne text-lg font-bold text-neutral-900">Session status</h2><dl className="mt-5 space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-neutral-500">Account</dt><dd className="truncate font-medium text-neutral-800">{admin?.email}</dd></div><div className="flex justify-between gap-4"><dt className="text-neutral-500">Role</dt><dd className="capitalize font-medium text-neutral-800">{admin?.role}</dd></div><div className="flex justify-between gap-4"><dt className="text-neutral-500">Session</dt><dd className="font-medium text-accent">{session ? "Active" : "Not found"}</dd></div></dl></div><div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-soft"><div className="flex items-center justify-between gap-4"><h2 className="font-syne text-lg font-bold text-neutral-900">Recent applications</h2><FileText className="h-5 w-5 text-primary" /></div>{loading ? <p className="mt-6 text-sm text-neutral-500">Loading recent applications...</p> : recentApplications.length === 0 ? <p className="mt-6 text-sm text-neutral-500">No applications have been submitted yet.</p> : <div className="mt-5 divide-y divide-neutral-100">{recentApplications.map((application) => <div key={application.id} className="flex items-center justify-between gap-4 py-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-neutral-800">{application.full_name}</p><p className="truncate text-xs text-neutral-500">{application.jobs?.title || "Unknown job"}</p></div><span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold capitalize text-primary">{application.status.replaceAll("_", " ")}</span></div>)}</div>}</div></section><div className="mt-6 flex items-center gap-3 text-xs text-neutral-400"><Images className="h-4 w-4" />Gallery and team metrics will be added in later stages.</div></div></main>;
}
