<script setup lang="ts">
import type { FlareUserDetails$View } from "~/types/authentication";

type Props = {
  user: FlareUserDetails$View;
};

type Emits = {
  submit: [FlareUserDetails$View];
  cancel: [];
};

const props = defineProps<Props>();
const emit = defineEmits<Emits>();
const backend = useBackend();

const loading = ref(false);

async function onSubmit() {
  loading.value = true;
  try {
    const result = await backend.resetUserToken(props.user);
    emit("submit", result);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col gap-4 w-full">
    <div class="flex flex-col w-full">
      <span>
        Reset the token of <span class="font-bold">{{ props.user.name }}</span>?
      </span>
      <span class="text-sm text-muted"
        >The current token stops working immediately.</span
      >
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
        color="warning"
        label="Reset token"
        :loading="loading"
        @click="onSubmit"
      />
    </div>
  </div>
</template>
