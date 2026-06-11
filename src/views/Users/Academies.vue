<template>
  <AdminLayout>
    <div class="space-y-5">
      <PageBreadcrumb :pageTitle="currentPageTitle" />
      <AcademiesTable :pageTitle="currentPageTitle" />
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AdminLayout from '@/components/layout/AdminLayout.vue';
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue';
import AcademiesTable from "@/components/tables/tables-data/TableData.vue";
import { useLocale } from '@/composables/useLocale';

const { locale } = useLocale();

const currentPageTitle = computed(() => locale.value === 'ar' ? 'أكاديميات' : 'Academies');

defineOptions({
  name: "UserAcademies"
});
</script>
