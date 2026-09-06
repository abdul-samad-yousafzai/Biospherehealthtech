import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getPublicNewsEvent, newsImageUrl, type NewsEvent } from "@/lib/news";

function formatDate(value: string | null) { return value ? new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date(value)) : ""; }

export default function NewsDetailPage() {
  const { slug } = useParams();
  const [item, setItem] = useState<NewsEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => { if (!slug) return; getPublicNewsEvent(slug).then(setItem).catch(() => setError(true)).finally(() => setLoading(false)); }, [slug]);
  if (loading) return <div className="min-h-screen bg-neutral-50 px-6 pb-20 pt-36 text-center text-sm text-neutral-500">Loading update...</div>;
  if (error || !item) return <div className="min-h-screen bg-neutral-50 px-6 pb-20 pt-36 text-center"><h1 className="font-syne text-3xl font-bold text-neutral-900">Update not available</h1><p className="mt-3 text-sm text-neutral-500">This article may have been unpublished or removed.</p><Link to="/news" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="h-4 w-4" />Back to News</Link></div>;
  return <div className="pt-24 lg:pt-28"><article><header className="bg-gradient-dark py-16 text-white md:py-24"><div className="container max-w-4xl"><Link to="/news" className="inline-flex items-center gap-2 text-sm text-white/70 transition hover:text-white"><ArrowLeft className="h-4 w-4" />Back to News</Link><p className="mt-12 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{item.is_event ? "Event" : item.category || "News"}</p><h1 className="mt-3 font-syne text-4xl font-bold leading-tight md:text-6xl">{item.title}</h1><div className="mt-6 flex flex-wrap gap-5 text-sm text-white/70">{item.event_date && <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-accent" />{formatDate(item.event_date)}</span>}{item.author && <span>By {item.author}</span>}</div></div></header><div className="container max-w-4xl py-12 md:py-20">{newsImageUrl(item.featured_image_path) && <img src={newsImageUrl(item.featured_image_path) || ""} alt={item.title} className="mb-12 max-h-[520px] w-full rounded-3xl object-cover shadow-elegant" />}<div className="whitespace-pre-line text-base leading-8 text-neutral-700">{item.content}</div></div></article></div>;
}
