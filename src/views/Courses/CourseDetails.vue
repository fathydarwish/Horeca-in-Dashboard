<template>
  <AdminLayout>
    <div class="p-6 space-y-6">
      <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div class="space-y-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">{{ t('courses.details.heading') }}</p>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white">
            {{ course?.title || t('courses.details.subtitle') }}
          </h1>
          <p class="text-sm text-gray-500 dark:text-gray-400">#{{ course?.course_id ?? t('common.empty') }}</p>
          <p v-if="course?.description" class="text-sm text-gray-600 dark:text-gray-400">{{ course.description }}</p>
        </div>
        <div class="flex gap-2 flex-wrap">
          <button
            type="button"
            class="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
            @click="router.back()"
          >
            {{ t('courses.details.backToCatalog') }}
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 transition text-sm font-medium text-white disabled:opacity-50"
            :disabled="loading"
            @click="fetchCourseDetails"
          >
            {{ t('common.refresh') }}
          </button>
        </div>
      </div>

      <div
        v-if="loading"
        class="px-6 py-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-center text-gray-600 dark:text-gray-400"
      >
        {{ t('common.loading') }}
      </div>

      <div
        v-else-if="error"
        class="px-6 py-8 rounded-xl border border-red-200 dark:border-red-700 bg-white dark:bg-gray-900 text-center text-red-600 dark:text-red-400"
      >
        {{ error }}
      </div>

      <div v-else class="space-y-4">
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <section class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm space-y-3">
            <p class="text-xs font-semibold uppercase text-gray-500">{{ t('courses.details.basicInfo') }}</p>
            <div class="space-y-2 text-sm text-gray-700 dark:text-gray-200">
              <div class="flex items-center justify-between">
                <span class="text-gray-500">{{ t('courses.courseId') }}</span>
                <span class="font-semibold">{{ course?.course_id ? `#${course.course_id}` : t('common.empty') }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-500">{{ t('courses.status') }}</span>
                <span class="font-semibold">{{ formatStatusLabel(course?.status) }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-500">{{ t('courses.createdAt') }}</span>
                <span class="font-semibold">{{ formatDate(course?.created_at) }}</span>
              </div>
            </div>
          </section>
          <section class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm space-y-3">
            <p class="text-xs font-semibold uppercase text-gray-500">{{ t('courses.details.launch') }}</p>
            <div class="space-y-2 text-sm text-gray-700 dark:text-gray-200">
              <div class="flex items-center justify-between">
                <span class="text-gray-500">{{ t('courses.details.startDate') }}</span>
                <span class="font-semibold">{{ formatDate(launch?.start_date) }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-500">{{ t('courses.details.endDate') }}</span>
                <span class="font-semibold">{{ formatDate(launch?.end_date) }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-500">{{ t('courses.details.ageLimit') }}</span>
                <span class="font-semibold">{{ ageLimit ?? t('common.empty') }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-500">{{ t('courses.details.maxApplicants') }}</span>
                <span class="font-semibold">{{ maxApplicants ?? t('common.empty') }}</span>
              </div>
            </div>
          </section>
          <section class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm space-y-3">
            <p class="text-xs font-semibold uppercase text-gray-500">{{ t('courses.details.location') }}</p>
            <div class="space-y-2 text-sm text-gray-700 dark:text-gray-200">
              <div class="flex items-center justify-between">
                <span class="text-gray-500">Country</span>
                <span class="font-semibold">{{ location?.country_name_en || t('common.empty') }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-500">City</span>
                <span class="font-semibold">{{ location?.city_name_en || t('common.empty') }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-500">{{ t('courses.details.price') }}</span>
                <span class="font-semibold">{{ priceLabel }}</span>
              </div>
            </div>
          </section>
        </div>

        <div class="grid gap-4 lg:grid-cols-2">
          <section class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm">
            <div class="flex items-center justify-between">
              <p class="text-xs font-semibold uppercase text-gray-500">{{ t('courses.details.stats') }}</p>
              <span class="text-xs text-gray-400">{{ stats.views ?? 0 }} {{ t('courses.views') }}</span>
            </div>
            <div class="mt-4 grid grid-cols-2 gap-4 text-center">
              <div class="rounded-lg border border-dashed border-gray-200 dark:border-gray-700 p-4">
                <p class="text-xs uppercase text-gray-500">{{ t('courses.views') }}</p>
                <p class="text-2xl font-semibold text-gray-900 dark:text-white">{{ stats.views ?? 0 }}</p>
              </div>
              <div class="rounded-lg border border-dashed border-gray-200 dark:border-gray-700 p-4">
                <p class="text-xs uppercase text-gray-500">{{ t('courses.enrollments') }}</p>
                <p class="text-2xl font-semibold text-gray-900 dark:text-white">{{ stats.enrollments ?? 0 }}</p>
              </div>
            </div>
          </section>
          <section class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm space-y-3">
            <div class="flex items-center justify-between">
              <p class="text-xs font-semibold uppercase text-gray-500">{{ t('courses.details.sessions') }}</p>
              <span class="text-xs text-gray-400">{{ sessions.length }} {{ t('courses.courseCountSuffix') }}</span>
            </div>
            <div class="space-y-3 text-sm text-gray-700 dark:text-gray-200">
              <div v-if="!sessions.length" class="text-center text-gray-500 dark:text-gray-400">
                {{ t('courses.details.noSessions') }}
              </div>
              <div v-else>
                <div v-for="session in sessions" :key="`${session.day}-${session.start_time}-${session.end_time}`" class="flex items-center justify-between border-b border-dashed border-gray-200 dark:border-gray-700 pb-2">
                  <span class="font-medium">{{ session.day || t('common.empty') }}</span>
                  <span class="text-gray-500 dark:text-gray-400">{{ formatSessionTime(session.start_time) }} - {{ formatSessionTime(session.end_time) }}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTranslation } from '@/composables/useTranslation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import { getAuthHeaders } from '@/utils/auth'

interface CourseDetailsPayload {
  course: {
    course_id: number
    title: string
    status?: string
    description?: string
    created_at?: string
    [key: string]: unknown
  }
  launch: {
    start_date?: string
    end_date?: string
  } | null
  age_limit: {
    min?: number
  } | null
  max_applicants: {
    max?: number
  } | null
  location: {
    country_name_en?: string
    city_name_en?: string
  } | null
  price: {
    price?: number | string
    currency?: string
  } | null
  sessions: Array<{
    day?: string
    start_time?: string
    end_time?: string
  }>
  stats: {
    views?: number
    enrollments?: number
  }
}

const route = useRoute()
const router = useRouter()
const { t } = useTranslation()

const courseDetails = ref<CourseDetailsPayload | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const courseId = computed<number | null>(() => {
  const parsed = Number(route.params.id)
  if (!Number.isFinite(parsed) || parsed <= 0) return null
  return Math.floor(parsed)
})

const course = computed(() => courseDetails.value?.course ?? null)
const launch = computed(() => courseDetails.value?.launch ?? null)
const location = computed(() => courseDetails.value?.location ?? null)
const price = computed(() => courseDetails.value?.price ?? null)
const stats = computed(() => courseDetails.value?.stats ?? { views: 0, enrollments: 0 })
const sessions = computed(() => courseDetails.value?.sessions ?? [])
const ageLimit = computed(() => courseDetails.value?.age_limit?.min ?? null)
const maxApplicants = computed(() => courseDetails.value?.max_applicants?.max ?? null)

const priceLabel = computed(() => {
  if (!price.value?.price) return t('common.empty')
  const amount = typeof price.value.price === 'number' ? price.value.price.toLocaleString() : price.value.price
  return `${amount}${price.value.currency ? ` ${price.value.currency}` : ''}`.trim()
})

const statusLabelMap = computed<Record<string, string>>(() => ({
  active: t('common.status.active'),
  inactive: t('common.status.inactive'),
  pending: t('common.status.pending'),
  completed: t('common.status.completed'),
  failed: t('common.status.failed'),
  approved: t('common.status.approved'),
  rejected: t('common.status.rejected'),
  beginner: t('common.status.beginner'),
  intermediate: t('common.status.intermediate'),
  advanced: t('common.status.advanced'),
  expert: t('common.status.expert'),
}))

const formatStatusLabel = (status?: string | number | null) => {
  if (status === undefined || status === null || status === '') return t('common.empty')
  const normalized = status.toString().trim().toLowerCase().replace(/\s+/g, '')
  return statusLabelMap.value[normalized] ?? status.toString()
}

const formatSessionTime = (value?: string | null) => {
  if (!value) return t('common.empty')
  const [hourPart, minutePart] = value.split(':')
  const hours = Number(hourPart)
  const minutes = Number(minutePart ?? '0')
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return value
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHour = hours % 12 === 0 ? 12 : hours % 12
  return `${String(displayHour).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`
}

const formatDate = (value?: string | null) => {
  if (!value) return t('common.empty')
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? t('common.empty') : date.toLocaleString()
}

async function fetchCourseDetails() {
  const id = courseId.value
  if (!id) {
    error.value = t('courses.details.loadingError')
    return
  }

  loading.value = true
  error.value = null
  courseDetails.value = null

  try {
    const response = await fetch(`https://data.horeca-in.com/dashboard/courses/get_details.php?course_id=${id}`, {
      headers: getAuthHeaders(),
    })

    const raw = await response.text()
    let payload: { success?: boolean; data?: CourseDetailsPayload; error?: string } = {}

    try {
      payload = raw ? JSON.parse(raw) : {}
    } catch (parseError) {
      console.error('[Courses] details parse error', parseError, raw)
      throw new Error(raw || t('courses.details.loadingError'))
    }

    if (!response.ok || !payload.success) {
      throw new Error(payload.error || t('courses.details.loadingError'))
    }

    courseDetails.value = payload.data ?? null
  } catch (err) {
    console.error('[Courses] details fetch error', err)
    error.value = err instanceof Error ? err.message : t('courses.details.loadingError')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCourseDetails()
})

watch(courseId, () => {
  fetchCourseDetails()
})
</script>
