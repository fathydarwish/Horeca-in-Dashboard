<template>
  <AdminLayout>
    <div class="space-y-6 p-4">
      <!-- Header / Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="rounded-xl border bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'الخدمات الرئيسية' : 'Main Services' }}</p>
          <h3 class="text-2xl font-bold text-gray-800 dark:text-white">{{ serviceStats.services.total }}</h3>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ locale === 'ar' ? 'نشطة' : 'Active' }}: {{ serviceStats.services.active }} • {{ locale === 'ar' ? 'غير نشطة' : 'Inactive' }}: {{ servicesInactive }}</p>
        </div>
        <div class="rounded-xl border bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'الخدمات الفرعية' : 'Sub Services' }}</p>
          <h3 class="text-2xl font-bold text-gray-800 dark:text-white">{{ serviceStats.sub_services.total }}</h3>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ locale === 'ar' ? 'نشطة' : 'Active' }}: {{ serviceStats.sub_services.active }} • {{ locale === 'ar' ? 'غير نشطة' : 'Inactive' }}: {{ subServicesInactive }}</p>
        </div>
        <div class="rounded-xl border bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'العروض' : 'Offers' }}</p>
          <h3 class="text-2xl font-bold text-gray-800 dark:text-white">{{ serviceStats.offers.total }}</h3>
        </div>
        <div class="rounded-xl border bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'الحجوزات' : 'Bookings' }}</p>
          <h3 class="text-2xl font-bold text-gray-800 dark:text-white">{{ serviceStats.bookings.total }}</h3>
          <p class="text-xs text-amber-600 dark:text-amber-400 mt-1">{{ locale === 'ar' ? 'معلقة' : 'Pending' }}: {{ serviceStats.bookings.pending }}</p>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex items-center justify-between">
        <div class="flex gap-2">
          <button @click="openCreateService" class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700">{{ locale === 'ar' ? 'إضافة خدمة' : 'Add Service' }}</button>
          <button @click="fetchServices()" class="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">{{ locale === 'ar' ? 'تحديث' : 'Refresh' }}</button>
        </div>
        <div>
          <select v-model.number="filterStatus" class="px-3 py-2 border rounded-lg dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200">
            <option :value="-1">{{ locale === 'ar' ? 'كل الحالات' : 'All statuses' }}</option>
            <option :value="1">{{ locale === 'ar' ? 'نشط' : 'Active' }}</option>
            <option :value="0">{{ locale === 'ar' ? 'غير نشط' : 'Inactive' }}</option>
          </select>
        </div>
      </div>

      <!-- Services Table -->
      <div class="rounded-xl border bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead class="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID</th>
                <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ locale === 'ar' ? 'العنوان (إنجليزي)' : 'Title (EN)' }}</th>
                <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ locale === 'ar' ? 'العنوان (عربي)' : 'Title (AR)' }}</th>
                <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ locale === 'ar' ? 'الحالة' : 'Status' }}</th>
                <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ locale === 'ar' ? 'فرعيات' : 'Subs' }}</th>
                <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ locale === 'ar' ? 'إجراءات' : 'Actions' }}</th>
              </tr>
            </thead>
            <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
              <tr v-if="loadingServices">
                <td colspan="6" class="px-6 py-8 text-center">{{ locale === 'ar' ? 'جاري التحميل...' : 'Loading...' }}</td>
              </tr>
              <tr v-else-if="services.length === 0">
                <td colspan="6" class="px-6 py-8 text-center text-gray-600 dark:text-gray-400">{{ locale === 'ar' ? 'لا توجد خدمات' : 'No services found' }}</td>
              </tr>
              <tr v-else v-for="svc in services" :key="svc.service_id" class="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td class="px-6 py-4">#{{ svc.service_id }}</td>
                <td class="px-6 py-4">{{ svc.title_en }}</td>
                <td class="px-6 py-4">{{ svc.title_ar }}</td>
                <td class="px-6 py-4">
                  <span :class="svc.status == 1 ? 'px-2 py-1 text-xs rounded bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'px-2 py-1 text-xs rounded bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'">
                    {{ svc.status == 1 ? (locale === 'ar' ? 'نشط' : 'Active') : (locale === 'ar' ? 'غير نشط' : 'Inactive') }}
                  </span>
                </td>
                <td class="px-6 py-4">{{ svc.sub_count ?? '-' }}</td>
                <td class="px-6 py-4">
                  <div class="flex gap-2">
                    <button @click="viewService(svc)" class="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700">{{ locale === 'ar' ? 'عرض' : 'View' }}</button>
                    <button @click="openEditService(svc)" class="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700">{{ locale === 'ar' ? 'تعديل' : 'Edit' }}</button>
                    <button @click="confirmDeleteService(svc)" class="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700">{{ locale === 'ar' ? 'حذف' : 'Delete' }}</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Service Details & Subs -->
      <div v-if="selectedService" class="rounded-xl border bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 p-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-800 dark:text-white">{{ locale === 'ar' ? 'تفاصيل الخدمة' : 'Service Details' }} — #{{ selectedService.service_id }}</h2>
          <button @click="openCreateSub" class="px-3 py-1 bg-brand-600 text-white rounded hover:bg-brand-700">{{ locale === 'ar' ? 'إضافة خدمة فرعية' : 'Add Sub Service' }}</button>
        </div>
        <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">{{ selectedService.title_en }} | {{ selectedService.title_ar }}</p>

        <div class="mt-4 overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead class="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Sub ID</th>
                <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ locale === 'ar' ? 'العنوان (إنجليزي)' : 'Title (EN)' }}</th>
                <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ locale === 'ar' ? 'العنوان (عربي)' : 'Title (AR)' }}</th>
                <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ locale === 'ar' ? 'الحالة' : 'Status' }}</th>
                <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ locale === 'ar' ? 'إجراءات' : 'Actions' }}</th>
              </tr>
            </thead>
            <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
              <tr v-if="loadingSubs">
                <td colspan="5" class="px-6 py-8 text-center">{{ locale === 'ar' ? 'جاري التحميل...' : 'Loading...' }}</td>
              </tr>
              <tr v-else-if="subs.length === 0">
                <td colspan="5" class="px-6 py-8 text-center text-gray-600 dark:text-gray-400">{{ locale === 'ar' ? 'لا توجد خدمات فرعية' : 'No sub services found' }}</td>
              </tr>
              <tr v-else v-for="sub in subs" :key="sub.sub_id" class="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td class="px-6 py-4">{{ sub.sub_id }}</td>
                <td class="px-6 py-4">{{ sub.title_en }}</td>
                <td class="px-6 py-4">{{ sub.title_ar }}</td>
                <td class="px-6 py-4">
                  <span :class="sub.status == 1 ? 'px-2 py-1 text-xs rounded bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'px-2 py-1 text-xs rounded bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'">
                    {{ sub.status == 1 ? (locale === 'ar' ? 'نشط' : 'Active') : (locale === 'ar' ? 'غير نشط' : 'Inactive') }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="flex gap-2">
                    <button @click="openEditSub(sub)" class="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700">{{ locale === 'ar' ? 'تعديل' : 'Edit' }}</button>
                    <button @click="confirmDeleteSub(sub)" class="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700">{{ locale === 'ar' ? 'حذف' : 'Delete' }}</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Create/Edit Service Modal -->
      <div v-if="showServiceModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" @click.self="closeServiceModal">
        <div class="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-lg p-6">
          <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-4">{{ isEditingService ? (locale === 'ar' ? 'تعديل خدمة' : 'Edit Service') : (locale === 'ar' ? 'إضافة خدمة' : 'Add Service') }}</h3>
          <form @submit.prevent="isEditingService ? updateService() : createService()" class="space-y-4">
            <div>
              <label class="block text-sm text-gray-700 dark:text-gray-300 mb-1">{{ locale === 'ar' ? 'العنوان (إنجليزي)' : 'Title (EN)' }}</label>
              <input v-model="serviceForm.title_en" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200" required />
            </div>
            <div>
              <label class="block text-sm text-gray-700 dark:text-gray-300 mb-1">{{ locale === 'ar' ? 'العنوان (عربي)' : 'Title (AR)' }}</label>
              <input v-model="serviceForm.title_ar" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200" required />
            </div>
            <div>
              <label class="block text-sm text-gray-700 dark:text-gray-300 mb-1">{{ locale === 'ar' ? 'الحالة' : 'Status' }}</label>
              <select v-model.number="serviceForm.status" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200">
                <option :value="1">{{ locale === 'ar' ? 'نشط' : 'Active' }}</option>
                <option :value="0">{{ locale === 'ar' ? 'غير نشط' : 'Inactive' }}</option>
              </select>
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" @click="closeServiceModal" class="px-4 py-2 rounded-lg border dark:border-gray-700">{{ locale === 'ar' ? 'إلغاء' : 'Cancel' }}</button>
              <button type="submit" class="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700">{{ locale === 'ar' ? 'حفظ' : 'Save' }}</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Create/Edit Sub Modal -->
      <div v-if="showSubModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" @click.self="closeSubModal">
        <div class="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-lg p-6">
          <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-4">{{ isEditingSub ? (locale === 'ar' ? 'تعديل خدمة فرعية' : 'Edit Sub Service') : (locale === 'ar' ? 'إضافة خدمة فرعية' : 'Add Sub Service') }}</h3>
          <form @submit.prevent="isEditingSub ? updateServiceSub() : createServiceSub()" class="space-y-4">
            <div>
              <label class="block text-sm text-gray-700 dark:text-gray-300 mb-1">{{ locale === 'ar' ? 'معرف الخدمة الفرعية' : 'Sub ID' }} <span v-if="!isEditingSub" class="text-xs text-gray-500">{{ locale === 'ar' ? '(تلقائي)' : '(auto)' }}</span></label>
              <input v-model="subForm.sub_id" type="text" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 cursor-not-allowed" disabled />
            </div>
            <div>
              <label class="block text-sm text-gray-700 dark:text-gray-300 mb-1">{{ locale === 'ar' ? 'العنوان (إنجليزي)' : 'Title (EN)' }}</label>
              <input v-model="subForm.title_en" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200" required />
            </div>
            <div>
              <label class="block text-sm text-gray-700 dark:text-gray-300 mb-1">{{ locale === 'ar' ? 'العنوان (عربي)' : 'Title (AR)' }}</label>
              <input v-model="subForm.title_ar" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200" required />
            </div>
            <div>
              <label class="block text-sm text-gray-700 dark:text-gray-300 mb-1">{{ locale === 'ar' ? 'الحالة' : 'Status' }}</label>
              <select v-model.number="subForm.status" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200">
                <option :value="1">{{ locale === 'ar' ? 'نشط' : 'Active' }}</option>
                <option :value="0">{{ locale === 'ar' ? 'غير نشط' : 'Inactive' }}</option>
              </select>
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" @click="closeSubModal" class="px-4 py-2 rounded-lg border dark:border-gray-700">{{ locale === 'ar' ? 'إلغاء' : 'Cancel' }}</button>
              <button type="submit" class="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700">{{ locale === 'ar' ? 'حفظ' : 'Save' }}</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Delete Confirm Modal -->
      <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" @click.self="closeDeleteModal">
        <div class="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-sm p-6">
          <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-4">{{ deleteTarget?.type === 'service' ? (locale === 'ar' ? 'حذف الخدمة' : 'Delete Service') : (locale === 'ar' ? 'حذف الخدمة الفرعية' : 'Delete Sub Service') }}</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">{{ locale === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete?' }}</p>
          <div class="flex justify-end gap-2">
            <button @click="closeDeleteModal" class="px-4 py-2 rounded-lg border dark:border-gray-700">{{ locale === 'ar' ? 'إلغاء' : 'Cancel' }}</button>
            <button @click="performDelete" class="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700">{{ locale === 'ar' ? 'حذف' : 'Delete' }}</button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import { useLocale } from '@/composables/useLocale'
import { getAuthHeaders } from '@/utils/auth'

const { locale } = useLocale()
defineOptions({ name: 'ServicesPage' })

// API endpoints
const CREATE_SERVICE_URL = '/dashboard/services/create_service.php'
const UPDATE_SERVICE_URL = '/dashboard/services/update_service.php'
const DELETE_SERVICE_URL = '/dashboard/services/delete_service.php'
const LIST_SERVICES_URL = '/dashboard/services/list_services.php'
// const GET_SERVICE_URL = '/dashboard/services/get_service.php'
const CREATE_SERVICE_SUB_URL = '/dashboard/services/create_service_sub.php'
const UPDATE_SERVICE_SUB_URL = '/dashboard/services/update_service_sub.php'
const DELETE_SERVICE_SUB_URL = '/dashboard/services/delete_service_sub.php'
const LIST_SERVICE_SUBS_URL = '/dashboard/services/list_service_subs.php'
const SERVICE_STATS_URL = '/dashboard/services/service_stats.php'

// Types
interface Service { service_id: number; title_en: string; title_ar: string; status: number; sub_count?: number }
interface ServiceSub { sub_id: number; service_id: number; title_en: string; title_ar: string; status: number }

// State
const services = ref<Service[]>([])
const loadingServices = ref(false)
const filterStatus = ref<number>(-1)

const selectedService = ref<Service | null>(null)
const subs = ref<ServiceSub[]>([])
const loadingSubs = ref(false)

const serviceStats = ref({
  services: { total: 0, active: 0 },
  sub_services: { total: 0, active: 0 },
  offers: { total: 0 },
  bookings: { total: 0, pending: 0 },
})

const servicesInactive = computed(() => Math.max(serviceStats.value.services.total - serviceStats.value.services.active, 0))
const subServicesInactive = computed(() => Math.max(serviceStats.value.sub_services.total - serviceStats.value.sub_services.active, 0))

// Forms
const showServiceModal = ref(false)
const isEditingService = ref(false)
const serviceForm = ref<{ service_id?: number; title_en: string; title_ar: string; status: number }>({ title_en: '', title_ar: '', status: 1 })

const showSubModal = ref(false)
const isEditingSub = ref(false)
const subForm = ref<{ sub_id: number | null; title_en: string; title_ar: string; status: number }>({ sub_id: null, title_en: '', title_ar: '', status: 1 })

const showDeleteModal = ref(false)
const deleteTarget = ref<{ type: 'service' | 'sub'; id: number } | null>(null)

// Actions
function openCreateService() {
  isEditingService.value = false
  serviceForm.value = { title_en: '', title_ar: '', status: 1 }
  showServiceModal.value = true
}

function openEditService(svc: Service) {
  isEditingService.value = true
  serviceForm.value = { service_id: svc.service_id, title_en: svc.title_en, title_ar: svc.title_ar, status: svc.status }
  showServiceModal.value = true
}

function closeServiceModal() { showServiceModal.value = false }

function viewService(svc: Service) {
  selectedService.value = svc
  fetchServiceSubs(svc.service_id)
}

function confirmDeleteService(svc: Service) {
  deleteTarget.value = { type: 'service', id: svc.service_id }
  showDeleteModal.value = true
}

function openCreateSub() {
  if (!selectedService.value) return
  isEditingSub.value = false
  // Auto-generate sub_id as service_id.next_sub_number
  const nextSubNumber = subs.value.length + 1
  const generatedSubId = parseFloat(`${selectedService.value.service_id}.${nextSubNumber}`)
  subForm.value = { sub_id: generatedSubId, title_en: '', title_ar: '', status: 1 }
  showSubModal.value = true
}

function openEditSub(sub: ServiceSub) {
  isEditingSub.value = true
  subForm.value = { sub_id: sub.sub_id, title_en: sub.title_en, title_ar: sub.title_ar, status: sub.status }
  showSubModal.value = true
}

function closeSubModal() { showSubModal.value = false }

function confirmDeleteSub(sub: ServiceSub) {
  deleteTarget.value = { type: 'sub', id: sub.sub_id }
  showDeleteModal.value = true
}

function closeDeleteModal() { showDeleteModal.value = false; deleteTarget.value = null }

async function fetchServices() {
  loadingServices.value = true
  try {
    const url = `${LIST_SERVICES_URL}`
    const res = await fetch(url)
    
    const data = await res.json()
    if (data.success && Array.isArray(data.data)) {
      services.value = data.data
    } else {
      services.value = []
    }
  } catch (error) {
    console.error(error)
    services.value = []
  } finally {
    loadingServices.value = false
  }
}

async function fetchServiceSubs(service_id: number) {
  loadingSubs.value = true
  try {
    const res = await fetch(`${LIST_SERVICE_SUBS_URL}?service_id=${service_id}`, { headers: getAuthHeaders() })
    const data = await res.json()
    if (data.success && Array.isArray(data.data)) {
      subs.value = data.data
    } else {
      subs.value = []
    }
  } catch (error) {
    console.error(error)
    subs.value = []
  } finally {
    loadingSubs.value = false
  }
}

async function fetchServiceStats() {
  try {
    const res = await fetch(SERVICE_STATS_URL, { headers: getAuthHeaders() })
    const data = await res.json()
    if (data.success && data.data) {
      serviceStats.value = data.data
    }
  } catch (error) {
    console.error(error)
  }
}

async function createService() {
  try {
    const res = await fetch(CREATE_SERVICE_URL, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(serviceForm.value)
    })
    const data = await res.json()
    if (data.success) {
      closeServiceModal()
      fetchServices()
      fetchServiceStats()
    } else {
      alert(data.error || 'Failed to create service')
    }
  } catch (error) {
    console.error(error)
    alert('Failed to create service')
  }
}

async function updateService() {
  try {
    const payload = { service_id: serviceForm.value.service_id, title_en: serviceForm.value.title_en, title_ar: serviceForm.value.title_ar, status: serviceForm.value.status }
    const res = await fetch(UPDATE_SERVICE_URL, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    })
    const data = await res.json()
    if (data.success) {
      closeServiceModal()
      fetchServices()
      fetchServiceStats()
    } else {
      alert(data.error || 'Failed to update service')
    }
  } catch (error) {
    console.error(error)
    alert('Failed to update service')
  }
}

async function performDelete() {
  if (!deleteTarget.value) return
  try {
    if (deleteTarget.value.type === 'service') {
      const res = await fetch(DELETE_SERVICE_URL, {
        method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ service_id: deleteTarget.value.id })
      })
      const data = await res.json()
      if (data.success) {
        closeDeleteModal(); fetchServices(); fetchServiceStats();
      } else { alert(data.error || 'Failed to delete service') }
    } else {
      const res = await fetch(DELETE_SERVICE_SUB_URL, {
        method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ sub_id: deleteTarget.value.id })
      })
      const data = await res.json()
      if (data.success) {
        closeDeleteModal(); if (selectedService.value) fetchServiceSubs(selectedService.value.service_id); fetchServiceStats();
      } else { alert(data.error || 'Failed to delete sub') }
    }
  } catch (error) {
    console.error(error)
    alert('Delete failed')
  }
}

async function createServiceSub() {
  if (!selectedService.value) return
  try {
    const payload = { service_id: selectedService.value.service_id, sub_id: subForm.value.sub_id, title_en: subForm.value.title_en, title_ar: subForm.value.title_ar, status: subForm.value.status }
    const res = await fetch(CREATE_SERVICE_SUB_URL, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(payload) })
    const data = await res.json()
    if (data.success) { closeSubModal(); fetchServiceSubs(selectedService.value.service_id); fetchServiceStats() }
    else { alert(data.error || 'Failed to create sub') }
  } catch (error) {
    console.error(error)
    alert('Failed to create sub')
  }
}

async function updateServiceSub() {
  try {
    const payload = { sub_id: subForm.value.sub_id, title_en: subForm.value.title_en, title_ar: subForm.value.title_ar, status: subForm.value.status }
    const res = await fetch(UPDATE_SERVICE_SUB_URL, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(payload) })
    const data = await res.json()
    if (data.success) { closeSubModal(); if (selectedService.value) fetchServiceSubs(selectedService.value.service_id); fetchServiceStats() }
    else { alert(data.error || 'Failed to update sub') }
  } catch (error) {
    console.error(error)
    alert('Failed to update sub')
  }
}

onMounted(() => {
  fetchServiceStats()
  fetchServices()
})
</script>
