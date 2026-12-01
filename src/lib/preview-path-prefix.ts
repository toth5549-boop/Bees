import type { LocationRewrite } from "@tanstack/react-router";

/**
 * Path-based preview hosts serve the dev server under `/{port_id}/` and strip
 * that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
 * prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
 * client routing and generated links aligned with the public URL.
 */
const PATH_BASED_PREVIEW_HOSTS = new Set([
  "preview.grok.genai.mil",
  "preview.grok.mil",
  "preview.grokgsac.com",
]);

const PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;

export function previewPathPrefix(hostname: string, pathname: string): string | undefined {
  if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return undefined;
  return PORT_ID_PREFIX.exec(pathname)?.[0];
}

export function prefixServerFnUrl(raw: string, prefix: string, baseOrigin = "https://preview.local"): string {
  if (!prefix || !raw) return raw;
  const absolute = /^https?:\/\//i.test(raw);
  let url: URL;
  try {
    url = new URL(raw, baseOrigin);
  } catch {
    return raw;
  }
  const path = url.pathname;
  if (path === prefix || path.startsWith(`${prefix}/`)) return raw;
  if (!path.startsWith("/_serverFn") && !path.startsWith("/_server")) return raw;
  url.pathname = `${prefix}${path}`;
  if (!absolute) return `${url.pathname}${url.search}${url.hash}`;
  return url.toString();
}

export function installPreviewServerFnFetch(): void {
  if (typeof window === "undefined") return;
  const marked = window as Window & { __murabbiServerFnFetch?: boolean };
  if (marked.__murabbiServerFnFetch) return;
  marked.__murabbiServerFnFetch = true;
  const orig = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const prefix = previewPathPrefix(window.location.hostname, window.location.pathname) ?? "";
    const raw = input instanceof Request ? input.url : String(input);
    const next = prefixServerFnUrl(raw, prefix, window.location.origin);
    if (!prefix || next === raw) return orig(input, init);
    const absoluteNext = new URL(next, window.location.origin).toString();
    const first = input instanceof Request ? new Request(absoluteNext, input.clone()) : next;
    const replay = () => orig(input, input instanceof Request ? undefined : init);
    try {
      const response = await orig(first, input instanceof Request ? undefined : init);
      const type = response.headers.get("content-type") || "";
      const serverish =
        !type.includes("text/html") &&
        (response.ok ||
          type.includes("json") ||
          type.includes("tss") ||
          type.includes("ndjson") ||
          response.headers.has("x-tss-serialized") ||
          response.headers.has("x-tss-raw"));
      if (serverish) return response;
      return replay();
    } catch {
      return replay();
    }
  };
}
export function prefixRewrite(prefix: string): LocationRewrite {
  return {
    input: ({ url }) => {
      if (url.pathname === prefix) url.pathname = "/";
      else if (url.pathname.startsWith(`${prefix}/`))
        url.pathname = url.pathname.slice(prefix.length);
      return url;
    },
    output: ({ url }) => {
      url.pathname = `${prefix}${url.pathname}`;
      return url;
    },
  };
}

export function previewPathRewrite(): LocationRewrite | undefined {
  if (typeof window === "undefined") return undefined;
  const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
  return prefix ? prefixRewrite(prefix) : undefined;
}
