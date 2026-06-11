<template>
  <div
    class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6"
  >
    <div class="flex justify-between mb-6">
      <div>
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
          {{ locale === 'ar' ? 'الوظائف حسب التصنيف' : 'Jobs Per Category' }}
        </h3>
        <p class="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
          {{ locale === 'ar' ? 'توزيع الوظائف على التصنيفات المختلفة' : 'Distribution of jobs across categories' }}
        </p>
      </div>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-[300px]">
      <p class="text-gray-400">{{ locale === 'ar' ? 'جاري التحميل...' : 'Loading...' }}</p>
    </div>

    <div v-else-if="categories.length === 0" class="flex items-center justify-center h-[300px]">
      <p class="text-gray-400">{{ locale === 'ar' ? 'لا توجد بيانات' : 'No data available' }}</p>
    </div>

    <div v-else class="space-y-4">
      <div 
        v-for="(category, index) in categories" 
        :key="index"
        class="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-gray-50 to-white dark:from-gray-900/50 dark:to-gray-800/30 border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300"
      >
        <div class="flex items-center gap-4">
          <div 
            class="flex items-center justify-center w-12 h-12 rounded-xl shadow-lg"
            :style="{ backgroundColor: getCategoryColor(index) }"
          >
            <span class="text-2xl">{{ getCategoryIcon(category.category_name) }}</span>
          </div>
          <div>
            <p class="font-semibold text-gray-800 dark:text-white/90">
              {{ category.category_name || (locale === 'ar' ? 'غير محدد' : 'Uncategorized') }}
            </p>
            <span class="block text-gray-500 text-theme-sm dark:text-gray-400">
              {{ category.jobs_count }} {{ locale === 'ar' ? 'وظيفة' : 'jobs' }}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <div class="relative h-2 w-32 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
            <div
              class="absolute left-0 top-0 h-full rounded-full transition-all duration-500"
              :style="{ 
                width: `${getPercentage(category.jobs_count)}%`,
                backgroundColor: getCategoryColor(index)
              }"
            ></div>
          </div>
          <p class="font-bold text-gray-800 dark:text-white/90 min-w-[50px] text-right">
            {{ getPercentage(category.jobs_count) }}%
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useLocale } from '../../composables/useLocale'

const { locale } = useLocale()

const API_BASE = '/dashboard/statistics/stats.php'

const loading = ref(false)
const categories = ref<Array<{ category_name: string; jobs_count: number }>>([])

const totalJobs = computed(() => {
  return categories.value.reduce((sum, cat) => sum + cat.jobs_count, 0)
})

const getPercentage = (count: number): number => {
  if (totalJobs.value === 0) return 0
  return Math.round((count / totalJobs.value) * 100)
}

const getCategoryColor = (index: number): string => {
  const colors = [
    '#465FFF', // blue
    '#9333EA', // purple
    '#F97316', // orange
    '#10B981', // green
    '#6366F1', // indigo
    '#06B6D4', // cyan
    '#EF4444', // red
    '#F59E0B', // amber
  ]
  return colors[index % colors.length]
}

const getCategoryIcon = (categoryName: string): string => {
  const name = categoryName?.toLowerCase() || ''
  
  if (name.includes('tech') || name.includes('it') || name.includes('تقنية')) return '💻'
  if (name.includes('sales') || name.includes('مبيعات')) return '📊'
  if (name.includes('marketing') || name.includes('تسويق')) return '📱'
  if (name.includes('design') || name.includes('تصميم')) return '🎨'
  if (name.includes('finance') || name.includes('مالية')) return '💰'
  if (name.includes('hr') || name.includes('موارد')) return '👥'
  if (name.includes('engineering') || name.includes('هندسة')) return '⚙️'
  if (name.includes('customer') || name.includes('عملاء')) return '🎧'
  
  return '💼'
}

async function fetchJobsPerCategory() {
  loading.value = true
  try {
    // Get current month date range
    const now = new Date()
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    
    const dateFrom = firstDay.toISOString().split('T')[0]
    const dateTo = lastDay.toISOString().split('T')[0]
    
    const response = await fetch(
      `${API_BASE}?action=jobs_per_category&date_from=${dateFrom}&date_to=${dateTo}`
    )
    
    if (!response.ok) {
      console.error('Failed to fetch jobs per category')
      return
    }
    
    const data = await response.json()
    
    if (data.status && Array.isArray(data.data)) {
      categories.value = data.data.sort(
        (a: { category_name: string; jobs_count: number }, b: { category_name: string; jobs_count: number }) => b.jobs_count - a.jobs_count
      )
    }
  } catch (error) {
    console.error('Error fetching jobs per category:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchJobsPerCategory()
})
</script>
