<script setup lang="ts">
import { findPageHeadline } from "@nuxt/content/utils";

definePageMeta({
  layout: "docs",
});

const route = useRoute();
const appConfig = useAppConfig();
const navigation = useCachedDocsNavigation();

const path = route.path.replace(/\/+$/, "") || "/docs";

const { data: page } = await useAsyncData(`docs-page:${path}`, () =>
  queryCollection("docs").path(path).first(),
);
if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "Page not found",
    fatal: true,
  });
}

const { data: surround } = await useAsyncData(`docs-surround:${path}`, () =>
  queryCollectionItemSurroundings("docs", path, {
    fields: ["description"],
  }),
);

const headline = computed(() =>
  findPageHeadline(navigation.value ?? undefined, page.value?.path),
);

const title = page.value.seo?.title || page.value.title;
const description = page.value.seo?.description || page.value.description;

useSeoMeta({
  title: `${title} - ${appConfig.title} Docs`,
  ogTitle: `${title} - ${appConfig.title} Docs`,
  description,
  ogDescription: description,
});
</script>

<template>
  <UPage v-if="page">
    <UPageHeader
      :title="page.title"
      :description="page.description"
      :headline="headline"
    >
      <template v-if="page.links?.length" #links>
        <UButton
          v-for="(link, index) in page.links"
          :key="index"
          color="neutral"
          variant="outline"
          v-bind="link"
        />
      </template>
    </UPageHeader>

    <UPageBody>
      <ContentRenderer :value="page" />

      <USeparator v-if="surround?.filter(Boolean).length" />

      <UContentSurround :surround="surround ?? []" />
    </UPageBody>

    <template v-if="page.body?.toc?.links?.length" #right>
      <UContentToc title="On this page" :links="page.body.toc.links" />
    </template>
  </UPage>
</template>
