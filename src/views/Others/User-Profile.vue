<template>
  <admin-layout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />

    <div class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
      <h3 class="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-7">{{ currentPageTitle }}</h3>

      <!-- User Details from query -->
      <div v-if="userData" class="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div class="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <label class="block text-sm font-medium text-gray-600 dark:text-gray-400">{{ t('table.id') }}</label>
          <p class="mt-1 text-gray-800 dark:text-white">{{ userData.user_id }}</p>
        </div>
        <div class="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <label class="block text-sm font-medium text-gray-600 dark:text-gray-400">{{ t('table.name') }}</label>
          <p class="mt-1 text-gray-800 dark:text-white">{{ userData.first_name }} {{ userData.last_name }}</p>
        </div>
        <div class="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <label class="block text-sm font-medium text-gray-600 dark:text-gray-400">{{ t('table.email') }}</label>
          <p class="mt-1 text-gray-800 dark:text-white">{{ userData.email || '-' }}</p>
        </div>
        <div class="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <label class="block text-sm font-medium text-gray-600 dark:text-gray-400">{{ t('table.accountType') }}</label>
          <p class="mt-1 text-gray-800 dark:text-white">{{ displayRole(userData) }}</p>
        </div>
        <div class="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <label class="block text-sm font-medium text-gray-600 dark:text-gray-400">{{ t('table.phone') }}</label>
          <p class="mt-1 text-gray-800 dark:text-white">{{ getPhoneDisplay() }}</p>
        </div>
        <div class="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <label class="block text-sm font-medium text-gray-600 dark:text-gray-400">{{ t('table.country') }}</label>
          <p class="mt-1 text-gray-800 dark:text-white">{{ userData.iso || userData.country || '-' }}</p>
        </div>
        <div class="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <label class="block text-sm font-medium text-gray-600 dark:text-gray-400">{{ t('table.createdAt') }}</label>
          <p class="mt-1 text-gray-800 dark:text-white">{{ userData.created_at || '-' }}</p>
        </div>
        <div class="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <label class="block text-sm font-medium text-gray-600 dark:text-gray-400">{{ t('common.status.active') }}</label>
          <p class="mt-1 text-gray-800 dark:text-white">{{ userData.provider }}</p>
        </div>
      </div>

      <div v-if="!userData" class="text-center text-gray-500">{{ t('common.noData') }}</div>

      <!-- Back button -->
      <div class="mt-6">
        <RouterLink to="-1" class="inline-block rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700">
          ← {{ t('common.cancel') }}
        </RouterLink>
      </div>
    </div>
  </admin-layout>
</template>

<script setup lang="ts">
import AdminLayout from '../../components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useLocale } from '../../composables/useLocale'
import { useTranslation } from '../../composables/useTranslation'

interface UserData {
  user_id?: string
  first_name?: string
  last_name?: string
  email?: string
  provider?: string | number
  account_type?: string
  type_en?: string | null
  type_ar?: string | null
  phone?: string
  phone2?: string
  iso?: string
  code?: string
  number?: string
  country?: string
  city?: string
  created_at?: string
}

const route = useRoute()
const { locale } = useLocale()
const { t } = useTranslation()
const currentPageTitle = ref('User Profile')
const userData = ref<UserData | null>(null)

function getPhoneDisplay(): string {
  if (userData.value?.code && userData.value?.number) {
    return `${userData.value.code}${userData.value.number}`
  }
  if (userData.value?.phone) return userData.value.phone
  return '-'
}

function displayRole(user: UserData): string {
  if (user.type_ar && locale.value === 'ar') return user.type_ar
  if (user.type_en) return user.type_en
  if (user.account_type === '1') return t('table.individual')
  if (user.account_type === '2') return t('table.business')
  return t('table.unknown')
}

onMounted(() => {
  try {
    const data = route.query.data
    if (typeof data === 'string') {
      // decode from base64
      const decoded = atob(data)
      userData.value = JSON.parse(decoded) as UserData
      if (userData.value?.first_name) {
        currentPageTitle.value = `${userData.value.first_name} ${userData.value.last_name || ''}`
      }
    }
  } catch (e) {
    console.error('Failed to parse user data', e)
  }
})
</script>
