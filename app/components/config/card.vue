<script setup lang="ts">
import { type CreateProfile_ConfigurationFile } from "~/proto/ProfileFile_pb";
import type { TabsItem } from "#ui/components/Tabs.vue";

const { configs } = defineProps<{
  configs: CreateProfile_ConfigurationFile[];
}>();
const configMap = computed(
  () => new Map(configs.map((config) => [config.filename, config.contents])),
);

const knownLanguages = ["yaml", "yml", "properties", "toml", "json", "json5"];

const selectedConfig = ref(configs[0]!.filename);
const selectedContent = ref(configs[0]!.contents);
const selectedLanguage = ref(languageFromFilename(configs[0]!.filename));
const items = computed<TabsItem[]>(() =>
  configs.map((config) => ({
    label: config.filename,
    icon: "i-lucide-file-cog",
    value: config.filename,
  })),
);

function languageFromFilename(filename: string): string {
  const base = filename.split(/[\\/]/).pop()!;
  const dot = base.lastIndexOf(".");
  const extension = dot === -1 ? "" : base.slice(dot + 1).toLowerCase();
  return knownLanguages.includes(extension) ? extension : "properties";
}

const selected = computed<string>({
  get() {
    return selectedConfig.value;
  },
  set(value) {
    selectedContent.value = configMap.value.get(value)!;
    selectedConfig.value = value;
    selectedLanguage.value = languageFromFilename(value);
  },
});
</script>

<template>
  <div class="flex flex-col w-full">
    <div class="flex flex-col w-full gap-4">
      <div class="flex justify-start items-center w-full">
        <UScrollArea orientation="horizontal" class="w-full min-w-0">
          <UTabs :items="items" v-model="selected" variant="link" />
        </UScrollArea>
      </div>
      <UCard class="w-full">
        <ConfigBlock :content="selectedContent" :language="selectedLanguage" />
      </UCard>
    </div>
  </div>
</template>

<style scoped>
::-webkit-scrollbar-track {
  border-radius: 4px;
  background-color: var(--ui-bg-accented);
}

::-webkit-scrollbar {
  height: 8px;
  background-color: transparent;
}

::-webkit-scrollbar-thumb {
  border-radius: 4px;
  background-color: var(--ui-bg-muted);
}

::-webkit-scrollbar-corner {
  display: none;
}
</style>
