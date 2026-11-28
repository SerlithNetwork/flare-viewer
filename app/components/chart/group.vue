<script setup lang="ts">
import type { ResolvedGroup } from "~/types/charts";

const { group } = defineProps<{ group: ResolvedGroup }>();
</script>

<template>
  <UCard class="flex flex-col w-full shadow-sm">
    <div class="flex flex-col items-center w-full gap-4">
      <span class="text-default text-3xl font-bold">{{ group.title }}</span>
      <div class="flex flex-wrap justify-around w-full gap-4">
        <ChartTimeline
          v-for="chart in group.charts"
          :key="chart.id"
          :chart="chart"
          :class="group.fallback ? 'w-[70vh]' : 'w-[50vh] md:w-[75vh]'"
        />
      </div>
    </div>
  </UCard>
</template>

<style scoped></style>
