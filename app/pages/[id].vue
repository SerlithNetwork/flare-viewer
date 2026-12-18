<script setup lang="ts">
import {
  CreateProfile,
  AirplaneProfileFile,
  TimelineFile,
  type MethodDictionarySlice,
} from "~/proto/ProfileFile_pb";
import { b64UnzipBytes } from "~/util/binary-utils";
import { useProfilerStatusStore } from "~/store/status-store";
import { mergeAirplaneSample } from "~/util/merge-utils";
import type { ThreadAccumulator } from "~/types/protos";

const route = useRoute();
const key = route.params.id;

const backend = useBackend();
const base = useApiBase();
const toast = useToast();
const appConfig = useAppConfig();
const { tab } = useProfileTab();
const statusStore = useProfilerStatusStore();

statusStore.status = "loading";

const dataStream = useServerStream();
const timelineStream = useServerStream();

const profile = ref<CreateProfile>();
const timelineSamples = ref<TimelineFile[]>([]);

const dictionary = ref<MethodDictionarySlice[]>([]);
const timeThreads = ref(new Map<string, ThreadAccumulator>());
const memoryThreads = ref(new Map<string, ThreadAccumulator>());
const plugins = ref(new Set<string>());

const { status } = backend.fetchProfilerSummary(key as string);

let active = true;
onBeforeUnmount(() => {
  active = false;
  statusStore.status = "loading";
});

let loaded = false;
async function loadProfile() {
  if (loaded) {
    return;
  }
  loaded = true;
  let decoded: CreateProfile;
  try {
    const raw = await backend.fetchProfilerEncoded(key as string);
    decoded = CreateProfile.fromBinary(b64UnzipBytes(raw));
  } catch (error) {
    if (!active) {
      return;
    }
    console.error("Failed to load profile", error);
    statusStore.status = "error";
    return;
  }
  if (!active) {
    return;
  }
  profile.value = decoded;

  dataStream.listen<string>(`${backend.flareApi}/stream/data/${key}`, {
    onMessage(event) {
      const sample = AirplaneProfileFile.fromBinary(
        b64UnzipBytes(event.data),
      );
      mergeAirplaneSample(
        { threads: sample.v2!.timeProfile, type: "time" },
        timeThreads.value,
        plugins.value,
      );
      mergeAirplaneSample(
        { threads: sample.v2!.memoryProfile, type: "memory" },
        memoryThreads.value,
        plugins.value,
      );
      if (sample.v2!.dictionary) {
        dictionary.value.push(sample.v2!.dictionary);
      }
    },
    onTermination() {
      toast.add({
        title: "Profiling Data Ready",
        description: "All CPU and Memory samples have been loaded",
        icon: "i-lucide-circle-check",
        color: "success",
      });
    },
  });

  timelineStream.listen<string>(
    `${backend.flareApi}/stream/timeline/${key}`,
    {
      onMessage(event) {
        timelineSamples.value.push(
          TimelineFile.fromBinary(b64UnzipBytes(event.data)),
        );
      },
      onTermination() {
        toast.add({
          title: "Statistics Ready",
          description: "All timeline records and events have been loaded",
          icon: "i-lucide-circle-check",
          color: "success",
        });
      },
    },
  );

  statusStore.status = "ready";
}

onMounted(() => {
  watch(
    status,
    (newStatus) => {
      if (newStatus === "success") {
        loadProfile();
      } else if (newStatus === "error") {
        statusStore.status = "error";
      }
    },
    { immediate: true },
  );
});

const thumbnailUrl = base.browser
  ? `${backend.flareApi}/thumbnail/${key}.png`
  : new URL(`/v1/flare/thumbnail/${key}.png`, appConfig.url).toString();

useSeoMeta({
  title: `${appConfig.title} - ${key}`,
  description: appConfig.description,

  ogTitle: `${appConfig.title} - ${key}`,
  ogDescription: appConfig.description,
  ogUrl: new URL(`/${key}`, appConfig.url).toString(),
  ogImage: thumbnailUrl,

  twitterTitle: `${appConfig.title} - ${key}`,
  twitterDescription: appConfig.description,
  twitterImage: thumbnailUrl,
  twitterCard: "summary_large_image",

  themeColor: appConfig.color,
});
</script>

<template>
  <div
    v-if="statusStore.status === 'error'"
    class="flex flex-col items-center text-default"
  >
    <WebsiteNotFound />
  </div>
  <div
    v-else-if="statusStore.status === 'loading'"
    class="flex flex-col items-center text-default"
  >
    <ToolLoading message="Loading..." />
  </div>
  <div
    v-else-if="statusStore.status === 'ready'"
    class="w-full max-w-[100rem] mx-auto px-4 sm:px-8 py-6 text-default"
  >
    <ProfilerCard
      v-if="tab === 'profiler'"
      :time-threads="timeThreads"
      :memory-threads="memoryThreads"
      :dictionary-slices="dictionary"
      :plugins="plugins"
      class="animate-fade-left"
    />
    <template v-if="tab === 'config'">
      <ConfigCard
        v-if="profile!.configs.length > 0"
        :configs="profile!.configs"
        class="animate-fade-left"
      />
      <UPageHero
        v-else
        title="No configurations"
        description="This profile did not include any configuration files"
      />
    </template>
    <ServerCard
      v-if="tab === 'server'"
      :timelineSamples="timelineSamples"
      :v3="profile!.v3"
      class="animate-fade-left"
    />
    <SystemCard
      v-if="tab === 'system'"
      :hwInfo="profile!.hwinfo!"
      :os="profile!.os!"
      :vmOptions="profile!.vmoptions!"
      :v3="profile!.v3!"
      class="animate-fade-left"
    />
  </div>
</template>

<style scoped></style>
