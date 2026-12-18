<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import * as z from "zod";
import { SessionError, type SessionFailure } from "~/composables/use-session";

definePageMeta({
  middleware: "profiler-user",
});

const toast = useToast();
const session = useSession();
const loading = ref(false);

const schema = z.object({
  token: z
    .string("Token is required")
    .min(48, "Tokens are at least 48 characters"),
});

type Schema = z.output<typeof schema>;
const state = reactive<Partial<Schema>>({
  token: "",
});

const failureMessages: Record<SessionFailure, string> = {
  unauthorized: "Profiling token invalid",
  forbidden: "This token is not allowed to manage profilers",
  "rate-limited": "Too many attempts, please wait a moment and try again",
  unavailable: "Service unavailable, try again later",
  unexpected: "Failed to process request",
};

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true;
  try {
    await session.loginUser(event.data.token);
    await navigateTo("/profilers/panel");
  } catch (error) {
    console.error("Failed to authenticate token", error);
    const reason: SessionFailure =
      error instanceof SessionError ? error.reason : "unexpected";
    toast.add({
      title: "Error",
      description: failureMessages[reason],
      icon: "i-lucide-circle-x",
      color: "error",
    });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col justify-center min-h-[80dvh]">
    <UPageSection
      title="Profiler Manager"
      description="Insert your flare token to display all the profiler sessions associated with your user. Be sure to provide the token associated with this instance of Flare."
    >
      <template #links>
        <UForm
          :schema="schema"
          :state="state"
          class="space-y-4 w-full max-w-xl"
          @submit="onSubmit"
        >
          <UFormField label="Authorization Token" name="token">
            <UInput
              v-model="state.token"
              type="password"
              class="w-full"
            />
          </UFormField>

          <UButton type="submit" :loading="loading"> Submit </UButton>
        </UForm>
      </template>
    </UPageSection>
  </div>
</template>
