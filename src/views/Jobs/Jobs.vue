<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />
    <div class="space-y-5 sm:space-y-6">
      
      <!-- Jobs Table -->
      <jobs-table />
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed } from "vue";
import PageBreadcrumb from "@/components/common/PageBreadcrumb.vue";
import AdminLayout from "@/components/layout/AdminLayout.vue";
import JobsTable from "@/components/tables/JobsTable.vue";
import { useLocale } from "@/composables/useLocale";

const { locale } = useLocale()
const currentPageTitle = computed(() => locale.value === 'ar' ? 'الوظائف' : 'Jobs');
</script>

<script lang="ts">
export default {
  name: "JobsPage"
};
</script>
