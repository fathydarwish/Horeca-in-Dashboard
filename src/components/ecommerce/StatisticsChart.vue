<template>
  <div
    class="rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6"
  >
    <div class="flex flex-col gap-5 mb-6 sm:flex-row sm:justify-between">
      <div class="w-full">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
          {{ locale === 'ar' ? 'إحصائيات التقديمات' : 'Applications Statistics' }}
        </h3>
        <p class="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
          {{ locale === 'ar' ? 'تحليل شامل لنشاط المنصة' : 'Comprehensive platform activity analysis' }}
        </p>
      </div>

      <div class="relative">
        <div class="inline-flex items-center gap-0.5 rounded-lg bg-gray-100 p-0.5 dark:bg-gray-900">
          <button
            v-for="option in options"
            :key="option.value"
            @click="changeGranularity(option.value)"
            :class="[
              timelineGranularity === option.value
                ? 'shadow-theme-xs text-gray-900 dark:text-white bg-white dark:bg-gray-800'
                : 'text-gray-500 dark:text-gray-400',
              'px-3 py-2 font-medium rounded-md text-theme-sm hover:text-gray-900 hover:shadow-theme-xs dark:hover:bg-gray-800 dark:hover:text-white',
            ]"
          >
            {{ option.label }}
          </button>
        </div>
      </div>
    </div>

    <div class="max-w-full overflow-x-auto custom-scrollbar">
      <div id="chartThree" class="-ml-4 min-w-[1000px] xl:min-w-full pl-2">
        <div v-if="loading" class="flex items-center justify-center h-[310px]">
          <p class="text-gray-400">{{ locale === 'ar' ? 'جاري التحميل...' : 'Loading...' }}</p>
        </div>
        <div v-else-if="applicationsTimeline.length === 0" class="flex items-center justify-center h-[310px]">
          <p class="text-gray-400">{{ locale === 'ar' ? 'لا توجد بيانات' : 'No data available' }}</p>
        </div>
        <VueApexCharts v-else type="area" height="310" :options="chartOptions" :series="series" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useLocale } from '../../composables/useLocale'
import VueApexCharts from 'vue3-apexcharts'

const { locale } = useLocale()

const API_BASE = '/dashboard/statistics/stats.php'

const options = [
  { value: 'day', label: locale.value === 'ar' ? 'يومي' : 'Daily' },
  { value: 'week', label: locale.value === 'ar' ? 'أسبوعي' : 'Weekly' },
  { value: 'month', label: locale.value === 'ar' ? 'شهري' : 'Monthly' },
]

// State
const loading = ref(false)
const timelineGranularity = ref('day')

// Timeline
const applicationsTimeline = ref<Array<{ period: string; cnt: number }>>([])

// Chart Series
const series = computed(() => {
  return [
    {
      name: locale.value === 'ar' ? 'التقديمات' : 'Applications',
      data: applicationsTimeline.value.map(item => item.cnt),
    }
  ]
})

// Chart Options
const chartOptions = computed(() => ({
  legend: {
    show: false,
    position: 'top',
    horizontalAlign: 'left',
  },
  colors: ['#465FFF'],
  chart: {
    fontFamily: 'Outfit, sans-serif',
    type: 'area',
    toolbar: {
      show: false,
    },
  },
  fill: {
    gradient: {
      enabled: true,
      opacityFrom: 0.55,
      opacityTo: 0,
    },
  },
  stroke: {
    curve: 'smooth',
    width: 2,
  },
  markers: {
    size: 0,
  },
  labels: {
    show: false,
    position: 'top',
  },
  grid: {
    xaxis: {
      lines: {
        show: false,
      },
    },
    yaxis: {
      lines: {
        show: true,
      },
    },
  },
  dataLabels: {
    enabled: false,
  },
  tooltip: {
    x: {
      format: 'dd MMM yyyy',
    },
  },
  xaxis: {
    type: 'category',
    categories: applicationsTimeline.value.map(item => item.period),
    axisBorder: {
      show: false,
    },
    axisTicks: {
      show: false,
    },
    tooltip: {
      enabled: false,
    },
  },
  yaxis: {
    title: {
      style: {
        fontSize: '0px',
      },
    },
  },
}))

function buildUrl(action: string, extraParams: Record<string, string> = {}): string {
  const params = new URLSearchParams({ action })
  
  Object.entries(extraParams).forEach(([key, value]) => {
    params.append(key, value)
  })
  
  return `${API_BASE}?${params.toString()}`
}

async function fetchApplicationsTimeline() {
  try {
    const res = await fetch(buildUrl('applications_timeline', { granularity: timelineGranularity.value }))
    const data = await res.json()
    if (data.success) {
      applicationsTimeline.value = data.timeline || []
    }
  } catch (error) {
    console.error('Failed to fetch applications timeline:', error)
  }
}

async function refreshAllData() {
  loading.value = true
  try {
    await fetchApplicationsTimeline()
  } finally {
    loading.value = false
  }
}

function changeGranularity(value: string) {
  timelineGranularity.value = value
  fetchApplicationsTimeline()
}

onMounted(() => {
  refreshAllData()
})
</script>

<style scoped>
.area-chart {
  width: 100%;
}
</style>
