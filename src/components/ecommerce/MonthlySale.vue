<template>
  <div
    class="overflow-hidden rounded-2xl border border-gray-200 bg-white px-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6"
  >
    <div class="flex items-center justify-between">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">{{ locale === 'ar' ? 'الهدف الشهري' : 'Monthly Target' }}</h3>

      <div class="relative h-fit">
        <DropdownMenu :menu-items="menuItems">
          <template #icon>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M10.2441 6C10.2441 5.0335 11.0276 4.25 11.9941 4.25H12.0041C12.9706 4.25 13.7541 5.0335 13.7541 6C13.7541 6.9665 12.9706 7.75 12.0041 7.75H11.9941C11.0276 7.75 10.2441 6.9665 10.2441 6ZM10.2441 18C10.2441 17.0335 11.0276 16.25 11.9941 16.25H12.0041C12.9706 16.25 13.7541 17.0335 13.7541 18C13.7541 18.9665 12.9706 19.75 12.0041 19.75H11.9941C11.0276 19.75 10.2441 18.9665 10.2441 18ZM11.9941 10.25C11.0276 10.25 10.2441 11.0335 10.2441 12C10.2441 12.9665 11.0276 13.75 11.9941 13.75H12.0041C12.9706 13.75 13.7541 12.9665 13.7541 12C13.7541 11.0335 12.9706 10.25 12.0041 10.25H11.9941Z"
                fill="currentColor"
              />
            </svg>
          </template>
        </DropdownMenu>
      </div>
    </div>

    <!-- Monthly Target Progress -->
    <div class="mt-5 mb-3">
      <div class="flex items-center justify-between mb-2">
        <div>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            {{ locale === 'ar' ? 'مستخدمون جدد هذا الشهر' : 'New Users This Month' }}
          </p>
          <h4 class="text-2xl font-bold text-gray-800 dark:text-white/90">
            {{ newUsersThisMonth }} <span class="text-base text-gray-400">/ 1000</span>
          </h4>
        </div>
        <div class="text-right">
          <div class="flex items-center gap-1" :class="progressPercentage >= 100 ? 'text-success-600' : progressPercentage >= 75 ? 'text-brand-600' : 'text-orange-600'">
            <svg
              v-if="progressPercentage >= 100"
              class="fill-current"
              width="16"
              height="16"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M5.56462 1.62393C5.70193 1.47072 5.90135 1.37432 6.12329 1.37432C6.1236 1.37432 6.12391 1.37432 6.12422 1.37432C6.31631 1.37415 6.50845 1.44731 6.65505 1.59381L9.65514 4.5918C9.94814 4.88459 9.94831 5.35947 9.65552 5.65246C9.36273 5.94546 8.88785 5.94562 8.59486 5.65283L6.87329 3.93247L6.87329 10.125C6.87329 10.5392 6.53751 10.875 6.12329 10.875C5.70908 10.875 5.37329 10.5392 5.37329 10.125L5.37329 3.93578L3.65516 5.65282C3.36218 5.94562 2.8873 5.94547 2.5945 5.65248C2.3017 5.35949 2.30185 4.88462 2.59484 4.59182L5.56462 1.62393Z"
                fill=""
              />
            </svg>
            <span class="text-2xl font-bold">{{ progressPercentage.toFixed(1) }}%</span>
          </div>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {{ locale === 'ar' ? 'من الهدف' : 'of target' }}
          </p>
        </div>
      </div>

      <!-- Progress Bar -->
      <div class="w-full bg-gray-200 rounded-full h-3 dark:bg-gray-700 overflow-hidden">
        <div
          class="h-3 rounded-full transition-all duration-500"
          :class="progressPercentage >= 100 ? 'bg-success-600' : progressPercentage >= 75 ? 'bg-brand-600' : 'bg-orange-600'"
          :style="{ width: Math.min(progressPercentage, 100) + '%' }"
        ></div>
      </div>

      <div class="flex items-center justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
        <span>{{ locale === 'ar' ? 'المتبقي:' : 'Remaining:' }} {{ Math.max(0, 1000 - newUsersThisMonth) }}</span>
        <span>{{ locale === 'ar' ? currentMonthName : currentMonthNameEn }}</span>
      </div>
    </div>

    <!-- Monthly Chart -->
    <div class="max-w-full overflow-x-auto custom-scrollbar">
      <div id="chartOne" class="-ml-5 min-w-[650px] xl:min-w-full pl-2">
        <VueApexCharts type="bar" height="180" :options="chartOptions" :series="series" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useLocale } from '../../composables/useLocale'
import DropdownMenu from '../common/DropdownMenu.vue'
import VueApexCharts from 'vue3-apexcharts'

const { locale } = useLocale()

const menuItems = [
  { label: 'View More', onClick: () => console.log('View More clicked') },
  { label: 'Delete', onClick: () => console.log('Delete clicked') },
]

const API_URL = 'https://data.horeca-in.com/dashboard/users/get_users.php'

const newUsersThisMonth = ref(0)
const monthlyData = ref([])

const progressPercentage = computed(() => {
  return (newUsersThisMonth.value / 1000) * 100
})

const currentMonthName = computed(() => {
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
  return months[new Date().getMonth()]
})

const currentMonthNameEn = computed(() => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  return months[new Date().getMonth()]
})

const series = computed(() => [{
  name: locale.value === 'ar' ? 'مستخدمون جدد' : 'New Users',
  data: monthlyData.value,
}])

const chartOptions = computed(() => ({
  colors: ['#465fff'],
  chart: {
    fontFamily: 'Outfit, sans-serif',
    type: 'bar',
    toolbar: {
      show: false,
    },
  },
  plotOptions: {
    bar: {
      horizontal: false,
      columnWidth: '39%',
      borderRadius: 5,
      borderRadiusApplication: 'end',
    },
  },
  dataLabels: {
    enabled: false,
  },
  stroke: {
    show: true,
    width: 4,
    colors: ['transparent'],
  },
  xaxis: {
    categories: locale.value === 'ar' 
      ? ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    axisBorder: {
      show: false,
    },
    axisTicks: {
      show: false,
    },
  },
  legend: {
    show: true,
    position: 'top',
    horizontalAlign: 'left',
    fontFamily: 'Outfit',
    markers: {
      radius: 99,
    },
  },
  yaxis: {
    title: false,
  },
  grid: {
    yaxis: {
      lines: {
        show: true,
      },
    },
  },
  fill: {
    opacity: 1,
  },
  tooltip: {
    x: {
      show: false,
    },
    y: {
      formatter: function (val) {
        return val.toString()
      },
    },
  },
  annotations: {
    yaxis: [{
      y: 1000,
      borderColor: '#FF4560',
      strokeDashArray: 4,
      label: {
        borderColor: '#FF4560',
        style: {
          color: '#fff',
          background: '#FF4560',
        },
        text: locale.value === 'ar' ? 'الهدف: 1000' : 'Target: 1000',
      }
    }]
  }
}))

async function fetchMonthlyUsers() {
  try {
    const res = await fetch(API_URL)
    if (!res.ok) return
    
    const data = await res.json()
    
    if (data.status && Array.isArray(data.data)) {
      const users = data.data
      const now = new Date()
      const currentYear = now.getFullYear()
      const currentMonth = now.getMonth()
      
      // Initialize array for 12 months
      const counts = new Array(12).fill(0)
      
      // Count users by month
      users.forEach(user => {
        if (user.account?.created_at) {
          const createdDate = new Date(user.account.created_at)
          if (createdDate.getFullYear() === currentYear) {
            const month = createdDate.getMonth()
            counts[month]++
          }
        }
      })
      
      // Set the data
      monthlyData.value = counts
      newUsersThisMonth.value = counts[currentMonth]
    }
  } catch (error) {
    console.error('Failed to fetch monthly users:', error)
  }
}

onMounted(() => {
  fetchMonthlyUsers()
})
</script>
