<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{
  error: NuxtError;
}>();

const error = computed(() =>
  props.error?.status && props.error.status !== 404
    ? {
        status: props.error.status,
        statusText: props.error.statusText || "Error",
        message: props.error.message || "Something went wrong",
      }
    : {
        status: 404,
        statusText: "Not Found",
        message: "This page does not exist",
      },
);
</script>

<template>
  <div>
    <UError :error="error" />
  </div>
</template>

<style scoped>

</style>
