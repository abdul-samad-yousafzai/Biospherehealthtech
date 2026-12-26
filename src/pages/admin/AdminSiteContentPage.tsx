import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  getChangedSiteContentRows,
  getSiteContent,
  getSiteContentRows,
  mergeSiteContentRows,
  saveSiteContentRows,
  type SiteContent,
  type SiteContentKey,
} from "@/lib/siteContent";
import { formatSupabaseError } from "@/lib/socialLinks";

const fieldSchema = z.string().trim().min(1, "This field cannot be empty.").max(1000, "Maximum length is 1000 characters.");

const schema = z.object({
  "about.intro": fieldSchema,
  "about.mission": fieldSchema,
  "about.vision": fieldSchema,
  "about.eyebrow": fieldSchema,
  "about.titlePrefix": fieldSchema,
  "about.titleBrand": fieldSchema,
  "about.missionHeading": fieldSchema,
  "about.visionHeading": fieldSchema,
});

type Values = SiteContent;

const fields: { key: SiteContentKey; label: string }[] = [
  { key: "about.intro", label: "About introduction" },
  { key: "about.mission", label: "Mission text" },
  { key: "about.vision", label: "Vision text" },
  { key: "about.eyebrow", label: "About section eyebrow" },
  { key: "about.titlePrefix", label: "About section title (first part)" },
  { key: "about.titleBrand", label: "About section title (brand part)" },
  { key: "about.missionHeading", label: "Mission heading" },
  { key: "about.visionHeading", label: "Vision heading" },
];

const inputClass = "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";

export default function AdminSiteContentPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const loadedValues = useRef<Values | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const content = await getSiteContent();
        if (active) {
          loadedValues.current = content;
          reset(content);
        }
      } catch (error) {
        if (active) {
          const message = error instanceof Error ? error.message : "Unknown error.";
          setLoadError(`Unable to load site content: ${message}`);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [reset]);

  async function onSubmit(values: Values) {
    setSaveMessage(null);
    setSaveError(null);
    const original = loadedValues.current;
    if (!original) {
      setSaveError("Site content has not loaded yet. Please try again.");
      return;
    }

    const changedRows = getChangedSiteContentRows(original, values);
    if (changedRows.length === 0) {
      setSaveMessage("No changes to save.");
      return;
    }

    try {
      await saveSiteContentRows(changedRows);
      const savedValues = mergeSiteContentRows(await getSiteContentRows());
      const mismatches = changedRows.filter(
        ({ key, value }) => savedValues[key] !== value,
      );
      if (mismatches.length > 0) {
        const labels = mismatches
          .map(({ key }) => fields.find((field) => field.key === key)?.label ?? key)
          .join(", ");
        setSaveError(`Saved values did not match for: ${labels}.`);
        return;
      }

      loadedValues.current = savedValues;
      reset(savedValues);
      setSaveMessage("Site content saved. Changes appear on the site within a few minutes.");
    } catch (error) {
      setSaveError(formatSupabaseError(error, "Unable to save site content."));
    }
  }

  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-4xl">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Content management</p>
          <h1 className="mt-2 font-syne text-3xl font-bold text-neutral-900">Site Content</h1>
          <p className="mt-2 text-sm text-neutral-500">Edit the text displayed in the About section.</p>
        </div>

        <p className="mt-6 rounded-xl border border-primary/10 bg-primary/5 px-4 py-3 text-sm text-neutral-600">
          Changes appear on the site within a few minutes after saving.
        </p>

        {loadError && <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{loadError}</p>}
        {saveError && <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{saveError}</p>}
        {saveMessage && <p role="status" className="mt-4 rounded-xl bg-accent-muted px-4 py-3 text-sm text-neutral-700">{saveMessage}</p>}

        {loading ? (
          <p className="mt-10 text-center text-sm text-neutral-500">Loading site content...</p>
        ) : !loadError && (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            {fields.map(({ key, label }) => {
              const error = errors[key]?.message;
              return (
                <section key={key} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-soft">
                  <label htmlFor={key} className="mb-2 block text-sm font-semibold text-neutral-800">{label}</label>
                  <textarea
                    id={key}
                    {...register(key)}
                    maxLength={1000}
                    rows={4}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${key}-error` : undefined}
                    className={`${inputClass} resize-y`}
                  />
                  {error && <p id={`${key}-error`} className="mt-1 text-xs text-destructive">{error}</p>}
                  <p className="mt-1 text-right text-xs text-neutral-400">Maximum 1000 characters</p>
                </section>
              );
            })}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isSubmitting ? "Saving..." : "Save changes"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
