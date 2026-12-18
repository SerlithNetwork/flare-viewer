<script setup lang="ts">
import type {
  CreateProfile_HardwareInfo,
  CreateProfile_OperatingSystem,
  CreateProfile_V3,
  CreateProfile_VMOptions,
} from "~/proto/ProfileFile_pb";

const { hwInfo, os, vmOptions, v3 } = defineProps<{
  hwInfo: CreateProfile_HardwareInfo;
  os: CreateProfile_OperatingSystem;
  vmOptions: CreateProfile_VMOptions;
  v3: CreateProfile_V3;
}>();

const toast = useToast();

function gib(bytes: number): string {
  return `${Math.round(bytes / 10737418.24) / 100} GiB`;
}

const hardware = computed(() => [
  { label: "CPU Brand", value: hwInfo.cpu!.model },
  {
    label: "CPU Cores",
    value: `${hwInfo.cpu!.coreCount} (${hwInfo.cpu!.threadCount} threads)`,
  },
  { label: "RAM Total", value: gib(hwInfo.memory!.total) },
  { label: "SWAP Total", value: gib(hwInfo.memory!.swapTotal) },
  { label: "Virtual Max", value: gib(hwInfo.memory!.virtualMax) },
]);

const system = computed(() => [
  { label: "OS", value: os.family },
  { label: "Version", value: os.version },
  { label: "Family", value: os.manufacturer },
  { label: "Architecture", value: `${os.bitness} bits` },
]);

const java = computed(() => [
  { label: "Vendor", value: vmOptions.vendor },
  { label: "Version", value: vmOptions.version },
  {
    label: "Runtime",
    value: `${vmOptions.runtimeName} ${vmOptions.runtimeVersion}`,
  },
  { label: "JVM", value: vmOptions.vm },
]);

const versionRows = [
  { label: "Build", keys: ["Primary Version"] },
  {
    label: "API",
    keys: ["API Version", "Bukkit Version", "Velocity Version", "Fidorial Version"],
  },
  { label: "Version", keys: ["Minecraft Version"] },
];

const versions = computed(() => {
  const shown = new Set<string>();
  const rows: { label: string; value: string }[] = [];
  for (const row of versionRows) {
    const key = row.keys.find((k) => v3.versions[k]);
    if (key) {
      shown.add(key);
      rows.push({ label: row.label, value: v3.versions[key]! });
    }
  }
  for (const [key, value] of Object.entries(v3.versions)) {
    if (!shown.has(key) && value) {
      rows.push({ label: key, value });
    }
  }
  return rows;
});

async function copyFlags() {
  try {
    await navigator.clipboard.writeText(vmOptions.flags.join(" "));
    toast.add({
      title: "Flags copied",
      icon: "i-lucide-clipboard-check",
      color: "success",
    });
  } catch (error) {
    console.error("Failed to copy flags", error);
    toast.add({
      title: "Could not copy the flags",
      icon: "i-lucide-circle-x",
      color: "error",
    });
  }
}
</script>

<template>
  <div class="flex flex-col w-full gap-4">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <SystemInfo title="Hardware" icon="i-lucide-cog" :rows="hardware" />
      <SystemInfo
        title="Operating System"
        icon="i-lucide-monitor"
        :rows="system"
      />
      <SystemInfo title="Java" icon="i-lucide-coffee" :rows="java" />
      <SystemInfo title="Server" icon="i-lucide-server" :rows="versions" />
    </div>
    <UCard>
      <div class="flex flex-row items-center justify-between gap-3">
        <div
          class="flex flex-row gap-3 items-center text-xl sm:text-2xl font-bold"
        >
          <UIcon name="i-lucide-terminal" class="text-primary shrink-0" />
          <span class="text-default">Flags</span>
        </div>
        <UButton
          v-if="vmOptions.flags.length"
          icon="i-lucide-copy"
          label="Copy"
          color="neutral"
          variant="subtle"
          size="sm"
          @click="copyFlags"
        />
      </div>
      <ul class="flex flex-col gap-0.5 mt-4 text-sm text-dimmed">
        <li v-for="(flag, i) in vmOptions.flags" :key="i" class="break-all">
          {{ flag }}
        </li>
      </ul>
    </UCard>
  </div>
</template>
