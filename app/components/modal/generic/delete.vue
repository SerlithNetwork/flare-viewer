<script setup lang="ts" generic="T">
type Props = {
  target: T;
  nameField: keyof T;
  deleteFunction: (_: T) => Promise<any>;
};

const props = defineProps<Props>();
const emit = defineEmits<{ submit: []; cancel: [] }>();

const loading = ref(false);

async function onSubmit() {
  loading.value = true;
  try {
    await props.deleteFunction(props.target);
    emit("submit");
  } catch {
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col gap-4 w-full">
    <div class="flex flex-col w-full">
      <span>
        Delete
        <span class="font-bold">{{ target[nameField] }}</span>?
      </span>
      <span class="text-sm text-muted">This cannot be undone.</span>
    </div>
    <div class="flex justify-end gap-2 w-full">
      <UButton
        color="neutral"
        variant="ghost"
        type="button"
        label="Cancel"
        @click="emit('cancel')"
      />
      <UButton
        color="error"
        icon="i-lucide-trash-2"
        label="Delete"
        :loading="loading"
        @click="onSubmit"
      />
    </div>
  </div>
</template>
