<script setup lang="ts">
import type { ButtonProps } from "#ui/components/Button.vue";

const links = ref<ButtonProps[]>([
  {
    label: "My Profilers",
    to: "/profilers",
    icon: "i-lucide-plane",
  },
  {
    label: "Start Profiling",
    to: "/docs/getting-started/installation",
    color: "neutral",
    variant: "subtle",
    trailingIcon: "i-lucide-arrow-right",
  },
]);
</script>

<template>
  <div class="flex flex-col justify-center min-h-[80dvh]">
    <UPageHero
      title="Flare"
      orientation="horizontal"
      description="The Minecraft thread and allocation profiler revitalized"
      :links="links"
      reverse
    >
      <UColorModeImage
        light="/flare_light.svg"
        dark="/flare.svg"
        width="320"
      />
    </UPageHero>
  </div>
</template>

<style scoped></style>
