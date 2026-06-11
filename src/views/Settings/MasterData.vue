<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="t('pages.masterData')" />
    
    <div class="space-y-6">
      <!-- Header -->
      <div class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <h3 class="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">{{ t('pages.masterData') }}</h3>
        <p class="text-gray-600 dark:text-gray-400">{{ t('masterData.description') }}</p>
      </div>

      <!-- Master Data Tables in Tabs -->
      <div class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <!-- Tab Navigation -->
        <div class="border-b border-gray-200 dark:border-gray-700">
          <nav class="flex space-x-8 px-6 navTabs" aria-label="Tabs">
            <button
              v-for="table in masterTables"
              :key="table.key"
              @click="activeTab = table.key"
              :class="[
                activeTab === table.key
                  ? 'border-brand-500 text-brand-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm'
              ]"
            >
              {{ t(`masterData.tables.${table.key}`) }}
            </button>
          </nav>
        </div>

        <!-- Tab Content -->
        <div class="p-6">
          <!-- Dynamic Table for Active Tab -->
          <template v-for="table in masterTables" :key="table.key">
            <div v-show="activeTab === table.key">
              <MasterDataTable
                :table-name="table.key"
                :table-title="t(`masterData.tables.${table.key}`)"
                :columns="table.columns"
                :cached-data="getCachedData(table.key)"
                :api-endpoint="table.apiEndpoint"
                @data-loaded="setCachedData"
              />
            </div>
          </template>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MasterDataTable from '@/components/tables/MasterDataTable.vue'
import { useTranslation } from '@/composables/useTranslation'

const { t } = useTranslation()

// Data Item interface to match MasterDataTable
interface DataItem {
  id?: number
  [key: string]: string | number | null | undefined
}

// Active tab state
const activeTab = ref('approaches')

// Data cache for all tables
const dataCache = reactive<Record<string, DataItem[]>>({})

// Master Data Tables Configuration
type Column = {
  key: string
  label: string
  type: 'number' | 'select' | 'textarea' | 'text'
  required?: boolean
  options?: string[]
}

type MasterTable = {
  key: string
  columns: Column[]
  apiEndpoint: string
}

const masterTables: MasterTable[] = [
  {
    key: 'approaches',
    columns: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'name_ar', label: 'Arabic Name', type: 'text', required: true },
      { key: 'name_en', label: 'English Name', type: 'text', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] }
    ],
    apiEndpoint: 'https://data.horeca-in.com/dashboard/master/approach.php'
  },
  {
    key: 'businesses',
    columns: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'name_ar', label: 'Arabic Name', type: 'text', required: true },
      { key: 'name_en', label: 'English Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] }
    ],
    apiEndpoint: 'https://data.horeca-in.com/dashboard/master/business.php'
  },
  {
    key: 'categories',
    columns: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'name_ar', label: 'Arabic Name', type: 'text', required: true },
      { key: 'name_en', label: 'English Name', type: 'text', required: true },
      { key: 'parent_id', label: 'Parent Category', type: 'select' },
      { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] }
    ],
    apiEndpoint: 'https://data.horeca-in.com/dashboard/master/categories.php'
  },
  {
    key: 'countries',
    columns: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'name_ar', label: 'Arabic Name', type: 'text', required: true },
      { key: 'name_en', label: 'English Name', type: 'text', required: true },
      { key: 'code', label: 'Country Code', type: 'text', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] }
    ],
    apiEndpoint: 'https://data.horeca-in.com/dashboard/master/countries.php'
  },
  {
    key: 'cities',
    columns: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'name_ar', label: 'Arabic Name', type: 'text', required: true },
      { key: 'name_en', label: 'English Name', type: 'text', required: true },
      { key: 'country_id', label: 'Country', type: 'select', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] }
    ],
    apiEndpoint: 'https://data.horeca-in.com/dashboard/master/cities.php'
  },
  {
    key: 'currencies',
    columns: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'name_ar', label: 'Arabic Name', type: 'text', required: true },
      { key: 'name_en', label: 'English Name', type: 'text', required: true },
      { key: 'code', label: 'Currency Code', type: 'text', required: false },
      { key: 'symbol', label: 'Symbol', type: 'text', required: false },
      { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] }
    ],
    apiEndpoint: 'https://data.horeca-in.com/dashboard/master/currencies.php'
  },
  {
    key: 'employment',
    columns: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'name_ar', label: 'Arabic Name', type: 'text', required: true },
      { key: 'name_en', label: 'English Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] }
    ],
    apiEndpoint: 'https://data.horeca-in.com/dashboard/master/employment.php'
  },
  {
    key: 'skills',
    columns: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'name_ar', label: 'Arabic Name', type: 'text', required: true },
      { key: 'name_en', label: 'English Name', type: 'text', required: true },
      { key: 'category_id', label: 'Category', type: 'select' },
      { key: 'level', label: 'Level', type: 'select', options: ['beginner', 'intermediate', 'advanced', 'expert'] },
      { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] }
    ],
    apiEndpoint: 'https://data.horeca-in.com/dashboard/master/skills.php'
  },
  {
    key: 'languages',
    columns: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'name_ar', label: 'Arabic Name', type: 'text', required: true },
      { key: 'name_en', label: 'English Name', type: 'text', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] }
    ],
    apiEndpoint: 'https://data.horeca-in.com/dashboard/master/languages.php'
  },
  {
    key: 'driving_licenses',
    columns: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'license_ar', label: 'Arabic License', type: 'text', required: true },
      { key: 'license_en', label: 'English License', type: 'text', required: true },
      { key: 'vehicle_ar', label: 'Arabic Vehicle', type: 'text', required: true },
      { key: 'vehicle_en', label: 'English Vehicle', type: 'text', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] }
    ],
    apiEndpoint: 'https://data.horeca-in.com/dashboard/master/driving_licenses.php'
  }
]



// Cache management functions
const getCachedData = (tableKey: string) => {
  const cached = dataCache[tableKey]
  return cached && cached.length > 0 ? cached : null
}

const setCachedData = (tableKey: string, data: DataItem[]) => {
  if (data && data.length > 0) {
    dataCache[tableKey] = [...data] // Create a copy to avoid reference issues
  }
}

// Watch for tab changes and ensure data is visible
watch(activeTab, (newTab) => {
  // Force a small delay to ensure component is mounted
  setTimeout(() => {
    // This will help trigger reactivity if needed
    const cached = dataCache[newTab]
    if (cached) {
      // Trigger reactivity by reassigning
      dataCache[newTab] = [...cached]
    }
  }, 50)
})

defineOptions({ name: 'MasterData' })
</script>

<style>
.navTabs {
    overflow: auto;
    scrollbar-width: thin;
    padding-bottom: 10px;
}
</style>