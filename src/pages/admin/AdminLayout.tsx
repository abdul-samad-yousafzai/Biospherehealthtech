import { useState } from "react";
import { BarChart3, BriefcaseBusiness, CalendarDays, FileText, Images, LogOut, Menu, Package, Settings, ShieldCheck, Tags, Users, X } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAuth } from "@/contexts/AuthContext";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/admin", icon: BarChart3, end: true },
  { label: "Jobs", to: "/admin/jobs", icon: BriefcaseBusiness },
  { label: "Products", to: "/admin/products", icon: Package },
  { label: "Categories", to: "/admin/categories", icon: Tags },
  { label: "Applications", to: "/admin/applications", icon: Users },
  { label: "Gallery", to: "/admin/gallery", icon: Images },
  { label: "Team", to: "/admin/team", icon: Users },
  { label: "News & Events", to: "/admin/news", icon: CalendarDays },
  { label: "Site Content", to: "/admin/site-content", icon: FileText },
  { label: "Settings", to: "/admin/settings", icon: Settings },
];

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { admin, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/admin/login", { replace: true });
  }

  const sidebar = (
    <aside className="flex h-full w-72 flex-col border-r border-white/10 bg-neutral-900 px-5 py-6 text-white">
      <div className="flex items-center justify-between">
        <BrandLogo light />
        <button type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-white/60 hover:bg-white/10 lg:hidden"><X className="h-5 w-5" /></button>
      </div>
      <div className="mt-10 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-brand"><ShieldCheck className="h-4 w-4" /></div>
        <div className="min-w-0"><p className="truncate text-sm font-semibold">{admin?.email}</p><p className="text-xs capitalize text-white/50">{admin?.role || "Administrator"}</p></div>
      </div>
      <nav className="mt-8 flex-1 space-y-1">
        {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive ? "bg-primary text-white shadow-glow" : "text-white/65 hover:bg-white/10 hover:text-white"}`}><Icon className="h-4 w-4" />{label}</NavLink>)}
      </nav>
      <button type="button" onClick={() => void handleSignOut()} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/65 transition hover:bg-white/10 hover:text-white"><LogOut className="h-4 w-4" />Logout</button>
    </aside>
  );

  return <div className="min-h-screen bg-neutral-50 lg:flex"><div className={`fixed inset-0 z-50 lg:static lg:block ${mobileOpen ? "block" : "hidden"}`}><div className="absolute inset-0 bg-neutral-900/60 lg:hidden" onClick={() => setMobileOpen(false)} /> <div className="relative h-full">{sidebar}</div></div><div className="min-w-0 flex-1"><header className="flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-5 lg:hidden"><button type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-neutral-700 hover:bg-neutral-100"><Menu className="h-5 w-5" /></button><span className="font-syne font-bold text-neutral-900">Admin Panel</span><div className="w-9" /></header><Outlet /></div></div>;
}