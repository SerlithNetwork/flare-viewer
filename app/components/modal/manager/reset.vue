<script lang="ts" setup>
import type { FormSubmitEvent } from "@nuxt/ui";
import * as z from "zod";
import type { FlareManagerDetails$View } from "~/types/authentication";

type Props = {
  user: FlareManagerDetails$View;
};

type Emits = {
  cancel: [];
  submit: [FlareManagerDetails$View];
};

const backend = useBackend();
const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const schema = z
  .object({
    password: z.string().min(8, "Must be at least 8 characters long"),
    confirmation: z.string().min(8, "Must be at least 8 characters long"),
  })
  .refine((data) => data.password === data.confirmation, {
    message: "Passwords do not match",
    path: ["confirmation"],
  });
type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({
  password: "",
  confirmation: "",
});

async function onSubmit(event: FormSubmitEvent<Schema>) {
  return backend
    .resetManagerPassword(props.user.id, {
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
    <UFormField label="Password" name="password" class="w-full">
      <UInput v-model="state.password" type="password" class="w-full" />
    </UFormField>
    <UFormField label="Confirm Password" name="confirmation" class="w-full">
      <UInput v-model="state.confirmation" type="password" class="w-full" />
    </UFormField>
    <div class="flex justify-end gap-2 w-full">
      <UButton
        color="neutral"
        variant="ghost"
        type="button"
        label="Cancel"
        @click="emit('cancel')"
      />
      <UButton type="submit" label="Change password" loading-auto />
    </div>
  </UForm>
</template>
