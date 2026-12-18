<script setup lang="ts">
import type { TableColumn } from "@nuxt/ui";
import { formatDateTime } from "~/util/date-utils";
import type { FlareManagerDetails$View } from "~/types/authentication";

const backend = useBackend();
const { data: users, status, refresh } = backend.fetchManagers();

const filter = ref("");
const columns: TableColumn<FlareManagerDetails$View>[] = [
  {
    accessorKey: "id",
    header: "#",
  },
  {
    accessorKey: "username",
    header: "Username",
  },
  {
    accessorKey: "created_at",
    header: "Created at",
    meta: {
      class: { th: "hidden sm:table-cell", td: "hidden sm:table-cell" },
    },
    cell: ({ row }) => formatDateTime(row.original.created_at),
  },
  {
    id: "actions",
    header: "Actions",
    meta: { class: { th: "text-right" } },
  },
];

const isCreateModalShown = ref(false);
const isUpdateModalShown = ref(false);
const isDeleteModalShown = ref(false);
const isResetModalShown = ref(false);
const userSelected = ref<FlareManagerDetails$View>();

function triggerUpdateModal(user: FlareManagerDetails$View) {
  userSelected.value = user;
  isUpdateModalShown.value = true;
}

function triggerDeleteModal(user: FlareManagerDetails$View) {
  userSelected.value = user;
  isDeleteModalShown.value = true;
}

function triggerResetModal(user: FlareManagerDetails$View) {
  userSelected.value = user;
  isResetModalShown.value = true;
}

function closeModals() {
  isCreateModalShown.value = false;
  isUpdateModalShown.value = false;
  isDeleteModalShown.value = false;
  isResetModalShown.value = false;
}

function onSubmitGeneric() {
  closeModals();
  refresh();
}

definePageMeta({
  layout: "dashboard",
  middleware: "manager",
});
</script>

<template>
  <div class="flex flex-col w-full h-full">
    <div
      class="flex justify-between gap-2 items-center px-4 py-3.5 border-b border-accented"
    >
      <UInput
        v-model="filter"
        placeholder="Filter..."
        class="w-full max-w-sm"
      />
      <UModal v-model:open="isCreateModalShown" title="Register Manager">
        <UButton icon="i-lucide-plus" aria-label="Register manager" />
        <template #body>
          <ModalManagerCreate @submit="onSubmitGeneric" @cancel="closeModals" />
        </template>
      </UModal>
    </div>
    <UTable
      v-model:global-filter="filter"
      :data="users"
      :columns="columns"
      :loading="status === 'pending'"
      class="flex-1"
    >
      <template #actions-cell="{ row }">
        <div class="flex justify-end gap-1">
          <UTooltip text="Change password">
            <UButton
              icon="i-lucide-rotate-ccw-key"
              color="neutral"
              variant="ghost"
              aria-label="Change password"
              @click="triggerResetModal(row.original)"
            />
          </UTooltip>
          <UTooltip text="Edit">
            <UButton
              icon="i-lucide-pencil-line"
              color="neutral"
              variant="ghost"
              aria-label="Edit"
              @click="triggerUpdateModal(row.original)"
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
    <UModal title="Update Manager Details" v-model:open="isUpdateModalShown">
      <template #body>
        <ModalManagerUpdate
          :user="userSelected!"
          @submit="onSubmitGeneric"
          @cancel="closeModals"
        />
      </template>
    </UModal>
    <UModal title="Delete Manager" v-model:open="isDeleteModalShown">
      <template #body>
        <ModalGenericDelete
          :target="userSelected!"
          name-field="username"
          :delete-function="backend.deleteManager"
          @submit="onSubmitGeneric"
          @cancel="closeModals"
        />
      </template>
    </UModal>
    <UModal title="Change Manager Password" v-model:open="isResetModalShown">
      <template #body>
        <ModalManagerReset
          :user="userSelected!"
          @submit="onSubmitGeneric"
          @cancel="closeModals"
        />
      </template>
    </UModal>
  </div>
</template>
