import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { supabase } from "@/lib/supabase";
import {
  COMPANY_CONTACT_DEFAULTS,
  companyContactSchema,
  getSiteContentRows,
  mergeCompanyContactRows,
  saveSiteContentRows,
  type CompanyContactSettings,
} from "@/lib/siteContent";
import {
  deleteSocialLink,
  getSocialLinks,
  isSocialPlatform,
  saveSocialLinks,
  SOCIAL_PLATFORMS,
  socialLinksSchema,
  type SocialLinkInput,
  type SocialLinkRecord,
  type SocialLinkSaveInput,
  type SocialPlatform,
} from "@/lib/socialLinks";
import {
  mergeSeoSettingsRows,
  SEO_PAGES,
  SEO_SETTINGS_DEFAULTS,
  seoSettingsSchema,
  type SeoSettingsForm,
} from "@/lib/seo";

const inputClass =
  "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";

const contactFields: {
  key: keyof CompanyContactSettings;
  label: string;
  type: "tel" | "email" | "text";
}[] = [
  { key: "phone", label: "Phone 1", type: "tel" },
  { key: "phone1", label: "Phone 2", type: "tel" },
  { key: "email", label: "Email", type: "email" },
  { key: "address", label: "Address", type: "text" },
  { key: "whatsapp", label: "WhatsApp number", type: "tel" },
];

const platformLabels: Record<SocialPlatform, string> = {
  whatsapp: "WhatsApp",
  linkedin: "LinkedIn",
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  x: "X",
  tiktok: "TikTok",
  other: "Other",
};

type EditableSocialLink = SocialLinkSaveInput;
type SocialLinkFieldErrors = Record<
  number,
  Partial<Record<keyof SocialLinkInput, string>>
>;

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [socialLinks, setSocialLinks] = useState<EditableSocialLink[]>([]);
  const [socialErrors, setSocialErrors] = useState<SocialLinkFieldErrors>({});
  const [savingSocialLinks, setSavingSocialLinks] = useState(false);
  const [deletingSocialId, setDeletingSocialId] = useState<string | null>(null);

  const {
    register: registerContact,
    handleSubmit: submitContact,
    reset: resetContact,
    formState: { errors: contactErrors, isSubmitting: savingContact },
  } = useForm<CompanyContactSettings>({
    resolver: zodResolver(companyContactSchema),
    defaultValues: COMPANY_CONTACT_DEFAULTS,
  });

  const {
    register: registerSeo,
    handleSubmit: submitSeo,
    reset: resetSeo,
    watch: watchSeo,
    formState: { errors: seoErrors, isSubmitting: savingSeo },
  } = useForm<SeoSettingsForm>({
    resolver: zodResolver(seoSettingsSchema),
    defaultValues: SEO_SETTINGS_DEFAULTS,
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [contentRows, links] = await Promise.all([
          getSiteContentRows(),
          getSocialLinks(true),
        ]);
        if (active) {
          resetContact(mergeCompanyContactRows(contentRows));
          resetSeo(mergeSeoSettingsRows(contentRows));
          setSocialLinks(links.map(({ id, ...values }) => ({ ...values, id })));
        }
      } catch (error) {
        if (active) {
          const message = error instanceof Error ? error.message : "Unknown error.";
          setLoadError(`Unable to load settings: ${message}`);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [resetContact, resetSeo]);

  async function onContactSubmit(values: CompanyContactSettings) {
    setSaveMessage(null);
    setSaveError(null);
    const rows = Object.entries(values).map(([key, value]) => ({
      key: `contact.${key}`,
      value: value.trim(),
    }));

    try {
      await saveSiteContentRows(rows);
      setSaveMessage("Contact details saved. Changes appear on the site within a few minutes.");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save contact details.");
    }
  }

  async function onSeoSubmit(values: SeoSettingsForm) {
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

  function updateSocialLink<K extends keyof SocialLinkInput>(
    index: number,
    field: K,
    value: SocialLinkInput[K],
  ) {
    setSocialLinks((current) =>
      current.map((link, linkIndex) =>
        linkIndex === index ? { ...link, [field]: value } : link,
      ),
    );
    setSocialErrors((current) => ({
      ...current,
      [index]: { ...current[index], [field]: undefined },
    }));
  }

  async function onSocialLinksSave() {
    setSaveMessage(null);
    setSaveError(null);
    const parsed = socialLinksSchema.safeParse(
      socialLinks.map(({ id: _id, ...values }) => values),
    );

    if (!parsed.success) {
      const nextErrors: SocialLinkFieldErrors = {};
      const fieldNames: (keyof SocialLinkInput)[] = [
        "platform",
        "label",
        "url",
        "is_active",
        "display_order",
      ];
      for (const issue of parsed.error.issues) {
        const [index, issueField] = issue.path;
        const fieldName =
          typeof issueField === "string"
            ? fieldNames.find((field) => field === issueField)
            : undefined;
        if (typeof index === "number" && fieldName) {
          nextErrors[index] = {
            ...nextErrors[index],
            [fieldName]: issue.message,
          };
        }
      }
      setSocialErrors(nextErrors);
      setSaveError("Please correct the social account fields and try again.");
      return;
    }

    const payload: SocialLinkSaveInput[] = parsed.data.map((values, index) => ({
      ...values,
      ...(socialLinks[index].id ? { id: socialLinks[index].id } : {}),
    }));

    setSavingSocialLinks(true);
    try {
      const saved = await saveSocialLinks(payload);
      setSocialLinks(saved.map(({ id, ...values }) => ({ ...values, id })));
      setSocialErrors({});
      setSaveMessage("Social accounts saved. Changes appear on the site within a few minutes.");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save social accounts.");
    } finally {
      setSavingSocialLinks(false);
    }
  }

  function addSocialLink() {
    setSaveMessage(null);
    setSaveError(null);
    setSocialLinks((current) => [
      ...current,
      {
        platform: "other",
        label: "",
        url: "",
        is_active: true,
        display_order: current.reduce(
          (maximum, link) => Math.max(maximum, link.display_order),
          -1,
        ) + 1,
      },
    ]);
  }

  async function removeSocialLink(link: EditableSocialLink, index: number) {
    if (!window.confirm(`Delete "${link.label || "this social account"}"?`)) return;
    setSaveMessage(null);
    setSaveError(null);

    if (link.id) {
      setDeletingSocialId(link.id);
      try {
        await deleteSocialLink(link.id);
      } catch (error) {
        setSaveError(error instanceof Error ? error.message : "Unable to delete social account.");
        setDeletingSocialId(null);
        return;
      }
      setDeletingSocialId(null);
    }

    setSocialLinks((current) => current.filter((_, linkIndex) => linkIndex !== index));
    setSocialErrors({});
    setSaveMessage("Social account deleted.");
  }

  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-4xl">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Site settings
          </p>
          <h1 className="mt-2 font-syne text-3xl font-bold text-neutral-900">Settings</h1>
          <p className="mt-2 text-sm text-neutral-500">
            Manage company contact details, social media accounts, and SEO.
          </p>
        </div>

        <p className="mt-6 rounded-xl border border-primary/10 bg-primary/5 px-4 py-3 text-sm text-neutral-600">
          Contact and social media changes appear on the site within a few minutes.
        </p>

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
          <p className="mt-10 text-center text-sm text-neutral-500">Loading settings...</p>
        ) : !loadError && (
          <div className="mt-6 space-y-8">
            <section>
              <h2 className="font-syne text-xl font-bold text-neutral-900">Contact details</h2>
              <form onSubmit={submitContact(onContactSubmit)} className="mt-4 space-y-4" noValidate>
                {contactFields.map(({ key, label, type }) => {
                  const error = contactErrors[key]?.message;
                  return (
                    <div
                      key={key}
                      className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-soft"
                    >
                      <label
                        htmlFor={`contact-${key}`}
                        className="mb-2 block text-sm font-semibold text-neutral-800"
                      >
                        {label}
                      </label>
                      <input
                        id={`contact-${key}`}
                        type={type}
                        {...registerContact(key)}
                        maxLength={200}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? `contact-${key}-error` : undefined}
                        className={inputClass}
                      />
                      {error && (
                        <p id={`contact-${key}-error`} className="mt-1 text-xs text-destructive">
                          {error}
                        </p>
                      )}
                    </div>
                  );
                })}
                <button
                  type="submit"
                  disabled={savingContact}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingContact ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {savingContact ? "Saving..." : "Save contact details"}
                </button>
              </form>
            </section>

            <section>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <h2 className="font-syne text-xl font-bold text-neutral-900">
                  Social media accounts
                </h2>
                <button
                  type="button"
                  onClick={addSocialLink}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow"
                >
                  <Plus className="h-4 w-4" />
                  Add account
                </button>
              </div>

              {socialLinks.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-neutral-300 bg-white px-5 py-8 text-center text-sm text-neutral-500">
                  No social media accounts yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {[...socialLinks]
                    .map((link, index) => ({ link, index }))
                    .sort(
                      (a, b) =>
                        a.link.display_order - b.link.display_order || a.index - b.index,
                    )
                    .map(({ link, index }) => {
                    const rowKey = link.id ?? `new-${index}`;
                    const errors = socialErrors[index] ?? {};
                    const deleting = link.id !== undefined && deletingSocialId === link.id;
                    return (
                      <article
                        key={rowKey}
                        className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-soft"
                      >
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`${rowKey}-platform`}
                              className="mb-2 block text-sm font-semibold text-neutral-800"
                            >
                              Platform
                            </label>
                            <select
                              id={`${rowKey}-platform`}
                              value={link.platform}
                              onChange={(event) => {
                                const platform = event.target.value;
                                if (isSocialPlatform(platform)) {
                                  updateSocialLink(index, "platform", platform);
                                }
                              }}
                              aria-invalid={Boolean(errors.platform)}
                              className={inputClass}
                            >
                              {SOCIAL_PLATFORMS.map((platform) => (
                                <option key={platform} value={platform}>
                                  {platformLabels[platform]}
                                </option>
                              ))}
                            </select>
                            {errors.platform && (
                              <p className="mt-1 text-xs text-destructive">{errors.platform}</p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor={`${rowKey}-label`}
                              className="mb-2 block text-sm font-semibold text-neutral-800"
                            >
                              Label
                            </label>
                            <input
                              id={`${rowKey}-label`}
                              value={link.label}
                              onChange={(event) => updateSocialLink(index, "label", event.target.value)}
                              maxLength={80}
                              aria-invalid={Boolean(errors.label)}
                              className={inputClass}
                            />
                            {errors.label && (
                              <p className="mt-1 text-xs text-destructive">{errors.label}</p>
                            )}
                          </div>
                        </div>

                        <div className="mt-4">
                          <label
                            htmlFor={`${rowKey}-url`}
                            className="mb-2 block text-sm font-semibold text-neutral-800"
                          >
                            URL
                          </label>
                          <input
                            id={`${rowKey}-url`}
                            type="url"
                            value={link.url}
                            onChange={(event) => updateSocialLink(index, "url", event.target.value)}
                            maxLength={300}
                            aria-invalid={Boolean(errors.url)}
                            className={inputClass}
                          />
                          {errors.url && (
                            <p className="mt-1 text-xs text-destructive">{errors.url}</p>
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={link.is_active}
                            aria-label={`${link.is_active ? "Deactivate" : "Activate"} ${link.label || platformLabels[link.platform]}`}
                            onClick={() =>
                              updateSocialLink(index, "is_active", !link.is_active)
                            }
                            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${link.is_active ? "bg-accent" : "bg-neutral-300"}`}
                          >
                            <span
                              className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${link.is_active ? "translate-x-5" : "translate-x-0.5"}`}
                            />
                          </button>
                          <span className="w-16 text-sm text-neutral-600">
                            {link.is_active ? "Active" : "Inactive"}
                          </span>
                          <label
                            htmlFor={`${rowKey}-order`}
                            className="text-sm font-semibold text-neutral-800"
                          >
                            Display order
                          </label>
                          <input
                            id={`${rowKey}-order`}
                            type="number"
                            min={0}
                            value={Number.isFinite(link.display_order) ? link.display_order : ""}
                            onChange={(event) =>
                              updateSocialLink(
                                index,
                                "display_order",
                                event.target.value === "" ? Number.NaN : Number(event.target.value),
                              )
                            }
                            aria-invalid={Boolean(errors.display_order)}
                            className={`${inputClass} w-24`}
                          />
                          {errors.display_order && (
                            <p className="text-xs text-destructive">{errors.display_order}</p>
                          )}
                          <button
                            type="button"
                            onClick={() => void removeSocialLink(link, index)}
                            disabled={deleting}
                            className="ml-auto inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-700 hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive disabled:opacity-60"
                          >
                            {deleting ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                            Delete
                          </button>
                        </div>
                      </article>
                    );
                    })}
                </div>
              )}

              <button
                type="button"
                onClick={() => void onSocialLinksSave()}
                disabled={savingSocialLinks || deletingSocialId !== null}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingSocialLinks ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {savingSocialLinks ? "Saving..." : "Save social accounts"}
              </button>
            </section>

            <section>
              <h2 className="font-syne text-xl font-bold text-neutral-900">SEO</h2>
              <p className="mt-2 rounded-xl border border-primary/10 bg-primary/5 px-4 py-3 text-sm text-neutral-600">
                SEO changes appear in Google after the site is rebuilt.
              </p>

              <form onSubmit={submitSeo(onSeoSubmit)} className="mt-4 space-y-4" noValidate>
                {SEO_PAGES.map(({ key, label }) => {
                  const titleError = seoErrors[key]?.title?.message;
                  const descriptionError = seoErrors[key]?.description?.message;
                  const titleLength = watchSeo(`${key}.title`)?.length ?? 0;
                  const descriptionLength = watchSeo(`${key}.description`)?.length ?? 0;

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
                          {...registerSeo(`${key}.title`)}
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
                        <p className={`mt-1 text-right text-xs ${titleLength > 60 ? "text-primary" : "text-neutral-400"}`}>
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
                          {...registerSeo(`${key}.description`)}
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
                  disabled={savingSeo}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingSeo ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {savingSeo ? "Saving..." : "Save SEO settings"}
                </button>
              </form>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
