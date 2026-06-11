<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />
    <div class="space-y-5 sm:space-y-6">
      <!-- Last User Views -->
      <!-- <last-user-views /> -->
      
      <!-- Employees Table -->
      <EmployeesTable :pageTitle="currentPageTitle" />
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed } from "vue";
import PageBreadcrumb from "@/components/common/PageBreadcrumb.vue";
import AdminLayout from "@/components/layout/AdminLayout.vue";
import { useLocale } from "@/composables/useLocale";
import EmployeesTable from "@/components/tables/tables-data/TableData.vue";
// import LastUserViews from "@/components/ecommerce/LastUserViews.vue";

const { locale } = useLocale()
const currentPageTitle = computed(() => locale.value === 'ar' ? 'باحثين عن عمل' : 'Job Seekers');
</script>

<script lang="ts">
export default {
  name: "UserEmployees"
};
</script>
