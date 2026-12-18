<script setup lang="ts">
import type { TableColumn } from "@nuxt/ui";
import { formatDateTime } from "~/util/date-utils";
import type { FlareUserDetails$View } from "~/types/authentication";

const backend = useBackend();
const { data: users, status, refresh } = backend.fetchUsers();

const filter = ref("");
const columns: TableColumn<FlareUserDetails$View>[] = [
  {
    accessorKey: "id",
    header: "#",
  },
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    id: "token",
    header: "Token",
    meta: {
      class: { th: "hidden md:table-cell", td: "hidden md:table-cell" },
    },
    cell: ({ row }) => {
      return `${row.original.id.toString(16).padStart(8, "0")}.******`;
    },
  },
  {
    accessorKey: "can_manage",
    header: "Manage Profilers",
    cell: ({ row }) => (row.original.can_manage ? "Yes" : "No"),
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

const isCreateModalShown = ref(false);
const isUpdateModalShown = ref(false);
const isDeleteModalShown = ref(false);
const isResetModalShown = ref(false);
const userSelected = ref<FlareUserDetails$View>();

const isSecretModalShown = ref(false);
const userForSecret = ref<FlareUserDetails$View>();

function triggerUpdateModal(user: FlareUserDetails$View) {
  userSelected.value = user;
  isUpdateModalShown.value = true;
}

function triggerDeleteModal(user: FlareUserDetails$View) {
  userSelected.value = user;
  isDeleteModalShown.value = true;
}

function triggerResetModal(user: FlareUserDetails$View) {
  userSelected.value = user;
  isResetModalShown.value = true;
}

function onSubmitDisplaySecret(user: FlareUserDetails$View) {
  onSubmitGeneric();
  userForSecret.value = user;
  isSecretModalShown.value = true;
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
      <UModal v-model:open="isCreateModalShown" title="Register User">
        <UButton icon="i-lucide-plus" aria-label="Register user" />
        <template #body>
          <ModalUserCreate
            @submit="onSubmitDisplaySecret"
            @cancel="closeModals"
          />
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
          <UTooltip text="Reset token">
            <UButton
              icon="i-lucide-rotate-ccw-key"
              color="neutral"
              variant="ghost"
              aria-label="Reset token"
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
    <UModal title="Update User Details" v-model:open="isUpdateModalShown">
      <template #body>
        <ModalUserUpdate
          :user="userSelected!"
          @submit="onSubmitGeneric"
          @cancel="closeModals"
        />
      </template>
    </UModal>
    <UModal title="Delete User" v-model:open="isDeleteModalShown">
      <template #body>
        <ModalGenericDelete
          :target="userSelected!"
          name-field="name"
          :delete-function="backend.deleteUser"
          @submit="onSubmitGeneric"
          @cancel="closeModals"
        />
      </template>
    </UModal>
    <UModal title="Reset User Credentials" v-model:open="isResetModalShown">
      <template #body>
        <ModalUserReset
          :user="userSelected!"
          @submit="onSubmitDisplaySecret"
          @cancel="closeModals"
        />
      </template>
    </UModal>
    <UModal
      title="User Token"
      v-model:open="isSecretModalShown"
      :dismissible="false"
      :ui="{ content: 'md:max-w-3xl' }"
    >
      <template #body>
        <ModalSecretDisplay
          :target="userForSecret!"
          name-field="name"
          secret-field="token"
          @close="isSecretModalShown = false"
        />
      </template>
    </UModal>
  </div>
</template>
