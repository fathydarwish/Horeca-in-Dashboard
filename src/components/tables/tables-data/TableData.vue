<template>
  <div class="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
    <div class="p-4">
   
      <div class="flex items-center justify-between gap-4">
        <h3 class="text-lg font-semibold">{{ pageTitle }}</h3>
        <div class="flex items-center gap-2">
          <input v-model="searchQuery" type="search" :placeholder="t('table.searchPlaceholder')" class="px-3 py-1 border rounded bg-white dark:bg-gray-800 text-sm" />
          <button @click="showFilterPanel = !showFilterPanel" class="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded text-sm">{{ t('common.filters') }}</button>
          <!-- pass true to force a fresh fetch and bypass cache -->
          <button class="btn btn-sm bg-brand-600 text-white px-3 py-1 rounded" @click="fetchData(true)" :disabled="loading">{{ t('common.refresh') }}</button>
        </div>
      </div>

      <!-- Filter panel -->
      <div v-if="showFilterPanel" class="mt-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 shadow-sm">
        <!-- Quick Filters for Companies/Academies -->
        <div v-if="!isJobSeekerPage" class="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
          <h4 class="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">{{ locale === 'ar' ? 'فلاتر سريعة' : 'Quick Filters' }}</h4>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <!-- Country Filter -->
            <div>
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{{ locale === 'ar' ? 'الدولة' : 'Country' }}</label>
              <select v-model="quickFilters.country" class="w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-brand-500">
                <option value="">{{ locale === 'ar' ? 'الكل' : 'All' }}</option>
                <option v-for="country in uniqueCountries" :key="country" :value="country">{{ country }}</option>
              </select>
            </div>
            
            <!-- City Filter -->
            <div>
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{{ locale === 'ar' ? 'المدينة' : 'City' }}</label>
              <select v-model="quickFilters.city" class="w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-brand-500">
                <option value="">{{ locale === 'ar' ? 'الكل' : 'All' }}</option>
                <option v-for="city in uniqueCities" :key="city" :value="city">{{ city }}</option>
              </select>
            </div>
            
            <!-- Status Filter -->
            <div>
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{{ locale === 'ar' ? 'الحالة' : 'Status' }}</label>
              <select v-model="quickFilters.status" class="w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-brand-500">
                <option value="">{{ locale === 'ar' ? 'الكل' : 'All' }}</option>
                <option value="pending">{{ locale === 'ar' ? 'قيد المراجعة' : 'Pending' }}</option>
                <option value="approved">{{ locale === 'ar' ? 'مقبول' : 'Approved' }}</option>
                <option value="rejected">{{ locale === 'ar' ? 'مرفوض' : 'Rejected' }}</option>
              </select>
            </div>
          </div>
          <div class="mt-3 flex gap-2">
            <button @click="applyQuickFilters" class="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm hover:bg-brand-700 transition-colors">
              {{ locale === 'ar' ? 'تطبيق الفلاتر' : 'Apply Filters' }}
            </button>
            <button @click="clearQuickFilters" class="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg text-sm hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
              {{ locale === 'ar' ? 'مسح الفلاتر' : 'Clear Filters' }}
            </button>
          </div>
        </div>

        <!-- Advanced Filters -->
        <div>
          <h4 class="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">{{ locale === 'ar' ? 'فلاتر متقدمة' : 'Advanced Filters' }}</h4>
          <div class="flex items-center gap-2 flex-wrap">
            <select v-model="newFilter.field" class="px-3 py-2 border rounded-lg bg-white dark:bg-gray-800 text-sm min-w-[150px]">
              <option disabled value="">{{ t('table.selectField') }}</option>
              <option v-for="f in availableFields" :key="f" :value="f">{{ translateFieldName(f) }}</option>
            </select>
            <select v-model="newFilter.op" class="px-3 py-2 border rounded-lg bg-white dark:bg-gray-800 text-sm">
              <option value="contains">{{ t('table.contains') }}</option>
              <option value="equals">{{ t('table.equals') }}</option>
            </select>
            <input v-model="newFilter.value" :placeholder="t('common.search')" class="px-3 py-2 border rounded-lg bg-white dark:bg-gray-800 text-sm flex-1 min-w-[200px]" />
            <button @click="applyFilter" class="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm hover:bg-brand-700 transition-colors">
              {{ t('table.addFilter') }}
            </button>
            <button @click="clearFilters" class="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg text-sm hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
              {{ t('table.clearFilters') }}
            </button>
          </div>
          <div class="mt-3 flex flex-wrap gap-2">
            <span v-for="(f, idx) in filters" :key="idx" class="px-3 py-1.5 bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400 rounded-full text-sm font-medium flex items-center gap-2">
              <strong>{{ translateFieldName(f.field) }}</strong> {{ f.op }} "{{ f.value }}"
              <button @click="removeFilter(idx)" class="ml-1 text-brand-600 dark:text-brand-300 hover:text-brand-800 dark:hover:text-brand-100 font-bold">✕</button>
            </span>
          </div>
        </div>
      </div>
    </div>
    <div class="max-w-full overflow-x-auto overflow-y-auto custom-scrollbar" style="max-height: 60vh;">
      <table class="min-w-full">
        <thead class="bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
          <tr class="border-b border-gray-200 dark:border-gray-700">
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('table.id') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('table.logo') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('table.name') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('profile.specialization') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('table.country') }}</th>
            <th v-if="isJobSeekerPage" class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ locale === 'ar' ? 'عدد التقدمات' : 'Applications' }}</th>
            <th v-if="isJobSeekerPage && hasLastViewData" class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ locale === 'ar' ? 'آخر ظهور' : 'Last Seen' }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('table.createdAt') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('table.status') }}</th>
            <th class="px-4 py-3 text-start text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('table.actions') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
          <tr v-if="loading" class="bg-white dark:bg-gray-900">
            <td :colspan="(isJobSeekerPage ? 9 : 8) + (hasLastViewData ? 1 : 0)" class="p-6 text-center text-gray-600 dark:text-gray-400">{{ t('common.loading') }}</td>
          </tr>
          <tr v-else-if="error" class="bg-white dark:bg-gray-900">
            <td :colspan="(isJobSeekerPage ? 9 : 8) + (hasLastViewData ? 1 : 0)" class="p-6 text-center text-red-600 dark:text-red-400">{{ error }}</td>
          </tr>
          <template v-else v-for="item in paginatedRows" :key="item.user_id">
            <tr class="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              <td class="px-4 py-3 text-gray-900 dark:text-gray-100">
                <button 
                  @click="goToProfile(item)" 
                  class="text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-500 font-medium underline cursor-pointer transition-colors"
                  :disabled="!item.user_id"
                >
                  {{ item.user_id || '-' }}
                </button>
              </td>
              <td class="px-4 py-3 text-gray-900 dark:text-gray-100">
                <img :src="`https://data.horeca-in.com/assets/users/user_${item.user_id}.jpg`" :alt="item.first_name" class="w-8 h-8 rounded-full object-cover" />
              </td>
              <td class="px-4 py-3 text-gray-900 dark:text-gray-100">{{ item.first_name }} {{ item.last_name }}</td>
              <td class="px-4 py-3 text-gray-900 dark:text-gray-100">
                <div class="flex items-center gap-2">
                  <span>{{ getSpecialization(item) }}</span>
                  <button 
                    v-if="getAllSpecializations(item).length > 1 || (!isJobSeekerPage && item.business?.description)"
                    @click="toggleExpanded(item.user_id ? String(item.user_id) : undefined)"
                    class="text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-500 transition-transform"
                    :class="{ 'rotate-180': isExpanded(item.user_id ? String(item.user_id) : undefined) }"
                    :title="locale === 'ar' ? 'عرض المزيد' : 'Show more'"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                  </button>
                </div>
              </td>
              <td class="px-4 py-3 text-gray-900 dark:text-gray-100" v-if="item.location?.country_en || item.location?.country_ar">{{ locale === 'ar' ? ((item.location?.country_ar || '') + ' - ' + (item.location?.city_ar || t('common.empty'))) : ((item.location?.country_en || '') + ' - ' + (item.location?.city_en || t('common.empty'))) }}</td>
              <td class="px-4 py-3 text-gray-900 dark:text-gray-100" v-else>{{ t('common.empty') }}</td>
              <td v-if="isJobSeekerPage" class="px-4 py-3 text-center">
                <span class="inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-semibold bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400">
                  {{ getApplicantsCount(item.user_id ? String(item.user_id) : undefined) }}
                </span>
              </td>
              <td v-if="isJobSeekerPage && hasLastViewData" class="px-4 py-3 text-gray-900 dark:text-gray-100">
                <span v-if="getLastView(item.user_id ? String(item.user_id) : undefined)" class="text-sm">
                  {{ getLastView(item.user_id ? String(item.user_id) : undefined) }}
                </span>
                <span v-else class="text-sm text-gray-400 dark:text-gray-500">
                  {{ locale === 'ar' ? 'لم يظهر بعد' : 'Never' }}
                </span>
              </td>
              <td class="px-4 py-3 text-gray-900 dark:text-gray-100">{{ item.account?.created_at ? formatDate(item.account.created_at) : t('common.empty') }}</td>
              <td class="px-4 py-3">
                <span :class="getStatusBadgeClass(item.status)">
                  {{ getStatusLabel(item.status) }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="relative">
                  <button @click="openMenu(item.user_id ? String(item.user_id) : undefined)" class="px-3 py-1 bg-brand-600 text-white text-xs rounded hover:bg-brand-700 flex items-center gap-1">
                    ⚙ {{ t('table.actions') }}
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                  </button>
                  <div v-if="openMenuId === item.user_id" v-click-outside="closeMenu" class="absolute right-0 top-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-50" style="width: max-content">
                    <!-- Status Actions -->
                    <div class="border-b border-gray-200 dark:border-gray-700">
                      <button v-if="item.status !== 'approved'" @click="updateStatus(item, 'approved')" class="w-full text-left px-4 py-2 text-sm text-green-700 dark:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 rounded-t-lg">
                        <span class="text-green-500">✓</span> {{ t('table.approve') }}
                      </button>
                      <button v-if="item.status !== 'pending'" @click="updateStatus(item, 'pending')" class="w-full text-left px-4 py-2 text-sm text-yellow-700 dark:text-yellow-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2" :class="{ 'border-t border-gray-200 dark:border-gray-700': item.status === 'approved' }">
                        <span class="text-yellow-500">⧖</span> {{ t('table.pending') }}
                      </button>
                      <button @click="openRejectModal(item)" class="w-full text-left px-4 py-2 text-sm text-red-700 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 border-t border-gray-200 dark:border-gray-700">
                        <span class="text-red-500">✕</span> {{ t('table.reject') }}
                      </button>
                    </div>

                    <!-- Contact Actions -->
                    <div v-if="item.phone?.code && item.phone?.number" class="border-b border-gray-200 dark:border-gray-700">
                      <button @click="callUser(item)" class="w-full text-left px-4 py-2 text-sm text-blue-700 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
                        <span class="text-blue-500">☎</span> {{ t('table.call') }}
                      </button>
                      <button @click="openWhatsAppModal(item)" class="w-full text-left px-4 py-2 text-sm text-green-700 dark:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 border-t border-gray-200 dark:border-gray-700">
                        <span class="text-green-500">💬</span> {{ t('table.whatsapp') }}
                      </button>
                    </div>

                    <!-- Delete Action -->
                    <button @click="deleteUser(item)" class="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 rounded-b-lg">
                      <span class="text-red-600">🗑</span> {{ t('table.deleteBtn') }}
                    </button>
                  </div>
                </div>
              </td>
            </tr>
            <!-- Expanded Details Row -->
            <tr v-if="isExpanded(item.user_id ? String(item.user_id) : undefined)" class="bg-gray-50 dark:bg-gray-800/50">
            <td :colspan="(isJobSeekerPage ? 9 : 8) + (hasLastViewData ? 1 : 0)" class="px-4 py-4">
              <div class="space-y-4">
                <!-- Business Description (for Companies & Academies only) -->
                <div v-if="!isJobSeekerPage && item.business?.description" class="bg-white dark:bg-gray-900 rounded-lg p-4 border-l-4 border-brand-500">
                  <h4 class="text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <span class="text-brand-600 dark:text-brand-400">🏢</span>
                    {{ locale === 'ar' ? 'وصف العمل' : 'Business Description' }}
                  </h4>
                  <p class="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{{ item.business.description }}</p>
                  <p v-if="item.business.created_at" class="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    {{ locale === 'ar' ? 'تاريخ الإنشاء: ' : 'Created: ' }}{{ formatDate(item.business.created_at) }}
                  </p>
                </div>

                <!-- Full Location Details (for Companies & Academies) -->
                <div v-if="!isJobSeekerPage && item.location" class="bg-white dark:bg-gray-900 rounded-lg p-3">
                  <h4 class="text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <span class="text-brand-600 dark:text-brand-400">📍</span>
                    {{ locale === 'ar' ? 'الموقع' : 'Location' }}
                  </h4>
                  <div class="grid grid-cols-2 gap-2 text-sm">
                    <div v-if="item.location.country_en || item.location.country_ar">
                      <span class="text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'الدولة:' : 'Country:' }}</span>
                      <span class="ml-2 text-gray-900 dark:text-gray-100">{{ locale === 'ar' ? item.location.country_ar : item.location.country_en }}</span>
                    </div>
                    <div v-if="item.location.city_en || item.location.city_ar">
                      <span class="text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'المدينة:' : 'City:' }}</span>
                      <span class="ml-2 text-gray-900 dark:text-gray-100">{{ locale === 'ar' ? item.location.city_ar : item.location.city_en }}</span>
                    </div>
                  </div>
                </div>

                <!-- Specializations -->
                <div v-if="getAllSpecializations(item).length > 0" class="bg-white dark:bg-gray-900 rounded-lg p-3">
                  <h4 class="text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100">{{ locale === 'ar' ? 'التخصصات' : 'Specializations' }}</h4>
                  <div class="flex flex-wrap gap-2">
                    <span v-for="(spec, idx) in getAllSpecializations(item)" :key="idx" class="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-sm">
                      {{ spec }}
                    </span>
                  </div>
                </div>

                <!-- Skills -->
                <div v-if="item.skills && item.skills.length > 0" class="bg-white dark:bg-gray-900 rounded-lg p-3">
                  <h4 class="text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100">{{ locale === 'ar' ? 'المهارات' : 'Skills' }}</h4>
                  <div class="flex flex-wrap gap-2">
                    <span v-for="(skill, idx) in item.skills" :key="idx" class="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm">
                      {{ locale === 'ar' ? skill.skill_ar : skill.skill_en }}
                    </span>
                  </div>
                </div>

                <!-- Portfolio -->
                <div v-if="item.portfolio && item.portfolio.length > 0" class="bg-white dark:bg-gray-900 rounded-lg p-3">
                  <h4 class="text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100">{{ locale === 'ar' ? 'الأعمال' : 'Portfolio' }}</h4>
                  <div class="space-y-2">
                    <div v-for="(work, idx) in item.portfolio" :key="idx" class="p-2 bg-purple-50 dark:bg-purple-900/20 rounded">
                      <p class="font-medium text-sm">{{ work.title }}</p>
                      <p v-if="work.description" class="text-xs text-gray-600 dark:text-gray-400">{{ work.description }}</p>
                    </div>
                  </div>
                </div>

                <!-- Education -->
                <div v-if="item.education && item.education.length > 0" class="bg-white dark:bg-gray-900 rounded-lg p-3">
                  <h4 class="text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100">{{ locale === 'ar' ? 'التعليم' : 'Education' }}</h4>
                  <div class="space-y-2">
                    <div v-for="(edu, idx) in item.education" :key="idx" class="p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded">
                      <p class="font-medium text-sm">{{ edu.degree }} - {{ edu.institution }}</p>
                      <p class="text-xs text-gray-600 dark:text-gray-400">{{ edu.start_year }} - {{ edu.end_year }}</p>
                    </div>
                  </div>
                </div>

              </div>
            </td>
          </tr>
          </template>
          <tr v-if="!loading && !error && filteredRows.length === 0" class="bg-white dark:bg-gray-900">
            <td :colspan="(isJobSeekerPage ? 9 : 8) + (hasLastViewData ? 1 : 0)" class="p-6 text-center text-gray-600 dark:text-gray-400">{{ t('common.noData') }}</td>
          </tr>
        </tbody>
      </table>
      <div class="px-4 py-3 border-t border-gray-200 dark:border-gray-800 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-xs text-gray-500 dark:text-gray-400">
          {{ t('table.pagination.showing') }} {{ rangeStart }}-{{ rangeEnd }} {{ t('table.pagination.of') }} {{ filteredRows.length }}
        </p>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="px-3 py-1 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 dark:border-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="!canGoPrev"
            @click="goToPrev"
          >
            {{ t('table.pagination.prev') }}
          </button>
          <span class="text-xs text-gray-500 dark:text-gray-400">
            {{ t('table.pagination.page') }} {{ currentPage }} / {{ totalPages }}
          </span>
          <button
            type="button"
            class="px-3 py-1 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 dark:border-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="!canGoNext"
            @click="goToNext"
          >
            {{ t('table.pagination.next') }}
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Rejection Modal -->
  <div v-if="showRejectModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <div class="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-lg shadow-2xl">
      <div class="flex items-start gap-3 mb-4">
        <div class="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
          <span class="text-2xl">⚠️</span>
        </div>
        <div class="flex-1">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            {{ locale === 'ar' ? 'رفض الطلب' : 'Reject Application' }}
          </h3>
          <p class="text-sm text-gray-600 dark:text-gray-400">
            {{ selectedItem?.first_name }} {{ selectedItem?.last_name }}
          </p>
        </div>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {{ locale === 'ar' ? 'سبب الرفض' : 'Rejection Reason' }}
        </label>
        <textarea 
          v-model="rejectComment" 
          :placeholder="locale === 'ar' ? 'اكتب سبب رفض الطلب...' : 'Type the reason for rejection...'"
          class="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none" 
          rows="5"
        ></textarea>
      </div>

      <div v-if="selectedItem?.phone?.code && selectedItem?.phone?.number" class="mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
        <label class="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" v-model="sendRejectViaWhatsApp" class="w-4 h-4 text-green-600 rounded focus:ring-green-500">
          <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
            {{ locale === 'ar' ? 'إرسال السبب عبر واتساب' : 'Send reason via WhatsApp' }}
          </span>
          <span class="text-green-600 dark:text-green-400">💬</span>
        </label>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-1 mr-6">
          {{ selectedItem.phone.code }} {{ selectedItem.phone.number }}
        </p>
      </div>

      <div class="flex gap-2 justify-end">
        <button @click="showRejectModal = false" class="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-gray-700 dark:text-gray-200">
          {{ t('common.cancel') }}
        </button>
        <button @click="confirmReject" class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2">
          <span>✕</span>
          {{ locale === 'ar' ? 'رفض الطلب' : 'Reject' }}
        </button>
      </div>
    </div>
  </div>

  <!-- WhatsApp Modal -->
  <div v-if="showWhatsAppModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="bg-white dark:bg-gray-900 rounded-lg p-6 w-[500px] shadow-xl">
      <div class="flex items-center gap-3 mb-4">
        <div class="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
          <span class="text-2xl">💬</span>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
            {{ locale === 'ar' ? 'إرسال رسالة واتساب' : 'Send WhatsApp Message' }}
          </h3>
          <p class="text-sm text-gray-600 dark:text-gray-400">
            {{ selectedWhatsAppItem?.first_name }} {{ selectedWhatsAppItem?.last_name }}
          </p>
          <p class="text-xs text-gray-500 dark:text-gray-500">
            {{ selectedWhatsAppItem?.phone?.code }} {{ selectedWhatsAppItem?.phone?.number }}
          </p>
        </div>
      </div>
      <textarea 
        v-model="whatsappMessage" 
        :placeholder="locale === 'ar' ? 'اكتب رسالتك هنا...' : 'Type your message here...'"
        class="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-3 mb-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent" 
        rows="6"
      ></textarea>
      <div class="flex gap-2 justify-end">
        <button @click="closeWhatsAppModal" class="px-4 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-600 transition-colors">
          {{ t('common.cancel') }}
        </button>
        <button @click="sendWhatsAppMessage" class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2">
          <span>📤</span>
          {{ locale === 'ar' ? 'إرسال' : 'Send' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useLocale } from '../../../composables/useLocale'
import { useTranslation } from '../../../composables/useTranslation'
import { useRouter } from 'vue-router'
import { getAuthHeaders } from '../../../utils/auth'

interface Item {
  user_id?: string | number
  first_name?: string
  last_name?: string
  status?: string | number
  account_status?: {
    status?: string | number | null
    status_en?: string | null
    status_ar?: string | null
  }
  last_view_at?: string
  account?: {
    account_type?: string
    type_en?: string | null
    type_ar?: string | null
    created_at?: string
  }
  auth?: {
    email?: string
    provider?: string | number
    password?: string
  }
  location?: {
    country_id?: string | null
    city_id?: string | null
    country_en?: string | null
    country_ar?: string | null
    country_code?: string | null
    city_en?: string | null
    city_ar?: string | null
  }
  phone?: {
    iso?: string | null
    code?: string | null
    number?: string | null
  }
  specializations?: {
    en?: string[]
    ar?: string[]
  }
  skills?: Array<{
    skill_id?: number
    skill_en?: string
    skill_ar?: string
  }>
  portfolio?: Array<{
    title?: string
    description?: string
    media_url?: string
  }>
  expertise?: Array<{
    title?: string
    organization?: string
    start_date?: string
    end_date?: string
    description?: string
  }>
  education?: Array<{
    institution?: string
    degree?: string
    start_year?: string
    end_year?: string
  }>
  certifications?: string[]
  business?: {
    description?: string | null
    created_at?: string | null
  }
  about?: string | null
}

const props = defineProps<{ pageTitle: string }>()
const rows = ref<Item[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const { locale } = useLocale()
const { t } = useTranslation()
const router = useRouter()

// Applications count data
const applicantsCountData = ref<Record<string, number>>({})
const applicantsCountLoading = ref(false)

// Last view data
const lastViewData = ref<Record<string, string>>({})
const lastViewLoading = ref(false)
const hasLastViewData = computed(() => Object.keys(lastViewData.value).length > 0)

// Expanded rows state
const expandedRows = ref<Set<string>>(new Set())

// Modal states for rejection
const showRejectModal = ref(false)
const selectedItem = ref<Item | null>(null)
const rejectComment = ref('')
const sendRejectViaWhatsApp = ref(true)
const openMenuId = ref<string | null>(null)

// Modal states for WhatsApp
const showWhatsAppModal = ref(false)
const selectedWhatsAppItem = ref<Item | null>(null)
const whatsappMessage = ref('')

// Search & Filters
interface Filter {
  field: string
  op: 'contains' | 'equals'
  value: string
}

const searchQuery = ref('')
const showFilterPanel = ref(false)
const filters = ref<Filter[]>([])
const newFilter = ref<Filter>({ field: '', op: 'contains', value: '' })

// Quick Filters for Companies/Academies
const quickFilters = ref({
  country: '',
  city: '',
  status: ''
})

// Applied quick filters
const appliedQuickFilters = ref({
  country: '',
  city: '',
  status: ''
})

const ITEMS_PER_PAGE = 6
const currentPage = ref(1)

// Check if current page is job seekers page
const isJobSeekerPage = computed(() => {
  const title = (props.pageTitle || '').toLowerCase()
  return title.includes('job') || title.includes('باحث')
})

// Get unique countries from data
const uniqueCountries = computed(() => {
  const countries = new Set<string>()
  rows.value.forEach(item => {
    const country = locale.value === 'ar' ? item.location?.country_ar : item.location?.country_en
    if (country) countries.add(country)
  })
  return Array.from(countries).sort()
})

// Get unique cities from data (filtered by selected country if any)
const uniqueCities = computed(() => {
  const cities = new Set<string>()
  rows.value.forEach(item => {
    // If a country is selected, only show cities from that country
    if (quickFilters.value.country) {
      const itemCountry = locale.value === 'ar' ? item.location?.country_ar : item.location?.country_en
      if (itemCountry !== quickFilters.value.country) return
    }
    const city = locale.value === 'ar' ? item.location?.city_ar : item.location?.city_en
    if (city) cities.add(city)
  })
  return Array.from(cities).sort()
})

const availableFields = computed(() => {
  // derive fields from first row or fallback list
  const first = rows.value[0]
  if (first) return Object.keys(first)
  return ['user_id', 'first_name', 'last_name', 'email', 'phone', 'country_en', 'city_en', 'provider', 'created_at']
})

// Translate field names to Arabic/English
function translateFieldName(fieldName: string): string {
  const translations: Record<string, { en: string; ar: string }> = {
    user_id: { en: 'User ID', ar: 'رقم المستخدم' },
    first_name: { en: 'First Name', ar: 'الاسم الأول' },
    last_name: { en: 'Last Name', ar: 'الاسم الأخير' },
    email: { en: 'Email', ar: 'البريد الإلكتروني' },
    account_type: { en: 'Account Type', ar: 'نوع الحساب' },
    type_en: { en: 'Type', ar: 'النوع' },
    provider: { en: 'Provider', ar: 'مزود الخدمة' },
    country: { en: 'Country', ar: 'الدولة' },
    country_code: { en: 'Country Code', ar: 'كود الدولة' },
    city: { en: 'City', ar: 'المدينة' },
    iso: { en: 'ISO Code', ar: 'كود ISO' },
    code: { en: 'Phone Code', ar: 'كود الهاتف' },
    number: { en: 'Phone Number', ar: 'رقم الهاتف' },
    account_created_at: { en: 'Account Created', ar: 'تاريخ إنشاء الحساب' },
    created_at: { en: 'Created At', ar: 'تاريخ الإنشاء' },
    status: { en: 'Status', ar: 'الحالة' },
    specialization_en: { en: 'Specialization', ar: 'التخصص' },
    skills_en: { en: 'Skills', ar: 'المهارات' },
    skills_ar: { en: 'Skills', ar: 'المهارات' },
    portfolio_list: { en: 'Portfolio', ar: 'الأعمال' },
    headline: { en: 'Headline', ar: 'العنوان الرئيسي' },
    expertise_list: { en: 'Experience', ar: 'الخبرات' },
    education_list: { en: 'Education', ar: 'التعليم' },
    certifications: { en: 'Certifications', ar: 'الشهادات' },
    business_description: { en: 'Business Description', ar: 'وصف العمل' },
    business_created_at: { en: 'Business Created', ar: 'تاريخ إنشاء العمل' },
    about: { en: 'About', ar: 'نبذة' },
  }

  const translation = translations[fieldName]
  if (translation) {
    return locale.value === 'ar' ? translation.ar : translation.en
  }
  
  // If no translation found, return the field name as is
  return fieldName
}

function applyFilter() {
  const nf = newFilter.value
  if (!nf.field || !nf.value) return
  filters.value.push({ field: nf.field, op: nf.op, value: nf.value })
  newFilter.value = { field: '', op: 'contains', value: '' }
}

function removeFilter(index: number) {
  filters.value.splice(index, 1)
}

function clearFilters() {
  filters.value = []
}

function applyQuickFilters() {
  appliedQuickFilters.value = { ...quickFilters.value }
}

function clearQuickFilters() {
  quickFilters.value = { country: '', city: '', status: '' }
  appliedQuickFilters.value = { country: '', city: '', status: '' }
}

function matchesQuickFilters(item: Item) {
  // Country filter
  if (appliedQuickFilters.value.country) {
    const itemCountry = locale.value === 'ar' ? item.location?.country_ar : item.location?.country_en
    if (itemCountry !== appliedQuickFilters.value.country) return false
  }
  
  // City filter
  if (appliedQuickFilters.value.city) {
    const itemCity = locale.value === 'ar' ? item.location?.city_ar : item.location?.city_en
    if (itemCity !== appliedQuickFilters.value.city) return false
  }
  
  // Status filter
  if (appliedQuickFilters.value.status) {
    // Map status values (you may need to adjust based on your actual status field)
    const itemStatus = item.status || 'pending'
    if (itemStatus !== appliedQuickFilters.value.status) return false
  }
  
  return true
}

function matchesFilter(item: Item, f: Filter) {
  const val = String(((item as unknown) as Record<string, unknown>)[f.field] ?? '')
  if (f.op === 'equals') return val === f.value
  return val.toLowerCase().includes(f.value.toLowerCase())
}

function matchesSearch(item: Item) {
  if (!searchQuery.value) return true
  const q = searchQuery.value.toLowerCase()
  // search across several common fields including phone parts
  const phoneStr = item.phone?.code && item.phone?.number ? `${item.phone.code}${item.phone.number}`.replace(/\D/g, '') : ''
  const hay = [item.first_name, item.last_name, item.auth?.email, String(item.user_id || ''), item.phone?.iso, phoneStr, item.account?.type_en, item.account?.type_ar]
    .filter(Boolean)
    .join(' ').toLowerCase()
  return hay.includes(q)
}

const filteredRows = computed(() => {
  let out = rows.value.slice()
  
  // Filter based on page title
  const title = (props.pageTitle || '').toLowerCase()
  if (title.includes('job') || title.includes('باحث')) {
    out = out.filter((it) => String(it.account?.account_type ?? '') === '1')
  } else if (title.includes('compan') || title.includes('شرك')) {
    out = out.filter((it) => String(it.account?.account_type ?? '') === '2')
  } else if (title.includes('academ') || title.includes('أكاديم')) {
    out = out.filter((it) => String(it.account?.account_type ?? '') === '3')
  }
  
  // Apply quick filters for companies/academies
  if (!isJobSeekerPage.value) {
    out = out.filter((it) => matchesQuickFilters(it))
  }
  
  // Apply advanced filters
  if (filters.value.length) {
    out = out.filter((it) => filters.value.every((f) => matchesFilter(it, f)))
  }
  
  // Apply search
  out = out.filter((it) => matchesSearch(it))
  return out
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredRows.value.length / ITEMS_PER_PAGE)))
const paginatedRows = computed(() => {
  const start = (currentPage.value - 1) * ITEMS_PER_PAGE
  return filteredRows.value.slice(start, start + ITEMS_PER_PAGE)
})
const rangeStart = computed(() => {
  if (!filteredRows.value.length) return 0
  return (currentPage.value - 1) * ITEMS_PER_PAGE + 1
})
const rangeEnd = computed(() => Math.min(filteredRows.value.length, currentPage.value * ITEMS_PER_PAGE))
const canGoPrev = computed(() => currentPage.value > 1)
const canGoNext = computed(() => currentPage.value < totalPages.value)

const goToPage = (page: number) => {
  const target = Math.min(Math.max(page, 1), totalPages.value)
  currentPage.value = target
}

const goToPrev = () => goToPage(currentPage.value - 1)
const goToNext = () => goToPage(currentPage.value + 1)

watch(filteredRows, () => {
  currentPage.value = 1
})

watch(totalPages, (value) => {
  if (currentPage.value > value) {
    currentPage.value = value
  }
})

function toggleExpanded(userId: string | undefined) {
  if (!userId) return
  if (expandedRows.value.has(userId)) {
    expandedRows.value.delete(userId)
  } else {
    expandedRows.value.add(userId)
  }
}

function isExpanded(userId: string | undefined): boolean {
  if (!userId) return false
  return expandedRows.value.has(userId)
}

function getSpecialization(item: Item) {
  if (!item.specializations) {
    return t('common.empty')
  }
  const specs = locale.value === 'ar' ? item.specializations.ar : item.specializations.en
  if (!specs || specs.length === 0) {
    return t('common.empty')
  }
  return specs[0] || t('common.empty')
}

function getAllSpecializations(item: Item): string[] {
  if (!item.specializations) return []
  const specs = locale.value === 'ar' ? item.specializations.ar : item.specializations.en
  return specs || []
}

function getApplicantsCount(userId: string | undefined): number {
  if (!userId) return 0
  return applicantsCountData.value[userId] || 0
}

function formatDate(dateString: string): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

function getLastView(userId: string | undefined): string {
  if (!userId) return ''
  const lastView = lastViewData.value[userId]
  if (!lastView) return ''
  const date = new Date(lastView)
  const minutes = date.getMinutes().toString().padStart(2, '0')
  const hours = date.getHours().toString().padStart(2, '0')
  const ampm = date.getHours() >= 12 
    ? (locale.value === 'ar' ? 'مساءا' : 'PM') 
    : (locale.value === 'ar' ? 'صباحا' : 'AM')
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year} ${hours}:${minutes} ${ampm}`
}

async function fetchLastViews() {
  lastViewLoading.value = true
  try {
    const res = await fetch('https://data.horeca-in.com/dashboard/users/get_last_job_view.php')
    if (!res.ok) {
      // API not ready yet, skip silently
      lastViewLoading.value = false
      return
    }
    
    const response = await res.json()
    
    if (response.success && Array.isArray(response.last_views)) {
      const viewMap: Record<string, string> = {}
      response.last_views.forEach((item: { user_id?: string; last_view_at?: string; job_id?: string }) => {
        if (item.user_id && item.last_view_at) {
          if (!viewMap[item.user_id] || new Date(item.last_view_at) > new Date(viewMap[item.user_id])) {
            viewMap[String(item.user_id)] = item.last_view_at
          }
        }
      })
      lastViewData.value = viewMap
    }
  } catch {
    // Skip silently if API is not available
  } finally {
    lastViewLoading.value = false
  }
}

async function fetchApplicantsCount() {
  if (!isJobSeekerPage.value) return
  
  applicantsCountLoading.value = true
  try {
    const res = await fetch('https://data.horeca-in.com/dashboard/users/get_applicants_count.php')
    if (!res.ok) throw new Error(`Failed to fetch applicants count: ${res.status}`)
    
    const response = await res.json()
    console.log(response);
    
    if (response.status && Array.isArray(response.data)) {
      // Convert array to object for quick lookup: { user_id: count }
      const countMap: Record<string, number> = {}
      response.data.forEach((item: { user_id?: string; applicants_count?: number }) => {
        if (item.user_id) {
          countMap[String(item.user_id)] = item.applicants_count || 0
        }
      })
      applicantsCountData.value = countMap
      console.log('Loaded applicants count:', countMap)
    }
  } catch (e) {
    console.error('Failed to fetch applicants count:', e)
  } finally {
    applicantsCountLoading.value = false
  }
}


function getAvatar(): string {
  // default avatar image - using a placeholder generic user image
  return '/images/user/user-default.jpg'
}

function goToProfile(item: Item) {
  if (!item.user_id) {
    console.error('User ID is missing', item)
    alert('User ID not found')
    return
  }
  
  console.log('🟢 Navigating to profile with complete item data:', item)
  
  // Navigate to profile with complete user data in state
  router.push({
    name: 'UserProfile',
    params: { 
      id: String(item.user_id),
      userData: JSON.stringify(item)
    }
  })
}

function getStatusLabel(status: unknown): string {
  const s = String(status)
  if (s === '1') return locale.value === 'ar' ? '✓ مقبول' : '✓ Approved'
  if (s === '0') return locale.value === 'ar' ? '✕ مرفوض' : '✕ Rejected'
  return locale.value === 'ar' ? '⧖ قيد المراجعة' : '⧖ Pending'
}

function getStatusBadgeClass(status: unknown): Record<string, boolean> {
  const s = String(status)
  return {
    'px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 shadow-sm': true,
    'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 border border-green-200 dark:border-green-800': s === '1',
    'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-800': s === '0',
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800': s !== '1' && s !== '0',
  }
}

async function callUpdateStatusAPI(userId: string | number, status: number, statusAr?: string) {
  try {
    const response = await fetch('https://data.horeca-in.com/dashboard/users/update_user_status.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({
        user_id: userId,
        status: status,
        status_ar: statusAr
      })
    })

    const result = await response.json()
    if (!result.success) {
      throw new Error(result.error || 'Failed to update status')
    }
    return true
  } catch (err: any) {
    console.error('❌ Status Update Error:', err)
    alert(locale.value === 'ar' ? `خطأ: ${err.message}` : `Error: ${err.message}`)
    return false
  }
}

async function updateStatus(item: Item, newStatus: 'approved' | 'pending') {
  if (item.user_id) {
    const statusVal = newStatus === 'approved' ? 1 : 2 // 1 for approved, 2 (or other) for review/pending
    const success = await callUpdateStatusAPI(item.user_id, statusVal)
    
    if (success) {
      item.status = String(statusVal)
      console.log(`✅ Updated ${item.first_name} status to ${newStatus}`)
      
      // Update cache if exists
      const cacheKey = `tabledata:${(props.pageTitle || '').toLowerCase()}`
      const cachedData = sessionStorage.getItem(cacheKey)
      if (cachedData) {
        try {
          const parsed = JSON.parse(cachedData)
          const updatedItems = parsed.items.map((it: any) => {
            if (String(it.user_id) === String(item.user_id)) {
              return { ...it, status: String(statusVal) }
            }
            return it
          })
          sessionStorage.setItem(cacheKey, JSON.stringify({ ...parsed, items: updatedItems }))
        } catch (e) {
          console.warn('Cache update failed', e)
        }
      }
    }
  }
}

function openRejectModal(item: Item) {
  selectedItem.value = item
  rejectComment.value = ''
  showRejectModal.value = true
  openMenuId.value = null // close menu when opening modal
}

function openMenu(userId: string | undefined) {
  if (!userId) return
  openMenuId.value = openMenuId.value === userId ? null : userId
}

function closeMenu() {
  openMenuId.value = null
}

function callUser(item: Item) {
  const phone = item.phone?.code && item.phone?.number ? `${item.phone.code}${item.phone.number}` : null
  if (phone) {
    window.location.href = `tel:${phone}`
  }
  closeMenu()
}

function openWhatsAppModal(item: Item) {
  selectedWhatsAppItem.value = item
  whatsappMessage.value = ''
  showWhatsAppModal.value = true
  openMenuId.value = null // close menu when opening modal
}

function closeWhatsAppModal() {
  showWhatsAppModal.value = false
  selectedWhatsAppItem.value = null
  whatsappMessage.value = ''
}

function sendWhatsAppMessage() {
  const item = selectedWhatsAppItem.value
  if (!item || !item.phone?.code || !item.phone?.number) return
  
  const phone = `${item.phone.code}${item.phone.number}`
  const cleanPhone = phone.replace(/\D/g, '')
  const message = encodeURIComponent(whatsappMessage.value)
  const whatsappUrl = `https://wa.me/${cleanPhone}${message ? `?text=${message}` : ''}`
  
  window.open(whatsappUrl, '_blank')
  closeWhatsAppModal()
}

function deleteUser(item: Item) {
  if (confirm(t('table.deleteConfirm', { name: item.first_name || '' }))) {
    // Remove from rows
    const index = rows.value.indexOf(item)
    if (index > -1) {
      rows.value.splice(index, 1)
    }
    // TODO: Call API to delete permanently
    // e.g., POST /api/delete-user { user_id: item.user_id }
    console.log(`Deleted ${item.first_name}`)
  }
  closeMenu()
}

async function confirmReject() {
  if (selectedItem.value?.user_id) {
    const userId = selectedItem.value.user_id
    const comment = rejectComment.value
    
    const success = await callUpdateStatusAPI(userId, 0, comment)
    
    if (success) {
      selectedItem.value.status = '0'
      
      // Send rejection reason via WhatsApp if checkbox is checked
      if (sendRejectViaWhatsApp.value && selectedItem.value.phone?.code && selectedItem.value.phone?.number && comment) {
        const phone = `${selectedItem.value.phone.code}${selectedItem.value.phone.number}`
        const cleanPhone = phone.replace(/\D/g, '')
        
        const userName = `${selectedItem.value.first_name || ''} ${selectedItem.value.last_name || ''}`.trim()
        const messageTemplate = locale.value === 'ar' 
          ? `مرحباً ${userName}،\n\nنأسف لإبلاغك بأنه تم رفض طلبك.\n\nالسبب:\n${comment}\n\nشكراً لتفهمك.`
          : `Hello ${userName},\n\nWe regret to inform you that your application has been rejected.\n\nReason:\n${comment}\n\nThank you for your understanding.`
        
        const message = encodeURIComponent(messageTemplate)
        const whatsappUrl = `https://wa.me/${cleanPhone}?text=${message}`
        
        window.open(whatsappUrl, '_blank')
      }
      
      console.log(`✅ Rejected ${selectedItem.value.first_name} with comment: ${comment}`)
      
      // Update cache
      const cacheKey = `tabledata:${(props.pageTitle || '').toLowerCase()}`
      const cachedData = sessionStorage.getItem(cacheKey)
      if (cachedData) {
        try {
          const parsed = JSON.parse(cachedData)
          const updatedItems = parsed.items.map((it: any) => {
            if (String(it.user_id) === String(userId)) {
              return { ...it, status: '0' }
            }
            return it
          })
          sessionStorage.setItem(cacheKey, JSON.stringify({ ...parsed, items: updatedItems }))
        } catch (e) {
          console.warn('Cache update failed', e)
        }
      }
    }
  }
  showRejectModal.value = false
  selectedItem.value = null
  rejectComment.value = ''
  sendRejectViaWhatsApp.value = true
}

function extractItems(payload: unknown): unknown[] {
  if (!payload) return []
  if (Array.isArray(payload)) return payload
  const p = payload as Record<string, unknown>
  if (p.status && Array.isArray(p.data)) return p.data as unknown[]
  if (p && Array.isArray(p.data)) return p.data as unknown[]
  if (p && Array.isArray(p.users)) return p.users as unknown[]
  if (p && Array.isArray(p.companies)) return p.companies as unknown[]
  return []
}

async function fetchData(force = false) {
  loading.value = true
  error.value = null
  rows.value = []
  try {
    const title = (props.pageTitle || '').toLowerCase()
    // API endpoint
    const url = 'https://data.horeca-in.com/dashboard/users/get_users.php'

    // caching key and TTL (ms)
    const cacheKey = `tabledata:${title}`
    const CACHE_TTL = 1000 * 60 * 5 // 5 minutes

    if (!force) {
      try {
        const raw = sessionStorage.getItem(cacheKey)
        if (raw) {
          const parsed = JSON.parse(raw) as { ts: number; items: unknown[] }
          if (parsed && parsed.ts && Date.now() - parsed.ts < CACHE_TTL && Array.isArray(parsed.items)) {
            rows.value = parsed.items as Item[]
            loading.value = false
            return
          }
        }
      } catch (err) {
        // if parsing fails, ignore and continue to fetch
        console.warn('TableData cache parse error', err)
      }
    }

    const res = await fetch(url)
    
    if (!res.ok) {
      const errorText = await res.text()
      console.error('❌ API Error Response:', errorText)
      throw new Error(`API Error ${res.status}: ${errorText}`)
    }
    
    const data = await res.json()
    const items = extractItems(data)

    const finalItems = (items as any[]).map((item) => {
      // Map status from account_status if top-level status is missing or numeric
      if (item.account_status) {
        item.status = item.account_status.status
      }

      // Ensure user_id exists - try different field names
      if (!item.user_id && item.id) {
        item.user_id = String(item.id)
      }
      // Convert user_id to string for consistency
      if (item.user_id) {
        item.user_id = String(item.user_id)
      }
      return item
    })
    
    rows.value = finalItems
    
    console.log('✅ Loaded', finalItems.length, 'users')

    // save to sessionStorage for quick reuse
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), items: finalItems }))
    } catch (err) {
      console.warn('TableData cache save failed', err)
    }
  } catch (e: unknown) {
    const err = e as Error
    error.value = err?.message || String(e) || 'Failed to fetch data'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchData()
  fetchApplicantsCount()
  fetchLastViews()
})
</script>

<style scoped>
/* Add any additional styles here if needed */
</style>
