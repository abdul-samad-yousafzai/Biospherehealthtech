import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const siteUrl = "https://biospherehealthtech.vercel.app";
const xmlNamespace = "http://www.sitemaps.org/schemas/sitemap/0.9";
const staticRoutes = JSON.parse(
  await readFile(path.join(root, "src/constants/seo-routes.json"), "utf8"),
);
const template = await readFile(path.join(dist, "index.html"), "utf8");
const companyDataSource = await readFile(
  path.join(root, "src/constants/data.ts"),
  "utf8",
);
const fallbackYearMatch = companyDataSource.match(/foundedYear:\s*(\d+)/);
const fallbackFoundedYear = Number(fallbackYearMatch?.[1]);
if (!fallbackYearMatch || !Number.isInteger(fallbackFoundedYear)) {
  throw new Error("[generate-seo] COMPANY.foundedYear fallback is missing or invalid.");
}

function loadEnvFile(contents) {
  const values = {};
  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*?)\s*$/);
    if (!match || match[1].startsWith("#")) continue;
    let value = match[2];
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[match[1]] = value;
  }
  return values;
}

let fileEnv = {};
try {
  fileEnv = loadEnvFile(await readFile(path.join(root, ".env"), "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const supabaseUrl = process.env.VITE_SUPABASE_URL || fileEnv.VITE_SUPABASE_URL;
const supabaseKey =
  process.env.VITE_SUPABASE_ANON_KEY || fileEnv.VITE_SUPABASE_ANON_KEY;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&apos;",
    };
    return entities[character];
  });
}

function updateMeta(html, property, value) {
  const escapedProperty = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const tagPattern = new RegExp(
    `<meta\\b(?=[^>]*\\b(?:name|property)=["']${escapedProperty}["'])[^>]*>`,
    "i",
  );
  const tag = html.match(tagPattern)?.[0];
  if (!tag) return html;
  const contentPattern = /\bcontent=(["'])[\s\S]*?\1/i;
  const updatedTag = tag.replace(
    contentPattern,
    () => `content="${escapeHtml(value)}"`,
  );
  return html.replace(tag, updatedTag);
}

function updateCanonical(html, url) {
  const tagPattern = /<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i;
  const tag = html.match(tagPattern)?.[0];
  if (!tag) return html;
  const updatedTag = tag.replace(
    /\bhref=(["'])[\s\S]*?\1/i,
    () => `href="${escapeHtml(url)}"`,
  );
  return html.replace(tag, updatedTag);
}

function readMetaContent(html, attribute, identifier) {
  const escapedIdentifier = identifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const tagPattern = new RegExp(
    `<meta\\b(?=[^>]*\\b${attribute}=["']${escapedIdentifier}["'])[^>]*>`,
    "i",
  );
  const tag = html.match(tagPattern)?.[0];
  return tag?.match(/\bcontent=(["'])([\s\S]*?)\1/i)?.[2];
}

function applyFoundedYear(text, foundedYear) {
  return String(text).replace(/\{foundedYear\}/g, String(foundedYear));
}

function validFoundedYear(value) {
  const year = Number(value);
  const currentYear = Number(
    new Intl.DateTimeFormat("en", {
      timeZone: "Asia/Karachi",
      year: "numeric",
    }).format(new Date()),
  );
  return Number.isInteger(year) && year >= 1900 && year <= currentYear
    ? year
    : fallbackFoundedYear;
}

async function fetchFoundedYear() {
  if (!supabaseUrl || !supabaseKey) {
    console.warn("[generate-seo] Missing Supabase environment variables; using COMPANY.foundedYear.");
    return fallbackFoundedYear;
  }

  try {
    const endpoint = new URL("/rest/v1/site_content", supabaseUrl);
    endpoint.searchParams.set("select", "value");
    endpoint.searchParams.set("key", "eq.company.founded_year");
    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    });
    if (!response.ok) {
      console.warn(
        `[generate-seo] Supabase request for founded year failed (${response.status}); using COMPANY.foundedYear.`,
      );
      return fallbackFoundedYear;
    }
    const rows = await response.json();
    if (!Array.isArray(rows)) {
      console.warn("[generate-seo] Invalid founded year response; using COMPANY.foundedYear.");
      return fallbackFoundedYear;
    }
    return validFoundedYear(rows[0]?.value);
  } catch (error) {
    console.warn(
      `[generate-seo] Could not fetch founded year; using COMPANY.foundedYear: ${error.message}`,
    );
    return fallbackFoundedYear;
  }
}

function renderRouteHtml(route, metadata, globalSeo, foundedYear) {
  const canonicalUrl = new URL(route, `${siteUrl}/`).href;
  let html = template.replace(
    /<title>[\s\S]*?<\/title>/i,
    () => `<title>${escapeHtml(applyFoundedYear(metadata.title, foundedYear))}</title>`,
  );
  const title = applyFoundedYear(metadata.title, foundedYear);
  const description = applyFoundedYear(metadata.description, foundedYear);
  html = updateMeta(html, "description", description);
  html = updateMeta(html, "og:title", title);
  html = updateMeta(html, "og:description", description);
  html = updateMeta(html, "og:url", canonicalUrl);
  html = updateMeta(html, "og:image", globalSeo.ogImage);
  html = updateMeta(html, "twitter:title", title);
  html = updateMeta(html, "twitter:description", description);
  html = updateMeta(html, "twitter:image", globalSeo.ogImage);
  html = updateMeta(
    html,
    "google-site-verification",
    globalSeo.googleVerification,
  );
  html = updateCanonical(html, canonicalUrl);

  // Hidden H1 in the raw HTML so crawlers that do not run JavaScript see one.
  const h1Text = title.split(" | ")[0];
  html = html.replace(
    /<div id="root">[\s\S]*?<\/div>/,
    () =>
      `<div id="root"><h1 style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap">${escapeHtml(h1Text)}</h1></div>`,
  );
  html = applyFoundedYear(html, foundedYear);
  if (html.includes("{foundedYear}")) {
    throw new Error(`[generate-seo] Unresolved {foundedYear} token for route ${route}.`);
  }
  return html;
}

function cleanDescription(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function clipDescription(value, maxLength = 155) {
  const text = cleanDescription(value);
  if (text.length <= maxLength) return text;
  const clipped = text.slice(0, maxLength);
  const wordBoundary = clipped.lastIndexOf(" ");
  return `${clipped.slice(0, wordBoundary > 0 ? wordBoundary : maxLength).trimEnd()}…`;
}

function dateOnly(value) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? undefined : date.toISOString().slice(0, 10);
}

function getLastCommitDate() {
  try {
    return (
      dateOnly(
        execFileSync("git", ["log", "-1", "--format=%cs"], {
          cwd: root,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"],
        }).trim(),
      ) || new Date().toISOString().slice(0, 10)
    );
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function safeRouteSegment(value) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return undefined;
  }
  const segment = String(value).trim();
  if (segment === "." || segment === ".." || /[/?#]/.test(segment)) {
    return undefined;
  }
  return encodeURIComponent(segment);
}

async function fetchPublishedRows(table, select, filter) {
  if (!supabaseUrl || !supabaseKey) {
    console.warn(
      `[generate-seo] Missing Supabase environment variables; skipping ${table}.`,
    );
    return [];
  }

  try {
    const endpoint = new URL(`/rest/v1/${table}`, supabaseUrl);
    endpoint.searchParams.set("select", select);
    const [column, value] = filter.split("=");
    endpoint.searchParams.set(column, value);

    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    });
    if (!response.ok) {
      console.warn(
        `[generate-seo] Supabase request for ${table} failed (${response.status}); skipping it.`,
      );
      return [];
    }

    const rows = await response.json();
    if (!Array.isArray(rows)) {
      console.warn(`[generate-seo] Invalid response for ${table}; skipping it.`);
      return [];
    }
    return rows;
  } catch (error) {
    console.warn(
      `[generate-seo] Could not fetch ${table}; skipping it: ${error.message}`,
    );
    return [];
  }
}

async function fetchSeoContentRows() {
  if (!supabaseUrl || !supabaseKey) {
    console.warn("[generate-seo] Missing Supabase environment variables; using SEO defaults.");
    return [];
  }

  try {
    const endpoint = new URL("/rest/v1/site_content", supabaseUrl);
    endpoint.searchParams.set("select", "key,value");
    endpoint.searchParams.set("key", "like.seo.*");

    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    });
    if (!response.ok) {
      console.warn(
        `[generate-seo] Supabase request for SEO settings failed (${response.status}); using SEO defaults.`,
      );
      return [];
    }

    const rows = await response.json();
    if (!Array.isArray(rows)) {
      console.warn("[generate-seo] Invalid SEO settings response; using SEO defaults.");
      return [];
    }
    return rows.filter(
      (row) => typeof row?.key === "string" && typeof row?.value === "string",
    );
  } catch (error) {
    console.warn(
      `[generate-seo] Could not fetch SEO settings; using SEO defaults: ${error.message}`,
    );
    return [];
  }
}

const dynamicTables = [
  {
    table: "products",
    select: "slug,name,short_description,description,updated_at",
    filter: "is_published=eq.true",
    route: (row) => {
      const segment = safeRouteSegment(row.slug);
      return segment ? `/products/${segment}` : undefined;
    },
    metadata: (row) => ({
      title: `${row.name} | Biosphere Healthtech`,
      description: clipDescription(row.short_description || row.description),
    }),
  },
  {
    table: "news_events",
    select: "slug,title,excerpt,content,updated_at",
    filter: "is_published=eq.true",
    route: (row) => {
      const segment = safeRouteSegment(row.slug);
      return segment ? `/news/${segment}` : undefined;
    },
    metadata: (row) => ({
      title: `${row.title} | Biosphere Healthtech`,
      description: clipDescription(row.excerpt || row.content),
    }),
  },
  {
    table: "jobs",
    select: "id,title,location,description,updated_at",
    filter: "status=eq.published",
    route: (row) => {
      const segment = safeRouteSegment(row.id);
      return segment ? `/careers/${segment}` : undefined;
    },
    metadata: (row) => ({
      title: `${row.title} | Careers at Biosphere Healthtech`,
      description: clipDescription(row.description),
    }),
  },
];

const seoRows = await fetchSeoContentRows();
const foundedYear = await fetchFoundedYear();
const seoValues = new Map(seoRows.map(({ key, value }) => [key, value.trim()]));
const defaultOgImage = readMetaContent(template, "property", "og:image");
const defaultGoogleVerification = readMetaContent(
  template,
  "name",
  "google-site-verification",
);
if (!defaultOgImage || !defaultGoogleVerification) {
  throw new Error("[generate-seo] Required default SEO metadata is missing from index.html.");
}

function getSeoValue(key, fallback) {
  return seoValues.get(key) || fallback;
}

const globalSeo = {
  ogImage: getSeoValue("seo.og_image", defaultOgImage),
  googleVerification: getSeoValue(
    "seo.google_verification",
    defaultGoogleVerification,
  ),
};
const resolvedStaticRoutes = Object.fromEntries(
  Object.entries(staticRoutes).map(([route, metadata]) => {
    const pageKey = route === "/" ? "home" : route.slice(1);
    return [
      route,
      {
        title: applyFoundedYear(
          getSeoValue(`seo.${pageKey}.title`, metadata.title),
          foundedYear,
        ),
        description: applyFoundedYear(getSeoValue(
          `seo.${pageKey}.description`,
          metadata.description,
        ), foundedYear),
      },
    ];
  }),
);

const sitemapRoutes = Object.entries(resolvedStaticRoutes).map(([route, metadata]) => ({
  route,
  ...metadata,
  lastmod: getLastCommitDate(),
}));

for (const config of dynamicTables) {
  const rows = await fetchPublishedRows(config.table, config.select, config.filter);
  for (const row of rows) {
    const route = config.route(row);
    if (!route || (!row.title && !row.name)) {
      console.warn(`[generate-seo] Skipping invalid ${config.table} row.`);
      continue;
    }
    const dynamicMetadata = config.metadata(row);
    const metadata = {
      title: applyFoundedYear(dynamicMetadata.title, foundedYear),
      description: applyFoundedYear(dynamicMetadata.description, foundedYear),
    };
    const outputPath = path.resolve(dist, `.${route}`, "index.html");
    if (!outputPath.startsWith(`${dist}${path.sep}`)) {
      console.warn(`[generate-seo] Skipping unsafe route ${route}.`);
      continue;
    }
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(
      outputPath,
      renderRouteHtml(route, metadata, globalSeo, foundedYear),
      "utf8",
    );
    sitemapRoutes.push({
      route,
      ...metadata,
      lastmod: dateOnly(row.updated_at),
    });
  }
}

for (const [route, metadata] of Object.entries(resolvedStaticRoutes)) {
  const outputPath = path.resolve(dist, `.${route}`, "index.html");
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(
    outputPath,
    renderRouteHtml(route, metadata, globalSeo, foundedYear),
    "utf8",
  );
}

const sitemapEntries = sitemapRoutes
  .map(({ route, lastmod }) => {
    const lastmodTag = lastmod ? `<lastmod>${escapeXml(lastmod)}</lastmod>` : "";
    return `  <url><loc>${escapeXml(new URL(route, `${siteUrl}/`).href)}</loc>${lastmodTag}</url>`;
  })
  .join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="${xmlNamespace}">\n${sitemapEntries}\n</urlset>\n`;
await writeFile(path.join(dist, "sitemap.xml"), sitemap, "utf8");
