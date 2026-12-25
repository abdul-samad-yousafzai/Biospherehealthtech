import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Edit3, Loader2, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  createProductCategorySlug,
  deleteProductCategory,
  getProductCategories,
  getProductCategoryCounts,
  saveProductCategory,
  type ProductCategoryInput,
  type ProductCategoryRecord,
} from "@/lib/productCategories";

const schema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens").max(80),
  is_active: z.boolean(),
  display_order: z.coerce.number().int().min(0),
});

type Values = {
  name: string;
  slug: string;
  is_active: boolean;
  display_order: number;
};

const defaults: Values = { name: "", slug: "", is_active: true, display_order: 0 };
const inputClass = "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<ProductCategoryRecord[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [savingCategoryId, setSavingCategoryId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProductCategoryRecord | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const nextCategories = await getProductCategories();
      const nextCounts = await getProductCategoryCounts(nextCategories);
      setCategories(nextCategories);
      setCounts(nextCounts);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load product categories.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function openForm(category?: ProductCategoryRecord) {
    setEditing(category || null);
    setError(null);
    setFormError(null);
    reset(category ? {
      name: category.name,
      slug: category.slug,
      is_active: category.is_active,
      display_order: category.display_order,
    } : defaults);
    setOpen(true);
  }

  async function onSubmit(values: Values) {
    setError(null);
    setFormError(null);
    setMessage(null);
    const payload: ProductCategoryInput = {
      ...values,
      name: values.name.trim(),
      slug: values.slug.trim(),
    };

    try {
      const saved = await saveProductCategory(payload, editing?.id);
      setOpen(false);
      setMessage(editing ? "Category updated." : "Category added.");
      toast.success(editing ? "Category updated successfully." : "Category added successfully.");
      await load();
      if (!editing) setCounts((current) => ({ ...current, [saved.slug]: 0 }));
    } catch (saveError) {
      const errorMessage = saveError instanceof Error ? saveError.message : "Unable to save this category.";
      setFormError(errorMessage);
      toast.error(errorMessage);
    }
  }

  async function toggleActive(category: ProductCategoryRecord) {
    setError(null);
    setMessage(null);
    setSavingCategoryId(category.id);
    try {
      const updated = await saveProductCategory({
        name: category.name,
        slug: category.slug,
        is_active: !category.is_active,
        display_order: category.display_order,
      }, category.id);
      setCategories((current) => current.map((item) => item.id === updated.id ? updated : item));
      setMessage(`${updated.name} is now ${updated.is_active ? "active" : "inactive"}.`);
    } catch (toggleError) {
      const errorMessage = toggleError instanceof Error ? toggleError.message : "Unable to update this category.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setSavingCategoryId(null);
    }
  }

  async function remove(category: ProductCategoryRecord) {
    setError(null);
    setMessage(null);
    const productCount = counts[category.slug] ?? 0;
    if (productCount > 0) {
      setError(`Cannot delete "${category.name}": ${productCount} ${productCount === 1 ? "product uses" : "products use"} this category. Turn it off to hide it.`);
      return;
    }
    if (!window.confirm(`Delete "${category.name}"?`)) return;

    try {
      await deleteProductCategory(category.id);
      setCategories((current) => current.filter((item) => item.id !== category.id));
      setMessage("Category deleted.");
      toast.success("Category deleted successfully.");
    } catch (deleteError) {
      const errorMessage = deleteError instanceof Error ? deleteError.message : "Unable to delete this category.";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  }

  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Content management</p>
            <h1 className="mt-2 font-syne text-3xl font-bold text-neutral-900">Product Categories</h1>
            <p className="mt-2 text-sm text-neutral-500">Manage product categories and their public visibility.</p>
          </div>
          <button
            type="button"
            onClick={() => openForm()}
            disabled={loading || Boolean(error)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />Add category
          </button>
        </div>

        {error && <p role="alert" className="mt-5 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
        {message && <p role="status" className="mt-5 rounded-xl bg-accent-muted px-4 py-3 text-sm text-neutral-700">{message}</p>}

        {loading ? (
          <p className="mt-10 text-center text-sm text-neutral-500">Loading categories...</p>
        ) : categories.length === 0 ? (
          !error && <div className="mt-6 rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center text-sm text-neutral-500">No product categories yet.</div>
        ) : (
          <div className="mt-6 space-y-3">
            {categories.map((category) => {
              const productCount = counts[category.slug] ?? 0;
              return (
                <article key={category.id} className="flex flex-col gap-5 rounded-2xl border border-neutral-200 bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h2 className="font-syne text-lg font-bold text-neutral-900">{category.name}</h2>
                    <p className="mt-1 break-all text-sm text-neutral-500">{category.slug}</p>
                    <p className="mt-2 text-xs text-neutral-500">
                      {productCount} {productCount === 1 ? "product" : "products"} · Display order {category.display_order}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={category.is_active}
                      aria-label={`${category.is_active ? "Deactivate" : "Activate"} ${category.name}`}
                      disabled={savingCategoryId === category.id}
                      onClick={() => void toggleActive(category)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 ${category.is_active ? "bg-accent" : "bg-neutral-300"}`}
                    >
                      <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${category.is_active ? "translate-x-5" : "translate-x-0.5"}`} />
                    </button>
                    <span className="w-16 text-sm text-neutral-600">{category.is_active ? "Active" : "Inactive"}</span>
                    <button
                      type="button"
                      onClick={() => openForm(category)}
                      className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                    >
                      <Edit3 className="h-4 w-4" />Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(category)}
                      className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-700 hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit category" : "Add category"}</DialogTitle>
            <DialogDescription>Categories with products cannot be deleted. Turn them off to hide them.</DialogDescription>
          </DialogHeader>
          {formError && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{formError}</p>}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Field label="Name" error={errors.name?.message}>
              <input
                {...register("name", {
                  onChange: (event) => {
                    if (!editing) setValue("slug", createProductCategorySlug(event.target.value));
                  },
                })}
                className={inputClass}
              />
            </Field>
            <Field label="Slug" error={errors.slug?.message}>
              <input {...register("slug")} readOnly={Boolean(editing)} className={`${inputClass} read-only:bg-neutral-50`} />
            </Field>
            <Field label="Display order" error={errors.display_order?.message}>
              <input type="number" min={0} {...register("display_order")} className={inputClass} />
            </Field>
            <label className="flex items-center gap-2 text-sm font-medium text-neutral-700">
              <input type="checkbox" {...register("is_active")} className="h-4 w-4 accent-primary" />
              Active
            </label>
            <DialogFooter>
              <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-neutral-200 px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {editing ? "Save changes" : "Add category"}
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
