import { createServerFn } from "@tanstack/react-start";

type FoundLanguage = {
  code: string;
  name: string;
  native: string;
  dir: "rtl" | "ltr";
  description: string;
};

const RTL = new Set(["ar", "fa", "ur", "ps", "he", "yi", "dv", "sd", "ug", "ku", "ckb"]);
const LANGUAGE_TYPES = new Set(["Q34770", "Q1288568", "Q33742"]);

function cleanQuery(input: unknown): string {
  const raw = input && typeof input === "object" ? (input as { query?: unknown }).query : "";
  return String(raw || "").trim().slice(0, 60);
}

async function wiki(params: Record<string, string>): Promise<Record<string, unknown> | null> {
  const url = new URL("https://www.wikidata.org/w/api.php");
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  url.searchParams.set("format", "json");
  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "MurabbiApiary/1.0 (beekeeper field app)" },
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) return null;
  return (await response.json()) as Record<string, unknown>;
}

function claimIds(entity: Record<string, unknown>, prop: string): string[] {
  const claims = (entity.claims as Record<string, unknown[]> | undefined)?.[prop] || [];
  return claims
    .map((claim) => {
      const value = (claim as { mainsnak?: { datavalue?: { value?: { id?: string } } } })?.mainsnak?.datavalue?.value;
      return value && typeof value.id === "string" ? value.id : "";
    })
    .filter(Boolean);
}

function claimText(entity: Record<string, unknown>, prop: string): string {
  const claims = (entity.claims as Record<string, unknown[]> | undefined)?.[prop] || [];
  for (const claim of claims) {
    const value = (claim as { mainsnak?: { datavalue?: { value?: unknown } } })?.mainsnak?.datavalue?.value;
    if (typeof value === "string" && /^[a-z]{2,3}$/.test(value)) return value;
  }
  return "";
}

function labelOf(entity: Record<string, unknown>, lang: string): string {
  const labels = entity.labels as Record<string, { value?: string }> | undefined;
  return labels?.[lang]?.value || "";
}

export const murabbiLookupLanguage = createServerFn({ method: "POST" })
  .validator((input: unknown) => ({ query: cleanQuery(input) }))
  .handler(async ({ data }): Promise<{ ok: boolean; items: FoundLanguage[] }> => {
    const query = data.query;
    if (query.length < 2) return { ok: true, items: [] };
    try {
      const arabic = /[\u0600-\u06FF]/.test(query);
      const searches = await Promise.all([
        wiki({ action: "wbsearchentities", type: "item", limit: "6", language: arabic ? "ar" : "en", uselang: arabic ? "ar" : "en", search: query }),
        wiki({ action: "wbsearchentities", type: "item", limit: "6", language: arabic ? "en" : "ar", uselang: "en", search: query }),
      ]);
      const ids: string[] = [];
      searches.forEach((payload) => {
        const rows = Array.isArray(payload?.search) ? (payload?.search as { id?: string }[]) : [];
        rows.forEach((row) => {
          if (row.id && !ids.includes(row.id)) ids.push(row.id);
        });
      });
      if (!ids.length) return { ok: true, items: [] };
      const packed = await wiki({
        action: "wbgetentities",
        ids: ids.slice(0, 8).join("|"),
        props: "claims|labels|descriptions",
        languages: "ar|en",
      });
      const entities = (packed?.entities || {}) as Record<string, Record<string, unknown>>;
      const items: FoundLanguage[] = [];
      ids.forEach((id) => {
        const entity = entities[id];
        if (!entity || items.length >= 6) return;
        const code = claimText(entity, "P218");
        if (!code || items.some((item) => item.code === code)) return;
        const types = claimIds(entity, "P31");
        const description = labelOf(entity, "ar") ? ((entity.descriptions as Record<string, { value?: string }> | undefined)?.ar?.value || "") : ((entity.descriptions as Record<string, { value?: string }> | undefined)?.en?.value || "");
        const looksLanguage = types.some((type) => LANGUAGE_TYPES.has(type)) || /لغة|language|langue/i.test(description);
        if (!looksLanguage) return;
        const name = labelOf(entity, "ar") || labelOf(entity, "en") || code;
        items.push({
          code,
          name: name.slice(0, 40),
          native: labelOf(entity, "en").slice(0, 40) || name.slice(0, 40),
          dir: RTL.has(code) ? "rtl" : "ltr",
          description: description.slice(0, 80),
        });
      });
      return { ok: true, items };
    } catch {
      return { ok: false, items: [] };
    }
  });
