<template>
  <div class="space-y-4">
    <!-- Table Header with Actions -->
    <div class="flex items-center justify-between">
      <h4 class="text-md font-semibold text-gray-800 dark:text-white">{{ tableTitle }}</h4>
      <div class="flex items-center gap-2">
        <input 
          v-model="searchQuery" 
          type="search" 
          :placeholder="t('common.search')" 
          class="px-3 py-1 border rounded bg-white dark:bg-gray-800 text-sm"
        />
        <button 
          @click="showAddModal = true"
          class="px-3 py-1 bg-brand-600 text-white rounded text-sm hover:bg-brand-700"
        >
          {{ t('masterData.addNew') }}
        </button>
        <button 
          @click="refreshData"
          class="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded text-sm hover:bg-gray-300 dark:hover:bg-gray-600"
          :disabled="loading"
        >
          {{ t('common.refresh') }}
        </button>
      </div>
    </div>

    <!-- Data Table -->
    <div class="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead class="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th 
                v-for="column in columns" 
                :key="column.key"
                class="px-4 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                {{ t(`masterData.fields.${column.key}`) || column.label }}
              </th>
              <th class="px-4 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {{ t('table.actions') }}
              </th>
            </tr>
          </thead>
          <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
            <tr v-if="loading">
              <td :colspan="columns.length + 1" class="px-4 py-8 text-center text-gray-500">
                {{ t('common.loading') }}
              </td>
            </tr>
            <tr v-else-if="error">
              <td :colspan="columns.length + 1" class="px-4 py-8 text-center text-red-600">
                {{ error }}
              </td>
            </tr>
            <tr v-else-if="filteredData.length === 0">
              <td :colspan="columns.length + 1" class="px-4 py-8 text-center text-gray-500">
                {{ t('common.noData') }}
              </td>
            </tr>
            <tr v-else v-for="item in filteredData" :key="item.id" class="hover:bg-gray-50 dark:hover:bg-gray-800">
              <td v-for="column in columns" :key="column.key" class="px-4 py-3 text-sm text-gray-900 dark:text-white">
                <span v-if="column.type === 'select' && column.key === 'status'" 
                      :class="getStatusClass(String(item[column.key] || ''))">
                  {{ t(`common.status.${item[column.key]}`) }}
                </span>
                <span v-else-if="column.key === 'country_id' && props.tableName === 'cities'">
                  {{ getCountryName(item[column.key]) || '-' }}
                </span>
                <span v-else>{{ item[column.key] || '-' }}</span>
              </td>
              <td class="px-4 py-3 text-sm">
                <div class="flex items-center gap-2">
                  <button 
                    @click="editItem(item)"
                    class="text-blue-600 hover:text-blue-900 dark:text-blue-400"
                    :title="t('common.edit')"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                    </svg>
                  </button>
                  <button 
                    @click="deleteItem(item)"
                    class="text-red-600 hover:text-red-900 dark:text-red-400"
                    :title="t('common.delete')"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div v-if="showAddModal || showEditModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-gray-900 rounded-lg p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
        <h3 class="text-lg font-semibold mb-4">
          {{ showAddModal ? t('masterData.addNew') : t('masterData.editItem') }}
        </h3>
        
        <form @submit.prevent="submitForm" class="space-y-4">
          <div v-for="column in editableColumns" :key="column.key">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {{ t(`masterData.fields.${column.key}`) || column.label }}
              <span v-if="column.required" class="text-red-500">*</span>
            </label>
            
            <!-- Text Input -->
            <input 
              v-if="column.type === 'text' || column.type === 'number'"
              v-model="formData[column.key]"
              :type="column.type"
              :required="column.required"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-brand-500 focus:border-brand-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
            
            <!-- Textarea -->
            <textarea 
              v-else-if="column.type === 'textarea'"
              v-model="formData[column.key]"
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-brand-500 focus:border-brand-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            ></textarea>
            
            <!-- Countries Select for Cities -->
            <select 
              v-if="column.key === 'country_id' && props.tableName === 'cities'"
              v-model="formData[column.key]"
              :required="column.required"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-brand-500 focus:border-brand-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              <option value="">{{ t('common.select') }}...</option>
              <option 
                v-for="country in countries" 
                :key="country.id" 
                :value="country.id"
              >
                {{ country.name_ar }} - {{ country.name_en }}
              </option>
            </select>
            
            <!-- Regular Select -->
            <select 
              v-else-if="column.type === 'select'"
              v-model="formData[column.key]"
              :required="column.required"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-brand-500 focus:border-brand-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              <option value="">{{ t('common.select') }}...</option>
              <option 
                v-for="option in column.options" 
                :key="option" 
                :value="option"
              >
                {{ t(`common.status.${option}`) || option }}
              </option>
            </select>
          </div>
          
          <div class="flex justify-end gap-2 mt-6">
            <button 
              type="button"
              @click="closeModal"
              class="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              {{ t('common.cancel') }}
            </button>
            <button 
              type="submit"
              :disabled="submitting"
              class="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700 disabled:opacity-50"
            >
              {{ submitting ? t('common.loading') : t('common.save') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTranslation } from '@/composables/useTranslation'

interface Column {
  key: string
  label: string
  type: 'text' | 'number' | 'textarea' | 'select'
  required?: boolean
  options?: string[]
}

interface DataItem {
  id?: number
  [key: string]: string | number | null | undefined
}

const props = defineProps<{
  tableName: string
  tableTitle: string
  columns: Column[]
  apiEndpoint: string
  cachedData?: DataItem[] | null
}>()

const emit = defineEmits<{
  dataLoaded: [tableName: string, data: DataItem[]]
}>()

const { t } = useTranslation()

// State
const data = ref<DataItem[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')
const showAddModal = ref(false)
const showEditModal = ref(false)
const formData = ref<DataItem>({})
const submitting = ref(false)
const editingItem = ref<DataItem | null>(null)
const countries = ref<DataItem[]>([])

// Computed
const editableColumns = computed(() => props.columns.filter(col => col.key !== 'id'))
const filteredData = computed(() => {
  if (!searchQuery.value) return data.value
  const query = searchQuery.value.toLowerCase()
  return data.value.filter(item => 
    Object.values(item).some(value => 
      String(value || '').toLowerCase().includes(query)
    )
  )
})

// Methods
const fetchData = async (forceRefresh = false) => {
  // Use cached data if available and not forcing refresh
  if (!forceRefresh && props.cachedData) {
    data.value = props.cachedData
    return
  }

  loading.value = true
  error.value = null
  try {
    const response = await fetch(props.apiEndpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const result = await response.json()
    
    if (result.status) {
      // Data comes DESC from API, reverse it to ASC
      const sortedData = (result.data || []) as DataItem[]
      data.value = sortedData.reverse() // Convert DESC to ASC
      
      // Emit the loaded data to parent for caching
      emit('dataLoaded', props.tableName, data.value)
    } else {
      throw new Error(result.message || 'Failed to fetch data')
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load data'
    console.error('Fetch error:', err)
    data.value = []
  } finally {
    loading.value = false
  }
}

const refreshData = () => {
  fetchData(true) // Force refresh from API
}

// Load countries data for cities table
const loadCountries = async () => {
  if (props.tableName !== 'cities') return
  
  try {
    const response = await fetch('https://data.horeca-in.com/dashboard/master/countries.php')
    if (response.ok) {
      const result = await response.json()
      if (result.status) {
        countries.value = result.data || []
      }
    }
  } catch (err) {
    console.error('Failed to load countries:', err)
  }
}

// Get country name by ID
const getCountryName = (countryId: unknown) => {
  if (!countryId || props.tableName !== 'cities') return ''
  const country = countries.value.find(c => c.id == countryId)
  return country ? country.name_ar || country.name_en || '' : ''
}

// Format form data according to specific API requirements
const getFormDataForAPI = () => {
  const baseData = {
    name_ar: formData.value.name_ar,
    name_en: formData.value.name_en
  }

  // Add specific fields based on table type
  switch (props.tableName) {
    case 'cities':
      return {
        ...baseData,
        country_id: formData.value.country_id
      }
    case 'countries':
      return {
        ...baseData,
        code: formData.value.code
      }
    case 'currencies':
      return {
        ...baseData
        // currencies API only needs name_ar and name_en based on the PHP code
      }
    case 'employment':
      return {
        ...baseData
        // employment API only needs name_ar and name_en
      }
    case 'skills':
      return {
        ...baseData
        // skills API only needs name_ar and name_en
      }
    default:
      return {
        ...baseData,
        ...formData.value
      }
  }
}

const editItem = (item: DataItem) => {
  editingItem.value = item
  formData.value = { ...item }
  showEditModal.value = true
}

const deleteItem = async (item: DataItem) => {
  if (!confirm(t('masterData.confirmDelete', { name: String(item.name_en || item.name_ar || 'this item') }))) {
    return
  }
  
  try {
    const response = await fetch(`${props.apiEndpoint}?id=${item.id}`, { 
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const result = await response.json()
    
    if (result.status) {
      // Remove from local data after successful deletion
      const index = data.value.findIndex(d => d.id === item.id)
      if (index > -1) {
        data.value.splice(index, 1)
      }
      
      // Update cache with new data
      emit('dataLoaded', props.tableName, data.value)
    } else {
      throw new Error(result.message || 'Failed to delete item')
    }
  } catch (err) {
    console.error('Delete failed:', err)
    error.value = err instanceof Error ? err.message : 'Failed to delete item'
  }
}

const submitForm = async () => {
  submitting.value = true
  try {
    if (showAddModal.value) {
      // POST - Create new item
      const response = await fetch(props.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(getFormDataForAPI())
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const result = await response.json()
      
      if (result.status) {
        // Refresh data to get the new item with correct ID from server
        await fetchData(true) // Force refresh to get updated data from API
      } else {
        throw new Error(result.message || 'Failed to create item')
      }
    } else {
      // PUT - Update existing item
      const response = await fetch(props.apiEndpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: editingItem.value?.id,
          ...getFormDataForAPI()
        })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const result = await response.json()
      
      if (result.status) {
        // Update local data after successful update
        const index = data.value.findIndex(d => d.id === editingItem.value?.id)
        if (index > -1) {
          data.value[index] = { ...formData.value, id: editingItem.value?.id }
        }
        
        // Update cache with new data
        emit('dataLoaded', props.tableName, data.value)
      } else {
        throw new Error(result.message || 'Failed to update item')
      }
    }
    
    closeModal()
  } catch (err) {
    console.error('Submit failed:', err)
    error.value = err instanceof Error ? err.message : 'Failed to save item'
  } finally {
    submitting.value = false
  }
}

const closeModal = () => {
  showAddModal.value = false
  showEditModal.value = false
  formData.value = {}
  editingItem.value = null
}

const getStatusClass = (status: string) => {
  return {
    'px-2 py-1 text-xs rounded-full': true,
    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200': status === 'active',
    'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200': status === 'inactive'
  }
}

// Lifecycle
onMounted(() => {
  fetchData()
  loadCountries() // Load countries for cities dropdown
})
</script>