<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
    <!-- Header with Actions -->
    <div class="mb-6 flex items-center justify-between">
      <button @click="goBack"
        class="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-500">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
        </svg>
        {{ t('common.back') }}
      </button>

      <div class="flex gap-3">
        <button @click="openBlockModal"
          class="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center gap-2">
          <span>🚫</span> {{ t('profile.blockUser') }}
        </button>
        <button @click="openDeleteModal"
          class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center gap-2">
          <span>🗑</span> {{ t('profile.deleteUser') }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-brand-600 mb-4">
      </div>
      <div class="text-gray-600 dark:text-gray-400">{{ t('common.loading') }}</div>
      <div class="mt-4 text-sm text-gray-500">User ID: {{ route.params.id }}</div>
    </div>

    <div v-else-if="error" class="max-w-2xl mx-auto">
      <div class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-8 text-center">
        <div class="text-6xl mb-4">⚠️</div>
        <h2 class="text-2xl font-bold text-red-600 dark:text-red-400 mb-2">{{ t('profile.errorTitle') }}</h2>
        <p class="text-red-800 dark:text-red-300 mb-4">{{ error }}</p>
        <div class="flex gap-3 justify-center">
          <button @click="fetchUserData" class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
            {{ t('common.retry') }}
          </button>
          <button class="px-4 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-600">
            {{ t('common.back') }}
          </button>
        </div>
      </div>
    </div>

    <div v-else-if="!user" class="max-w-2xl mx-auto">
      <div
        class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-8 text-center">
        <div class="text-6xl mb-4">🔍</div>
        <h2 class="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">{{ t('profile.noUserData') }}</h2>
        <p class="text-yellow-800 dark:text-yellow-300 mb-4">{{ t('profile.noUserDataMessage') }}</p>
        <button class="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700">
          {{ t('common.back') }}
        </button>
      </div>
    </div>

    <div v-else-if="user" class="max-w-7xl mx-auto">
      <!-- User Header Card -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
        <div class="flex items-start gap-6">
          <img :src="getAvatar()" :alt="user.first_name"
            class="w-24 h-24 rounded-full object-cover border-4 border-gray-100 dark:border-gray-700" />
          <div class="flex-1">
            <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {{ user.first_name }} {{ user.last_name }}
              <span class="text-sm font-normal text-gray-500 dark:text-gray-400">(ID: {{ user.user_id }})</span>
            </h1>
            
            <div class="flex flex-wrap gap-3">
              <span
                class="px-3 py-1 bg-brand-100 dark:bg-brand-900 text-brand-700 dark:text-brand-300 rounded-full text-sm font-medium">
                {{ getAccountTypeLabel() }}
              </span>
              <span :class="getStatusBadgeClass()">
                {{ getStatusLabel() }}
              </span>
              
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Area with Fixed Sidebar -->
      <div class="flex gap-6">
        <!-- Left Side: Scrollable Content -->
        <div class="flex-1 overflow-y-auto" style="max-height: calc(100vh - 225px);">
          <!-- Tabs Navigation -->
          <div class="bg-white dark:bg-gray-800 rounded-t-xl shadow-lg sticky top-0 z-10">
            <div class="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
              <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id" :class="[
                'px-6 py-3 font-medium transition-colors whitespace-nowrap',
                activeTab === tab.id
                  ? 'border-b-2 border-brand-600 text-brand-600 dark:text-brand-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              ]">
                {{ tab.label }}
              </button>
            </div>
          </div>

          <!-- Tab Contents -->
          <div class="bg-white dark:bg-gray-800 rounded-b-xl shadow-lg p-6">
            <!-- Overview Tab -->
            <div v-show="activeTab === 'overview'" class="space-y-6">
              <!-- Contact Information -->
              <div
                class="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-xl p-6 border border-blue-100 dark:border-blue-800">
                <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                  <span class="text-2xl">📞</span>
                  {{ t('profile.contactInfo') }}
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div v-if="user.auth?.email"
                    class="flex items-start gap-4 bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                    <div
                      class="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                      <span class="text-2xl">📧</span>
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{{ t('profile.email') }}
                      </div>
                      <div class="text-gray-900 dark:text-white font-medium break-all">{{ user.auth.email }}</div>
                    </div>
                  </div>
                  <div v-if="user.phone?.code && user.phone?.number"
                    class="flex items-start gap-4 bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                    <div
                      class="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                      <span class="text-2xl">📱</span>
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{{ t('profile.phone') }}
                      </div>
                      <div class="text-gray-900 dark:text-white font-medium">{{ user.phone.code }} {{ user.phone.number }}</div>
                    </div>
                  </div>
                  <div v-if="user.location?.city_en || user.location?.city_ar"
                    class="flex items-start gap-4 bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                    <div
                      class="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                      <span class="text-2xl">🏙️</span>
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{{ t('profile.city') }}
                      </div>
                      <div class="text-gray-900 dark:text-white font-medium">
                          <span>📍</span> {{ locale === 'ar' ? user.location?.country_ar : user.location?.country_en }}
                          <span v-if="user.location?.city_en || user.location?.city_ar">• {{ locale === 'ar' ? user.location?.city_ar : user.location?.city_en }}</span>
                      </div>
                    </div>
                  </div>
                  <div v-if="user.auth?.provider"
                    class="flex items-start gap-4 bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                    <div
                      class="w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center flex-shrink-0">
                      <span class="text-2xl">🔐</span>
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{{ t('profile.provider') }}
                      </div>
                      <div class="text-gray-900 dark:text-white font-medium">{{ user.auth.provider === '1' ? 'Email' : (user.auth.provider === '2' ? 'Google' : 'Other') }}</div>
                    </div>
                  </div>
                  <div v-if="user.account?.created_at"
                    class="flex items-start gap-4 bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                    <div
                      class="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
                      <span class="text-2xl">📅</span>
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{{ t('profile.joined') }}
                      </div>
                      <div class="text-gray-900 dark:text-white font-medium">{{ user.account.created_at }}</div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- About -->
              <div v-if="user.about"
                class="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <span class="text-2xl">👤</span>
                  {{ t('profile.about') }}
                </h3>
                <p class="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">{{ user.about }}</p>
              </div>

              <!-- Specialization & Skills Grid -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Specializations -->
                <div v-if="user.specializations && ((locale === 'ar' ? user.specializations.ar : user.specializations.en) || []).length > 0"
                  class="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <span class="text-2xl">🎯</span>
                    {{ t('profile.specialization') }}
                  </h3>
                  <div class="flex flex-wrap gap-2">
                    <span v-for="(spec, idx) in (locale === 'ar' ? user.specializations.ar : user.specializations.en)" :key="idx"
                      class="px-4 py-2 bg-gradient-to-r from-brand-50 to-brand-100 dark:from-brand-900/30 dark:to-brand-800/30 text-brand-700 dark:text-brand-300 rounded-lg font-medium border border-brand-200 dark:border-brand-700">
                      {{ spec }}
                    </span>
                  </div>
                </div>

                <!-- Skills -->
                <div v-if="user.skills && user.skills.length > 0"
                  class="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <span class="text-2xl">⚡</span>
                    {{ t('profile.skills') }}
                  </h3>
                  <div class="flex flex-wrap gap-2">
                    <span v-for="(skill, idx) in user.skills" :key="idx"
                      class="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium border border-gray-200 dark:border-gray-600">
                      {{ locale === 'ar' ? skill.skill_ar : skill.skill_en }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Job Applications Tab -->
            <div v-show="activeTab === 'applications'" class="space-y-4">
              <div v-if="applicationsLoading" class="text-center py-12">
                <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-brand-600 mb-4"></div>
                <p class="text-gray-600 dark:text-gray-400">{{ locale === 'ar' ? 'جاري تحميل الوظائف...' : 'Loading applications...' }}</p>
              </div>

              <div v-else-if="applicationsError" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
                <span class="text-4xl mb-2 block">⚠️</span>
                <p class="text-red-600 dark:text-red-400">{{ applicationsError }}</p>
              </div>

              <div v-else-if="jobApplications.length === 0" class="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-12 text-center border-2 border-dashed border-gray-300 dark:border-gray-700">
                <span class="text-6xl mb-4 block">💼</span>
                <p class="text-gray-500 dark:text-gray-400 text-lg">{{ locale === 'ar' ? 'لم يتقدم على أي وظيفة بعد' : 'No job applications yet' }}</p>
              </div>

              <div v-else class="space-y-4">
                <div class="mb-4 flex items-center justify-between">
                  <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                    {{ locale === 'ar' ? `إجمالي التقديمات: ${jobApplications.length}` : `Total Applications: ${jobApplications.length}` }}
                  </h3>
                </div>

                <div v-for="app in jobApplications" :key="app.application_id" 
                  class="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
                  <div class="flex items-start justify-between gap-4">
                    <div class="flex-1">
                      <div class="flex items-start gap-4">
                        <div class="w-12 h-12 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
                          <span class="text-2xl">💼</span>
                        </div>
                        <div class="flex-1">
                          <h4 class="text-lg font-bold text-gray-900 dark:text-white mb-2">{{ app.title || (locale === 'ar' ? 'بدون عنوان' : 'Untitled Job') }}</h4>
                          <div class="flex flex-wrap gap-3 mb-3">
                            <span :class="getApplicationStatusClass(app.application_status || 'pending')">
                              {{ getApplicationStatusLabel(app.application_status || 'pending') }}
                            </span>
                            <span class="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs font-medium">
                              {{ locale === 'ar' ? `رقم الوظيفة: ${app.job_id}` : `Job ID: ${app.job_id}` }}
                            </span>
                            <span class="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-xs font-medium">
                              {{ locale === 'ar' ? `رقم التقديم: ${app.application_id}` : `Application #${app.application_id}` }}
                            </span>
                          </div>
                          <p class="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                            <span>📅</span>
                            {{ locale === 'ar' ? 'تقدم في:' : 'Applied on:' }} <strong>{{ formatApplicationDate(app.applied_at || '') }}</strong>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Experience Tab -->
            <div v-show="activeTab === 'experience'" class="space-y-6">
              <template v-if="user.expertise && user.expertise.length > 0">
                <div v-for="(exp, idx) in user.expertise" :key="idx"
                  class="bg-white dark:bg-gray-800 rounded-xl p-6 border-l-4 border-brand-600 shadow-sm">
                  <div class="flex items-start gap-4">
                    <div
                      class="w-12 h-12 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
                      <span class="text-2xl">💼</span>
                    </div>
                    <div class="flex-1">
                      <h4 class="text-xl font-bold text-gray-900 dark:text-white mb-1">{{ exp.title }}</h4>
                      <p v-if="exp.organization" class="text-lg text-brand-600 dark:text-brand-400 font-medium mb-2">{{ exp.organization }}</p>
                      <p v-if="exp.start_date || exp.end_date"
                        class="text-sm text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2">
                        <span>📅</span>
                        {{ exp.start_date }} - {{ exp.end_date || (locale === 'ar' ? 'حتى الآن' : 'Present') }}
                      </p>
                      <p v-if="exp.description" class="text-gray-700 dark:text-gray-300 leading-relaxed">{{ exp.description }}</p>
                    </div>
                  </div>
                </div>
              </template>
              <div v-else
                class="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-12 text-center border-2 border-dashed border-gray-300 dark:border-gray-700">
                <span class="text-6xl mb-4 block">💼</span>
                <p class="text-gray-500 dark:text-gray-400 text-lg">{{ t('profile.noExperience') }}</p>
              </div>
            </div>

            <!-- Education Tab -->
            <div v-show="activeTab === 'education'" class="space-y-6">
              <template v-if="user.education && user.education.length > 0">
                <div v-for="(edu, idx) in user.education" :key="idx"
                  class="bg-white dark:bg-gray-800 rounded-xl p-6 border-l-4 border-green-600 shadow-sm">
                  <div class="flex items-start gap-4">
                    <div
                      class="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                      <span class="text-2xl">🎓</span>
                    </div>
                    <div class="flex-1">
                      <h4 class="text-xl font-bold text-gray-900 dark:text-white mb-1">{{ edu.institution }}</h4>
                      <p v-if="edu.degree" class="text-lg text-green-600 dark:text-green-400 font-medium mb-1">{{ edu.degree }}</p>
                      <p v-if="edu.start_year || edu.end_year"
                        class="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                        <span>📅</span>
                        {{ edu.start_year }} - {{ edu.end_year }}
                      </p>
                    </div>
                  </div>
                </div>
              </template>
              <div v-else
                class="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-12 text-center border-2 border-dashed border-gray-300 dark:border-gray-700">
                <span class="text-6xl mb-4 block">🎓</span>
                <p class="text-gray-500 dark:text-gray-400 text-lg">{{ t('profile.noEducation') }}</p>
              </div>
            </div>

            <!-- Certifications Tab -->
            <div v-show="activeTab === 'certifications'" class="space-y-4">
              <template v-if="user.certifications && user.certifications.length > 0">
                <div v-for="(cert, idx) in user.certifications" :key="idx"
                  class="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl p-6 border border-yellow-200 dark:border-yellow-800 shadow-sm">
                  <div class="flex items-center gap-4">
                    <div
                      class="w-16 h-16 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center flex-shrink-0">
                      <span class="text-3xl">🏆</span>
                    </div>
                    <div class="flex-1">
                      <h4 class="text-lg font-semibold text-gray-900 dark:text-white">{{ cert }}</h4>
                    </div>
                  </div>
                </div>
              </template>
              <div v-else
                class="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-12 text-center border-2 border-dashed border-gray-300 dark:border-gray-700">
                <span class="text-6xl mb-4 block">🏆</span>
                <p class="text-gray-500 dark:text-gray-400 text-lg">{{ t('profile.noCertifications') }}</p>
              </div>
            </div>

            <!-- Portfolio Tab -->
            <div v-show="activeTab === 'portfolio'" class="space-y-6">
              <template v-if="user.portfolio && user.portfolio.length > 0">
                <div v-for="(work, idx) in user.portfolio" :key="idx"
                  class="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
                  <div class="flex items-start gap-4">
                    <div
                      class="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                      <span class="text-2xl">📁</span>
                    </div>
                    <div class="flex-1">
                      <h4 class="text-xl font-bold text-gray-900 dark:text-white mb-2">{{ work.title }}</h4>
                      <p v-if="work.description" class="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">{{ work.description }}</p>
                      <a v-if="work.media_url" :href="work.media_url" target="_blank"
                        class="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg transition-colors font-medium">
                        <span>🔗</span> {{ t('profile.viewMedia') }}
                      </a>
                    </div>
                  </div>
                </div>
              </template>
              <div v-else
                class="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-12 text-center border-2 border-dashed border-gray-300 dark:border-gray-700">
                <span class="text-6xl mb-4 block">📁</span>
                <p class="text-gray-500 dark:text-gray-400 text-lg">{{ t('profile.noPortfolio') }}</p>
              </div>
            </div>

              <div v-show="activeTab === 'business'" class="space-y-6">
                <div v-if="user.business?.description"
                  class="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <span class="text-2xl">🏢</span>
                    {{ t('profile.businessDescription') }}
                  </h3>
                  <p class="text-gray-700 dark:text-gray-300 leading-relaxed text-lg mb-4">{{ user.business.description }}</p>
                  <p v-if="user.business.created_at"
                    class="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <span>📅</span>
                    {{ t('profile.joined') }}: <strong>{{ user.business.created_at }}</strong>
                  </p>
                </div>
                <div v-else-if="user.account?.account_type !== '2' && user.account?.account_type !== '3'"
                  class="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-12 text-center border-2 border-dashed border-gray-300 dark:border-gray-700">
                  <span class="text-6xl mb-4 block">🏢</span>
                  <p class="text-gray-500 dark:text-gray-400 text-lg">{{ t('profile.noBusinessInfo') }}</p>
                </div>

                <!-- Official Documents Section -->
                <div v-if="user.account?.account_type === '2' || user.account?.account_type === '3'" class="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <span class="text-2xl">📜</span>
                    {{ locale === 'ar' ? 'الوثائق الرسمية' : 'Official Documents' }}
                  </h3>
                  
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- Tax Card -->
                    <div class="bg-white dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
                      <div class="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
                        <span class="font-bold text-gray-700 dark:text-gray-300">{{ locale === 'ar' ? 'البطاقة الضريبية' : 'Tax Card' }}</span>
                        <a :href="`https://data.horeca-in.com/assets/commercial/card_${user.user_id}.jpg`" target="_blank" class="text-brand-600 hover:text-brand-700 text-sm font-medium flex items-center gap-1">
                          <span>🔍</span> {{ locale === 'ar' ? 'عرض بالكامل' : 'View Full' }}
                        </a>
                      </div>
                      <div class="p-2 aspect-[4/3] bg-gray-100 dark:bg-gray-900 flex items-center justify-center relative group">
                        <img 
                          :src="`https://data.horeca-in.com/assets/commercial/card_${user.user_id}.jpg`" 
                          :alt="locale === 'ar' ? 'البطاقة الضريبية' : 'Tax Card'"
                          class="max-w-full max-h-full object-contain transition-transform group-hover:scale-[1.02]"
                          @error="(e: any) => e.target.style.display = 'none'"
                        />
                        <div class="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-900 pointer-events-none" v-if="false">
                            <span class="text-gray-400 text-sm">{{ locale === 'ar' ? 'غير متوفر' : 'Not Available' }}</span>
                        </div>
                      </div>
                    </div>

                    <!-- Commercial Record -->
                    <div class="bg-white dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
                      <div class="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
                        <span class="font-bold text-gray-700 dark:text-gray-300">{{ locale === 'ar' ? 'السجل التجاري' : 'Commercial Record' }}</span>
                        <a :href="`https://data.horeca-in.com/assets/commercial/cr_${user.user_id}.jpg`" target="_blank" class="text-brand-600 hover:text-brand-700 text-sm font-medium flex items-center gap-1">
                          <span>🔍</span> {{ locale === 'ar' ? 'عرض بالكامل' : 'View Full' }}
                        </a>
                      </div>
                      <div class="p-2 aspect-[4/3] bg-gray-100 dark:bg-gray-900 flex items-center justify-center relative group">
                        <img 
                          :src="`https://data.horeca-in.com/assets/commercial/cr_${user.user_id}.jpg`" 
                          :alt="locale === 'ar' ? 'السجل التجاري' : 'Commercial Record'"
                          class="max-w-full max-h-full object-contain transition-transform group-hover:scale-[1.02]"
                          @error="(e: any) => e.target.style.display = 'none'"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
          </div>
        </div>

        <!-- Right Side: Fixed Profile Completion Card -->
        <div class="w-80 flex-shrink-0">
          <div
            class="sticky top-0 bg-gradient-to-br from-brand-50 to-brand-100 dark:from-brand-900/20 dark:to-brand-800/20 rounded-xl p-6 border border-brand-200 dark:border-brand-800">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">{{ t('profile.completion') }}</h3>
              <span class="text-2xl font-bold text-brand-600 dark:text-brand-400">{{ profileCompletion }}%</span>
            </div>

            <!-- Progress Bar -->
            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-4 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500 ease-out" :class="getCompletionColor()"
                :style="{ width: profileCompletion + '%' }"></div>
            </div>

            <!-- Completion Details -->
            <div class="space-y-2 text-sm">
              <div v-for="field in completionFields" :key="field.name" class="flex items-center justify-between">
                <span class="text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <span :class="field.filled ? 'text-green-500' : 'text-gray-400'">{{ field.filled ? '✓' : '○' }}</span>
                  {{ field.label }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Block Modal -->
    <div v-if="showBlockModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-gray-800 rounded-lg p-6 w-96 shadow-xl">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">{{ t('profile.blockConfirmTitle') }}</h3>
        <p class="text-gray-600 dark:text-gray-400 mb-4">{{ t('profile.blockConfirmMessage', {
          name: user?.first_name ||
          '' }) }}</p>
        <textarea v-model="blockReason" :placeholder="t('profile.blockReasonPlaceholder')"
          class="w-full border border-gray-300 dark:border-gray-600 rounded p-2 mb-4 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
          rows="3"></textarea>
        <div class="flex gap-2 justify-end">
          <button @click="showBlockModal = false"
            class="px-4 py-2 bg-gray-300 dark:bg-gray-700 rounded hover:bg-gray-400 dark:hover:bg-gray-600">{{
              t('common.cancel') }}</button>
          <button @click="confirmBlock" class="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600">{{
            t('profile.confirmBlock') }}</button>
        </div>
      </div>
    </div>

    <!-- Delete Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-gray-800 rounded-lg p-6 w-96 shadow-xl">
        <h3 class="text-lg font-semibold text-red-600 dark:text-red-400 mb-4">{{ t('profile.deleteConfirmTitle') }}</h3>
        <p class="text-gray-600 dark:text-gray-400 mb-4">{{ t('profile.deleteConfirmMessage', {
          name: user?.first_name
            || '' }) }}</p>
        <div class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-3 mb-4">
          <p class="text-sm text-red-800 dark:text-red-300">{{ t('profile.deleteWarning') }}</p>
        </div>
        <div class="flex gap-2 justify-end">
          <button @click="showDeleteModal = false"
            class="px-4 py-2 bg-gray-300 dark:bg-gray-700 rounded hover:bg-gray-400 dark:hover:bg-gray-600">{{
              t('common.cancel') }}</button>
          <button @click="confirmDelete" class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">{{
            t('profile.confirmDelete') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLocale } from '../../composables/useLocale'
import { useTranslation } from '../../composables/useTranslation'

interface User {
  user_id?: string | number
  first_name?: string
  last_name?: string
  status?: string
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

interface JobApplication {
  application_id?: string
  job_id?: string
  applicant_id?: string
  application_status?: string
  applied_at?: string
  title?: string
  creator_id?: string
}

const route = useRoute()
const router = useRouter()
const { locale } = useLocale()
const { t } = useTranslation()

const user = ref<User | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const activeTab = ref('overview')

const showBlockModal = ref(false)
const showDeleteModal = ref(false)
const blockReason = ref('')

// Job Applications State
const jobApplications = ref<JobApplication[]>([])
const applicationsLoading = ref(false)
const applicationsError = ref<string | null>(null)

const tabs = computed(() => [
  { id: 'overview', label: t('profile.overview') },
  { id: 'applications', label: locale.value === 'ar' ? 'الوضائف المقدم عليها' : 'Job Applications' },
  { id: 'experience', label: t('profile.experience') },
  { id: 'education', label: t('profile.education') },
  { id: 'certifications', label: t('profile.certifications') },
  { id: 'portfolio', label: t('profile.portfolio') },
  { id: 'business', label: t('profile.business') },
])

// Profile Completion Calculation
const profileCompletion = computed(() => {
  if (!user.value) return 0

  const fields = [
    { value: user.value.first_name, weight: 5 },
    { value: user.value.last_name, weight: 5 },
    { value: user.value.auth?.email, weight: 10 },
    { value: user.value.phone?.code && user.value.phone?.number, weight: 10 },
    { value: user.value.location?.country_en || user.value.location?.country_ar, weight: 5 },
    { value: user.value.location?.city_en || user.value.location?.city_ar, weight: 5 },
    { value: user.value.about, weight: 10 },
    { value: user.value.specializations?.en?.length || user.value.specializations?.ar?.length, weight: 10 },
    { value: user.value.skills?.length, weight: 10 },
    { value: user.value.expertise?.length, weight: 10 },
    { value: user.value.education?.length, weight: 10 },
    { value: user.value.certifications?.length, weight: 5 },
    { value: user.value.portfolio?.length, weight: 5 },
  ]

  const total = fields.reduce((sum, field) => sum + field.weight, 0)
  const filled = fields.reduce((sum, field) => sum + (field.value ? field.weight : 0), 0)

  return Math.round((filled / total) * 100)
})

const completionFields = computed(() => {
  if (!user.value) return []

  return [
    { name: 'basic', label: t('profile.basicInfo'), filled: !!(user.value.first_name && user.value.last_name && user.value.auth?.email) },
    { name: 'contact', label: t('profile.contactDetails'), filled: !!(user.value.phone?.code && user.value.phone?.number) },
    { name: 'location', label: t('profile.location'), filled: !!(user.value.location?.country_en || user.value.location?.country_ar) },
    { name: 'about', label: t('profile.about'), filled: !!user.value.about },
    { name: 'specialization', label: t('profile.specialization'), filled: !!((user.value.specializations?.en?.length || 0) + (user.value.specializations?.ar?.length || 0)) },
    { name: 'skills', label: t('profile.skills'), filled: !!(user.value.skills?.length) },
    { name: 'experience', label: t('profile.experience'), filled: !!(user.value.expertise?.length) },
    { name: 'education', label: t('profile.education'), filled: !!(user.value.education?.length) },
  ]
})

function getCompletionColor(): string {
  const percentage = profileCompletion.value
  if (percentage >= 80) return 'bg-green-500 dark:bg-green-600'
  if (percentage >= 50) return 'bg-yellow-500 dark:bg-yellow-600'
  return 'bg-red-500 dark:bg-red-600'
}

function getAvatar(): string {
  return '/images/user/user-default.jpg'
}

function getAccountTypeLabel(): string {
  if (user.value?.account?.type_ar && locale.value === 'ar') return user.value.account.type_ar
  if (user.value?.account?.type_en) return user.value.account.type_en
  if (user.value?.account?.account_type === '1') return t('table.individual')
  if (user.value?.account?.account_type === '2') return t('table.business')
  if (user.value?.account?.account_type === '3') return t('table.academy')
  return t('table.unknown')
}

function getStatusLabel(): string {
  const s = String(user.value?.status || 'pending')
  if (s === 'approved') return t('common.status.approved')
  if (s === 'rejected') return t('common.status.rejected')
  return t('common.status.pending')
}

function getStatusBadgeClass(): string {
  const s = String(user.value?.status || 'pending')
  const base = 'px-3 py-1 rounded-full text-sm font-medium'
  if (s === 'approved') return `${base} bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-500`
  if (s === 'rejected') return `${base} bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-500`
  return `${base} bg-yellow-50 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-400`
}

function goBack() {
  router.back()
}

function openBlockModal() {
  showBlockModal.value = true
  blockReason.value = ''
}

function openDeleteModal() {
  showDeleteModal.value = true
}

async function confirmBlock() {
  if (!user.value?.user_id) return

  try {
    // TODO: Call API to block user
    // const response = await fetch('https://data.horeca-in.com/dashboard/users/block.php', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ user_id: user.value.user_id, reason: blockReason.value })
    // })

    console.log(`Blocked user ${user.value.user_id} with reason: ${blockReason.value}`)
    alert(t('profile.blockSuccess'))
    showBlockModal.value = false
  } catch (e) {
    console.error('Block error:', e)
    alert(t('profile.blockError'))
  }
}

async function confirmDelete() {
  if (!user.value?.user_id) return

  try {
    // TODO: Call API to delete user
    // const response = await fetch('https://data.horeca-in.com/dashboard/users/delete.php', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ user_id: user.value.user_id })
    // })

    console.log(`Deleted user ${user.value.user_id}`)
    alert(t('profile.deleteSuccess'))
    showDeleteModal.value = false
  } catch (e) {
    console.error('Delete error:', e)
    alert(t('profile.deleteError'))
  }
}

async function fetchJobApplications() {
  if (!user.value?.user_id) return
  
  applicationsLoading.value = true
  applicationsError.value = null
  
  try {
    const response = await fetch('https://data.horeca-in.com/dashboard/users/get_user_applications.php', {
      headers: {
        'X-API-KEY': 'REPLACE_WITH_SECURE_KEY'
      }
    })
    
    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}`)
    }
    
    const data = await response.json()
    console.log('✅ Job Applications Response:', data)
    
    if (data.status && data.data) {
      const userId = String(user.value.user_id)
      jobApplications.value = data.data[userId] || []
      console.log(`✅ Loaded ${jobApplications.value.length} applications for user ${userId}`)
    } else {
      jobApplications.value = []
    }
  } catch (e) {
    console.error('❌ Error loading job applications:', e)
    applicationsError.value = e instanceof Error ? e.message : 'Failed to load applications'
    jobApplications.value = []
  } finally {
    applicationsLoading.value = false
  }
}

function getApplicationStatusLabel(status: string): string {
  const statusMap: Record<string, { en: string; ar: string }> = {
    'pending': { en: 'Pending', ar: 'قيد المراجعة' },
    'approved': { en: 'Approved', ar: 'مقبول' },
    'rejected': { en: 'Rejected', ar: 'مرفوض' },
    'shortlisted': { en: 'Shortlisted', ar: 'في القائمة المختصرة' },
    'interviewed': { en: 'Interviewed', ar: 'تمت المقابلة' }
  }
  const mapped = statusMap[status] || { en: status, ar: status }
  return locale.value === 'ar' ? mapped.ar : mapped.en
}

function getApplicationStatusClass(status: string): string {
  const base = 'px-3 py-1 rounded-full text-xs font-semibold'
  const statusClasses: Record<string, string> = {
    'pending': `${base} bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400`,
    'approved': `${base} bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400`,
    'rejected': `${base} bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400`,
    'shortlisted': `${base} bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400`,
    'interviewed': `${base} bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400`
  }
  return statusClasses[status] || `${base} bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-400`
}

function formatApplicationDate(dateString: string): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${day}/${month}/${year} ${hours}:${minutes}`
}

async function fetchUserData() {
  console.log('🔵 fetchUserData() called - Starting...')
  loading.value = true
  error.value = null
  user.value = null

  try {
    const userId = route.params.id as string
    const userDataParam = route.params.userData as string
    console.log('🔵 Route params:', route.params)
    console.log('🔵 User ID from route:', userId)
    console.log('🔵 User Data param:', userDataParam)

    if (!userId) {
      throw new Error('User ID is required')
    }

    console.log('🔵 Loading user profile for ID:', userId)

    // First, try to get data from route params (passed from table)
    if (userDataParam) {
      try {
        const parsedUser = JSON.parse(userDataParam)
        console.log('✅ ✓ Loaded complete item data from route params:', parsedUser)
        user.value = parsedUser
        loading.value = false
        return
      } catch (e) {
        console.warn('⚠️ Failed to parse user data from params:', e)
      }
    }

    // If no cached data, fetch from API
    console.log('🔵 No cached data found. Fetching user from API...')
    const apiUrl = `https://data.horeca-in.com/dashboard/users/get_users.php`
    console.log('🔵 API URL:', apiUrl)

    const response = await fetch(apiUrl)
    console.log('🔵 API Response status:', response.status, response.statusText)

    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}`)
    }

    const data = await response.json()
    console.log('🔵 API Response data:', data)
    console.log('🔵 Data type:', Array.isArray(data) ? 'Array' : typeof data)
    console.log('🔵 Data length:', Array.isArray(data) ? data.length : 'N/A')

    // Try to extract user from different response structures
    let foundUser = null

    if (data.status && Array.isArray(data.data) && data.data.length > 0) {
      console.log('🔵 Searching in data.data array (new API format)')
      foundUser = data.data.find((u: User) => String(u.user_id) === String(userId))
      console.log('🔵 Found by ID:', foundUser ? 'YES' : 'NO')
      if (!foundUser) {
        console.log('🔵 User not found by ID, using first item')
        foundUser = data.data[0]
      }
    } else if (Array.isArray(data) && data.length > 0) {
      console.log('🔵 Searching in array for user_id:', userId)
      foundUser = data.find((u: User) => String(u.user_id) === String(userId))
      console.log('🔵 Found by ID:', foundUser ? 'YES' : 'NO')
      if (!foundUser) {
        console.log('🔵 User not found by ID, using first item')
        foundUser = data[0]
      }
    } else if (data.data && Array.isArray(data.data) && data.data.length > 0) {
      console.log('🔵 Searching in data.data array')
      foundUser = data.data.find((u: User) => String(u.user_id) === String(userId))
      if (!foundUser) foundUser = data.data[0]
    } else if (data.users && Array.isArray(data.users) && data.users.length > 0) {
      console.log('🔵 Searching in data.users array')
      foundUser = data.users.find((u: User) => String(u.user_id) === String(userId))
      if (!foundUser) foundUser = data.users[0]
    } else if (data.user) {
      console.log('🔵 Using data.user object')
      foundUser = data.user
    } else if (data.user_id || data.first_name) {
      console.log('🔵 Using data object directly')
      foundUser = data
    }

    console.log('🔵 Final foundUser:', foundUser)

    if (!foundUser) {
      console.error('❌ User not found in API response')
      throw new Error('User data not found')
    }

    console.log('✅ ✓ Loaded user from API:', foundUser)
    user.value = foundUser
    console.log('🔵 user.value set to:', user.value)
    
    // Fetch job applications after loading user
    await fetchJobApplications()

  } catch (e) {
    const errorMsg = e instanceof Error ? e.message : 'Unknown error'
    console.error('❌ Error loading user:', errorMsg, e)
    error.value = errorMsg
  } finally {
    loading.value = false
    console.log('🔵 fetchUserData() completed. loading:', loading.value, 'error:', error.value, 'user:', user.value ? 'EXISTS' : 'NULL')
  }
}

onMounted(() => {
  fetchUserData()
})

</script>
