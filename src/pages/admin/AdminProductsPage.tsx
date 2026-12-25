import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Edit3, Loader2, Package, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { deleteProduct, getProducts, productCategoryLabel, productImageUrl, saveProduct, type Product, type ProductInput } from "@/lib/products";
import { getProductCategories, type ProductCategoryRecord } from "@/lib/productCategories";
import { validateImage } from "@/lib/gallery";

const schema = z.object({
  name: z.string().trim().min(2, "Name is required").max(180),
  slug: z.string().trim().min(2, "Slug is required").max(180),
  short_description: z.string().max(500).optional(),
  description: z.string().max(4000).optional(),
  category: z.string().trim().min(1, "Category is required").max(80),
  price: z.string().max(80).optional(),
  display_order: z.coerce.number().int().min(0),
  is_featured: z.boolean(),
  is_published: z.boolean(),
});

type Values = z.infer<typeof schema>;

const defaults: Values = {
  name: "",
  slug: "",
  short_description: "",
  description: "",
  category: "",
  price: "",
  display_order: 0,
  is_featured: false,
  is_published: false,
};

const inputClass = "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";
const sizeLabel = (bytes: number) => (bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`);

export default function AdminProductsPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [productCategories, setProductCategories] = useState<ProductCategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [products, categories] = await Promise.all([getProducts(), getProductCategories()]);
      setItems(products);
      setProductCategories(categories);
    } catch {
      setError("Unable to load products and categories.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const categories = Array.from(new Set(items.map((item) => item.category).filter(Boolean) as string[]));

  const visible = useMemo(
    () => items.filter((item) => (category === "all" || item.category === category) && `${item.name} ${item.short_description || ""}`.toLowerCase().includes(query.toLowerCase())),
    [category, items, query],
  );

  function openForm(item?: Product) {
    setEditing(item || null);
    setFile(null);
    setFileError(null);
    reset(item ? {
      name: item.name,
      slug: item.slug,
      short_description: item.short_description || "",
      description: item.description || "",
      category: item.category || productCategories[0]?.slug || "",
      price: item.price || "",
      display_order: item.display_order,
      is_featured: item.is_featured,
      is_published: item.is_published,
    } : { ...defaults, category: productCategories[0]?.slug || "" });
    setOpen(true);
  }

  function selectFile(next: File | null) {
    setFileError(null);
    setFile(null);
    if (!next) return;
    const validation = validateImage(next);
    if (validation) {
      setFileError(validation);
      return;
    }
    setFile(next);
  }

  async function onSubmit(values: Values) {
    const payload: ProductInput = {
      ...values,
      short_description: values.short_description || null,
      description: values.description || null,
      category: values.category,
      price: values.price || null,
      image_path: editing?.image_path || null,
      is_featured: values.is_featured,
      is_published: values.is_published,
      display_order: values.display_order,
      slug: values.slug.trim(),
      name: values.name.trim(),
    };

    try {
      await saveProduct(payload, file || undefined, editing?.id);
      toast.success(editing ? "Product updated successfully." : "Product created successfully.");
      setOpen(false);
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save this product.";
      toast.error(message);
    }
  }

  async function remove(item: Product) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try {
      await deleteProduct(item);
      toast.success("Product deleted successfully.");
      await load();
    } catch {
      toast.error("Unable to delete this product.");
    }
  }

  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Content management</p>
            <h1 className="mt-2 font-syne text-3xl font-bold text-neutral-900">Products</h1>
            <p className="mt-2 text-sm text-neutral-500">Manage the public catalog and featured healthcare solutions.</p>
          </div>
          <button type="button" onClick={() => openForm()} className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow">
            <Plus className="h-4 w-4" />Add product
          </button>
        </div>

        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row">
          <label className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products..." className={`${inputClass} pl-9`} />
          </label>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className={`${inputClass} sm:w-52`}>
            <option value="all">All categories</option>
            {categories.map((value) => (
              <option key={value} value={value}>{productCategoryLabel(value)}</option>
            ))}
          </select>
        </div>

        {error && <p className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}

        {loading ? (
          <p className="mt-10 text-center text-sm text-neutral-500">Loading products...</p>
        ) : visible.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
            <Package className="mx-auto h-8 w-8 text-neutral-300" />
            <p className="mt-3 text-sm text-neutral-500">No products match your filters.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-soft">
                <div className="aspect-[4/3] bg-neutral-100">
                  {productImageUrl(item.image_path) ? (
                    <img src={productImageUrl(item.image_path) || ""} alt={item.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 via-white to-accent/10 text-lg font-syne font-bold text-primary/80">
                      {item.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-accent-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">{productCategoryLabel(item.category)}</span>
                    {item.is_published ? <span className="rounded-full bg-accent-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">Live</span> : <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-500">Draft</span>}
                  </div>
                  <h2 className="mt-4 font-syne text-2xl font-bold text-neutral-900">{item.name}</h2>
                  <p className="mt-2 text-sm text-neutral-600">{item.short_description || "No summary added yet."}</p>
                  <div className="mt-5 flex justify-end gap-2">
                    <button type="button" onClick={() => openForm(item)} className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-primary"><Edit3 className="h-4 w-4" /></button>
                    <button type="button" onClick={() => void remove(item)} className="rounded-lg p-2 text-neutral-500 hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit product" : "Create product"}</DialogTitle>
            <DialogDescription>Publish healthcare solutions to the public catalog with pricing, category, and imagery.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" error={errors.name?.message}><input {...register("name", { onChange: (event) => { if (!editing) setValue("slug", event.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")); } })} className={inputClass} /></Field>
              <Field label="Slug" error={errors.slug?.message}><input {...register("slug")} className={inputClass} /></Field>
              <Field label="Category" error={errors.category?.message}>
                <select {...register("category")} className={inputClass}>
                  <option value="">Select a category</option>
                  {editing && !productCategories.some((category) => category.slug === editing.category) && (
                    <option value={editing.category}>{productCategoryLabel(editing.category)} (Unavailable)</option>
                  )}
                  {productCategories.map((category) => (
                    <option key={category.id} value={category.slug}>
                      {category.name}{category.is_active ? "" : " (Inactive)"}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Price" error={errors.price?.message}><input {...register("price")} className={inputClass} placeholder="PKR 250,000" /></Field>
              <Field label="Display order" error={errors.display_order?.message}><input type="number" min={0} {...register("display_order")} className={inputClass} /></Field>
            </div>

            <Field label="Short description" error={errors.short_description?.message}><textarea {...register("short_description")} rows={3} className={`${inputClass} resize-none`} /></Field>
            <Field label="Description" error={errors.description?.message}><textarea {...register("description")} rows={6} className={`${inputClass} resize-none`} /></Field>

            <div className="flex flex-wrap gap-5">
              <label className="flex items-center gap-2 text-sm font-medium text-neutral-700">
                <input type="checkbox" {...register("is_featured")} className="h-4 w-4 accent-primary" />Featured product
              </label>
              <label className="flex items-center gap-2 text-sm font-medium text-neutral-700">
                <input type="checkbox" {...register("is_published")} className="h-4 w-4 accent-primary" />Published
              </label>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-neutral-700">{editing ? "Replace image" : "Product image"}</p>
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-4">
                <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white px-4 py-6 text-center">
                  <Upload className="h-5 w-5 text-neutral-400" />
                  <span className="text-sm font-medium text-neutral-700">{file ? file.name : "Upload JPG, PNG, or WEBP image"}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => selectFile(event.target.files?.[0] || null)} />
                </label>
                {file && <p className="mt-2 text-xs text-neutral-500">{sizeLabel(file.size)}</p>}
                {fileError && <p className="mt-2 text-xs text-destructive">{fileError}</p>}
                {editing?.image_path && !file && <p className="mt-2 text-xs text-neutral-500">Current image retained unless replaced.</p>}
              </div>
            </div>

            <DialogFooter className="pt-2">
              <button type="button" onClick={() => setOpen(false)} className="inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50">
                <X className="mr-2 h-4 w-4" />Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-glow disabled:cursor-not-allowed disabled:opacity-70">
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSubmitting ? "Saving..." : editing ? "Save changes" : "Create product"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-neutral-700">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
