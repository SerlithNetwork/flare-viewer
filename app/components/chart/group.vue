<script setup lang="ts">
import type { ResolvedGroup } from "~/types/charts";

const { group } = defineProps<{ group: ResolvedGroup }>();
</script>

<template>
  <UCard class="flex flex-col w-full shadow-sm">
    <div class="flex flex-col items-center w-full gap-4">
      <span class="text-default text-2xl sm:text-3xl font-bold text-center">{{ group.title }}</span>
      <div
        class="grid grid-cols-1 w-full gap-6"
        :class="group.charts.length > 1 ? 'xl:grid-cols-2' : 'max-w-5xl'"
      >
        <ChartTimeline
          v-for="chart in group.charts"
          :key="chart.id"
          :chart="chart"
          class="min-w-0"
        />
      </div>
    </div>
  </UCard>
</template>

<style scoped></style>
