<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
    <!-- Job Seekers -->
    <router-link
      to="/job-seekers"
      class="rounded-2xl border border-gray-200 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/10 dark:to-gray-900/50 p-5 dark:border-gray-800 md:p-6 hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer"
    >
      <div class="flex items-center justify-between mb-3">
        <div
          class="flex items-center justify-center w-14 h-14 bg-blue-500 rounded-2xl shadow-lg shadow-blue-500/30"
        >
          <span class="text-3xl">👤</span>
        </div>
        <div class="text-right">
          <p class="text-xs font-medium text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'باحثو العمل' : 'Job Seekers' }}</p>
          <h3 class="text-3xl font-bold text-gray-800 dark:text-white mt-1">{{ jobSeekersTotal }}</h3>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div class="flex items-center gap-1.5">
          <div class="w-2.5 h-2.5 rounded-full bg-success-500 shadow-sm"></div>
          <span class="text-xs text-gray-600 dark:text-gray-400">{{ locale === 'ar' ? 'نشط' : 'Active' }}</span>
        </div>
        <span class="text-sm font-bold text-success-600 dark:text-success-500">{{ jobSeekersActive }}</span>
      </div>

      <div class="flex items-center justify-between gap-2 mt-2">
        <div class="flex items-center gap-1.5">
          <div class="w-2.5 h-2.5 rounded-full bg-gray-400 shadow-sm"></div>
          <span class="text-xs text-gray-600 dark:text-gray-400">{{ locale === 'ar' ? 'غير نشط' : 'Inactive' }}</span>
        </div>
        <span class="text-sm font-bold text-gray-600 dark:text-gray-400">{{ jobSeekersInactive }}</span>
      </div>
    </router-link>

    <!-- Companies -->
    <router-link
      to="/companies"
      class="rounded-2xl border border-gray-200 bg-gradient-to-br from-purple-50 to-white dark:from-purple-900/10 dark:to-gray-900/50 p-5 dark:border-gray-800 md:p-6 hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer"
    >
      <div class="flex items-center justify-between mb-3">
        <div
          class="flex items-center justify-center w-14 h-14 bg-purple-500 rounded-2xl shadow-lg shadow-purple-500/30"
        >
          <span class="text-3xl">🏢</span>
        </div>
        <div class="text-right">
          <p class="text-xs font-medium text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'الشركات' : 'Companies' }}</p>
          <h3 class="text-3xl font-bold text-gray-800 dark:text-white mt-1">{{ companiesTotal }}</h3>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div class="flex items-center gap-1.5">
          <div class="w-2.5 h-2.5 rounded-full bg-success-500 shadow-sm"></div>
          <span class="text-xs text-gray-600 dark:text-gray-400">{{ locale === 'ar' ? 'نشط' : 'Active' }}</span>
        </div>
        <span class="text-sm font-bold text-success-600 dark:text-success-500">{{ companiesActive }}</span>
      </div>

      <div class="flex items-center justify-between gap-2 mt-2">
        <div class="flex items-center gap-1.5">
          <div class="w-2.5 h-2.5 rounded-full bg-gray-400 shadow-sm"></div>
          <span class="text-xs text-gray-600 dark:text-gray-400">{{ locale === 'ar' ? 'غير نشط' : 'Inactive' }}</span>
        </div>
        <span class="text-sm font-bold text-gray-600 dark:text-gray-400">{{ companiesInactive }}</span>
      </div>
    </router-link>

      <!-- Academies -->
    <router-link
      to="/academies"
      class="rounded-2xl border border-gray-200 bg-gradient-to-br from-orange-50 to-white dark:from-orange-900/10 dark:to-gray-900/50 p-5 dark:border-gray-800 md:p-6 hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer"
    >
      <div class="flex items-center justify-between mb-3">
        <div
          class="flex items-center justify-center w-14 h-14 bg-orange-500 rounded-2xl shadow-lg shadow-orange-500/30"
        >
          <span class="text-3xl">🎓</span>
        </div>
        <div class="text-right">
          <p class="text-xs font-medium text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'الأكاديميات' : 'Academies' }}</p>
          <h3 class="text-3xl font-bold text-gray-800 dark:text-white mt-1">{{ academiesTotal }}</h3>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div class="flex items-center gap-1.5">
          <div class="w-2.5 h-2.5 rounded-full bg-success-500 shadow-sm"></div>
          <span class="text-xs text-gray-600 dark:text-gray-400">{{ locale === 'ar' ? 'نشط' : 'Active' }}</span>
        </div>
        <span class="text-sm font-bold text-success-600 dark:text-success-500">{{ academiesActive }}</span>
      </div>

      <div class="flex items-center justify-between gap-2 mt-2">
        <div class="flex items-center gap-1.5">
          <div class="w-2.5 h-2.5 rounded-full bg-gray-400 shadow-sm"></div>
          <span class="text-xs text-gray-600 dark:text-gray-400">{{ locale === 'ar' ? 'غير نشط' : 'Inactive' }}</span>
        </div>
        <span class="text-sm font-bold text-gray-600 dark:text-gray-400">{{ academiesInactive }}</span>
      </div>
    </router-link>
    
    <!-- Jobs Posted -->
    <router-link
      to="/jobs"
      class="rounded-2xl border border-gray-200 bg-gradient-to-br from-cyan-50 to-white dark:from-cyan-900/10 dark:to-gray-900/50 p-5 dark:border-gray-800 md:p-6 hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer"
    >
      <div class="flex items-center justify-between mb-3">
        <div
          class="flex items-center justify-center w-14 h-14 bg-cyan-500 rounded-2xl shadow-lg shadow-cyan-500/30"
        >
          <span class="text-3xl">💼</span>
        </div>
        <div class="text-right">
          <p class="text-xs font-medium text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'المنشورات' : 'Publications' }}</p>
          <h3 class="text-3xl font-bold text-gray-800 dark:text-white mt-1">{{ totalPublications }}</h3>
        </div>
      </div>

      <!-- Jobs Section -->
      <div class="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
        <p class="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 text-left"><span>{{ locale === 'ar' ? '💼 الوظائف' : '💼 Jobs' }}</span> | {{ locale === 'ar' ? '📚 الكورسات' : '📚 Courses' }}</p>
        <div class="flex items-center justify-between gap-2 mb-1">
          <div class="flex items-center gap-2">
            <div class="w-2.5 h-2.5 rounded-full bg-success-500 shadow-sm"></div>
            <span class="text-xs text-gray-600 dark:text-gray-400">{{ locale === 'ar' ? 'نشط' : 'Active' }}</span>
          </div>
          <span class="text-sm font-bold text-success-600 dark:text-success-500 text-center">{{ jobsActive }}</span>
          <span class="text-sm font-bold text-success-600 dark:text-success-500 text-center">{{ coursesActive }}</span>
        </div>
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center">
            <div class="w-2.5 h-2.5 rounded-full bg-gray-400 shadow-sm"></div>
            <span class="text-xs text-gray-600 dark:text-gray-400">{{ locale === 'ar' ? 'غير نشط' : 'Inactive' }}</span>
          </div>
          <span class="text-sm font-bold text-gray-600 dark:text-gray-400 text-center">{{ jobsInactive }}</span>
          <span class="text-sm font-bold text-gray-600 dark:text-gray-400 text-center">{{ coursesInactive }}</span>
        </div>
      </div>

    </router-link>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useLocale } from '../../composables/useLocale'

const { locale } = useLocale()

const API_URL = '/dashboard/users/get_users.php'
const STATS_API_URL = '/dashboard/statistics/stats.php'
const SERVICES_STATS_URL = '/services/service_stats.php'

// Job Seekers
const jobSeekersActive = ref(0)
const jobSeekersInactive = ref(0)
const jobSeekersTotal = computed(() => jobSeekersActive.value + jobSeekersInactive.value)

// Companies
const companiesActive = ref(0)
const companiesInactive = ref(0)
const companiesTotal = computed(() => companiesActive.value + companiesInactive.value)

// Academies
const academiesActive = ref(0)
const academiesInactive = ref(0)
const academiesTotal = computed(() => academiesActive.value + academiesInactive.value)

// Statistics
const totalApplications = ref(0)
const activeUsersStats = ref(0)
const inactiveUsersStats = ref(0)

// Jobs
const jobsActive = ref(0)
const jobsInactive = ref(0)
const jobsTotal = computed(() => jobsActive.value + jobsInactive.value)

// Courses
const coursesActive = ref(0)
const coursesInactive = ref(0)
const coursesTotal = computed(() => coursesActive.value + coursesInactive.value)

// Total Publications
const totalPublications = computed(() => jobsTotal.value + coursesTotal.value)

// Services stats
const serviceStats = ref({
  services: { total: 0, active: 0 },
  sub_services: { total: 0, active: 0 },
  offers: { total: 0 },
  bookings: { total: 0, pending: 0 }
})

type Account = {
  account_type?: string | number
  account_status?: string | number
}

type User = {
  account?: Account
}

async function fetchUserCounts() {
  try {
    const res = await fetch(API_URL)
    if (!res.ok) return
    
    const data = await res.json()
    
    if (data.status && Array.isArray(data.data)) {
      const users: User[] = data.data as User[]
      
      // Reset counts
      jobSeekersActive.value = 0
      jobSeekersInactive.value = 0
      companiesActive.value = 0
      companiesInactive.value = 0
      academiesActive.value = 0
      academiesInactive.value = 0
      
      // Count by account type and status
      users.forEach((user: User) => {
        const accountType = String(user.account?.account_type)
        const isActive = String(user.account?.account_status) === '1'
        
        if (accountType === '1') {
          // Job Seekers
          if (isActive) {
            jobSeekersActive.value++
          } else {
            jobSeekersInactive.value++
          }
        } else if (accountType === '2') {
          // Companies
          if (isActive) {
            companiesActive.value++
          } else {
            companiesInactive.value++
          }
        } else if (accountType === '3') {
          // Academies
          if (isActive) {
            academiesActive.value++
          } else {
            academiesInactive.value++
          }
        }
      })
    }
  } catch (error) {
    console.error('Failed to fetch user counts:', error)
  }
}

async function fetchStatistics() {
  try {
    // Fetch Total Applications
    const appRes = await fetch(`${STATS_API_URL}?action=applications_summary`)
    if (appRes.ok) {
      const appData = await appRes.json()
      if (appData.status && appData.data) {
        totalApplications.value = appData.data.total || 0
      }
    } else {
      console.error('Failed to fetch applications summary', appRes.status, appRes.statusText)
    }

    // Fetch Active Users
    const activeRes = await fetch(`${STATS_API_URL}?action=active_users_count`)
    if (activeRes.ok) {
      const activeData = await activeRes.json()
      if (activeData.status && activeData.data) {
        activeUsersStats.value = activeData.data.active_users || 0
      }
    }

    // Fetch Jobs by Status
    const jobsRes = await fetch(`${STATS_API_URL}?action=jobs_posted_count`)
    if (jobsRes.ok) {
      const jobsData = await jobsRes.json()
      if (jobsData.success) {
        // Assuming the API returns active/inactive counts
        jobsActive.value = jobsData.active_count || 0
        jobsInactive.value = jobsData.jobs_posted_count_In || 0
        // If API only returns total, use it for active
        if (jobsData.jobs_posted_count && !jobsData.active_count) {
          jobsActive.value = jobsData.jobs_posted_count || 0
        }
      }
    }

    // Fetch Inactive Users
    const inactiveRes = await fetch(`${STATS_API_URL}?action=inactive_users_list`)
    if (inactiveRes.ok) {
      const inactiveData = await inactiveRes.json()
      if (inactiveData.status && Array.isArray(inactiveData.data)) {
        inactiveUsersStats.value = inactiveData.data.length
      }
    }

    // Fetch Courses by Status
    const coursesRes = await fetch(`${STATS_API_URL}?action=Corses_Total`)
    if (coursesRes.ok) {
      const coursesData = await coursesRes.json()
      
      if (coursesData.success) {
        // Assuming by_status has active and inactive counts
        coursesActive.value = coursesData.total_courses || 0
        coursesInactive.value = coursesData.total_courses_in || 0
      }
    }

    // Fetch Service stats
    const servicesRes = await fetch(SERVICES_STATS_URL)
    if (servicesRes.ok) {
      const servicesData = await servicesRes.json()
      if (servicesData.success && servicesData.data) {
        serviceStats.value = {
          services: {
            total: servicesData.data.services?.total ?? 0,
            active: servicesData.data.services?.active ?? 0
          },
          sub_services: {
            total: servicesData.data.sub_services?.total ?? 0,
            active: servicesData.data.sub_services?.active ?? 0
          },
          offers: {
            total: servicesData.data.offers?.total ?? 0
          },
          bookings: {
            total: servicesData.data.bookings?.total ?? 0,
            pending: servicesData.data.bookings?.pending ?? 0
          }
        }
      }
    }
  } catch (error) {
    console.error('Failed to fetch statistics:', error)
  }
}

onMounted(() => {
  fetchUserCounts()
  fetchStatistics()
})
</script>
