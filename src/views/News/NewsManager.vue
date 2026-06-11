<template>
  <AdminLayout>
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ locale === 'ar' ? 'إدارة الأخبار' : 'News Management' }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ locale === 'ar' ? 'قم بإنشاء وعرض آخر الأخبار' : 'Create and view the latest news articles' }}</p>
        </div>
        <button 
          @click="toggleCreateForm"
          class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition flex items-center gap-2"
        >
          <span v-if="!showCreateForm">➕ {{ locale === 'ar' ? 'إضافة خبر' : 'Add News' }}</span>
          <span v-else>✕ {{ locale === 'ar' ? 'إغلاق النموذج' : 'Close Form' }}</span>
        </button>
      </div>

      <!-- Create News Form -->
      <transition 
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="transform scale-95 opacity-0"
        enter-to-class="transform scale-100 opacity-100"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="transform scale-100 opacity-100"
        leave-to-class="transform scale-95 opacity-0"
      >
        <div v-if="showCreateForm" class="bg-white dark:bg-gray-900 border border-brand-100 dark:border-brand-900/30 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-2">
            {{ editingArticleId ? (locale === 'ar' ? 'تعديل الخبر' : 'Edit Article') : (locale === 'ar' ? 'إنشاء خبر جديد' : 'Create New Article') }}
          </h3>
          <form @submit.prevent="submitNews" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ locale === 'ar' ? 'عنوان الخبر' : 'Title' }}</label>
              <input 
                v-model="newArticle.title"
                type="text"
                required
                class="w-full px-4 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none transition"
                :placeholder="locale === 'ar' ? 'أدخل العنوان هنا...' : 'Enter title here...'"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ locale === 'ar' ? 'المحتوى' : 'Body' }}</label>
              <textarea 
                v-model="newArticle.body"
                required
                rows="6"
                class="w-full px-4 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none transition resize-none"
                :placeholder="locale === 'ar' ? 'اكتب محتوى الخبر هنا...' : 'Write news content here...'"
              ></textarea>
            </div>
            <div class="flex justify-end gap-3 pt-2">
              <button 
                type="button" 
                @click="showCreateForm = false"
                class="px-6 py-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                {{ locale === 'ar' ? 'إلغاء' : 'Cancel' }}
              </button>
              <button 
                type="submit"
                :disabled="submitting"
                class="px-8 py-2 bg-brand-600 text-white font-bold rounded-lg hover:bg-brand-700 transition disabled:opacity-50"
              >
                <span v-if="submitting">{{ locale === 'ar' ? 'جاري الحفظ...' : 'Saving...' }}</span>
                <span v-else>{{ editingArticleId ? (locale === 'ar' ? 'تحديث الخبر' : 'Update News') : (locale === 'ar' ? 'نشر الخبر' : 'Publish News') }}</span>
              </button>
            </div>
          </form>
        </div>
      </transition>

      <!-- News List Section -->
      <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <h3 class="font-bold text-gray-900 dark:text-white">{{ locale === 'ar' ? 'الأخبار المنشورة' : 'Published News' }}</h3>
          <div class="flex items-center gap-2">
            <button 
              @click="fetchNews(1)" 
              class="p-2 text-gray-500 hover:text-brand-600 transition"
              title="Refresh"
            >
              🔄
            </button>
          </div>
        </div>

        <div v-if="loading" class="p-12 text-center text-gray-500">
          <svg class="animate-spin h-8 w-8 mx-auto mb-3 text-brand-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {{ locale === 'ar' ? 'جاري تحميل الأخبار...' : 'Loading news...' }}
        </div>
        
        <div v-else-if="news.length === 0" class="p-12 text-center text-gray-500">
          <p>{{ locale === 'ar' ? 'لا توجد أخبار منشورة بعد' : 'No news articles found yet' }}</p>
        </div>

        <div v-else class="divide-y divide-gray-100 dark:divide-gray-800">
          <div 
            v-for="article in news" 
            :key="article.id"
            class="p-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition"
          >
            <div class="flex items-start justify-between mb-2">
              <h4 class="text-xl font-bold text-gray-900 dark:text-white">{{ article.title }}</h4>
              <span class="text-xs text-gray-400 font-medium bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                #{{ article.id }} • {{ formatDate(article.created_at) }}
              </span>
            </div>
            <p class="text-gray-600 dark:text-gray-400 line-clamp-3 leading-relaxed">
              {{ article.body }}
            </p>
            <div class="mt-4 flex gap-2">
              <button 
                @click="viewDetails(article)"
                class="text-sm font-semibold text-brand-600 hover:text-brand-700 transition"
              >
                {{ locale === 'ar' ? 'اقرأ المزيد' : 'Read More' }} →
              </button>
              <button 
                @click="editArticle(article)"
                class="text-sm font-semibold text-gray-500 hover:text-brand-600 transition"
              >
                ✏️ {{ locale === 'ar' ? 'تعديل' : 'Edit' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-between border-t border-gray-200 dark:border-gray-800">
          <div class="text-sm text-gray-500">
            {{ locale === 'ar' ? 'صفحة' : 'Page' }} {{ currentPage }} {{ locale === 'ar' ? 'من' : 'of' }} {{ totalPages }}
          </div>
          <div class="flex gap-2">
            <button 
              @click="fetchNews(currentPage - 1)"
              :disabled="currentPage === 1"
              class="px-4 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-white dark:hover:bg-gray-800 transition disabled:opacity-50"
            >
              {{ locale === 'ar' ? 'السابق' : 'Previous' }}
            </button>
            <button 
              @click="fetchNews(currentPage + 1)"
              :disabled="currentPage === totalPages"
              class="px-4 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-white dark:hover:bg-gray-800 transition disabled:opacity-50"
            >
              {{ locale === 'ar' ? 'التالي' : 'Next' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Article Details Modal -->
    <div 
      v-if="selectedArticle"
      class="fixed inset-0 bg-black/60 z-99999 flex items-center justify-center p-4"
      @click.self="selectedArticle = null"
    >
      <div class="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
        <div class="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <h3 class="text-xl font-bold text-gray-900 dark:text-white">{{ selectedArticle.title }}</h3>
          <button @click="selectedArticle = null" class="text-gray-500 hover:text-gray-700 transition text-2xl">✕</button>
        </div>
        <div class="p-6 overflow-y-auto space-y-4">
          <div class="text-xs text-brand-600 font-bold uppercase tracking-wider">
            {{ formatDate(selectedArticle.created_at) }}
          </div>
          <div class="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
            {{ selectedArticle.body }}
          </div>
        </div>
        <div class="p-4 bg-gray-50 dark:bg-gray-800 flex justify-end">
          <button 
            @click="selectedArticle = null"
            class="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 transition"
          >
            {{ locale === 'ar' ? 'إغلاق' : 'Close' }}
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import { useLocale } from '@/composables/useLocale'
import { getAuthHeaders } from '@/utils/auth'

const { locale } = useLocale()

interface NewsArticle {
  id: number
  title: string
  body: string
  created_at: string
}

// APIs
const CREATE_NEWS_URL = 'https://data.horeca-in.com/dashboard/news/create_news.php'
const GET_NEWS_URL = 'https://data.horeca-in.com/dashboard/news/get_news.php'

// State
const news = ref<NewsArticle[]>([])
const loading = ref(true)
const submitting = ref(false)
const showCreateForm = ref(false)
const selectedArticle = ref<NewsArticle | null>(null)

const newArticle = ref({
  id: 0,
  title: '',
  body: ''
})
const editingArticleId = ref<number | null>(null)

// Pagination state
const currentPage = ref(1)
const totalPages = ref(1)
const limit = 10

const fetchNews = async (page = 1) => {
  loading.value = true
  try {
    const response = await fetch(`${GET_NEWS_URL}?page=${page}&limit=${limit}`, {
      headers: getAuthHeaders()
    })
    const data = await response.json()
    
    if (data.success) {
      news.value = data.data
      currentPage.value = data.pagination.page
      totalPages.value = data.pagination.total_pages
    }
  } catch (error) {
    console.error('Failed to fetch news:', error)
  } finally {
    loading.value = false
  }
}

const submitNews = async () => {
  submitting.value = true
  try {
    const response = await fetch(CREATE_NEWS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(newArticle.value)
    })
    
    const data = await response.json()
    if (data.success) {
      // Success logic
      const message = editingArticleId.value 
        ? (locale.value === 'ar' ? 'تم تحديث الخبر بنجاح!' : 'News updated successfully!')
        : (locale.value === 'ar' ? 'تم نشر الخبر بنجاح!' : 'News published successfully!')
      
      resetForm()
      await fetchNews(currentPage.value)
      alert(message)
    } else {
      alert(data.error || 'Failed to process news')
    }
  } catch (error) {
    console.error('Failed to submit news:', error)
    alert('An error occurred during submission')
  } finally {
    submitting.value = false
  }
}

const toggleCreateForm = () => {
  if (showCreateForm.value) {
    resetForm()
  } else {
    showCreateForm.value = true
  }
}

const resetForm = () => {
  newArticle.value = { id: 0, title: '', body: '' }
  editingArticleId.value = null
  showCreateForm.value = false
}

const editArticle = (article: NewsArticle) => {
  newArticle.value = { 
    id: article.id,
    title: article.title,
    body: article.body
  }
  editingArticleId.value = article.id
  showCreateForm.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const viewDetails = (article: NewsArticle) => {
  selectedArticle.value = article
}

onMounted(() => {
  fetchNews()
})
</script>

<style scoped>
.z-99999 {
  z-index: 99999;
}
</style>
