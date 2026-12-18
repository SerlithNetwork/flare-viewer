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

const schema = z.object({
  username: z.string().min(4, "Must be at least 4 characters long"),
});
type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({
  username: props.user.username,
});

async function onSubmit(event: FormSubmitEvent<Schema>) {
  return backend
    .updateManager(props.user.id, {
      username: event.data.username,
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
    <div class="flex justify-end gap-2 w-full">
      <UButton
        color="neutral"
        variant="ghost"
        type="button"
        label="Cancel"
        @click="emit('cancel')"
      />
      <UButton type="submit" label="Save" loading-auto />
    </div>
  </UForm>
</template>
