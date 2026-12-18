<script lang="ts" setup>
import type { FormSubmitEvent } from "@nuxt/ui";
import * as z from "zod";
import type { FlareRedactionRule$View } from "~/types/redaction";
import {
  redactionPatternHint,
  redactionPatternSchema,
} from "~/util/redaction-utils";

type Props = {
  rule: FlareRedactionRule$View;
};

type Emits = {
  cancel: [];
  submit: [FlareRedactionRule$View];
};

const backend = useBackend();
const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const schema = z.object({
  pattern: redactionPatternSchema,
});
type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({
  pattern: props.rule.pattern,
});

async function onSubmit(event: FormSubmitEvent<Schema>) {
  return backend
    .updateRedactionRule(props.rule.id, { pattern: event.data.pattern })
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
    <UFormField
      label="Pattern"
      name="pattern"
      :help="redactionPatternHint"
      class="w-full"
    >
      <UInput
        v-model="state.pattern"
        class="w-full"
        :ui="{ base: 'font-mono' }"
      />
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
