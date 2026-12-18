<script setup lang="ts" generic="T extends IAudited">
import type { IAudited } from "~/types/audited";

type Props = {
  target: T;
  nameField: keyof T;
  secretField: keyof T;
};

const props = defineProps<Props>();
const emit = defineEmits<{ close: [] }>();

const { copied, copy } = useCopyToClipboard();
const showFull = ref(false);

const name = computed(() => props.target[props.nameField] as string);
const secret = computed(() => props.target[props.secretField] as string);
const shortened = computed(() =>
  secret.value.length <= 20
    ? secret.value
    : `${secret.value.slice(0, 13)}…${secret.value.slice(-4)}`,
);

function onCopy() {
  return copy(secret.value);
}
</script>

<template>
  <div class="flex flex-col gap-4 w-full">
    <span
      >Token for <span class="font-bold">{{ name }}</span></span
    >
    <UAlert
      color="warning"
      variant="subtle"
      icon="i-lucide-triangle-alert"
      title="Copy it now"
      description="This token will not be shown again."
    />
    <button
      type="button"
      aria-label="Copy token"
      class="flex items-center justify-between gap-3 w-full rounded-md border border-default bg-elevated px-3 py-2 text-left hover:bg-accented"
      @click="onCopy"
    >
      <span class="truncate">{{ shortened }}</span>
      <UIcon
        :name="copied ? 'i-lucide-check' : 'i-lucide-copy'"
        :class="copied ? 'text-success' : undefined"
      />
    </button>
    <div class="flex flex-col items-start gap-2 w-full">
      <UButton
        size="xs"
        color="neutral"
        variant="ghost"
        :label="showFull ? 'Hide full token' : 'Show full token'"
        @click="showFull = !showFull"
      />
      <code
        v-if="showFull"
        class="block w-full break-all select-all text-sm text-muted"
        >{{ secret }}</code
      >
    </div>
    <div class="flex justify-end gap-2 w-full">
      <UButton
        :label="copied ? 'Copied' : 'Copy token'"
        :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
        @click="onCopy"
      />
      <UButton
        label="Done"
        color="neutral"
        variant="subtle"
        @click="emit('close')"
      />
    </div>
  </div>
</template>
