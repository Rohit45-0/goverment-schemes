/**
 * Seed script — fetches schemes from the official myScheme API.
 *
 * Usage:
 *   npm run seed                  → light mode, up to 500 schemes (~30 sec)
 *   npm run seed -- --all         → light mode, all 4700+ schemes (~2 min)
 *   npm run seed -- --full        → light + detail per scheme (~30 min for 500)
 *   npm run seed -- --limit 200   → light mode, first 200 schemes
 *
 * Light mode  : uses search-result fields only (name, description, tags, ministry, state).
 *               Enough for full rule-based eligibility matching.
 * Full mode   : additionally fetches documents + apply-channel per scheme.
 *               Adds "Documents needed" list and online apply links to each card.
 */

import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const API_KEY    = "tYTy5eEhlu9rFjyxuCr7ra7ACp4dv1RH8gWuHTDc";
const SEARCH_URL = "https://api.myscheme.gov.in/search/v6/schemes";
const DETAIL_URL = "https://api.myscheme.gov.in/schemes/v6/public/schemes";
const OUT_FILE   = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "schemes.json");
const PAGE_SIZE  = 50;

const HEADERS = {
  "x-api-key":  API_KEY,
  "origin":     "https://www.myscheme.gov.in",
  "referer":    "https://www.myscheme.gov.in/search",
  "user-agent": "Mozilla/5.0"
};

// ── CLI args ──────────────────────────────────────────────────────────────────
const args   = process.argv.slice(2);
const ALL    = args.includes("--all");
const FULL   = args.includes("--full");
const limArg = args.indexOf("--limit");
const LIMIT  = ALL ? Infinity : limArg >= 0 ? parseInt(args[limArg + 1]) || 500 : 500;

// ── Rule overrides for specific schemes ──────────────────────────────────────
const ruleOverrides = {
  "nsap-ignoaps": { minAge: 60, bplRequired: true },
  "pmsby":        { minAge: 18, maxAge: 70, bankAccountRequired: true },
  "pm-gkay":      { bplRequired: true },
  "sui": {
    minAge: 18, entrepreneurRequired: true,
    anyOf: [{
      label: "Applicant should be SC, ST, or a woman entrepreneur.",
      matchReason: "SC/ST or women entrepreneur condition appears satisfied.",
      tests: [{ field: "gender", value: "Female" }, { field: "caste", values: ["SC", "ST"] }]
    }]
  },
  "sl":     { studentRequired: true, bankAccountRelevant: true },
  "kcc":    { farmerRequired: true },
  "pmkmdy": { farmerRequired: true, minAge: 18, maxAge: 40 },
  "pmfby":  { farmerRequired: true, bankAccountRelevant: true },
  "nssw":   { genderRequired: ["Female"], entrepreneurRequired: true },
  "apy":    { minAge: 18, maxAge: 40, bankAccountRequired: true },
  "pm-sym": { minAge: 18, maxAge: 40, bankAccountRequired: true, incomeMax: 180000 },
  "pm-svanidhi": { minAge: 18, entrepreneurRequired: true },
  "pmjjby": { minAge: 18, maxAge: 50, bankAccountRequired: true }
};

// ── Helpers ──────────────────────────────────────────────────────────────────
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function apiJson(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`);
  return res.json();
}

function labelFrom(v) {
  if (!v) return "";
  if (typeof v === "string") return v;
  return v.label || v.value || "";
}

function richTextToPlain(nodes) {
  if (!Array.isArray(nodes)) return "";
  return nodes
    .map((n) => (typeof n?.text === "string" ? n.text : richTextToPlain(n?.children)))
    .join(" ").replace(/\s+/g, " ").trim();
}

function extractListItems(nodes) {
  if (!Array.isArray(nodes)) return [];
  return nodes.flatMap((n) =>
    n?.type === "list_item"
      ? [richTextToPlain(n.children).trim()].filter(Boolean)
      : extractListItems(n?.children)
  );
}

function richTextToList(nodes) {
  const items = extractListItems(nodes);
  if (items.length) return [...new Set(items)].slice(0, 12);
  const text = richTextToPlain(nodes);
  if (!text) return [];
  return [...new Set(
    text.split(/\s{2,}|(?:\.\s+)|(?:;\s+)/)
      .map((s) => s.replace(/^[-*]\s*/, "").trim())
      .filter((s) => s.length > 2)
  )].slice(0, 12);
}

function htmlToText(v) {
  return String(v || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/?[^>]+>/g, " ")
    .replace(/&quot;/g, '"').replace(/&amp;/g, "&")
    .replace(/\s+/g, " ").trim();
}

// ── Pagination — fetch all slugs/fields from search API ──────────────────────
async function fetchAllSearchResults(limit) {
  const results = [];
  let from = 0;
  let total = Infinity;

  process.stdout.write(`Fetching scheme list from myScheme API (limit: ${limit === Infinity ? "all" : limit})...\n`);

  while (from < Math.min(total, limit)) {
    const size = Math.min(PAGE_SIZE, Math.min(total, limit) - from);
    const url  = `${SEARCH_URL}?lang=en&q=${encodeURIComponent("[]")}&keyword=&sort=&from=${from}&size=${size}`;
    const json = await apiJson(url);
    const hits = json.data?.hits;

    if (total === Infinity) {
      total = hits?.page?.total ?? 0;
      process.stdout.write(`  API reports ${total} total schemes available.\n`);
    }

    const items = hits?.items || [];
    if (!items.length) break;

    for (const item of items) {
      const f = item.fields || {};
      if (f.slug) results.push({ slug: f.slug, fields: f });
    }

    process.stdout.write(`  Page ${Math.floor(from / PAGE_SIZE) + 1}/${Math.ceil(Math.min(total, limit) / PAGE_SIZE)} — collected ${results.length} slugs\r`);
    from += size;
    await delay(120);
  }

  process.stdout.write(`\n  Done — ${results.length} unique slugs collected.\n`);
  return results;
}

// ── Light-mode scheme builder (search fields only) ───────────────────────────
function buildSchemeLight({ slug, fields: f }) {
  return {
    id:               f.slug || slug,
    slug,
    name:             f.schemeName || slug,
    shortTitle:       f.schemeShortTitle || "",
    level:            f.level || "",
    schemeFor:        f.schemeFor || "",
    ministry:         labelFrom(f.nodalMinistryName) || "",
    department:       "",
    categories:       Array.isArray(f.schemeCategory) ? f.schemeCategory : [],
    subCategories:    [],
    tags:             Array.isArray(f.tags) ? f.tags : [],
    beneficiaryStates: Array.isArray(f.beneficiaryState) ? f.beneficiaryState : ["All"],
    openDate:         null,
    closeDate:        f.schemeCloseDate || null,
    description:      f.briefDescription || "",
    details:          "",
    benefits:         "",
    eligibility:      "",
    exclusions:       "",
    documents:        [],
    applyChannels:    [],
    references:       [],
    sourceUrl:        `https://www.myscheme.gov.in/schemes/${slug}`,
    rules:            ruleOverrides[slug] || {}
  };
}

// ── Full-mode scheme builder (search fields + detail API) ────────────────────
async function buildSchemeFull({ slug, fields }) {
  const detail = await apiJson(`${DETAIL_URL}?slug=${slug}&lang=en`);
  const raw    = detail.data;
  const id     = raw?._id;
  const en     = raw?.en || {};

  const [docsRes, appRes] = await Promise.allSettled([
    id ? apiJson(`${DETAIL_URL}/${id}/documents?lang=en`) : Promise.resolve(null),
    id ? apiJson(`${DETAIL_URL}/${id}/applicationchannel`) : Promise.resolve(null)
  ]);

  const docsData = docsRes.status === "fulfilled" ? docsRes.value?.data?.en?.documents_required : [];
  const appData  = appRes.status  === "fulfilled" ? appRes.value?.data?.applicationChannel : [];

  const basic   = en.basicDetails   || {};
  const content = en.schemeContent  || {};
  const ministry = labelFrom(basic.nodalMinistryName) || labelFrom(fields.nodalMinistryName) || "";

  return {
    id:               raw?._id || slug,
    slug,
    name:             basic.schemeName             || fields.schemeName || slug,
    shortTitle:       basic.schemeShortTitle        || fields.schemeShortTitle || "",
    level:            labelFrom(basic.level)        || fields.level || "",
    schemeFor:        basic.schemeFor               || fields.schemeFor || "",
    ministry,
    department:       labelFrom(basic.nodalDepartmentName) || "",
    categories:       (basic.schemeCategory || fields.schemeCategory || []).map(labelFrom),
    subCategories:    (basic.schemeSubCategory || []).map(labelFrom),
    tags:             basic.tags                    || fields.tags || [],
    beneficiaryStates: fields.beneficiaryState      || ["All"],
    openDate:         basic.schemeOpenDate          || null,
    closeDate:        basic.schemeCloseDate         || fields.schemeCloseDate || null,
    description:      content.briefDescription      || fields.briefDescription || "",
    details:          htmlToText(content.detailedDescription_md || richTextToPlain(content.detailedDescription)),
    benefits:         htmlToText(content.benefits_md           || richTextToPlain(content.benefits)),
    eligibility:      htmlToText(en.eligibilityCriteria?.eligibilityDescription_md || richTextToPlain(en.eligibilityCriteria?.eligibilityDescription)),
    exclusions:       htmlToText(content.exclusions_md         || richTextToPlain(content.exclusions)),
    documents:        richTextToList(docsData),
    applyChannels:    (appData || []).map((c) => ({ applicationName: c.applicationName, applicationUrl: c.applicationUrl })),
    references:       (content.references || []).map((r) => ({ title: r.title, url: r.url })),
    sourceUrl:        `https://www.myscheme.gov.in/schemes/${slug}`,
    rules:            ruleOverrides[slug] || {}
  };
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log(`\n🏛️  myScheme Seed Script`);
  console.log(`   Mode  : ${FULL ? "FULL (search + detail per scheme)" : "LIGHT (search fields only)"}`);
  console.log(`   Limit : ${LIMIT === Infinity ? "all available" : LIMIT}`);
  console.log(`   Output: ${OUT_FILE}\n`);

  // 1. Collect all slugs via pagination
  const allEntries = await fetchAllSearchResults(LIMIT);

  // 2. Deduplicate by slug
  const seen = new Set();
  const entries = allEntries.filter(({ slug }) => {
    if (seen.has(slug)) return false;
    seen.add(slug);
    return true;
  });

  console.log(`\nBuilding ${entries.length} schemes (${FULL ? "full detail fetch" : "light — search fields"})...\n`);

  const schemes   = [];
  const failed    = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const pct   = `[${i + 1}/${entries.length}]`;
    try {
      if (FULL) {
        process.stdout.write(`  ${pct} ${entry.slug} — fetching detail...\r`);
        schemes.push(await buildSchemeFull(entry));
        await delay(130);
      } else {
        schemes.push(buildSchemeLight(entry));
      }
    } catch (err) {
      failed.push(entry.slug);
      process.stderr.write(`\n  ⚠ Skipped ${entry.slug}: ${err.message}\n`);
    }

    // Progress tick every 50 in light mode
    if (!FULL && (i + 1) % 50 === 0) {
      process.stdout.write(`  ${pct} built ${schemes.length} schemes...\n`);
    }
  }

  // 3. Write output
  const payload = {
    metadata: {
      source: "https://www.myscheme.gov.in/ and https://api.myscheme.gov.in/",
      generatedAt: new Date().toISOString(),
      mode: FULL ? "full" : "light",
      schemeCount: schemes.length,
      skipped: failed.length,
      note: "Eligibility is indicative. Final approval depends on official scheme rules and document verification."
    },
    schemes
  };

  await writeFile(OUT_FILE, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  const kb = Math.round(JSON.stringify(payload).length / 1024);
  console.log(`\n✅  Done!`);
  console.log(`   Schemes written : ${schemes.length}`);
  console.log(`   Skipped/failed  : ${failed.length}`);
  console.log(`   File size       : ~${kb} KB`);
  if (failed.length) console.log(`   Failed slugs    : ${failed.join(", ")}`);
  console.log();
}

main().catch((err) => {
  process.stderr.write(`\nFatal: ${err.stack}\n`);
  process.exitCode = 1;
});
