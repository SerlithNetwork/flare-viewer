<script setup lang="ts">
defineProps<{
  title: string;
  icon: string;
  rows: { label: string; value: string | number }[];
}>();
</script>

<template>
  <UCard>
    <div class="flex flex-row gap-3 items-center text-xl sm:text-2xl font-bold">
      <UIcon :name="icon" class="text-primary shrink-0" />
      <span class="text-default">{{ title }}</span>
    </div>
    <dl class="flex flex-col gap-1 mt-4">
      <div
        v-for="row in rows"
        :key="row.label"
        class="flex flex-row flex-wrap items-baseline gap-x-2"
      >
        <dt class="text-default sm:text-lg font-bold">{{ row.label }}:</dt>
        <dd class="text-dimmed min-w-0 break-words">{{ row.value }}</dd>
      </div>
    </dl>
  </UCard>
</template>
