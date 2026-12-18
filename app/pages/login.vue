<script setup lang="ts">
import * as z from "zod";
import type { FormSubmitEvent, AuthFormField } from "@nuxt/ui";
import { SessionError, type SessionFailure } from "~/composables/use-session";

definePageMeta({
  middleware: "manager",
});

const session = useSession();
const toast = useToast();
const loading = ref(false);

const fields: AuthFormField[] = [
  {
    name: "username",
    type: "username",
    label: "Username",
    placeholder: "Enter your username",
    required: true,
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "Enter your password",
    required: true,
  },
];

const schema = z.object({
  username: z
    .string("Username is required")
    .min(4, "Must be at least 4 characters"),
  password: z
    .string("Password is required")
    .min(8, "Must be at least 8 characters"),
});

type Schema = z.output<typeof schema>;

const failureMessages: Record<SessionFailure, string> = {
  unauthorized: "Wrong credentials",
  forbidden: "This account is not allowed to sign in",
  "rate-limited": "Too many attempts, please wait a moment and try again",
  unavailable: "Service unavailable, try again later",
  unexpected: "Failed to process request",
};

async function onSubmit(payload: FormSubmitEvent<Schema>) {
  loading.value = true;
  try {
    await session.loginManager(payload.data.username, payload.data.password);
    await navigateTo("/panel");
  } catch (error) {
    console.error("Failed to authenticate manager", error);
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
  <div class="flex flex-col items-center justify-center min-h-[80dvh] px-4 py-8">
    <UPageCard class="w-full max-w-md">
      <UAuthForm
        :schema="schema"
        title="Login"
        description="Enter your credentials to access your account."
        icon="i-lucide-user"
        :fields="fields"
        :loading="loading"
        @submit="onSubmit"
      >
        <template #leading>
          <div class="flex flex-row items-center justify-center">
            <UColorModeImage
              light="/flare_light.svg"
              dark="/flare.svg"
              width="160"
            />
          </div>
        </template>
      </UAuthForm>
    </UPageCard>
  </div>
</template>
