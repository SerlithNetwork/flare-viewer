<script lang="ts" setup>
import type { FormSubmitEvent } from "@nuxt/ui";
import * as z from "zod";
import type { FlareManagerDetails$View } from "~/types/authentication";

type Emits = {
  cancel: [];
  submit: [FlareManagerDetails$View];
};

const backend = useBackend();
const emit = defineEmits<Emits>();

const schema = z.object({
  username: z.string().min(4, "Must be at least 4 characters long"),
  password: z.string().min(8, "Must be at least 8 characters long"),
});
type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({
  username: "",
  password: "",
});

async function onSubmit(event: FormSubmitEvent<Schema>) {
  return backend
    .createManager({
      username: event.data.username,
      password: event.data.password,
    })
    .then((result) => {
      emit("submit", result);
    });
}
</script>

<template>
  <UForm
    :schema="schema"
    :state="state"
    @submit="onSubmit"
    class="flex flex-col gap-4 w-full"
  >
    <UFormField label="Username" name="username" class="w-full">
      <UInput v-model="state.username" class="w-full" />
    </UFormField>
    <UFormField label="Password" name="password" class="w-full">
      <UInput v-model="state.password" type="password" class="w-full" />
    </UFormField>
    <div class="flex justify-end gap-2 w-full">
      <UButton
        color="neutral"
        variant="ghost"
        type="button"
        label="Cancel"
        @click="emit('cancel')"
      />
      <UButton type="submit" label="Create" loading-auto />
    </div>
  </UForm>
</template>
