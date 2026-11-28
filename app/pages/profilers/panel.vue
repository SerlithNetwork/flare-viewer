<script setup lang="ts">
import type { TableColumn } from "@nuxt/ui";
import type { FlareProfileData$View } from "~/types/profiling";
import { SessionError } from "~/composables/use-session";

definePageMeta({
  middleware: "profiler-user",
});

const backend = useBackend();
const session = useSession();
const toast = useToast();
const ULink = resolveComponent("ULink");

const { data, status, refresh } = backend.fetchProfilerSummaries();

const columns: TableColumn<FlareProfileData$View>[] = [
  {
    accessorKey: "key",
    header: "Key",
    cell: ({ row }) => {
      return h(
        ULink,
        {
          to: `/${row.original.key}`,
          target: "_blank",
        },
        [row.original.key],
      );
    },
  },
  {
    accessorKey: "server_brand",
    header: "Server",
  },
  {
    accessorKey: "server_version",
    header: "Version",
  },
  {
    accessorKey: "os_family",
    header: "Operating System",
  },
  {
    accessorKey: "jvm_vendor",
    header: "JVM Implementation",
  },
  {
    accessorKey: "refreshed_at",
    header: "Refreshed at",
    cell: ({ row }) => {
      return new Date(row.original.refreshed_at).toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    },
  },
  {
    accessorKey: "created_at",
    header: "Created at",
    cell: ({ row }) => {
      return new Date(row.original.created_at).toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    },
  },
  {
    id: "actions",
    header: "Actions",
  },
];

async function onRefreshProfiler(profiler: FlareProfileData$View) {
  return backend.refreshProfiler(profiler.key).then(() => {
    refresh();
  });
}

async function onExpireProfiler(profiler: FlareProfileData$View) {
  return backend.deleteProfiler(profiler.key).then(() => {
    refresh();
  });
}

const isLoggingOut = ref(false);
async function onLogout() {
  isLoggingOut.value = true;
  try {
    await session.logoutUser();
    await navigateTo("/profilers");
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
</script>

<template>
  <div class="flex flex-col justify-center h-[80vh]">
    <div class="flex items-center justify-between px-4 py-3.5 border-b border-accented">
      <span class="text-muted">{{ session.user.value.view?.name }}</span>
      <UButton
        icon="i-lucide-log-out"
        label="Log out"
        color="neutral"
        variant="ghost"
        :loading="isLoggingOut"
        @click="onLogout"
      />
    </div>
    <UTable
      :data="data"
      :columns="columns"
      :loading="status === 'pending'"
      class="flex-1"
    >
      <template #actions-cell="{ row }">
        <UButton
          icon="i-lucide-clock-check"
          color="neutral"
          variant="ghost"
          class="ml-auto"
          @click="onRefreshProfiler(row.original)"
        />
        <UButton
          icon="i-lucide-trash-2"
          color="neutral"
          variant="ghost"
          class="ml-auto"
          @click="onExpireProfiler(row.original)"
        />
      </template>
    </UTable>
  </div>
</template>
