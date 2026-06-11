<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />
    <div class="space-y-5 sm:space-y-6">
      <!-- <ComponentCard title="Basic Table 1">
      </ComponentCard> -->
      <CompanyTable :pageTitle="currentPageTitle" />
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed } from "vue";
import PageBreadcrumb from "@/components/common/PageBreadcrumb.vue";
import AdminLayout from "@/components/layout/AdminLayout.vue";
import { useLocale } from "@/composables/useLocale";
// import ComponentCard from "@/components/common/ComponentCard.vue";
import CompanyTable from "@/components/tables/tables-data/TableData.vue";

const { locale } = useLocale()
const currentPageTitle = computed(() => locale.value === 'ar' ? 'شركات' : 'Companies');

// defineOptions is used to set the component name in <script setup>
defineOptions({ name: "UserCompanies" });
</script>
