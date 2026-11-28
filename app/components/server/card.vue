<script setup lang="ts">
import type { CreateProfile_V3, TimelineFile } from "~/proto/ProfileFile_pb";
import { chartGroups } from "~/charts/definitions";
import { indexTimeline, resolveChartGroups } from "~/util/timeline-utils";

const { timelineSamples, v3 } = defineProps<{
  timelineSamples: TimelineFile[];
  v3?: CreateProfile_V3;
}>();

// Samples are only ever appended: track the length, read the plain objects.
const index = computed(() => {
  void timelineSamples.length;
  return indexTimeline(toRaw(timelineSamples));
});
const groups = computed(() =>
  resolveChartGroups(index.value, chartGroups, toRaw(v3)),
);
</script>

<template>
  <div class="flex flex-col items-center min-w-fit m-8 max-w-sm gap-6">
    <ChartGroup
      v-for="(group, i) in groups"
      :key="`${i}:${group.title}`"
      :group="group"
    />
  </div>
</template>

<style scoped></style>
