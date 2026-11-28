<script setup lang="ts">
definePageMeta({
  layout: "dashboard",
  middleware: "manager",
});
</script>

<template>
  <UPageHero
    title="Welcome back!"
    description="Manage users and their tokens."
  />
</template>
