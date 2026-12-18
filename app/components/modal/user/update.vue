<script lang="ts" setup>
import type { FormSubmitEvent } from "@nuxt/ui";
import * as z from "zod";
import type { FlareUserDetails$View } from "~/types/authentication";

type Props = {
  user: FlareUserDetails$View;
};

type Emits = {
  cancel: [];
  submit: [FlareUserDetails$View];
};

const backend = useBackend();
const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const schema = z.object({
  name: z.string().min(4, "Must be at least 4 characters long"),
  canManage: z.boolean(),
});
type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({
  name: props.user.name,
  canManage: props.user.can_manage,
});

async function onSubmit(event: FormSubmitEvent<Schema>) {
  return backend
    .updateUser(props.user.id, {
      name: event.data.name,
      can_manage: event.data.canManage,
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
    <UFormField label="User Name" name="name" class="w-full">
      <UInput v-model="state.name" class="w-full" />
    </UFormField>
    <UFormField name="canManage" class="w-full">
      <UCheckbox v-model="state.canManage" label="Manage Profilers" />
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
