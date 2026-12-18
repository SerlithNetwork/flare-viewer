<script setup lang="ts">
import type { TableColumn } from "@nuxt/ui";
import { formatDateTime } from "~/util/date-utils";
import type { FlareRedactionRule$View } from "~/types/redaction";

const backend = useBackend();
const toast = useToast();
const { data: rules, status, refresh } = backend.fetchRedactionRules();

const filter = ref("");
const columns: TableColumn<FlareRedactionRule$View>[] = [
  {
    accessorKey: "id",
    header: "#",
  },
  {
    accessorKey: "pattern",
    header: "Pattern",
    meta: { class: { td: "font-mono" } },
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
const ruleSelected = ref<FlareRedactionRule$View>();

function triggerUpdateModal(rule: FlareRedactionRule$View) {
  ruleSelected.value = rule;
  isUpdateModalShown.value = true;
}

function triggerDeleteModal(rule: FlareRedactionRule$View) {
  ruleSelected.value = rule;
  isDeleteModalShown.value = true;
}

function closeModals() {
  isCreateModalShown.value = false;
  isUpdateModalShown.value = false;
  isDeleteModalShown.value = false;
}

function onSubmitGeneric() {
  closeModals();
  refresh();
}

const isRestoring = ref(false);
async function onRestoreDefaults() {
  isRestoring.value = true;
  try {
    const added = await backend.restoreRedactionDefaults();
    await refresh();
    toast.add({
      title: "Done!",
      description:
        added.length > 0
          ? `Restored ${added.length} default rules`
          : "All default rules are already present",
      icon: "i-lucide-circle-check",
      color: "success",
    });
  } catch {
    // The error toast is shown by the backend composable
  } finally {
    isRestoring.value = false;
  }
}

const testInput = ref("");
const testOutput = ref("");
async function onTest() {
  try {
    const result = await backend.testRedaction({ content: testInput.value });
    testOutput.value = result.content;
  } catch {
    // The error toast is shown by the backend composable
  }
}

definePageMeta({
  layout: "dashboard",
  middleware: "manager",
});
</script>

<template>
  <div class="flex flex-col w-full">
    <div
      class="flex flex-wrap justify-between gap-2 items-center px-4 py-3.5 border-b border-accented"
    >
      <UInput
        v-model="filter"
        placeholder="Filter..."
        class="w-full max-w-sm"
      />
      <div class="flex flex-wrap gap-2">
        <UButton
          icon="i-lucide-rotate-ccw"
          label="Restore defaults"
          color="neutral"
          variant="outline"
          :loading="isRestoring"
          @click="onRestoreDefaults"
        />
        <UModal v-model:open="isCreateModalShown" title="Add Redaction Rule">
          <UButton icon="i-lucide-plus" label="Add rule" />
          <template #body>
            <ModalRedactionCreate
              @submit="onSubmitGeneric"
              @cancel="closeModals"
            />
          </template>
        </UModal>
      </div>
    </div>
    <p class="px-4 py-3 text-sm text-muted">
      Rules apply to the configuration files of profiles uploaded from now on;
      existing profiles are not changed. Only the value on the matching line is
      hidden.
    </p>
    <UTable
      v-model:global-filter="filter"
      :data="rules"
      :columns="columns"
      :loading="status === 'pending'"
    >
      <template #actions-cell="{ row }">
        <div class="flex justify-end gap-1">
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
    <section class="flex flex-col gap-3 px-4 py-4 border-t border-accented">
      <h2 class="text-highlighted font-bold">Test rules</h2>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="flex flex-col gap-2 min-w-0">
          <UTextarea
            v-model="testInput"
            :rows="12"
            placeholder="rcon.password=hunter2"
            aria-label="Configuration to test"
            class="w-full"
            :ui="{ base: 'font-mono whitespace-pre' }"
          />
          <div>
            <UButton
              label="Test"
              icon="i-lucide-flask-conical"
              :disabled="testInput.trim().length === 0"
              loading-auto
              @click="onTest"
            />
          </div>
        </div>
        <pre
          class="min-w-0 min-h-[18rem] overflow-x-auto whitespace-pre rounded-md border border-accented p-3 font-mono text-sm"
          aria-label="Redacted result"
          >{{ testOutput }}</pre
        >
      </div>
    </section>
    <UModal title="Update Redaction Rule" v-model:open="isUpdateModalShown">
      <template #body>
        <ModalRedactionUpdate
          :rule="ruleSelected!"
          @submit="onSubmitGeneric"
          @cancel="closeModals"
        />
      </template>
    </UModal>
    <UModal title="Delete Redaction Rule" v-model:open="isDeleteModalShown">
      <template #body>
        <ModalGenericDelete
          :target="ruleSelected!"
          name-field="pattern"
          :delete-function="backend.deleteRedactionRule"
          @submit="onSubmitGeneric"
          @cancel="closeModals"
        />
      </template>
    </UModal>
  </div>
</template>
