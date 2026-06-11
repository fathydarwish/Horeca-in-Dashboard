<template>
  <div class="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
    <div class="p-4">
      <div class="flex items-center justify-between gap-4 mb-4">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white">{{ t('jobs.title') }}</h3>
        <div class="flex items-center gap-2">
          <input 
            v-model="searchQuery" 
            type="search" 
            :placeholder="t('common.search')" 
            class="px-3 py-1 border rounded bg-white dark:bg-gray-800 text-sm"
          />
          <button 
            @click="fetchJobs()" 
            class="btn btn-sm bg-brand-600 text-white px-3 py-1 rounded hover:bg-brand-700" 
            :disabled="loading"
          >
            {{ t('common.refresh') }}
          </button>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div class="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs text-blue-600 dark:text-blue-400 font-medium">{{ t('jobs.totalJobs') }}</p>
              <h4 class="text-2xl font-bold text-gray-900 dark:text-white mt-1">{{ totalJobs }}</h4>
            </div>
            <div class="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
              <span class="text-xl">💼</span>
            </div>
          </div>
        </div>
        <div class="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 border border-green-200 dark:border-green-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs text-green-600 dark:text-green-400 font-medium">{{ t('jobs.activeJobs') }}</p>
              <h4 class="text-2xl font-bold text-gray-900 dark:text-white mt-1">{{ activeJobs }}</h4>
            </div>
            <div class="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
              <span class="text-xl">✓</span>
            </div>
          </div>
        </div>
        <div class="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 border border-purple-200 dark:border-purple-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs text-purple-600 dark:text-purple-400 font-medium">{{ t('jobs.totalApplications') }}</p>
              <h4 class="text-2xl font-bold text-gray-900 dark:text-white mt-1">{{ totalApplications }}</h4>
            </div>
            <div class="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center">
              <span class="text-xl">📝</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-full overflow-x-auto overflow-y-auto custom-scrollbar" style="max-height: 60vh;">
      <table class="min-w-full">
        <thead class="bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
          <tr class="border-b border-gray-200 dark:border-gray-700">
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('jobs.jobId') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('jobs.jobTitle') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('jobs.location') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('jobs.applications') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('jobs.postedDate') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('jobs.status') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('jobs.actions') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
          <tr v-if="loading" class="bg-white dark:bg-gray-900">
            <td colspan="7" class="p-6 text-center text-gray-600 dark:text-gray-400">
              <div class="flex items-center justify-center gap-2">
                <svg class="animate-spin h-5 w-5 text-brand-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ t('common.loading') }}
              </div>
            </td>
          </tr>
          <tr v-else-if="error" class="bg-white dark:bg-gray-900">
            <td colspan="7" class="p-6 text-center text-red-600 dark:text-red-400">{{ error }}</td>
          </tr>
          <template v-else v-for="job in filteredJobs" :key="job.job_id">
            <tr class="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              <td class="px-4 py-3 text-gray-900 dark:text-gray-100">
                <span class="font-semibold text-brand-600 dark:text-brand-400">#{{ job.job_id }}</span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <div>
                    <p class="font-medium text-gray-900 dark:text-gray-100">{{ job.title }}</p>
                    <button 
                      v-if="job.short_description || job.description"
                      @click="toggleExpanded(job.job_id)"
                      class="text-xs text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-500 mt-1"
                    >
                      {{ isExpanded(job.job_id) ? t('jobs.hideDescription') : t('jobs.showDescription') }}
                    </button>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 text-gray-900 dark:text-gray-100">
                <div class="flex items-center gap-1">
                  <span class="text-gray-500">📍</span>
                  <span>{{ getLocation(job) }}</span>
                </div>
              </td>
              <td class="px-4 py-3 text-center">
                <span class="inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-semibold bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                  {{ job.applicants_count || 0 }}
                </span>
              </td>
              <td class="px-4 py-3 text-gray-900 dark:text-gray-100">{{ formatDate(job.created_at) }}</td>
              <td class="px-4 py-3">
                <span :class="getStatusBadgeClass(job.status)">
                  {{ getStatusLabel(job.status) }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-2">
                  <button 
                    @click="viewJobDetails(job)"
                    class="px-3 py-1 bg-brand-600 text-white text-xs rounded hover:bg-brand-700 transition-colors"
                    :title="t('jobs.viewDetails')"
                  >
                    👁️ {{ t('jobs.view') }}
                  </button>
                  <div class="relative">
                    <button 
                      @click.stop="toggleActionMenu(job.job_id)"
                      class="px-3 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700 transition-colors flex items-center gap-1"
                    >
                      ⚙️ {{ t('jobs.manage') }}
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                      </svg>
                    </button>
                    <div 
                      v-if="isActionMenuOpen(job.job_id)" 
                      @click.stop
                      class="absolute mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20"
                      :style="locale === 'ar' ? 'width: max-content; left: -40px;' : 'width: max-content; right: -40px;'"
                    >
                      <div class="py-1">
                        <button 
                          @click="updateJobStatus(job, '1'); toggleActionMenu(job.job_id)"
                          class="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                          :class="{'bg-green-50 dark:bg-green-900/20': job.status === '1' || job.status === 'active'}"
                        >
                          <span>✓</span>
                          <span>{{ t('jobs.statusActive') }}</span>
                        </button>
                        <button 
                          @click="updateJobStatus(job, '2'); toggleActionMenu(job.job_id)"
                          class="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                          :class="{'bg-yellow-50 dark:bg-yellow-900/20': job.status === '2' || job.status === 'inactive'}"
                        >
                          <span>⎸</span>
                          <span>{{ t('jobs.statusInactive') }}</span>
                        </button>
                        <button 
                          @click="updateJobStatus(job, '4'); toggleActionMenu(job.job_id)"
                          class="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                          :class="{'bg-blue-50 dark:bg-blue-900/20': job.status === '4' || job.status === 'pending'}"
                        >
                          <span>⧖</span>
                          <span>{{ t('jobs.statusPending') }}</span>
                        </button>
                        <button 
                          @click="updateJobStatus(job, '0'); toggleActionMenu(job.job_id)"
                          class="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                          :class="{'bg-gray-50 dark:bg-gray-900/20': job.status === '0' || job.status === 'blocked'}"
                        >
                          <span>🚫</span>
                          <span>{{ t('jobs.statusBlocked') }}</span>
                        </button>
                        <button 
                          @click="updateJobStatus(job, '3'); toggleActionMenu(job.job_id)"
                          class="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                          :class="{'bg-red-50 dark:bg-red-900/20': job.status === '3' || job.status === 'closed'}"
                        >
                          <span>✕</span>
                          <span>{{ t('jobs.statusClosed') }}</span>
                        </button>
                        <div class="border-t border-gray-200 dark:border-gray-700 my-1"></div>
                        <button 
                          @click="deleteJob(job); toggleActionMenu(job.job_id)"
                          class="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                        >
                          <span>🗑️</span>
                          <span>{{ t('jobs.delete') }}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
            <!-- Expanded Description Row -->
            <tr v-if="isExpanded(job.job_id)" class="bg-gray-50 dark:bg-gray-800/50">
              <td colspan="7" class="px-4 py-4">
                <div class="bg-white dark:bg-gray-900 rounded-lg p-4 border-l-4 border-brand-500">
                  <h4 class="text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <span class="text-brand-600 dark:text-brand-400">📄</span>
                    {{ t('jobs.jobDescription') }}
                  </h4>
                  <p class="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{{ job.short_description || job.description }}</p>
                  <div class="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span class="text-gray-500 dark:text-gray-400">{{ t('jobs.creatorId') }}</span>
                      <span class="ml-2 text-gray-900 dark:text-gray-100 font-medium">#{{ job.creator_id }}</span>
                    </div>
                    <div>
                      <span class="text-gray-500 dark:text-gray-400">{{ t('jobs.applicationsCount') }}</span>
                      <span class="ml-2 text-purple-600 dark:text-purple-400 font-bold">{{ job.applicants_count || 0 }}</span>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </template>
          <tr v-if="!loading && !error && filteredJobs.length === 0" class="bg-white dark:bg-gray-900">
            <td colspan="7" class="p-6 text-center text-gray-600 dark:text-gray-400">
              {{ t('jobs.noJobs') }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="!loading && filteredJobs.length > 0" class="p-4 border-t border-gray-200 dark:border-gray-700 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="text-sm text-gray-600 dark:text-gray-400">
        {{ t('jobs.showing') }} {{ filteredJobs.length }} {{ t('jobs.of') }} {{ totalJobs }} {{ t('jobs.job') }}
      </div>
      <div class="flex items-center gap-2">
        <button 
          @click="prevPage" 
          :disabled="currentPage === 1"
          class="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {{ locale === 'ar' ? 'السابق' : 'Previous' }}
        </button>
        <span class="text-sm text-gray-600 dark:text-gray-400">
          {{ locale === 'ar' ? 'الصفحة' : 'Page' }} {{ currentPage }} / {{ totalPages }}
        </span>
        <button 
          @click="nextPage" 
          :disabled="currentPage >= totalPages"
          class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {{ locale === 'ar' ? 'التالي' : 'Next' }}
        </button>
      </div>
    </div>

    <!-- Job Details Modal -->
    <div 
      v-if="showDetailsModal && selectedJob"
      class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      @click.self="showDetailsModal = false"
    >
      <div style="scrollbar-width: none;width: 60% !important;margin-inline-start: 25%;margin-top: 5%;height: 84vh;"
        class="bg-white dark:bg-gray-900 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        @click.stop
      >
        <!-- Modal Header -->
        <div class="sticky top-0 bg-gradient-to-r from-brand-600 to-brand-700 text-white px-6 py-4 flex items-center justify-between z-10">
          <div class="flex items-center gap-3">
            <span class="text-3xl">💼</span>
            <div>
              <h2 class="text-xl font-bold">{{ selectedJob.title }}</h2>
              <p class="text-sm opacity-90">{{ t('jobs.jobId') }}: #{{ selectedJob.job_id }}</p>
            </div>
          </div>
          <button 
            @click="showDetailsModal = false"
            class="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-6 space-y-6">
          <!-- Job Information Card -->
          <div class="bg-gray-50 dark:bg-gray-800 rounded-lg p-5 border border-gray-200 dark:border-gray-700">
            <h3 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
              <span>📄</span>
              <span>{{ locale === 'ar' ? 'معلومات الوظيفة' : 'Job Information' }}</span>
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="flex items-start gap-3">
                <span class="text-2xl">📍</span>
                <div>
                  <p class="text-sm text-gray-500 dark:text-gray-400">{{ t('jobs.location') }}</p>
                  <p class="font-medium text-gray-900 dark:text-white">{{ getLocation(selectedJob) }}</p>
                </div>
              </div>
              <div class="flex items-start gap-3">
                <span class="text-2xl">📅</span>
                <div>
                  <p class="text-sm text-gray-500 dark:text-gray-400">{{ t('jobs.postedDate') }}</p>
                  <p class="font-medium text-gray-900 dark:text-white">{{ formatDate(selectedJob.created_at) }}</p>
                </div>
              </div>
              <div class="flex items-start gap-3">
                <span class="text-2xl">📊</span>
                <div>
                  <p class="text-sm text-gray-500 dark:text-gray-400">{{ t('jobs.status') }}</p>
                  <span :class="getStatusBadgeClass(selectedJob.status)">{{ getStatusLabel(selectedJob.status) }}</span>
                </div>
              </div>
              <div class="flex items-start gap-3">
                <span class="text-2xl">📝</span>
                <div>
                  <p class="text-sm text-gray-500 dark:text-gray-400">{{ t('jobs.applications') }}</p>
                  <p class="font-medium text-purple-600 dark:text-purple-400 text-lg">{{ selectedJob.applicants_count || 0 }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Job Description -->
          <div class="bg-white dark:bg-gray-800 rounded-lg p-5 border border-gray-200 dark:border-gray-700">
            <h3 class="text-lg font-semibold mb-3 text-gray-900 dark:text-white flex items-center gap-2">
              <span>📝</span>
              <span>{{ t('jobs.jobDescription') }}</span>
            </h3>
            <p class="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{{ selectedJob.short_description || selectedJob.description || (locale === 'ar' ? 'لا يوجد وصف' : 'No description') }}</p>
          </div>

          <!-- Creator Information Card -->
          <div class="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-5 border border-blue-200 dark:border-blue-800">
            <h3 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
              <span>👤</span>
              <span>{{ locale === 'ar' ? 'معلومات المنشئ' : 'Creator Information' }}</span>
            </h3>
            
            <div v-if="loadingCreator" class="flex items-center justify-center py-8">
              <svg class="animate-spin h-8 w-8 text-brand-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            
            <div v-else-if="creatorDetails" class="space-y-4">
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-2xl font-bold">
                  {{ creatorDetails.name?.charAt(0).toUpperCase() || '👤' }}
                </div>
                <div class="flex-1">
                  <h4 class="font-bold text-lg text-gray-900 dark:text-white">{{ creatorDetails.first_name + ' ' + creatorDetails.last_name }}</h4>
                  <p class="text-sm text-gray-600 dark:text-gray-400">
                    {{ locale === 'ar' ? 'رقم المستخدم' : 'User ID' }}: #{{ creatorDetails.user_id }}
                  </p>
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-blue-200 dark:border-blue-800">
                <div class="flex items-center gap-3">
                  <span class="text-xl">✉️</span>
                  <div>
                    <p class="text-xs text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'البريد الإلكتروني' : 'Email' }}</p>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">{{ creatorDetails.email || (locale === 'ar' ? 'غير متوفر' : 'N/A') }}</p>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <span class="text-xl">📞</span>
                  <div>
                    <p class="text-xs text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'رقم الهاتف' : 'Phone' }}</p>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">
                      {{ 
                        creatorDetails.phone && typeof creatorDetails.phone === 'object' && 'number' in creatorDetails.phone
                          ? ((creatorDetails.phone.code || '') + (creatorDetails.phone.number || '')) 
                          : (locale === 'ar' ? 'غير متوفر' : 'N/A') 
                      }}
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-3" v-if="creatorDetails.account_type">
                  <span class="text-xl">🏷️</span>
                  <div>
                    <p class="text-xs text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'نوع الحساب' : 'Account Type' }}</p>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">{{ creatorDetails.account_type }}</p>
                  </div>
                </div>
                <div class="flex items-center gap-3" v-if="creatorDetails.country">
                  <span class="text-xl">🌍</span>
                  <div>
                    <p class="text-xs text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'الدولة' : 'Country' }}</p>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">{{ locale === 'ar' ? creatorDetails.country_ar : creatorDetails.country_en }}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div v-else class="text-center py-8 text-gray-500 dark:text-gray-400">
              <p>😕 {{ locale === 'ar' ? 'لم يتم العثور على معلومات المنشئ' : 'Creator information not found' }}</p>
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="sticky bottom-0 bg-gray-50 dark:bg-gray-800 px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
          <button 
            @click="showDetailsModal = false"
            class="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
          >
            {{ locale === 'ar' ? 'إغلاق' : 'Close' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { useTranslation } from '@/composables/useTranslation'
import { useAdminSession } from '@/composables/useAdminSession'
import { NotificationService } from '@/utils/notificationService'

interface Job {
  job_id: number
  creator_id: number
  title: string
  description: string
  status: string
  created_at: string
  country_id?: number
  city_id?: number
  country_en?: string
  country_ar?: string
  city_en?: string
  city_ar?: string
  short_description?: string
  applicants_count: number | string
}

interface Creator {
  user_id: number
  name: string
  email?: string
  phone?: { iso?: string; code?: string; number?: string } | string
  account_type?: string
  country_en?: string
  country_ar?: string
  [key: string]: unknown
}

const { locale } = useLocale()
const { t } = useTranslation()
const { adminSession } = useAdminSession()

const jobs = ref<Job[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')
const expandedRows = ref<Set<number>>(new Set())
const actionMenuOpen = ref<Set<number>>(new Set())
const showDetailsModal = ref(false)
const selectedJob = ref<Job | null>(null)
const creatorDetails = ref<Creator | null>(null)
const loadingCreator = ref(false)
const currentPage = ref(1)
const totalJobsCount = ref(0)
const totalPages = ref(1)
const activeJobsCount = ref(0)
const totalApplicationsCount = ref(0)

const API_URL = 'https://data.horeca-in.com/dashboard/jobs/list.php'
const MANAGE_API_URL = 'https://data.horeca-in.com/dashboard/jobs/manage.php'
const USERS_API_URL = 'https://data.horeca-in.com/dashboard/users/get_users.php'

const totalJobs = computed(() => Number(totalJobsCount.value ?? 0))
const activeJobs = computed(() => Number(activeJobsCount.value ?? 0))
const totalApplications = computed(() => Number(totalApplicationsCount.value ?? 0))

const filteredJobs = computed(() => {
  if (!searchQuery.value) return jobs.value
  
  const query = searchQuery.value.toLowerCase()
  return jobs.value.filter(job => {
    const description = String(job.short_description || job.description || '')
    return job.title?.toLowerCase().includes(query) ||
           description.toLowerCase().includes(query) ||
           job.job_id?.toString().includes(query) ||
           getLocation(job).toLowerCase().includes(query)
  })
})

function toggleExpanded(jobId: number) {
  if (expandedRows.value.has(jobId)) {
    expandedRows.value.delete(jobId)
  } else {
    expandedRows.value.add(jobId)
  }
}

function isExpanded(jobId: number): boolean {
  return expandedRows.value.has(jobId)
}

function toggleActionMenu(jobId: number) {
  if (actionMenuOpen.value.has(jobId)) {
    actionMenuOpen.value.delete(jobId)
  } else {
    // Close all other menus
    actionMenuOpen.value.clear()
    actionMenuOpen.value.add(jobId)
  }
}

function isActionMenuOpen(jobId: number): boolean {
  return actionMenuOpen.value.has(jobId)
}

function getLocation(job: Job): string {
  const country = locale.value === 'ar' ? job.country_ar : job.country_en
  const city = locale.value === 'ar' ? job.city_ar : job.city_en
  
  if (country && city) {
    return `${country} - ${city}`
  } else if (country) {
    return country
  } else if (city) {
    return city
  }
  return t('jobs.notSpecified')
}

function formatDate(dateString: string): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

function getStatusLabel(status: string | number): string {
  const statusStr = String(status)
  const statusLabels: Record<string, string> = {
    '0': `🚫 ${t('jobs.statusBlocked')}`,
    '1': `✓ ${t('jobs.statusActive')}`,
    '2': `⎸ ${t('jobs.statusInactive')}`,
    '3': `✕ ${t('jobs.statusClosed')}`,
    '4': `⧖ ${t('jobs.statusPending')}`,
    'active': `✓ ${t('jobs.statusActive')}`,
    'inactive': `⎸ ${t('jobs.statusInactive')}`,
    'closed': `✕ ${t('jobs.statusClosed')}`,
    'pending': `⧖ ${t('jobs.statusPending')}`,
    'blocked': `🚫 ${t('jobs.statusBlocked')}`
  }
  
  return statusLabels[statusStr] || statusStr
}

function getStatusBadgeClass(status: string | number): string {
  const baseClasses = 'px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 shadow-sm'
  const statusStr = String(status)
  
  const statusClasses: Record<string, string> = {
    '0': 'bg-gray-100 text-gray-800 dark:bg-gray-900/40 dark:text-gray-300 border border-gray-200 dark:border-gray-800',
    '1': 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 border border-green-200 dark:border-green-800',
    '2': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800',
    '3': 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-800',
    '4': 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800',
    'active': 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 border border-green-200 dark:border-green-800',
    'inactive': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800',
    'closed': 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-800',
    'pending': 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800',
    'blocked': 'bg-gray-100 text-gray-800 dark:bg-gray-900/40 dark:text-gray-300 border border-gray-200 dark:border-gray-800'
  }
  
  return `${baseClasses} ${statusClasses[statusStr] || statusClasses['4']}`
}

async function viewJobDetails(job: Job) {
  selectedJob.value = job
  showDetailsModal.value = true
  creatorDetails.value = null
  loadingCreator.value = true
  
  try {
    // Fetch users with account_type filter to get companies
    const response = await fetch(`${USERS_API_URL}?account_type=company`)
    const data = await response.json()
    
    console.log('📊 API Response:', data)
    console.log('🔍 Looking for creator_id:', job.creator_id)
    
    if (data.data && Array.isArray(data.data)) {
      console.log('👥 Total users received:', data.data.length)
      
      // Filter to find matching users (convert to numbers for comparison)
      const matchingUsers = data.data.filter((user: Creator) => {
        const matches = Number(user.user_id) === Number(job.creator_id)
        if (matches) {
          console.log('✅ Match found:', user)
        }
        return matches
      })
      
      if (matchingUsers.length > 0) {
        creatorDetails.value = matchingUsers[0]
        console.log('✅ Creator assigned:', matchingUsers[0])
      } else {
        console.warn(`⚠️ No creator found with user_id matching ${job.creator_id}`)
        console.log('Available user_ids:', data.data.map((u: Creator) => u.user_id))
      }
    } else {
      console.error('❌ Invalid data structure:', data)
    }
  } catch (e) {
    console.error('❌ Error fetching creator details:', e)
  } finally {
    loadingCreator.value = false
  }
}

async function updateJobStatus(job: Job, newStatus: string) {
  const previousStatus = job.status
  
  try {
    // Optimistic update
    job.status = newStatus
    
    const formData = new FormData()
    formData.append('action', 'update')
    formData.append('job_id', job.job_id.toString())
    formData.append('status', newStatus)
    
    const response = await fetch(MANAGE_API_URL, {
      method: 'POST',
      body: formData
    })
    
    const data = await response.json()
    
    if (!data.success) {
      throw new Error(data.error || 'Failed to update status')
    }
    
    // Send notification to creator
    try {
      const adminId = adminSession.value.admin_id || 1; // Default to 1 if no ID
      let action: 'approved' | 'rejected' | 'blocked' | 'inactive' = 'inactive'
      
      if (newStatus === '1' || newStatus === 'active') action = 'approved'
      else if (newStatus === '0' || newStatus === 'blocked') action = 'blocked'
      
      await NotificationService.sendJobNotification({
        adminId,
        creatorId: job.creator_id,
        jobId: job.job_id,
        action,
        jobTitle: job.title
      })
    } catch (notifErr) {
      console.error('Failed to send notification:', notifErr)
      // We don't revert status update if only notification fails, but we log it
    }
    
    console.log(`✅ Updated job ${job.job_id} status to ${newStatus}`)
  } catch (e) {
    // Revert on error
    job.status = previousStatus
    const err = e as Error
    console.error('Error updating status:', err)
    alert(`${t('common.error')}: ${err.message}`)
  }
}

async function deleteJob(job: Job) {
  const confirmMessage = locale.value === 'ar' 
    ? `هل أنت متأكد من حذف الوظيفة "${job.title}"؟\nهذا الإجراء لا يمكن التراجع عنه.`
    : `Are you sure you want to delete "${job.title}"?\nThis action cannot be undone.`
  
  if (!confirm(confirmMessage)) return
  
  try {
    const response = await fetch(`${MANAGE_API_URL}?action=delete&job_id=${job.job_id}`, {
      method: 'GET'
    })
    
    const data = await response.json()
    
    if (!data.success) {
      throw new Error(data.error || 'Failed to delete job')
    }
    
    // Remove from local array
    jobs.value = jobs.value.filter(j => j.job_id !== job.job_id)
    console.log(`✅ Deleted job ${job.job_id}`)
    
    const successMessage = locale.value === 'ar' ? 'تم حذف الوظيفة بنجاح' : 'Job deleted successfully'
    alert(successMessage)
  } catch (e) {
    const err = e as Error
    console.error('Error deleting job:', err)
    alert(`${t('common.error')}: ${err.message}`)
  }
}

async function fetchJobs() {
  loading.value = true
  error.value = null
  
  try {
    const url = `${API_URL}?page=${currentPage.value}`
    const response = await fetch(url)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    
    if (data.success && Array.isArray(data.data)) {
      // Update statistics from API
      if (data.statistics) {
        totalJobsCount.value = Number(data.statistics.total_jobs ?? 0)
        activeJobsCount.value = Number(data.statistics.active_jobs ?? 0)
        totalApplicationsCount.value = Number(data.statistics.total_applications ?? 0)
      }
      
      // Update pagination info
      if (data.pagination) {
        totalPages.value = Number(data.pagination.total_pages ?? 1)
        currentPage.value = Number(data.pagination.current_page ?? currentPage.value)
      }

      jobs.value = data.data
      console.log(`✅ Loaded ${data.data.length} jobs (page ${currentPage.value} of ${totalPages.value})`)
    } else {
      throw new Error(data.error || 'Failed to load jobs')
    }
  } catch (e) {
    const err = e as Error
    error.value = err?.message || 'Failed to fetch jobs'
    console.error('Error fetching jobs:', err)
  } finally {
    loading.value = false
  }
}

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value || page === currentPage.value) return
  currentPage.value = page
  fetchJobs()
}

function prevPage() {
  goToPage(currentPage.value - 1)
}

function nextPage() {
  goToPage(currentPage.value + 1)
}

// Close action menu when clicking outside
onMounted(() => {
  fetchJobs()
  
  // Add click listener to close menus
  const handleClickOutside = (e: MouseEvent) => {
    const target = e.target as HTMLElement
    if (!target.closest('.relative') || target.closest('button')) {
      // Small delay to allow button click to register first
      setTimeout(() => {
        const clickedButton = target.closest('button')
        if (!clickedButton || !clickedButton.textContent?.includes(t('jobs.manage'))) {
          actionMenuOpen.value.clear()
        }
      }, 10)
    }
  }
  
  document.addEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #475569;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #64748b;
}
</style>
