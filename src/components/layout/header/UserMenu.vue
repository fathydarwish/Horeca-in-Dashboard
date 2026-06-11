<template>
  <div class="relative" ref="dropdownRef">
    <button
      class="flex items-center text-gray-700 dark:text-gray-400"
      @click.prevent="toggleDropdown"
    >
      <span class="mr-3 overflow-hidden rounded-full h-11 w-11">
        <img src="/images/user/owner.jpg" alt="User" />
      </span>

      <span class="block mr-1 font-medium text-theme-sm">{{ displayName }}</span>

    </button>

    <!-- Dropdown Start -->
    <div
      v-if="dropdownOpen"
      class="absolute end-0 mt-[17px] flex w-[260px] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark"
    >
      <div>
        <span class="block font-medium text-gray-700 text-theme-sm dark:text-gray-400">
          {{ displayName }}
        </span>
        <span class="mt-0.5 block text-theme-xs text-gray-500 dark:text-gray-400">
          <span class="font-semibold">{{ t('header.userMenu.signedInAs') }}</span>
          <br />
          {{ email || t('common.empty') }}
        </span>
      </div>

      <ul class="flex flex-col gap-1 pt-4 pb-3 border-b border-gray-200 dark:border-gray-800">
        <li v-for="item in menuItems" :key="item.href">
          <router-link
            :to="item.href"
            class="flex items-center gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
          >
            <component
              :is="item.icon"
              class="text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-300"
            />
            {{ item.text }}
          </router-link>
        </li>
      </ul>
      <button
        @click="signOut"
        class="flex items-center gap-3 px-3 py-2 mt-3 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
      >
        <LogoutIcon
          class="text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-300"
        />
        {{ t('header.userMenu.signOut') }}
      </button>
    </div>
    <!-- Dropdown End -->
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useTranslation } from '@/composables/useTranslation'
import { clearAuthToken } from '@/utils/auth'
import { LogoutIcon, SettingsIcon, InfoCircleIcon } from '@/icons'

const dropdownOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)

const { t } = useTranslation()
const router = useRouter()

const SESSION_STORAGE_KEY = 'foodInnAdminSession'

const adminSession = ref({
  displayName: '',
  first_name: '',
  last_name: '',
  email: '',
})

const hydrateAdminSession = () => {
  if (typeof window === 'undefined') {
    return
  }

  try {
    const storedSession = window.localStorage.getItem(SESSION_STORAGE_KEY)
    if (storedSession) {
      const parsedSession = JSON.parse(storedSession)
      adminSession.value.displayName = parsedSession.displayName ?? ''
      adminSession.value.first_name = parsedSession.first_name ?? ''
      adminSession.value.last_name = parsedSession.last_name ?? ''
      adminSession.value.email = parsedSession.email ?? ''
    }
  } catch {
    adminSession.value.displayName = ''
    adminSession.value.first_name = ''
    adminSession.value.last_name = ''
    adminSession.value.email = ''
  }
}

const email = computed(() => adminSession.value.email)
const firstName = computed(() => adminSession.value.first_name)
const lastName = computed(() => adminSession.value.last_name)
const displayName = computed(() => `${firstName.value} ${lastName.value}`.trim())

onMounted(() => {
  hydrateAdminSession()
  document.addEventListener('click', handleClickOutside)
})
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(SESSION_STORAGE_KEY)
  }

const menuItems = computed(() => [
  { href: '/chat', icon: SettingsIcon, text: t('header.userMenu.accountSettings') },
  { href: '/profile', icon: InfoCircleIcon, text: t('header.userMenu.support') },
])

const toggleDropdown = () => {
  dropdownOpen.value = !dropdownOpen.value
}

const closeDropdown = () => {
  dropdownOpen.value = false
}

const clearAdminSession = () => {
  adminSession.value.first_name = ''
  adminSession.value.last_name = ''
  adminSession.value.displayName = ''
  adminSession.value.email = ''
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(SESSION_STORAGE_KEY)
  }
}

const signOut = () => {
  clearAuthToken()
  clearAdminSession()
  closeDropdown()
  router.push('/admin-login')
}

const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as Node | null
  if (dropdownRef.value && target && !dropdownRef.value.contains(target)) {
    closeDropdown()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
