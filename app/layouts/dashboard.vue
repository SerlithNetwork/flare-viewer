<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";
import { SessionError } from "~/composables/use-session";

const session = useSession();
const toast = useToast();
const username = computed(() => session.manager.value.view?.username);

const isLoggingOut = ref(false);
async function onLogout() {
  isLoggingOut.value = true;
  try {
    await session.logoutManager();
    await navigateTo("/login");
  } catch (error) {
    console.error("Failed to log out", error);
    toast.add({
      title: "Error",
      description:
        error instanceof SessionError && error.reason !== "unavailable"
          ? "Could not log out, please try again"
          : "Service unavailable, please try again later",
      icon: "uil:times-circle",
      color: "error",
    });
  } finally {
    isLoggingOut.value = false;
  }
}

const items: NavigationMenuItem[][] = [
  [
    {
      label: "Home",
      icon: "i-lucide-house",
      to: "/panel",
    },
    {
      label: "Users",
      icon: "i-lucide-users",
      defaultOpen: true,
      children: [
        {
          label: "User",
          icon: "i-lucide-user",
          to: "/panel/user",
        },
        {
          label: "Manager",
          icon: "i-lucide-shield-user",
          to: "/panel/manager",
        },
      ],
    },
  ],
];
</script>

<template>
  <UDashboardGroup class="mt-(--ui-header-height)">
    <UDashboardSidebar
      collapsible
      resizable
      :min-size="15"
      :default-size="15"
      :max-size="20"
      :ui="{ footer: 'border-t border-default' }"
    >
      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="items[0]"
          orientation="vertical"
        />

        <UNavigationMenu
          :collapsed="collapsed"
          :items="items[1]"
          orientation="vertical"
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <div
          class="flex w-full gap-1"
          :class="collapsed ? 'flex-col items-center' : 'flex-row items-center'"
        >
          <UButton
            :label="collapsed ? undefined : username"
            icon="i-lucide-shield-user"
            color="neutral"
            variant="ghost"
            class="flex-1 min-w-0"
            :block="collapsed"
          />
          <UTooltip text="Log out">
            <UButton
              icon="i-lucide-log-out"
              :label="collapsed ? undefined : 'Log out'"
              aria-label="Log out"
              color="neutral"
              variant="ghost"
              :loading="isLoggingOut"
              @click="onLogout"
            />
          </UTooltip>
        </div>
      </template>
    </UDashboardSidebar>

    <div class="w-full">
      <slot />
    </div>
  </UDashboardGroup>
</template>
