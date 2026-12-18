<script setup lang="ts">
import {
  useProfilerScreenStore,
  type ProfilerScreen,
} from "~/store/profiler-screen-store";
import { useProfilerStatusStore } from "~/store/status-store";
import type { NavigationMenuItem } from "#ui/components/NavigationMenu.vue";

const route = useRoute();
const screenStore = useProfilerScreenStore();
const statusStore = useProfilerStatusStore();

const onDocs = computed(() => isDocsPath(route.path));
// Filled by the docs layout; stays empty on every other route.
const docsNavigation = useCachedDocsNavigation();

// The profile tabs belong to a loaded profile, not to the docs pages.
const showProfileTabs = computed(
  () => statusStore.status === "ready" && !onDocs.value,
);

// The mobile menu closes itself on navigation
const menuOpen = ref(false);
function selectScreen(screen: ProfilerScreen) {
  screenStore.setScreen(screen);
  menuOpen.value = false;
}

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: "Profiler",
    onSelect: () => selectScreen("profiler"),
    active: screenStore.screen === "profiler",
  },
  {
    label: "Configurations",
    onSelect: () => selectScreen("config"),
    active: screenStore.screen === "config",
  },
  {
    label: "Statistics",
    onSelect: () => selectScreen("server"),
    active: screenStore.screen === "server",
  },
  {
    label: "System",
    onSelect: () => selectScreen("system"),
    active: screenStore.screen === "system",
  },
]);
</script>

<template>
  <UHeader v-model:open="menuOpen" mode="slideover">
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
        label="Docs"
        icon="i-lucide-book-open"
        to="/docs"
        color="neutral"
        variant="ghost"
        :active="onDocs"
        active-color="primary"
        class="hidden sm:inline-flex"
      />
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
      <UButton
        label="Docs"
        icon="i-lucide-book-open"
        to="/docs"
        color="neutral"
        variant="ghost"
        class="sm:hidden mt-4 -mx-2.5"
      />
    </template>
  </UHeader>
</template>

<style scoped></style>
