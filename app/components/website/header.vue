<script setup lang="ts">
import { useProfilerStatusStore } from "~/store/status-store";
import type { NavigationMenuItem } from "#ui/components/NavigationMenu.vue";

const route = useRoute();
const { tab, tabLocation } = useProfileTab();
const statusStore = useProfilerStatusStore();

const onDocs = computed(() => isDocsPath(route.path));
// Filled by the docs layout; stays empty on every other route.
const docsNavigation = useCachedDocsNavigation();

// The profile tabs belong to a loaded profile, not to the docs pages.
const showProfileTabs = computed(
  () => route.name === "id" && statusStore.status === "ready",
);

// The hamburger only exists when the slideover has content to show.
const hasMenu = computed(() => showProfileTabs.value || onDocs.value);

// The mobile menu closes itself on navigation
const menuOpen = ref(false);

const items = computed<NavigationMenuItem[]>(() =>
  profileTabs.map(({ value, label }) => ({
    label,
    to: tabLocation(value),
    replace: true,
    active: tab.value === value,
    onSelect: () => {
      menuOpen.value = false;
    },
  })),
);
</script>

<template>
  <UHeader v-model:open="menuOpen" mode="slideover" :toggle="hasMenu">
    <template #title>
      <div class="flex flex-row items-center gap-4">
        <UColorModeImage
          light="/flare_light.svg"
          dark="/flare.svg"
          width="45"
        />
        <span class="text-2xl text-primary font-bold">Flare</span>
      </div>
    </template>

    <UNavigationMenu v-if="showProfileTabs" :items="items" />
    <UContentSearchButton
      v-else-if="onDocs"
      :collapsed="false"
      class="w-full max-w-sm"
    />

    <template #right>
      <UContentSearchButton v-if="onDocs" class="lg:hidden" />
      <UButton
        icon="i-lucide-book-open"
        to="/docs"
        aria-label="Docs"
        color="neutral"
        variant="ghost"
        :active="onDocs"
        active-color="primary"
        :class="onDocs ? 'hidden sm:inline-flex' : undefined"
      >
        <span class="hidden sm:inline">Docs</span>
      </UButton>
      <UColorModeSwitch />
    </template>

    <template #body>
      <UNavigationMenu
        v-if="showProfileTabs"
        :items="items"
        orientation="vertical"
        class="-mx-2.5"
      />
      <UContentNavigation
        v-else-if="onDocs && docsNavigation?.length"
        highlight
        :navigation="docsNavigation"
      />
    </template>
  </UHeader>
</template>

<style scoped></style>
