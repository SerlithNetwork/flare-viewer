// https://nuxt.com/docs/api/configuration/nuxt-config

const apiMappingsUrl = "https://spark-mappings.lucko.me";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: [
    "@nuxt/content",
    "@nuxt/image",
    "@nuxt/ui",
    "@pinia/nuxt",
    "nuxt-charts",
    "motion-v/nuxt",
  ],
  css: ["~/assets/css/input.css"],
  runtimeConfig: {
    apiInternalUrl: "",
    public: {
      apiBackendUrl: "",
      apiMappingsUrl,
    },
  },
  routeRules: {
    "/login": { ssr: false },
    "/panel": { ssr: false },
    "/panel/**": { ssr: false },
    "/profilers": { ssr: false },
    "/profilers/**": { ssr: false },
  },
  nitro: {
    preset: "bun",
  },
});
