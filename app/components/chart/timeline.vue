<script setup lang="ts">
import type { ResolvedChart } from "~/types/charts";

const { chart } = defineProps<{ chart: ResolvedChart }>();

const curveType = computed(() =>
  chart.curve === "step" ? CurveType.Step : undefined,
);
</script>

<template>
  <div class="flex flex-col items-center gap-2">
    <span v-if="chart.title" class="text-default text-lg font-bold">{{
      chart.title
    }}</span>
    <AreaChart
      class="w-full"
      :data="chart.data"
      :categories="chart.categories"
      :height="300"
      :yLabel="chart.yLabel"
      :curve-type="curveType"
    />
    <span v-if="chart.description" class="text-dimmed text-sm text-center">{{
      chart.description
    }}</span>
  </div>
</template>

<style scoped></style>
