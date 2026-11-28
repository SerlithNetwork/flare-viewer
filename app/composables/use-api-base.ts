let warnedMissingServerBase = false;

function trimTrailingSlash(url: string | undefined) {
  return (url ?? "").replace(/\/+$/, "");
}

export default function () {
  const runtime = useRuntimeConfig();
  const browser = trimTrailingSlash(runtime.public.apiBackendUrl);

  if (import.meta.client) {
    return { browser, request: browser as string | null };
  }

  const server = trimTrailingSlash(runtime.apiInternalUrl) || browser;
  if (!server) {
    if (!warnedMissingServerBase) {
      warnedMissingServerBase = true;
      console.error(
        "[flare-viewer] Neither NUXT_API_INTERNAL_URL nor NUXT_PUBLIC_API_BACKEND_URL is set: " +
          "the server cannot reach Jet, server-side fetches are skipped and deferred to the browser.",
      );
    }
    return { browser, request: null as string | null };
  }

  return { browser, request: server as string | null };
}
