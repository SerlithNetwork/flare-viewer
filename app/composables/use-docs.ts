import type { ContentNavigationItem } from "@nuxt/content";

export const DOCS_NAVIGATION_KEY = "docs-navigation";
export const DOCS_SEARCH_KEY = "docs-search";

export function isDocsPath(path: string): boolean {
  return path === "/docs" || path.startsWith("/docs/");
}

/**
 * Sidebar navigation of the docs collection. The collection lives under content/docs/, so the raw tree has a
 * single "/docs" root: return its children so the sections are the top level.
 */
export function useDocsNavigation() {
  return useAsyncData(
    DOCS_NAVIGATION_KEY,
    () => queryCollectionNavigation("docs"),
    {
      transform: (tree: ContentNavigationItem[]) =>
        tree.find((item) => item.path === "/docs")?.children ?? tree,
    },
  );
}

/** Read the navigation loaded by the docs layout without querying again (empty outside docs routes). */
export function useCachedDocsNavigation() {
  return useNuxtData<ContentNavigationItem[]>(DOCS_NAVIGATION_KEY).data;
}

/** Full-text search sections, loaded lazily in the browser only. */
export function useDocsSearch() {
  return useLazyAsyncData(DOCS_SEARCH_KEY, () => queryCollectionSearchSections("docs"), {
    server: false,
  });
}
