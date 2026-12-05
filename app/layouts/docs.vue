<script setup lang="ts">
// Navigation and search are loaded here, so only docs routes pay for them.
const { data: navigation } = await useDocsNavigation();
const { data: files } = useDocsSearch();
</script>

<template>
  <UContainer class="max-w-[90rem]">
    <UPage>
      <template #left>
        <UPageAside class="[scrollbar-width:thin] [scrollbar-color:var(--ui-border-accented)_transparent]">
          <UContentNavigation highlight :navigation="navigation ?? []" />
        </UPageAside>
      </template>

      <slot />
    </UPage>
  </UContainer>

  <WebsiteFooter />

  <ClientOnly>
    <LazyUContentSearch
      :files="files ?? []"
      :navigation="navigation ?? []"
      :fuse="{ resultLimit: 42 }"
    />
  </ClientOnly>
</template>
