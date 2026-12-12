// https://nuxt.com/docs/api/configuration/nuxt-config

import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const apiMappingsUrl = "https://spark-mappings.lucko.me";

const viewerPaths = [
  "api",
  "v1",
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
  image: {
    // Registers @nuxt/image's pass-through provider next to the default IPX one. The docs screenshots use it
    // ({provider="none"} in markdown): IPX re-encodes images on the fly and cannot serve the 37 MB install GIF in time.
    none: {},
  },
  content: {
    build: {
      markdown: {
        toc: {
          searchDepth: 1,
        },
        highlight: {
          theme: {
            default: "github-light",
            dark: "github-dark",
          },
          langs: ["bash", "shell", "yaml", "json", "toml", "properties", "java", "ts", "md"],
        },
      },
    },
    experimental: {
      // Use the runtime's built-in SQLite (bun:sqlite under Bun, node:sqlite under Node)
      // instead of the better-sqlite3 package, which is not installed.
      sqliteConnector: "native",
    },
  },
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
