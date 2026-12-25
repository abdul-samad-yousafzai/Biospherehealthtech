import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { supabase } from "@/lib/supabase";
import {
  mergeSeoSettingsRows,
  SEO_PAGES,
  SEO_SETTINGS_DEFAULTS,
  seoSettingsSchema,
  type SeoSettingsForm,
} from "@/lib/seo";
import { getSiteContentRows } from "@/lib/siteContent";

const inputClass =
  "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SeoSettingsForm>({
    resolver: zodResolver(seoSettingsSchema),
    defaultValues: SEO_SETTINGS_DEFAULTS,
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const rows = await getSiteContentRows();
        if (active) reset(mergeSeoSettingsRows(rows));
      } catch (error) {
        if (active) {
          const message = error instanceof Error ? error.message : "Unknown error.";
          setLoadError(`Unable to load SEO settings: ${message}`);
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

  async function onSubmit(values: SeoSettingsForm) {
    setSaveMessage(null);
    setSaveError(null);

    const rows = SEO_PAGES.flatMap(({ key }) => [
      { key: `seo.${key}.title`, value: values[key].title.trim() },
      { key: `seo.${key}.description`, value: values[key].description.trim() },
    ]);

    try {
      const result = await supabase
        .from("site_content")
        .upsert(rows, { onConflict: "key" });
      if (result.error) throw result.error;
      setSaveMessage("SEO settings saved.");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save SEO settings.");
    }
  }

  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-4xl">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Site settings
          </p>
          <h1 className="mt-2 font-syne text-3xl font-bold text-neutral-900">Settings</h1>
          <p className="mt-2 text-sm text-neutral-500">Manage search engine metadata for each page.</p>
        </div>

        <section className="mt-6">
          <h2 className="font-syne text-xl font-bold text-neutral-900">SEO</h2>
          <p className="mt-2 rounded-xl border border-primary/10 bg-primary/5 px-4 py-3 text-sm text-neutral-600">
            SEO changes appear in Google after the site is rebuilt. Use the Rebuild button below.
          </p>
        </section>

        {loadError && (
          <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {loadError}
          </p>
        )}
        {saveError && (
          <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {saveError}
          </p>
        )}
        {saveMessage && (
          <p role="status" className="mt-4 rounded-xl bg-accent-muted px-4 py-3 text-sm text-neutral-700">
            {saveMessage}
          </p>
        )}

        {loading ? (
          <p className="mt-10 text-center text-sm text-neutral-500">Loading SEO settings...</p>
        ) : !loadError && (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            {SEO_PAGES.map(({ key, label }) => {
              const titleError = errors[key]?.title?.message;
              const descriptionError = errors[key]?.description?.message;
              const titleLength = watch(`${key}.title`)?.length ?? 0;
              const descriptionLength = watch(`${key}.description`)?.length ?? 0;

              return (
                <section
                  key={key}
                  className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-soft"
                >
                  <h3 className="mb-4 font-syne text-lg font-bold text-neutral-900">{label}</h3>

                  <div>
                    <label
                      htmlFor={`seo-${key}-title`}
                      className="mb-2 block text-sm font-semibold text-neutral-800"
                    >
                      Title
                    </label>
                    <input
                      id={`seo-${key}-title`}
                      {...register(`${key}.title`)}
                      maxLength={70}
                      aria-invalid={Boolean(titleError)}
                      aria-describedby={titleError ? `seo-${key}-title-error` : undefined}
                      className={inputClass}
                    />
                    {titleError && (
                      <p id={`seo-${key}-title-error`} className="mt-1 text-xs text-destructive">
                        {titleError}
                      </p>
                    )}
                    <p
                      className={`mt-1 text-right text-xs ${
                        titleLength > 60 ? "text-primary" : "text-neutral-400"
                      }`}
                    >
                      {titleLength}/70 characters
                      {titleLength > 60 && " — Recommended maximum is 60 characters."}
                    </p>
                  </div>

                  <div className="mt-4">
                    <label
                      htmlFor={`seo-${key}-description`}
                      className="mb-2 block text-sm font-semibold text-neutral-800"
                    >
                      Description
                    </label>
                    <textarea
                      id={`seo-${key}-description`}
                      {...register(`${key}.description`)}
                      maxLength={160}
                      rows={3}
                      aria-invalid={Boolean(descriptionError)}
                      aria-describedby={
                        descriptionError ? `seo-${key}-description-error` : undefined
                      }
                      className={`${inputClass} resize-y`}
                    />
                    {descriptionError && (
                      <p
                        id={`seo-${key}-description-error`}
                        className="mt-1 text-xs text-destructive"
                      >
                        {descriptionError}
                      </p>
                    )}
                    <p
                      className={`mt-1 text-right text-xs ${
                        descriptionLength > 155 ? "text-primary" : "text-neutral-400"
                      }`}
                    >
                      {descriptionLength}/160 characters
                      {descriptionLength > 155 && " — Recommended maximum is 155 characters."}
                    </p>
                  </div>
                </section>
              );
            })}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isSubmitting ? "Saving..." : "Save SEO settings"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
