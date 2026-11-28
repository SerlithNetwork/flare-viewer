const managementPath = "/api/v1/management/";
const userPath = "/api/v1/user/";

function pathOf(input: RequestInfo | URL) {
  const raw =
    typeof input === "string" || input instanceof URL ? input : input.url;
  return new URL(raw, "http://placeholder").pathname;
}

export default defineNuxtPlugin((nuxtApp) => {
  const base = useApiBase();

  const fetchWithSessionHandling: typeof globalThis.fetch = async (
    input,
    init,
  ) => {
    const response = await globalThis.fetch(input, init);
    if (response.status === 401) {
      const path = pathOf(input);
      if (path.includes(managementPath)) {
        nuxtApp.runWithContext(() => {
          useSession().clearManager();
          return navigateTo("/login");
        });
      } else if (path.includes(userPath)) {
        nuxtApp.runWithContext(() => {
          useSession().clearUser();
          return navigateTo("/profilers");
        });
      }
    }
    return response;
  };

  const createFetch = $fetch.create as (
    defaults: Parameters<typeof $fetch.create>[0],
    globalOptions?: { fetch?: typeof globalThis.fetch },
  ) => ReturnType<typeof $fetch.create>;

  const api = createFetch(
    {
      baseURL: base.request ?? undefined,
      credentials: "include",
      onRequest({ request }) {
        if (base.request === null) {
          throw new Error(
            `Cannot fetch ${String(request)} on the server: set NUXT_API_INTERNAL_URL (or NUXT_PUBLIC_API_BACKEND_URL)`,
          );
        }
      },
    },
    import.meta.client ? { fetch: fetchWithSessionHandling } : {},
  );

  return {
    provide: {
      api,
    },
  };
});
