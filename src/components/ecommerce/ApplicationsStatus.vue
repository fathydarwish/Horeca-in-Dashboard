<template>
  <div
    class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6"
  >
    <div class="flex justify-between mb-6">
      <div>
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
          {{ locale === 'ar' ? 'حالة التقديمات' : 'Applications Status' }}
        </h3>
        <p class="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
          {{ locale === 'ar' ? 'توزيع التقديمات حسب الحالة خلال الشهر الحالي' : 'Applications breakdown by status for current month' }}
        </p>
      </div>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-[300px]">
      <p class="text-gray-400">{{ locale === 'ar' ? 'جاري التحميل...' : 'Loading...' }}</p>
    </div>

    <div v-else class="space-y-6">
      <!-- Total Applications -->
      <div class="p-6 rounded-xl bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-800/30 border border-blue-100 dark:border-blue-900/50">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-blue-600 dark:text-blue-400 font-medium mb-1">
              {{ locale === 'ar' ? 'إجمالي التقديمات' : 'Total Applications' }}
            </p>
            <h4 class="text-4xl font-bold text-gray-800 dark:text-white">{{ summary.total }}</h4>
          </div>
          <div class="flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-500 shadow-lg shadow-blue-500/30">
            <span class="text-3xl">📊</span>
          </div>
        </div>
      </div>

      <!-- Status Breakdown -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div 
          v-for="(status, key) in statusBreakdown" 
          :key="key"
          class="p-5 rounded-xl border hover:shadow-lg transition-all duration-300"
          :class="getStatusCardClass(key)"
        >
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-3">
              <div 
                class="w-3 h-3 rounded-full shadow-sm"
                :class="getStatusDotClass(key)"
              ></div>
              <p class="font-semibold text-gray-700 dark:text-gray-300">
                {{ getStatusLabel(key) }}
              </p>
            </div>
            <span class="text-2xl">{{ getStatusIcon(key) }}</span>
          </div>
          
          <div class="flex items-end justify-between">
            <div>
              <h5 class="text-3xl font-bold text-gray-800 dark:text-white">{{ status.count }}</h5>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {{ status.percentage }}% {{ locale === 'ar' ? 'من الإجمالي' : 'of total' }}
              </p>
            </div>
            <div class="w-16 h-16">
              <svg class="transform -rotate-90 w-16 h-16">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="currentColor"
                  stroke-width="6"
                  fill="transparent"
                  class="text-gray-200 dark:text-gray-700"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  :stroke="getStatusColor(key)"
                  stroke-width="6"
                  fill="transparent"
                  :stroke-dasharray="`${status.percentage * 1.76} 176`"
                  class="transition-all duration-1000"
                />
              </svg>
            </div>
          </div>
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
const summary = ref({
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
  in_review: 0
})

const statusBreakdown = computed(() => {
  const total = summary.value.total || 1 // Avoid division by zero
  
  return {
    pending: {
      count: summary.value.pending,
      percentage: Math.round((summary.value.pending / total) * 100)
    },
    approved: {
      count: summary.value.approved,
      percentage: Math.round((summary.value.approved / total) * 100)
    },
    rejected: {
      count: summary.value.rejected,
      percentage: Math.round((summary.value.rejected / total) * 100)
    },
    in_review: {
      count: summary.value.in_review,
      percentage: Math.round((summary.value.in_review / total) * 100)
    }
  }
})

const getStatusLabel = (key: string): string => {
  const labels = {
    pending: locale.value === 'ar' ? 'قيد الانتظار' : 'Pending',
    approved: locale.value === 'ar' ? 'مقبولة' : 'Approved',
    rejected: locale.value === 'ar' ? 'مرفوضة' : 'Rejected',
    in_review: locale.value === 'ar' ? 'قيد المراجعة' : 'In Review'
  }
  return labels[key as keyof typeof labels] || key
}

const getStatusIcon = (key: string): string => {
  const icons = {
    pending: '⏳',
    approved: '✅',
    rejected: '❌',
    in_review: '👁️'
  }
  return icons[key as keyof typeof icons] || '📋'
}

const getStatusColor = (key: string): string => {
  const colors = {
    pending: '#F59E0B',
    approved: '#10B981',
    rejected: '#EF4444',
    in_review: '#6366F1'
  }
  return colors[key as keyof typeof colors] || '#6B7280'
}

const getStatusCardClass = (key: string): string => {
  const classes = {
    pending: 'bg-gradient-to-br from-amber-50 to-white dark:from-amber-900/10 dark:to-gray-800/30 border-amber-100 dark:border-amber-900/30',
    approved: 'bg-gradient-to-br from-green-50 to-white dark:from-green-900/10 dark:to-gray-800/30 border-green-100 dark:border-green-900/30',
    rejected: 'bg-gradient-to-br from-red-50 to-white dark:from-red-900/10 dark:to-gray-800/30 border-red-100 dark:border-red-900/30',
    in_review: 'bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/10 dark:to-gray-800/30 border-indigo-100 dark:border-indigo-900/30'
  }
  return classes[key as keyof typeof classes] || 'bg-gray-50 dark:bg-gray-800/30 border-gray-100 dark:border-gray-700'
}

const getStatusDotClass = (key: string): string => {
  const classes = {
    pending: 'bg-amber-500',
    approved: 'bg-green-500',
    rejected: 'bg-red-500',
    in_review: 'bg-indigo-500'
  }
  return classes[key as keyof typeof classes] || 'bg-gray-400'
}

async function fetchApplicationsSummary() {
  loading.value = true
  try {
    // Get current month date range
    const now = new Date()
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    
    const dateFrom = firstDay.toISOString().split('T')[0]
    const dateTo = lastDay.toISOString().split('T')[0]
    
    const response = await fetch(
      `${API_BASE}?action=applications_summary&date_from=${dateFrom}&date_to=${dateTo}`
    )
    
    if (!response.ok) {
      console.error('Failed to fetch applications summary', response.status, response.statusText)
      return
    }
    
    const data = await response.json()
    
    if (data.status && data.data) {
      summary.value = {
        total: data.data.total || 0,
        pending: data.data.pending || 0,
        approved: data.data.approved || 0,
        rejected: data.data.rejected || 0,
        in_review: data.data.in_review || 0
      }
    }
  } catch (error) {
    console.error('Error fetching applications summary:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchApplicationsSummary()
})
</script>
