import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Edit3, Loader2, Newspaper, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { validateImage } from "@/lib/gallery";
import { deleteNewsEvent, getNewsEvents, saveNewsEvent, slugify, type NewsEvent, type NewsInput } from "@/lib/news";

const schema = z.object({
  title: z.string().trim().min(2, "Title is required").max(200),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens"),
  excerpt: z.string().max(500).optional(),
  content: z.string().trim().min(2, "Content is required").max(20000),
  category: z.string().max(80).optional(),
  event_date: z.string().optional(),
  author: z.string().max(120).optional(),
  is_event: z.boolean(),
  is_published: z.boolean(),
});
type Values = z.infer<typeof schema>;
const defaults: Values = { title: "", slug: "", excerpt: "", content: "", category: "", event_date: "", author: "", is_event: false, is_published: false };
const inputClass = "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";
const sizeLabel = (bytes: number) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export default function AdminNewsPage() {
  const [items, setItems] = useState<NewsEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<NewsEvent | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults });

  async function load() {
    setLoading(true);
    setError(null);
    try { setItems(await getNewsEvents()); } catch { setError("Unable to load news and events."); } finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  const visible = useMemo(() => items.filter((item) => (filter === "all" || (filter === "published" ? item.is_published : !item.is_published)) && `${item.title} ${item.category || ""}`.toLowerCase().includes(query.toLowerCase())), [filter, items, query]);

  function openForm(item?: NewsEvent) {
    setEditing(item || null);
    setFile(null);
    setFileError(null);
    reset(item ? { title: item.title, slug: item.slug, excerpt: item.excerpt || "", content: item.content, category: item.category || "", event_date: item.event_date ? item.event_date.slice(0, 16) : "", author: item.author || "", is_event: item.is_event, is_published: item.is_published } : defaults);
    setOpen(true);
  }
  function selectFile(next: File | null) {
    setFileError(null);
    setFile(null);
    if (!next) return;
    const validation = validateImage(next);
    if (validation) { setFileError(validation); return; }
    setFile(next);
  }
  async function onSubmit(values: Values) {
    try {
      const payload: NewsInput = { ...values, excerpt: values.excerpt || null, category: values.category || null, event_date: values.event_date ? new Date(values.event_date).toISOString() : null, author: values.author || null, featured_image_path: editing?.featured_image_path || null };
      await saveNewsEvent(payload, file || undefined, editing?.id);
      toast.success(editing ? "News item updated successfully." : "News item created successfully.");
      setOpen(false);
      await load();
    } catch { toast.error("Unable to save this news or event."); }
  }
  async function remove(item: NewsEvent) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try { await deleteNewsEvent(item); toast.success("News item deleted successfully."); await load(); } catch { toast.error("Unable to delete this item."); }
  }

  return (
    <main className="p-5 sm:p-8"><div className="mx-auto max-w-7xl">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Content management</p><h1 className="mt-2 font-syne text-3xl font-bold text-neutral-900">News & Events</h1><p className="mt-2 text-sm text-neutral-500">Publish updates and events to the public News page.</p></div><button type="button" onClick={() => openForm()} className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow"><Plus className="h-4 w-4" />Create item</button></div>
      <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row"><label className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search news and events..." className={`${inputClass} pl-9`} /></label><select value={filter} onChange={(event) => setFilter(event.target.value)} className={`${inputClass} sm:w-48`}><option value="all">All items</option><option value="published">Published</option><option value="draft">Drafts</option></select></div>
      {error && <p className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
      {loading ? <p className="mt-10 text-center text-sm text-neutral-500">Loading news and events...</p> : visible.length === 0 ? <div className="mt-6 rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center"><Newspaper className="mx-auto h-8 w-8 text-neutral-300" /><p className="mt-3 text-sm text-neutral-500">No items match your filters.</p></div> : <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-soft"><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="border-b border-neutral-100 bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500"><tr><th className="px-5 py-4">Title</th><th className="px-5 py-4">Type</th><th className="px-5 py-4">Category</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-neutral-100">{visible.map((item) => <tr key={item.id}><td className="px-5 py-4"><p className="font-semibold text-neutral-900">{item.title}</p><p className="mt-1 text-xs text-neutral-500">/{item.slug}</p></td><td className="px-5 py-4 text-neutral-600">{item.is_event ? "Event" : "News"}</td><td className="px-5 py-4 text-neutral-600">{item.category || "-"}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.is_published ? "bg-accent-muted text-accent" : "bg-neutral-100 text-neutral-500"}`}>{item.is_published ? "Published" : "Draft"}</span></td><td className="px-5 py-4"><div className="flex justify-end gap-2"><button type="button" onClick={() => openForm(item)} className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-primary"><Edit3 className="h-4 w-4" /></button><button type="button" onClick={() => void remove(item)} className="rounded-lg p-2 text-neutral-500 hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div></div>}
      <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto"><DialogHeader><DialogTitle>{editing ? "Edit news or event" : "Create news or event"}</DialogTitle><DialogDescription>Use a unique lowercase slug for the public detail URL.</DialogDescription></DialogHeader><form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate><div className="grid gap-4 sm:grid-cols-2"><Field label="Title" error={errors.title?.message}><input {...register("title", { onChange: (event) => { if (!editing) setValue("slug", slugify(event.target.value)); } })} className={inputClass} /></Field><Field label="Slug" error={errors.slug?.message}><input {...register("slug")} className={inputClass} /></Field><Field label="Category" error={errors.category?.message}><input {...register("category")} className={inputClass} /></Field><Field label="Author" error={errors.author?.message}><input {...register("author")} className={inputClass} /></Field><Field label="Event date" error={errors.event_date?.message}><input type="datetime-local" {...register("event_date")} className={inputClass} /></Field></div><Field label="Excerpt" error={errors.excerpt?.message}><textarea {...register("excerpt")} rows={2} className={`${inputClass} resize-none`} /></Field><Field label="Content" error={errors.content?.message}><textarea {...register("content")} rows={8} className={`${inputClass} resize-none`} /></Field><div className="flex flex-wrap gap-5"><label className="flex items-center gap-2 text-sm font-medium text-neutral-700"><input type="checkbox" {...register("is_event")} className="h-4 w-4 accent-primary" />This is an event</label><label className="flex items-center gap-2 text-sm font-medium text-neutral-700"><input type="checkbox" {...register("is_published")} className="h-4 w-4 accent-primary" />Published</label></div><div><p className="mb-2 text-sm font-medium text-neutral-700">{editing ? "Replace featured image (optional)" : "Featured image (optional)"}</p>{file ? <div className="flex items-center justify-between gap-3 rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-accent"><span className="truncate">&#10003; Selected: {file.name} ({sizeLabel(file.size)})</span><button type="button" onClick={() => setFile(null)}><X className="h-4 w-4" /></button></div> : <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-neutral-300 px-4 py-4 text-sm text-neutral-500 hover:border-primary"><Upload className="h-5 w-5 text-primary" />Choose an image<input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(event) => selectFile(event.target.files?.[0] || null)} className="sr-only" /></label>}{fileError && <p className="mt-1 text-xs text-destructive">{fileError}</p>}</div><DialogFooter><button type="button" onClick={() => setOpen(false)} className="rounded-md border border-neutral-200 px-4 py-2 text-sm">Cancel</button><button type="submit" disabled={isSubmitting} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60">{isSubmitting && <Loader2 className="h-4 w-4" />}{editing ? "Save changes" : "Create item"}</button></DialogFooter></form></DialogContent></Dialog>
    </div></main>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) { return <div><label className="mb-1.5 block text-sm font-medium text-neutral-700">{label}</label>{children}{error && <p className="mt-1 text-xs text-destructive">{error}</p>}</div>; }
