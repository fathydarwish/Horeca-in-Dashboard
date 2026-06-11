<template>
  <AdminLayout>
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ t('admins.title') }}</h1>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">{{ t('admins.subtitle') }}</p>
        </div>
        <div class="flex gap-3">
          <!-- <button @click="goToRoleManager" type="button"
            class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
            {{ t('admins.manageRoles') }}
          </button> -->
          <button @click="openCreateModal"
            class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors flex items-center gap-2">
            <span class="text-xl">➕</span>
            {{ t('admins.createNew') }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          class="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-5 border border-purple-200 dark:border-purple-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-purple-600 dark:text-purple-400 font-medium">{{ t('admins.totalAdmins') }}</p>
              <h3 class="text-3xl font-bold text-gray-900 dark:text-white mt-1">{{ admins.length }}</h3>
            </div>
            <div class="w-12 h-12 rounded-full bg-purple-500 flex items-center justify-center">
              <span class="text-2xl">👥</span>
            </div>
          </div>
        </div>

        <div
          class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-5 border border-blue-200 dark:border-blue-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-blue-600 dark:text-blue-400 font-medium">{{ t('admins.superAdmins') }}</p>
              <h3 class="text-3xl font-bold text-gray-900 dark:text-white mt-1">{{ superAdminsCount }}</h3>
            </div>
            <div class="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center">
              <span class="text-2xl">⭐</span>
            </div>
          </div>
        </div>

        <div
          class="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-green-600 dark:text-green-400 font-medium">{{ t('admins.regularAdmins') }}</p>
              <h3 class="text-3xl font-bold text-gray-900 dark:text-white mt-1">{{ regularAdminsCount }}</h3>
            </div>
            <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
              <span class="text-2xl">👤</span>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div class="p-4 border-b border-gray-200 dark:border-gray-800">
          <input v-model="searchQuery" type="search" :placeholder="t('common.search')"
            class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent" />
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead class="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th
                  class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {{ t('admins.adminId') }}
                </th>
                <th
                  class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {{ t('admins.username') }}
                </th>
                <th
                  class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {{ t('admins.name') }}
                </th>
                <th
                  class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {{ t('admins.email') }}
                </th>
                <th
                  class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {{ t('admins.type') }}
                </th>
                <th
                  class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {{ t('admins.createdAt') }}
                </th>
                <th
                  class="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {{ t('common.actions') }}
                </th>
              </tr>
            </thead>
            <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
              <tr v-if="loading">
                <td colspan="7" class="px-6 py-8 text-center">
                  <div class="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400">
                    <svg class="animate-spin h-5 w-5 text-brand-600" xmlns="http://www.w3.org/2000/svg" fill="none"
                      viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                      </path>
                    </svg>
                    {{ t('common.loading') }}
                  </div>
                </td>
              </tr>
              <tr v-else-if="error">
                <td colspan="7" class="px-6 py-8 text-center text-red-600 dark:text-red-400">
                  {{ error }}
                </td>
              </tr>
              <tr v-else-if="filteredAdmins.length === 0">
                <td colspan="7" class="px-6 py-8 text-center text-gray-600 dark:text-gray-400">
                  {{ t('admins.noAdmins') }}
                </td>
              </tr>
              <tr v-else v-for="admin in filteredAdmins" :key="admin.admin_id"
                class="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="text-sm font-semibold text-brand-600 dark:text-brand-400">#{{ admin.admin_id }}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="text-sm font-medium text-gray-900 dark:text-white">{{ admin.username }}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="text-sm text-gray-900 dark:text-white">{{ admin.first_name + ' ' + admin.last_name || '-'
                    }}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="text-sm text-gray-600 dark:text-gray-400">{{ admin.email || '-' }}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span v-if="admin.is_super == 1"
                    class="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/40 dark:to-orange-900/40 text-orange-800 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
                    ⭐ {{ t('admins.superAdmin') }}
                  </span>
                  <span v-else
                    class="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
                    👤 {{ t('admins.regularAdmin') }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                  {{ formatDate(admin.created_at) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                  <div class="flex gap-2">
                    <button @click="viewAdmin(admin)"
                      class="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                      {{ t('common.view') }}
                    </button>
                    <button @click="openEditModal(admin)"
                      class="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors">
                      {{ t('common.edit') }}
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="showCreateModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 mt-15"
        @click.self="closeCreateModal">
        <div class="bg-white dark:bg-gray-900 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          style="scrollbar-width: none;">
          <div
            class="sticky top-0 bg-gradient-to-r from-brand-600 to-brand-700 text-white px-6 py-4 flex items-center justify-between z-10">
            <div class="flex items-center gap-3">
              <span class="text-3xl">➕</span>
              <h2 class="text-xl font-bold">{{ t('admins.createNew') }}</h2>
            </div>
            <button @click="closeCreateModal" class="text-white hover:bg-white/20 rounded-full p-2 transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <form @submit.prevent="createAdmin" class="p-6 space-y-4">
            <div v-if="createError"
              class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg">
              {{ createError }}
            </div>

            <div class="row grid grid-cols-6 gap-4">
              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('admins.username') }} <span class="text-red-500">*</span>
                </label>
                <input v-model="newAdmin.username" type="text" required
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  :placeholder="t('admins.usernamePlaceholder')" />
              </div>

              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('admins.password') }} <span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <input v-model="newAdmin.password" :type="showCreatePassword ? 'text' : 'password'" required minlength="6"
                    class="w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                    :placeholder="t('admins.passwordPlaceholder')" />
                  <button type="button" @click="showCreatePassword = !showCreatePassword"
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                    <svg v-if="!showCreatePassword" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                    </svg>
                    <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
                    </svg>
                  </button>
                </div>
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ t('admins.passwordHint') }}</p>
              </div>
            </div>

            <div class="row grid grid-cols-6 gap-4">
              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('admins.first_name') }} <span class="text-red-500">*</span>
                </label>
                <input v-model="newAdmin.first_name" type="text" required
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  :placeholder="t('admins.first_namePlaceholder')" />
              </div>

              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('admins.last_name') }} <span class="text-red-500">*</span>
                </label>
                <input v-model="newAdmin.last_name" type="text" required
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  :placeholder="t('admins.last_namePlaceholder')" />
              </div>
            </div>
            <div class="row grid grid-cols-6 gap-4">
              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('admins.email') }}
                </label>
                <input v-model="newAdmin.email" type="email"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  :placeholder="t('admins.emailPlaceholder')" />
              </div>

              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('jobs.status') }}
                </label>
                <select v-model.number="newAdmin.status"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent">
                  <option :value="1">{{ t('common.status.active') }}</option>
                  <option :value="0">{{ t('common.status.inactive') }}</option>
                </select>
              </div>
            </div>
            <div
              class="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
              <label class="flex items-center gap-3 cursor-pointer">
                <input v-model="newAdmin.is_super" type="checkbox"
                  class="h-5 w-5 rounded border-gray-300 dark:border-gray-600 text-yellow-500 focus:ring-yellow-400" />
                <span class="text-sm text-gray-700 dark:text-gray-200">{{ t('admins.superAdmin') }}</span>
              </label>
            </div>

            <div class="flex justify-end gap-3">
              <button type="button" @click="closeCreateModal"
                class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200">
                {{ t('common.cancel') }}
              </button>
              <button type="submit" :disabled="creating"
                class="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors flex items-center gap-2">
                <span v-if="creating" class="loader"></span>
                {{ t('common.save') }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- View Modal - Remove Password Change Form -->
      <div v-if="showViewModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
        @click.self="closeViewModal">
        <div class="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-lg">
          <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <h3 class="text-lg font-semibold">{{ t('admins.viewAdmin') }}</h3>
            <button @click="closeViewModal" class="text-gray-600 dark:text-gray-300 hover:text-gray-900">
              ✕
            </button>
          </div>
          <div class="px-6 py-5 space-y-3">
            <p class="text-sm text-gray-600 dark:text-gray-400">{{ t('admins.adminId') }}: <strong
                class="text-gray-900 dark:text-white">#{{ selectedAdmin?.admin_id }}</strong></p>
            <p class="text-sm text-gray-600 dark:text-gray-400">{{ t('admins.username') }}: <strong
                class="text-gray-900 dark:text-white">{{ selectedAdmin?.username }}</strong></p>
            <p class="text-sm text-gray-600 dark:text-gray-400">{{ t('admins.name') }}: <strong
                class="text-gray-900 dark:text-white">{{ selectedAdmin?.first_name }} {{ selectedAdmin?.last_name }}</strong></p>
            <p class="text-sm text-gray-600 dark:text-gray-400">{{ t('admins.email') }}: <strong
                class="text-gray-900 dark:text-white">{{ selectedAdmin?.email || '-' }}</strong></p>
            <p class="text-sm text-gray-600 dark:text-gray-400">{{ t('admins.type') }}: <strong
                class="text-gray-900 dark:text-white">{{ selectedAdmin?.is_super ? t('admins.superAdmin') :
                  t('admins.regularAdmin') }}</strong></p>
            <p class="text-sm text-gray-600 dark:text-gray-400">{{ t('admins.createdAt') }}: <strong
                class="text-gray-900 dark:text-white">{{ selectedAdmin ? formatDate(selectedAdmin.created_at) : '-'
                }}</strong></p>
          </div>
        </div>
      </div>

      <!-- Enhanced Edit Modal -->
      <div v-if="showEditModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
        @click.self="closeEditModal">
        <div class="bg-white dark:bg-gray-900 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto mt-15">
          <div class="sticky top-0 bg-gradient-to-r from-brand-600 to-brand-700 text-white px-6 py-4 flex items-center justify-between z-10">
            <div class="flex items-center gap-3">
              <span class="text-3xl">✏️</span>
              <h2 class="text-xl font-bold">{{ t('admins.editAdmin') }}</h2>
            </div>
            <button @click="closeEditModal" class="text-white hover:bg-white/20 rounded-full p-2 transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <form @submit.prevent="updateAdmin" class="p-6 space-y-4">
            <div v-if="editError"
              class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg">
              {{ editError }}
            </div>

            <div class="row grid grid-cols-6 gap-4">
              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('admins.username') }} <span class="text-red-500">*</span>
                </label>
                <input v-model="editAdmin.username" type="text" required
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  :placeholder="t('admins.usernamePlaceholder')" />
              </div>

              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('admins.email') }}
                </label>
                <input v-model="editAdmin.email" type="email"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  :placeholder="t('admins.emailPlaceholder')" />
              </div>
            </div>

            <div class="row grid grid-cols-6 gap-4">
              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('admins.first_name') }}
                </label>
                <input v-model="editAdmin.first_name" type="text"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  :placeholder="t('admins.first_namePlaceholder')" />
              </div>

              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('admins.last_name') }}
                </label>
                <input v-model="editAdmin.last_name" type="text"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  :placeholder="t('admins.last_namePlaceholder')" />
              </div>
            </div>

            <div class="row grid grid-cols-6 gap-4">
              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('jobs.status') }}
                </label>
                <select v-model.number="editAdmin.status"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent">
                  <option :value="1">{{ t('common.status.active') }}</option>
                  <option :value="0">{{ t('common.status.inactive') }}</option>
                </select>
              </div>

              <div class="col-span-6 sm:col-span-3">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('admins.password') }}
                </label>
                <div class="relative">
                  <input v-model="editAdmin.password" :type="showEditPassword ? 'text' : 'password'"
                    class="w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                    placeholder="Leave blank to keep current password" />
                  <button type="button" @click="showEditPassword = !showEditPassword"
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                    <svg v-if="!showEditPassword" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                    </svg>
                    <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
                    </svg>
                  </button>
                </div>
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ t('admins.passwordOptional') }}</p>
              </div>
            </div>

            <div
              class="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
              <label class="flex items-center gap-3 cursor-pointer">
                <input v-model="editAdmin.is_super" type="checkbox"
                  class="h-5 w-5 rounded border-gray-300 dark:border-gray-600 text-yellow-500 focus:ring-yellow-400" />
                <span class="text-sm text-gray-700 dark:text-gray-200">{{ t('admins.superAdmin') }}</span>
              </label>
            </div>

            <div class="flex justify-end gap-3">
              <button type="button" @click="closeEditModal"
                class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200">
                {{ t('common.cancel') }}
              </button>
              <button type="submit" :disabled="updating"
                class="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors flex items-center gap-2">
                <span v-if="updating" class="loader"></span>
                {{ t('common.save') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { useTranslation } from '@/composables/useTranslation'
import { getAuthHeaders, getAuthToken, clearAuthToken } from '@/utils/auth'
import { useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'

defineOptions({
  name: 'AdminsList'
})

interface Admin {
  admin_id: number
  username: string
  first_name?: string
  last_name?: string
  email?: string
  is_super: number
  created_at: string
}

interface NewAdminForm {
  username: string
  password: string
  first_name?: string
  last_name?: string
  email: string
  is_super: boolean
  status: number
}

interface EditAdminForm {
  username: string
  password?: string
  first_name?: string
  last_name?: string
  email?: string
  is_super: boolean
  status: number
}

const { locale } = useLocale()
const { t } = useTranslation()
const router = useRouter()

const admins = ref<Admin[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')
const showCreateModal = ref(false)
const showViewModal = ref(false)
const showEditModal = ref(false)
const selectedAdmin = ref<Admin | null>(null)
const creating = ref(false)
const createError = ref<string | null>(null)
const updating = ref(false)
const editError = ref<string | null>(null)
const showCreatePassword = ref(false)
const showEditPassword = ref(false)

const newAdmin = ref<NewAdminForm>({
  username: '',
  password: '',
  first_name: '',
  last_name: '',
  email: '',
  is_super: false,
  status: 1
})

const editAdmin = ref<EditAdminForm>({
  username: '',
  password: '',
  first_name: '',
  last_name: '',
  email: '',
  is_super: false,
  status: 1
})

const CREATE_API_URL = 'https://data.horeca-in.com/dashboard/admin/create.php'
const LIST_API_URL = 'https://data.horeca-in.com/dashboard/admin/list.php'
const UPDATE_ADMIN_URL = 'https://data.horeca-in.com/dashboard/admin/update_admin.php'

const superAdminsCount = computed(() => admins.value.filter(a => a.is_super == 1).length)
const regularAdminsCount = computed(() => admins.value.filter(a => a.is_super == 0).length)

const filteredAdmins = computed(() => {
  if (!searchQuery.value) return admins.value
  const query = searchQuery.value.toLowerCase()
  return admins.value.filter(admin => {
    return admin.username?.toLowerCase().includes(query) ||
      admin.first_name?.toLowerCase().includes(query) ||
      admin.last_name?.toLowerCase().includes(query) ||
      admin.email?.toLowerCase().includes(query) ||
      admin.admin_id?.toString().includes(query)
  })
})

function formatDate(dateString: string): string {
  if (!dateString) return '-'
  const date = new Date(dateString)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${day}/${month}/${year} ${hours}:${minutes}`
}

function openCreateModal() {
  showCreateModal.value = true
  createError.value = null
  newAdmin.value = {
    username: '',
    password: '',
    first_name: '',
    last_name: '',
    email: '',
    is_super: false,
    status: 1
  }
}

function closeCreateModal() {
  showCreateModal.value = false
  createError.value = null
}

function viewAdmin(admin: Admin) {
  selectedAdmin.value = admin
  showViewModal.value = true
}

function closeViewModal() {
  showViewModal.value = false
  selectedAdmin.value = null
}

function openEditModal(admin: Admin) {
  selectedAdmin.value = admin
  editAdmin.value = {
    username: admin.username,
    password: '',
    first_name: admin.first_name || '',
    last_name: admin.last_name || '',
    email: admin.email || '',
    is_super: admin.is_super === 1,
    status: 1 // You may need to get this from the admin object if available
  }
  editError.value = null
  showEditModal.value = true
}

function closeEditModal() {
  showEditModal.value = false
  selectedAdmin.value = null
  editError.value = null
}

function ensureAuthenticated(): boolean {
  const token = getAuthToken()
  if (!token) {
    clearAuthToken()
    router.push('/admin-login')
    return false
  }

  return true
}

// function handleInvalidSession() {
//   clearAuthToken()
//   router.push('/admin-login')
//   alert(locale.value === 'ar' ? 'انتهت صلاحية الجلسة. الرجاء تسجيل الدخول مرة أخرى.' : 'Session expired. Please log in again.')
// }

async function createAdmin() {
  if (!ensureAuthenticated()) return

  if (!newAdmin.value.username || !newAdmin.value.password) {
    createError.value = locale.value === 'ar'
      ? 'اسم المستخدم وكلمة المرور مطلوبان'
      : 'Username and password are required'
    return
  }

  creating.value = true
  createError.value = null

  try {
    const response = await fetch(CREATE_API_URL, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        username: newAdmin.value.username,
        password: newAdmin.value.password,
        first_name: newAdmin.value.first_name || null,
        last_name: newAdmin.value.last_name || null,
        email: newAdmin.value.email || null,
        is_super: newAdmin.value.is_super ? 1 : 0,
        status: newAdmin.value.status
      })
    })

    const responseText = await response.text()
    console.log('📥 Create admin response:', response.status, responseText)

    let data
    try {
      data = JSON.parse(responseText)
    } catch (jsonError) {
      console.error('❌ Failed to parse response JSON:', jsonError)
      throw new Error(locale.value === 'ar'
        ? 'الاستجابة من السيرفر ليست بصيغة JSON. تحقق من الخادم.'
        : 'Server returned invalid JSON. Check the backend logs.')
    }

    if (!response.ok || !data.success) {
      let errorMsg = data.error || 'Failed to create admin'

      if (errorMsg === 'username_exists') {
        errorMsg = locale.value === 'ar'
          ? 'اسم المستخدم موجود بالفعل'
          : 'Username already exists'
      } else if (errorMsg === 'forbidden') {
        errorMsg = locale.value === 'ar'
          ? 'ليس لديك صلاحية لإنشاء أدمن'
          : 'You do not have permission to create admins'
      } else if (errorMsg === 'invalid_token') {
        // handleInvalidSession()
        errorMsg = locale.value === 'ar'
          ? 'جلسة غير صالحة، سيتم إعادة التوجيه لتسجيل الدخول'
          : 'Invalid session, redirecting to login'
      }

      throw new Error(errorMsg)
    }

    const successMsg = locale.value === 'ar'
      ? `تم إنشاء ${newAdmin.value.is_super ? 'أدمن سوبر' : 'أدمن'} بنجاح`
      : `${newAdmin.value.is_super ? 'Super admin' : 'Admin'} created successfully`

    alert(successMsg)

    closeCreateModal()
    await fetchAdmins()
  } catch (e) {
    const err = e as Error
    console.error('❌ Error creating admin:', err)
    createError.value = err.message
  } finally {
    creating.value = false
  }
}

async function updateAdmin() {
  if (!selectedAdmin.value || !editAdmin.value.username) {
    editError.value = locale.value === 'ar'
      ? 'اسم المستخدم مطلوب'
      : 'Username is required'
    return
  }

  updating.value = true
  editError.value = null

  try {
    const response = await fetch(UPDATE_ADMIN_URL, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        admin_id: selectedAdmin.value.admin_id,
        username: editAdmin.value.username,
        first_name: editAdmin.value.first_name || null,
        last_name: editAdmin.value.last_name || null,
        email: editAdmin.value.email || null,
        password: editAdmin.value.password || null,
        is_super: editAdmin.value.is_super ? 1 : 0,
        status: editAdmin.value.status
      })
    })

    const data = await response.json()
    
    if (data.success) {
      const successMsg = locale.value === 'ar'
        ? 'تم تحديث بيانات المشرف بنجاح'
        : 'Admin updated successfully'
      alert(successMsg)
      closeEditModal()
      await fetchAdmins()
    } else {
      let errorMsg = data.error || 'Failed to update admin'
      
      if (errorMsg === 'username_exists') {
        errorMsg = locale.value === 'ar'
          ? 'اسم المستخدم موجود بالفعل'
          : 'Username already exists'
      } else if (errorMsg === 'forbidden') {
        errorMsg = locale.value === 'ar'
          ? 'ليس لديك صلاحية لتعديل هذا المشرف'
          : 'You do not have permission to edit this admin'
      }
      
      throw new Error(errorMsg)
    }
  } catch (error) {
    const err = error as Error
    console.error('Error updating admin:', err)
    editError.value = err.message
  } finally {
    updating.value = false
  }
}

async function fetchAdmins() {
  loading.value = true
  error.value = null

  try {
    const response = await fetch(LIST_API_URL, {
      headers: getAuthHeaders()
    })

    // if (!response.ok) {
    //   const errorText = await response.text()
    //   // if (response.status === 401 || errorText.includes('invalid_token')) {
    //   //   // handleInvalidSession()    //   // }
    //   throw new Error(`HTTP error! status: ${response.status}`)
    // }

    const data = await response.json()

    if (data.success && Array.isArray(data.data)) {
      admins.value = data.data
    } else {
      if (data.error === 'invalid_token') {
        // handleInvalidSession()
      }
      throw new Error(data.error || 'Failed to load admins')
    }
  } catch (e) {
    const err = e as Error
    error.value = err.message
    console.error('❌ Error fetching admins:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (ensureAuthenticated()) {
    fetchAdmins()
  }
})
</script>
