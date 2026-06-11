<template>
  <AdminLayout>
    <div class="space-y-3">
      <div class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ t('courses.title') }}</h1>
        </div>
        <div class="flex gap-3 flex-wrap">
          <button
            class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
            type="button"
            :disabled="loading"
            @click="fetchCourses"
          >
            {{ t('common.refresh') }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-gradient-to-br from-brand-600 to-indigo-600 text-white rounded-2xl p-6 shadow-xl space-y-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-white/80">{{ t('courses.total') }}</p>
          <h3 class="text-3xl font-bold">{{ totalCourses }}</h3>
        </div>
        <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-1">
          <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ t('courses.active') }}</p>
          <h3 class="text-3xl font-bold text-gray-900 dark:text-white">{{ activeCourses }}</h3>
        </div>
        <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-1">
          <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ t('courses.inactive') }}</p>
          <h3 class="text-3xl font-bold text-gray-900 dark:text-white">{{ inactiveCourses }}</h3>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
       
        <div v-if="loading" class="px-6 py-8 text-center text-gray-600 dark:text-gray-400">
          {{ t('courses.loading') }}
        </div>
        <div v-else-if="loadingError" class="px-6 py-8 text-center text-red-600 dark:text-red-400">
          {{ loadingError }}
        </div>
        <div v-else class="overflow-hidden">
          <div class="overflow-x-auto">
            <div class="max-h-[60vh] overflow-y-auto custom-scrollbar">
              <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                <thead class="bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
                  <tr class="border-b border-gray-200 dark:border-gray-700">
                    <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ t('courses.courseId') }}</th>
                    <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ t('courses.titleLabel') }}</th>
                    <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ t('courses.status') }}</th>
                    <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ t('courses.views') }}</th>
                    <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ t('courses.enrollments') }}</th>
                    <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ t('courses.creator') }}</th>
                    <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ t('courses.createdAt') }}</th>
                    <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ t('courses.statusMenuLabel') }}</th>
                  </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
              <tr
                v-for="course in paginatedCourses"
                :key="course.course_id"
                class="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                @click="navigateToCourse(course.course_id)"
              >
                <td class="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white">#{{ course.course_id }}</td>
                <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">{{ course.title }}</td>
                <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">
                  <span
                    :class="[
                      'px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center justify-center',
                      course.status === 'active'
                        ? 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/40 dark:text-green-200 dark:border-green-800'
                        : 'bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700',
                    ]"
                  >
                    {{ formatStatusLabel(course.status) }}
                  </span>
                </td>
                <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">{{ course.views_count || 0 }}</td>
                <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">{{ course.enroll_count || 0 }}</td>
                <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">
                  <span v-if="course.first_name || course.last_name">{{ course.first_name || '' }} {{ course.last_name || '' }}</span>
                  <span v-else class="text-gray-500 dark:text-gray-400">—</span>
                </td>
                <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">{{ formatDate(course.created_at) }}</td>
                <td class="px-6 py-4 text-sm" @click.stop>
                  <div class="relative flex justify-end" @click.stop>
                      <button
                        type="button"
                        class="inline-flex items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white/90 dark:bg-gray-900/80 px-4 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition shadow-sm"
                        @click.stop="toggleStatusMenu(course.course_id)"
                        :disabled="statusUpdating[course.course_id]"
                      >
                        <span class="text-base leading-none">⚙</span>
                        <span>{{ t('common.actions') }}</span>
                        <svg class="w-3 h-3" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                      </button>
                      <div
                        v-if="openStatusMenuId === course.course_id"
                        v-click-outside="closeStatusMenu"
                        class="absolute end-0 top-full mt-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl z-30 overflow-hidden"
                        @click.stop
                      >
                        <div class="px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                          {{ t('courses.status') }}
                        </div>
                        <div class="flex flex-col">
                          <button
                            v-for="action in getVisibleStatusActions(course)"
                            :key="action.value"
                            type="button"
                            class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-left w-full hover:bg-gray-100 dark:hover:bg-gray-800/60 transition"
                            :class="[action.colorClass, action.divider ? 'border-t border-gray-100 dark:border-gray-800' : '']"
                            @click.stop="selectStatusAction(course, action.value)"
                            :disabled="statusUpdating[course.course_id]"
                          >
                            <span class="text-base leading-none">{{ action.icon }}</span>
                            <span class="flex-1 text-xs font-semibold tracking-wide">{{ action.label }}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="px-4 py-3 border-t border-gray-200 dark:border-gray-800 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p class="text-xs text-gray-500 dark:text-gray-400">
              {{ t('table.pagination.showing') }}
              {{ rangeStart }}-{{ rangeEnd }}
              {{ t('table.pagination.of') }}
              {{ totalCourses }}
            </p>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="px-3 py-1 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 dark:border-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="!canGoPrev"
                @click.prevent="goToPrev"
              >
                {{ t('table.pagination.prev') }}
              </button>
              <span class="text-xs text-gray-500 dark:text-gray-400">
                {{ t('table.pagination.page') }} {{ currentPage }} / {{ totalPages }}
              </span>
              <button
                type="button"
                class="px-3 py-1 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 dark:border-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="!canGoNext"
                @click.prevent="goToNext"
              >
                {{ t('table.pagination.next') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTranslation } from '@/composables/useTranslation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import vClickOutside from '@/components/common/v-click-outside.vue'
import { getAuthHeaders } from '@/utils/auth'
import { useAdminSession } from '@/composables/useAdminSession'
import { NotificationService } from '@/utils/notificationService'

defineOptions({
  directives: {
    clickOutside: vClickOutside,
  },
})

interface CourseRecord {
  course_id: number
  title: string
  status: string
  created_at: string
  views_count: number
  enroll_count: number
  creator_id: number
  first_name: string
  last_name: string
}

interface StatusActionDef {
  value: string
  icon: string
  colorClass: string
  divider: boolean
}

interface StatusActionButton extends StatusActionDef {
  label: string
}

const { t } = useTranslation()
const { adminSession } = useAdminSession()
const courses = ref<CourseRecord[]>([])
const loading = ref(false)
const loadingError = ref<string | null>(null)
const router = useRouter()
const statusUpdating = ref<Record<number, boolean>>({})
const openStatusMenuId = ref<number | null>(null)
const ITEMS_PER_PAGE = 10
const currentPage = ref(1)

const statusLabelMap = computed<Record<string, string>>(() => ({
  active: t('common.status.active'),
  inactive: t('common.status.inactive'),
  pending: t('common.status.pending'),
  approved: t('common.status.approved'),
  rejected: t('common.status.rejected'),
  completed: t('common.status.completed'),
}))

const statusCodeMap: Record<string, number> = {
  pending: 0,
  active: 1,
  inactive: 2,
  approved: 3,
  rejected: 4,
}

const statusCodeLabelMap: Record<string, string> = {
  '0': 'pending',
  '1': 'active',
  '2': 'inactive',
  '3': 'approved',
  '4': 'rejected',
}

const statusActionDefinitions: StatusActionDef[] = [
  { value: 'approved', icon: '✓', colorClass: 'text-green-600', divider: false },
  { value: 'pending', icon: '⧖', colorClass: 'text-yellow-500', divider: true },
  { value: 'rejected', icon: '✕', colorClass: 'text-red-600', divider: true },
  { value: 'active', icon: '🟢', colorClass: 'text-emerald-600', divider: true },
  { value: 'inactive', icon: '⚪', colorClass: 'text-gray-600', divider: true },
]

const statusActionButtons = computed<StatusActionButton[]>(() =>
  statusActionDefinitions.map((action) => ({
    ...action,
    label: statusLabelMap.value[action.value] ?? action.value,
  }))
)

const formatStatusLabel = (status?: string | number | null) => {
  if (status === undefined || status === null || status === '') return t('common.empty')
  const raw = status.toString().trim().toLowerCase()
  const normalized = raw.replace(/\s+/g, '')
  const mapped = statusCodeLabelMap[normalized] ?? statusCodeLabelMap[raw] ?? normalized
  return statusLabelMap.value[mapped] ?? status.toString()
}

const navigateToCourse = (courseId: number) => {
  router.push({ name: 'CourseDetails', params: { id: courseId.toString() } })
}

const totalCourses = computed(() => courses.value.length)
const activeCourses = computed(() => courses.value.filter(c => c.status?.toLowerCase() === 'active').length)
const inactiveCourses = computed(() => totalCourses.value - activeCourses.value)
const totalPages = computed(() => Math.max(1, Math.ceil(totalCourses.value / ITEMS_PER_PAGE)))
const paginatedCourses = computed(() => {
  const start = (currentPage.value - 1) * ITEMS_PER_PAGE
  return courses.value.slice(start, start + ITEMS_PER_PAGE)
})
const rangeStart = computed(() => {
  if (!totalCourses.value) return 0
  return (currentPage.value - 1) * ITEMS_PER_PAGE + 1
})
const rangeEnd = computed(() => Math.min(totalCourses.value, currentPage.value * ITEMS_PER_PAGE))
const canGoPrev = computed(() => currentPage.value > 1)
const canGoNext = computed(() => currentPage.value < totalPages.value)

function formatDate(value: string) {
  if (!value) return '-'
  const date = new Date(value)
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear()
  const rawHours = date.getHours()
  const hours = (rawHours % 12 || 12).toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  const ampm = rawHours >= 12 ? 'PM' : 'AM'
  return `${year}-${month}-${day} ${hours}:${minutes} ${ampm}`
}

const normalizeStatus = (value?: string | null | number) => {
  if (value === undefined || value === null) return ''
  return value.toString().trim().toLowerCase()
}

const goToPage = (page: number) => {
  const target = Math.min(Math.max(page, 1), totalPages.value)
  currentPage.value = target
}

const goToPrev = () => goToPage(currentPage.value - 1)
const goToNext = () => goToPage(currentPage.value + 1)

watch(courses, () => {
  currentPage.value = 1
})

watch(totalPages, (value) => {
  if (currentPage.value > value) {
    currentPage.value = value
  }
})

const toggleStatusMenu = (courseId?: number) => {
  if (courseId === undefined || courseId === null) return
  openStatusMenuId.value = openStatusMenuId.value === courseId ? null : courseId
}

const closeStatusMenu = () => {
  openStatusMenuId.value = null
}

const selectStatusAction = (course: CourseRecord, nextStatus: string) => {
  updateCourseStatus(course, nextStatus)
  closeStatusMenu()
}

const isStatusActionVisible = (course: CourseRecord, actionValue: string) => {
  return normalizeStatus(course.status) !== actionValue
}

const getVisibleStatusActions = (course: CourseRecord) => {
  return statusActionButtons.value.filter((action) => isStatusActionVisible(course, action.value))
}

async function fetchCourses() {
  loading.value = true
  loadingError.value = null

  try {
    const response = await fetch('https://data.horeca-in.com/dashboard/courses/get_all.php', {
      headers: getAuthHeaders()
    })

    const raw = await response.text()
    let payload: { success?: boolean; courses?: CourseRecord[]; error?: string } = {}
    try {
      payload = raw ? JSON.parse(raw) : {}
    } catch (parseError) {
      console.error('[Courses] parse error', parseError, raw)
      throw new Error(raw || t('courses.error'))
    }

    if (!response.ok || !payload.success) {
      throw new Error(payload.error || t('courses.error'))
    }

    courses.value = payload.courses || []
  } catch (error) {
    console.error('[Courses] fetch error', error)
    loadingError.value = error instanceof Error ? error.message : t('courses.error')
  } finally {
    loading.value = false
  }
}

async function updateCourseStatus(course: CourseRecord, nextStatus: string) {
  if (!nextStatus || course.status === nextStatus) return
  const previousStatus = course.status
  statusUpdating.value = { ...statusUpdating.value, [course.course_id]: true }
  course.status = nextStatus

  try {
    const response = await fetch('https://data.horeca-in.com/dashboard/courses/update_status.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ course_id: course.course_id, status: statusCodeMap[nextStatus] ?? 0 }),
    })

    const responseText = await response.text()
    let payload: Record<string, unknown> = {}
    try {
      payload = responseText ? JSON.parse(responseText) : {}
    } catch (parseError) {
      console.debug('[Courses] update response is not JSON', parseError, responseText)
    }

    if (!response.ok) {
      const errorMessage = (payload.error as string) || responseText || 'Status update failed'
      throw new Error(errorMessage)
    }

    if (payload.success === false) {
      throw new Error((payload.error as string) || 'Status update failed')
    }

    // Send notification to course creator
    try {
      const adminId = adminSession.value.admin_id || 1
      let action: 'approved' | 'rejected' | 'blocked' | 'active' | 'inactive' = 'inactive'
      
      if (nextStatus === 'approved' || nextStatus === 'active') action = 'approved'
      else if (nextStatus === 'rejected' || nextStatus === 'blocked') action = 'blocked'

      await NotificationService.sendCourseNotification({
        adminId,
        creatorId: course.creator_id,
        courseId: course.course_id,
        action,
        courseTitle: course.title
      })
    } catch (notifErr) {
      console.error('Failed to send course notification:', notifErr)
    }
  } catch (err) {
    console.warn('[Courses] status update error', err)
    course.status = previousStatus
    loadingError.value = err instanceof Error ? err.message : t('courses.error')
  } finally {
    statusUpdating.value = { ...statusUpdating.value, [course.course_id]: false }
  }
}

onMounted(() => {
  fetchCourses()
})
</script>
