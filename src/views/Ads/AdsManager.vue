<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />
    <div class="space-y-6">
      <section class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm p-6">
        <div class="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <p class="text-lg font-semibold text-gray-900 dark:text-white">{{ panelTitle }}</p>
            <p class="text-sm text-gray-500 dark:text-gray-400">{{ panelSubtitle }}</p>
          </div>
          <span v-if="lastAdId" class="text-sm font-medium text-brand-500">#{{ lastAdId }}</span>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div class="grid gap-5 md:grid-cols-2">
            <label class="space-y-2">
              <span class="text-sm font-medium text-gray-600 dark:text-gray-300">{{ titleLabel }}</span>
              <input
                v-model="form.title"
                type="text"
                :placeholder="titlePlaceholder"
                class="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 focus:border-brand-500 focus:outline-none"
                required
              />
            </label>
            <label class="space-y-2">
              <span class="text-sm font-medium text-gray-600 dark:text-gray-300">{{ statusLabel }}</span>
              <select
                v-model="form.isActive"
                class="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 focus:border-brand-500 focus:outline-none"
              >
                <option :value="true">{{ activeLabel }}</option>
                <option :value="false">{{ inactiveLabel }}</option>
              </select>
            </label>
          </div>

          <div class="space-y-2">
            <span class="text-sm font-medium text-gray-600 dark:text-gray-300">{{ imageLabel }}</span>
            <div class="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4 transition hover:border-brand-500 focus-within:border-brand-500">
              <div class="flex flex-col items-center justify-center gap-2 text-center">
                <span class="text-sm font-semibold text-gray-700 dark:text-gray-100">{{ selectedImageName || (locale === 'ar' ? 'اختار صورة' : 'Choose an image') }}</span>
                <p class="text-xs text-gray-500 dark:text-gray-400">{{ imageHelper }}</p>
                <label
                  for="ad-image"
                  class="inline-flex cursor-pointer items-center justify-center rounded-full border border-dashed border-gray-400 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-gray-700 dark:text-gray-200 transition hover:border-brand-500 hover:text-brand-600"
                >
                  {{ locale === 'ar' ? 'رفع صورة' : 'Upload image' }}
                </label>
              </div>
              <input
                id="ad-image"
                type="file"
                accept="image/*"
                @change="handleImageSelection"
                class="hidden"
                :required="!isEditing"
              />
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              :disabled="loading"
              class="inline-flex items-center justify-center rounded-full bg-brand-500 px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span v-if="!loading">{{ submitLabel }}</span>
              <span v-else>{{ submittingLabel }}</span>
            </button>
            <button
              v-if="isEditing"
              type="button"
              @click="resetForm"
              class="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-6 py-2 text-sm font-semibold text-gray-700 transition hover:border-brand-500 hover:text-brand-600"
            >
              {{ cancelEditLabel }}
            </button>
          </div>
        </form>

        <div v-if="statusMessage.message" class="mt-5">
          <div
            :class="[
              'rounded-xl px-4 py-3 text-sm shadow-sm',
              statusMessage.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-100'
                : statusMessage.type === 'error'
                  ? 'bg-red-50 text-red-700 border border-red-100'
                  : 'bg-blue-50 text-blue-700 border border-blue-100',
            ]"
          >
            <p>{{ statusMessage.message }}</p>
            <p v-if="statusMessage.path" class="mt-1 text-xs">
              <a :href="statusMessage.path" target="_blank" class="font-medium underline">
                {{ openImageLabel }}
              </a>
            </p>
          </div>
        </div>
      </section>

      <section class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm p-6">
        <div class="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <p class="text-lg font-semibold text-gray-900 dark:text-white">{{ listTitle }}</p>
            <p class="text-sm text-gray-500 dark:text-gray-400">{{ listSubtitle }}</p>
          </div>
        </div>

        <div v-if="ads.length" class="overflow-x-auto">
          <table class="min-w-full text-sm text-left text-gray-700 dark:text-gray-200">
            <thead class="bg-gray-100 dark:bg-gray-800 text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">
              <tr>
                <th class="px-4 py-3">{{ locale === 'ar' ? 'صورة الإعلان' : 'Image' }}</th>
                <th class="px-4 py-3">{{ titleLabel }}</th>
                <th class="px-4 py-3">{{ statusLabel }}</th>
                <th class="px-4 py-3">{{ locale === 'ar' ? 'تاريخ الإنشاء' : 'Created At' }}</th>
                <th class="px-4 py-3">{{ locale === 'ar' ? 'الإجراءات' : 'Actions' }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="ad in ads" :key="ad.ad_id" class="border-b border-gray-200 dark:border-gray-700">
                <td class="px-4 py-3">
                  <img
                    :src="getAdImageUrl(ad.ad_id)"
                    :alt="locale === 'ar' ? 'صورة الإعلان' : 'Ad image'"
                    class="h-16 w-24 rounded-lg object-cover"
                  />
                </td>
                <td class="px-4 py-3">{{ ad.title }}</td>
                <td class="px-4 py-3">
                  <span :class="[
                    'inline-flex rounded-full px-3 py-1 text-xs font-semibold',
                    ad.is_active === 1 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700',
                  ]">
                    {{ ad.is_active === 1 ? (locale === 'ar' ? 'معطل' : 'Inactive') : (locale === 'ar' ? 'مفعل' : 'Active') }}
                  </span>
                </td>
                <td class="px-4 py-3">{{ ad.created_at }}</td>
                <td class="px-4 py-3 space-x-2">
                  <button
                    @click="startEdit(ad)"
                    class="inline-flex items-center justify-center rounded-full border border-brand-500 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                  >
                    {{ editButtonLabel }}
                  </button>
                  <button
                    @click="deleteAd(ad.ad_id)"
                    class="inline-flex items-center justify-center rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    {{ deleteButtonLabel }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="px-4 py-6 text-sm text-gray-500 dark:text-gray-400">{{ noAdsLabel }}</div>
      </section>

      <section v-if="imagePreviewUrl || uploadedImagePath" class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
        <p class="text-sm font-medium text-gray-600 dark:text-gray-300 mb-3">{{ previewLabel }}</p>
        <div class="grid gap-5 md:grid-cols-2">
          <div v-if="imagePreviewUrl" class="space-y-2">
            <p class="text-xs text-gray-500 dark:text-gray-400">{{ previewLocalLabel }}</p>
            <img :src="imagePreviewUrl" alt="Selected image preview" class="aspect-[4/3] w-full rounded-lg object-cover" />
          </div>
          <div v-if="uploadedImagePath" class="space-y-2">
            <p class="text-xs text-gray-500 dark:text-gray-400">{{ previewRemoteLabel }}</p>
            <a :href="uploadedImagePath" target="_blank" class="text-sm font-semibold text-brand-500 underline">
              {{ uploadedImagePath }}
            </a>
          </div>
        </div>
      </section>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { useLocale } from '@/composables/useLocale'

interface AdForm {
  title: string
  isActive: boolean
  createdAt: string
  imageFile: File | null
}

type StatusType = 'success' | 'error' | 'info' | ''

const { locale } = useLocale()
const editingAdId = ref<string | null>(null)
const isEditing = computed(() => editingAdId.value !== null)
const currentPageTitle = computed(() => (locale.value === 'ar' ? 'الإعلانات' : 'Ads'))

const panelTitle = computed(() =>
  locale.value === 'ar'
    ? isEditing.value ? 'تعديل الإعلان' : 'إنشاء إعلان جديد'
    : isEditing.value ? 'Edit Advertisement' : 'Create new advertisement'
)
const panelSubtitle = computed(() =>
  locale.value === 'ar'
    ? isEditing.value ? 'عدل بيانات الإعلان ثم احفظ التغييرات' : 'ارسل البيانات إلى النظام الخلفي باستخدام الواجهات المرفقة'
    : isEditing.value ? 'Update the ad details and save changes' : 'Push ad metadata to the backend and upload the related image'
)

const titleLabel = computed(() => (locale.value === 'ar' ? 'عنوان الإعلان' : 'Ad Title'))
const titlePlaceholder = computed(() => (locale.value === 'ar' ? 'أضف عنوان الإعلان' : 'Enter a descriptive title'))
const statusLabel = computed(() => (locale.value === 'ar' ? 'الحالة' : 'Status'))
const imageLabel = computed(() => (locale.value === 'ar' ? 'صورة الإعلان' : 'Ad image'))
const imageHelper = computed(() =>
  locale.value === 'ar'
    ? 'صيغ PNG، JPG، JPEG، WEBP أو GIF (أقل من 5 ميجابايت)'
    : 'PNG, JPG, JPEG, WEBP or GIF formats (under 5MB)'
)
const submitLabel = computed(() =>
  locale.value === 'ar'
    ? isEditing.value ? 'تحديث الإعلان' : 'حفظ الإعلان'
    : isEditing.value ? 'Update Ad' : 'Save Ad'
)
const submittingLabel = computed(() => (locale.value === 'ar' ? 'جاري الحفظ...' : 'Saving...'))
const activeLabel = computed(() => (locale.value === 'ar' ? 'مفعل' : 'Active'))
const inactiveLabel = computed(() => (locale.value === 'ar' ? 'معطل' : 'Inactive'))
const openImageLabel = computed(() => (locale.value === 'ar' ? 'عرض الصورة المرفوعة' : 'Open uploaded image'))
const previewLabel = computed(() => (locale.value === 'ar' ? 'معاينة الصورة' : 'Image preview'))
const previewLocalLabel = computed(() => (locale.value === 'ar' ? 'قبل الرفع' : 'Selected locally'))
const previewRemoteLabel = computed(() => (locale.value === 'ar' ? 'بعد الرفع من السيرفر' : 'Uploaded asset'))
const listTitle = computed(() => (locale.value === 'ar' ? 'قائمة الإعلانات' : 'Ads List'))
const listSubtitle = computed(() =>
  locale.value === 'ar' ? 'عرض الإعلانات الحالية والتعديل عليها وحذفها' : 'View current ads, edit them or delete them'
)
const noAdsLabel = computed(() => (locale.value === 'ar' ? 'لا توجد إعلانات حتى الآن.' : 'No ads yet.'))
const editButtonLabel = computed(() => (locale.value === 'ar' ? 'تعديل' : 'Edit'))
const deleteButtonLabel = computed(() => (locale.value === 'ar' ? 'حذف' : 'Delete'))
const cancelEditLabel = computed(() => (locale.value === 'ar' ? 'إلغاء التعديل' : 'Cancel Edit'))

const form = reactive<AdForm>({
  title: '',
  isActive: true,
  createdAt: new Date().toISOString().slice(0, 16),
  imageFile: null,
})

const loading = ref(false)
const statusMessage = ref<{ type: StatusType; message: string; path?: string }>({ type: '', message: '' })
const lastAdId = ref<string | null>(null)
const uploadedImagePath = ref<string | null>(null)
const imagePreviewUrl = ref<string | null>(null)
const selectedImageName = computed(() => form.imageFile?.name ?? '')

const disposePreview = () => {
  if (imagePreviewUrl.value) {
    URL.revokeObjectURL(imagePreviewUrl.value)
    imagePreviewUrl.value = null
  }
}

const syncCreatedAt = () => {
  form.createdAt = new Date().toISOString().slice(0, 16)
}

let createdAtTimer: number | null = null

const generateAdId = (): string => {
  const base = Math.floor(Date.now() / 1000)
  const suffix = Math.floor(Math.random() * 1000)
  return String(base + suffix)
}
interface AdItem {
  ad_id: string
  title: string
  is_active: number
  created_at: string
}

const folderName = 'ads'
const apiBase = 'https://data.horeca-in.com/dashboard/ads'
const AD_IMAGE_BASE = 'https://data.horeca-in.com/assets/ads'
const ads = ref<AdItem[]>([])

const getAdImageUrl = (adId: string): string => `${AD_IMAGE_BASE}/${adId}.jpg`

const clearFormInputs = () => {
  form.title = ''
  form.isActive = true
  form.createdAt = new Date().toISOString().slice(0, 16)
  form.imageFile = null
  disposePreview()
  editingAdId.value = null
}

const resetForm = () => {
  clearFormInputs()
  statusMessage.value = { type: '', message: '' }
  lastAdId.value = null
  uploadedImagePath.value = null
}

const loadAds = async () => {
  try {
    const response = await fetch(`${apiBase}/ads_list.php`)
    if (!response.ok) {
      throw new Error(locale.value === 'ar' ? 'فشل في تحميل الإعلانات' : 'Failed to load ads')
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || (locale.value === 'ar' ? 'فشل تحميل الإعلانات' : 'Unable to load ads'))
    }

    ads.value = data.ads ?? []
  } catch (error) {
    statusMessage.value = {
      type: 'error',
      message: error instanceof Error ? error.message : (locale.value === 'ar' ? 'حدث خطأ أثناء تحميل الإعلانات' : 'An error occurred while loading ads'),
    }
  }
}

const startEdit = (ad: AdItem) => {
  editingAdId.value = ad.ad_id
  form.title = ad.title
  form.isActive = Number(ad.is_active) === 1
  form.createdAt = ad.created_at.slice(0, 16)
  form.imageFile = null
  disposePreview()
  uploadedImagePath.value = null
  statusMessage.value = {
    type: 'info',
    message: locale.value === 'ar' ? 'يمكنك الآن تعديل الإعلان وحفظ التغييرات' : 'You can now edit the ad and save changes',
  }
}

const deleteAd = async (adId: string) => {
  if (!window.confirm(locale.value === 'ar' ? 'هل أنت متأكد من حذف هذا الإعلان؟' : 'Are you sure you want to delete this ad?')) {
    return
  }

  loading.value = true
  try {
    const response = await fetch(`${apiBase}/ads_delete.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ad_id: adId }),
    })

    if (!response.ok) {
      throw new Error(locale.value === 'ar' ? 'فشل حذف الإعلان' : 'Failed to delete ad')
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || (locale.value === 'ar' ? 'فشل حذف الإعلان' : 'Delete failed'))
    }

    await loadAds()
    if (editingAdId.value === adId) {
      resetForm()
    }
    statusMessage.value = {
      type: 'success',
      message: locale.value === 'ar' ? 'تم حذف الإعلان بنجاح' : 'Ad deleted successfully',
    }
  } catch (error) {
    statusMessage.value = {
      type: 'error',
      message: error instanceof Error ? error.message : (locale.value === 'ar' ? 'حدث خطأ أثناء حذف الإعلان' : 'An error occurred while deleting the ad'),
    }
  } finally {
    loading.value = false
  }
}

const handleImageSelection = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null
  form.imageFile = file

  disposePreview()

  if (file) {
    imagePreviewUrl.value = URL.createObjectURL(file)
  }
}

const formatForBackend = (value: string): string => {
  if (!value) return ''
  const normalized = value.replace('T', ' ')
  if (!normalized.includes(' ')) return normalized
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return normalized
  const pad = (num: number) => String(num).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const uploadImage = async (adId: string) => {
  if (!form.imageFile) {
    throw new Error('Missing ad image')
  }

  const payload = new FormData()
  payload.append('folder', folderName)
  payload.append('file_id', adId)
  payload.append('image', form.imageFile)

  const response = await fetch('/assets/add_picture.php', {
    method: 'POST',
    headers: {
      'Action-Code': 'add picture',
    },
    body: payload,
  })

  if (!response.ok) {
    throw new Error('Image upload failed')
  }

  const data = await response.json()
  if (data.status !== 'success') {
    throw new Error(data.message || 'Image upload failed')
  }

  return data.path
}

const handleSubmit = async () => {
  syncCreatedAt()
  if (!form.title.trim()) {
    statusMessage.value = { type: 'error', message: locale.value === 'ar' ? 'يجب إدخال عنوان الإعلان' : 'Ad title is required' }
    return
  }

  if (!form.createdAt) {
    statusMessage.value = { type: 'error', message: locale.value === 'ar' ? 'يجب إدخال تاريخ الإنشاء' : 'Created at is required' }
    return
  }

  if (!form.imageFile && !isEditing.value) {
    statusMessage.value = { type: 'error', message: locale.value === 'ar' ? 'اختر صورة للإعلان' : 'Please select an ad image' }
    return
  }

  loading.value = true
  statusMessage.value = { type: 'info', message: locale.value === 'ar' ? 'جارٍ إرسال البيانات ...' : 'Submitting ad data...' }

  try {
    const adId = isEditing.value ? editingAdId.value! : generateAdId()
    const endpoint = isEditing.value ? `${apiBase}/ads_update.php` : `${apiBase}/ads_panar.php`

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ad_id: adId,
        title: form.title.trim(),
        is_active: form.isActive ? 1 : 0,
        created_at: formatForBackend(form.createdAt),
      }),
    })

    if (!response.ok) {
      throw new Error(locale.value === 'ar' ? 'فشل حفظ الإعلان' : 'Failed to save ad')
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || data.message || (locale.value === 'ar' ? 'فشل حفظ الإعلان' : 'Ad save failed'))
    }

    if (form.imageFile) {
      const imagePath = await uploadImage(adId)
      uploadedImagePath.value = imagePath
    }

    await loadAds()

    statusMessage.value = {
      type: 'success',
      message: isEditing.value
        ? (locale.value === 'ar' ? 'تم تحديث الإعلان بنجاح' : 'Ad updated successfully')
        : (locale.value === 'ar' ? 'تم حفظ الإعلان بنجاح' : 'Ad saved successfully'),
      path: uploadedImagePath.value ?? undefined,
    }

    clearFormInputs()
    if (!isEditing.value) {
      lastAdId.value = adId
    }
  } catch (error) {
    statusMessage.value = {
      type: 'error',
      message: error instanceof Error ? error.message : (locale.value === 'ar' ? 'حدث خطأ غير معروف' : 'Unknown error occurred'),
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  syncCreatedAt()
  loadAds()
  createdAtTimer = window.setInterval(syncCreatedAt, 60 * 1000)
})

onBeforeUnmount(() => {
  disposePreview()
  if (createdAtTimer) {
    clearInterval(createdAtTimer)
  }
})
</script>
