<script setup lang="ts">
import type { TableColumn } from "@nuxt/ui";
import type { FlareProfileData$View } from "~/types/profiling";
import { SessionError } from "~/composables/use-session";
import { formatDateTime } from "~/util/date-utils";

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
    meta: {
      class: { th: "hidden sm:table-cell", td: "hidden sm:table-cell" },
    },
  },
  {
    accessorKey: "os_family",
    header: "Operating System",
    meta: {
      class: { th: "hidden md:table-cell", td: "hidden md:table-cell" },
    },
  },
  {
    accessorKey: "jvm_vendor",
    header: "JVM Implementation",
    meta: {
      class: { th: "hidden md:table-cell", td: "hidden md:table-cell" },
    },
  },
  {
    accessorKey: "refreshed_at",
    header: "Refreshed at",
    cell: ({ row }) => formatDateTime(row.original.refreshed_at),
  },
  {
    accessorKey: "created_at",
    header: "Created at",
    meta: {
      class: { th: "hidden md:table-cell", td: "hidden md:table-cell" },
    },
    cell: ({ row }) => formatDateTime(row.original.created_at),
  },
  {
    id: "actions",
    header: "Actions",
    meta: { class: { th: "text-right" } },
  },
];

async function onRefreshProfiler(profiler: FlareProfileData$View) {
  return backend.refreshProfiler(profiler.key).then(() => {
    refresh();
  });
}

const isDeleteModalShown = ref(false);
const profilerSelected = ref<FlareProfileData$View>();

function triggerDeleteModal(profiler: FlareProfileData$View) {
  profilerSelected.value = profiler;
  isDeleteModalShown.value = true;
}

function onDeleted() {
  isDeleteModalShown.value = false;
  refresh();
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
      icon: "i-lucide-circle-x",
      color: "error",
    });
  } finally {
    isLoggingOut.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col min-h-[80dvh]">
    <div
      class="flex items-center justify-between px-4 py-3.5 border-b border-accented"
    >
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
        <div class="flex justify-end gap-1">
          <UTooltip text="Extend expiry">
            <UButton
              icon="i-lucide-clock-check"
              color="neutral"
              variant="ghost"
              aria-label="Extend expiry"
              @click="onRefreshProfiler(row.original)"
            />
          </UTooltip>
          <UTooltip text="Delete">
            <UButton
              icon="i-lucide-trash-2"
              color="neutral"
              variant="ghost"
              aria-label="Delete"
              @click="triggerDeleteModal(row.original)"
            />
          </UTooltip>
        </div>
      </template>
    </UTable>
    <UModal title="Delete Profile" v-model:open="isDeleteModalShown">
      <template #body>
        <ModalGenericDelete
          :target="profilerSelected!"
          name-field="key"
          :delete-function="(p) => backend.deleteProfiler(p.key)"
          @submit="onDeleted"
          @cancel="isDeleteModalShown = false"
        />
      </template>
    </UModal>
  </div>
</template>
