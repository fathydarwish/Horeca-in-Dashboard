<template>
  <div
    class="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6"
  >
    <div class="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
          {{ locale === 'ar' ? 'آخر نشاط للمستخدمين' : 'Last User Activity' }}
        </h3>
        <p class="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
          {{ locale === 'ar' ? 'آخر مرة شاهد فيها كل مستخدم وظيفة' : 'Last time each user viewed a job' }}
        </p>
      </div>

      <div class="flex items-center gap-3">
        <button
          @click="fetchLastViews"
          class="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {{ locale === 'ar' ? 'تحديث' : 'Refresh' }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-[300px]">
      <p class="text-gray-400">{{ locale === 'ar' ? 'جاري التحميل...' : 'Loading...' }}</p>
    </div>

    <div v-else-if="userViews.length === 0" class="flex items-center justify-center h-[300px]">
      <p class="text-gray-400">{{ locale === 'ar' ? 'لا توجد بيانات' : 'No data available' }}</p>
    </div>

    <div v-else class="max-w-full overflow-x-auto custom-scrollbar">
      <table class="min-w-full">
        <thead>
          <tr class="border-t border-gray-100 dark:border-gray-800">
            <th class="py-3 text-left">
              <p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">
                {{ locale === 'ar' ? 'المستخدم' : 'User' }}
              </p>
            </th>
            <th class="py-3 text-left">
              <p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">
                {{ locale === 'ar' ? 'آخر وظيفة' : 'Last Job' }}
              </p>
            </th>
            <th class="py-3 text-left">
              <p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">
                {{ locale === 'ar' ? 'تاريخ المشاهدة' : 'View Date' }}
              </p>
            </th>
            <th class="py-3 text-left">
              <p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">
                {{ locale === 'ar' ? 'الحالة' : 'Status' }}
              </p>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(view, index) in displayedViews"
            :key="index"
            class="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
          >
            <td class="py-3 whitespace-nowrap">
              <div class="flex items-center gap-3">
                <div class="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
                  {{ getUserInitials(view.user_name) }}
                </div>
                <div>
                  <p class="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                    {{ view.user_name || (locale === 'ar' ? 'مستخدم' : 'User') }}
                  </p>
                  <span class="text-gray-500 text-theme-xs dark:text-gray-400">
                    ID: {{ view.user_id }}
                  </span>
                </div>
              </div>
            </td>
            <td class="py-3 whitespace-nowrap">
              <p class="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                {{ view.job_title || (locale === 'ar' ? 'غير محدد' : 'N/A') }}
              </p>
              <span class="text-gray-500 text-theme-xs dark:text-gray-400">
                Job ID: {{ view.job_id }}
              </span>
            </td>
            <td class="py-3 whitespace-nowrap">
              <p class="text-gray-800 text-theme-sm dark:text-white/90">
                {{ formatDate(view.last_view_date) }}
              </p>
              <span class="text-gray-500 text-theme-xs dark:text-gray-400">
                {{ getTimeAgo(view.last_view_date) }}
              </span>
            </td>
            <td class="py-3 whitespace-nowrap">
              <span 
                :class="[
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-theme-xs font-medium',
                  isRecent(view.last_view_date) 
                    ? 'bg-success-50 text-success-700 dark:bg-success-900/20 dark:text-success-400' 
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                ]"
              >
                <span 
                  :class="[
                    'w-1.5 h-1.5 rounded-full',
                    isRecent(view.last_view_date) ? 'bg-success-500' : 'bg-gray-400'
                  ]"
                ></span>
                {{ isRecent(view.last_view_date) ? (locale === 'ar' ? 'نشط' : 'Active') : (locale === 'ar' ? 'غير نشط' : 'Inactive') }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="userViews.length > itemsPerPage" class="flex justify-center mt-4">
      <button
        @click="showMore"
        class="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
      >
        {{ locale === 'ar' ? 'عرض المزيد' : 'Show More' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useLocale } from '../../composables/useLocale'

const { locale } = useLocale()

const API_BASE = '/dashboard/statistics/stats.php'

const loading = ref(false)
interface UserView {
  user_id: number
  user_name: string
  job_id: number
  job_title: string
  last_view_date: string
}

const userViews = ref<UserView[]>([])

const itemsPerPage = ref(10)

const displayedViews = computed(() => {
  return userViews.value.slice(0, itemsPerPage.value)
})

const getUserInitials = (name: string): string => {
  if (!name) return 'U'
  const parts = name.split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

const formatDate = (dateString: string): string => {
  if (!dateString) return locale.value === 'ar' ? 'غير محدد' : 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const getTimeAgo = (dateString: string): string => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return locale.value === 'ar' ? 'اليوم' : 'Today'
  if (diffDays === 1) return locale.value === 'ar' ? 'أمس' : 'Yesterday'
  if (diffDays < 7) return `${diffDays} ${locale.value === 'ar' ? 'أيام مضت' : 'days ago'}`
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7)
    return `${weeks} ${locale.value === 'ar' ? 'أسابيع مضت' : 'weeks ago'}`
  }
  const months = Math.floor(diffDays / 30)
  return `${months} ${locale.value === 'ar' ? 'شهور مضت' : 'months ago'}`
}

const isRecent = (dateString: string): boolean => {
  if (!dateString) return false
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  return diffDays <= 7 // Active if viewed within last 7 days
}

const showMore = () => {
  itemsPerPage.value += 10
}

async function fetchLastViews() {
  loading.value = true
  try {
    const response = await fetch(`${API_BASE}?action=last_views_per_user`)
    
    if (!response.ok) {
      console.error('Failed to fetch last views')
      return
    }
    
    const data: { status: boolean; data: UserView[] } = await response.json()
    
    if (data.status && Array.isArray(data.data)) {
      userViews.value = data.data.sort((a: UserView, b: UserView) => {
        return new Date(b.last_view_date).getTime() - new Date(a.last_view_date).getTime()
      })
    }
  } catch (error) {
    console.error('Error fetching last views:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchLastViews()
})
</script>
