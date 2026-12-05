<script setup lang="ts">
const props = withDefaults(defineProps<{ path?: string; code?: boolean }>(), {
  path: "",
  code: true,
});

const origin = useState<string>("instance-url-origin", () => {
  const url = useRequestURL({ xForwardedHost: true, xForwardedProto: true });
  return url.origin;
});

onMounted(() => {
  origin.value = window.location.origin;
});

const text = computed(() => `${origin.value}${props.path}`);
</script>

<template>
  <ProseCode v-if="code">{{ text }}</ProseCode>
  <span v-else>{{ text }}</span>
</template>
