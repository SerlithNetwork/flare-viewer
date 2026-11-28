// https://nuxt.com/docs/api/configuration/nuxt-config

import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const apiMappingsUrl = "https://spark-mappings.lucko.me";

const viewerPaths = [
  "api",
  ...readdirSync(fileURLToPath(new URL("./app/pages", import.meta.url)))
    .filter((entry) => !entry.startsWith("["))
    .map((entry) => entry.replace(/\.vue$/, "")),
].filter((path, index, all) => all.indexOf(path) === index);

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
    builtInProxy: false,
    viewerPaths,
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
