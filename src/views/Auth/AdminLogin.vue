<template>
  <div class="min-h-screen bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center p-4">
    <div class="bg-white dark:bg-gray-900 rounded-xl shadow-2xl max-w-md w-full p-8">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">Admin Login</h1>
        <p class="text-gray-600 dark:text-gray-400">تسجيل دخول المشرف</p>
      </div>

      <form @submit.prevent="login" class="space-y-6">
        <div v-if="error" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div class="flex items-start gap-3">
            <span class="text-2xl">⚠️</span>
            <div class="flex-1">
              <h4 class="text-red-900 dark:text-red-200 font-semibold mb-2">خطأ في تسجيل الدخول</h4>
              <p class="text-red-800 dark:text-red-300 text-sm whitespace-pre-line">{{ error }}</p>
              <div class="mt-3 pt-3 border-t border-red-200 dark:border-red-700">
                <p class="text-xs text-red-700 dark:text-red-400 mb-2">💡 <strong>حل مؤقت:</strong></p>
                <p class="text-xs text-red-600 dark:text-red-400">استخدم قسم "Manual Token Input" بالأسفل للدخول مباشرة</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Username / اسم المستخدم
          </label>
          <input 
            v-model="credentials.username"
            type="text"
            required
            class="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            placeholder="Enter username"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Password / كلمة المرور
          </label>
          <input 
            v-model="credentials.password"
            type="password"
            required
            class="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            placeholder="Enter password"
          />
        </div>

        <div class="flex items-center">
          <input 
            v-model="credentials.remember"
            type="checkbox"
            id="remember"
            class="w-4 h-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500"
          />
          <label for="remember" class="ml-2 text-sm text-gray-700 dark:text-gray-300">
            Remember me / تذكرني
          </label>
        </div>

        <button 
          type="submit"
          :disabled="loading"
          class="w-full px-6 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="loading" class="flex items-center justify-center gap-2">
            <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Logging in...
          </span>
          <span v-else>Login / تسجيل الدخول</span>
        </button>

        <!-- Manual Token Input (for testing) -->
        <!-- <div class="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <details class="cursor-pointer" open>
            <summary class="text-sm font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 mb-3 flex items-center gap-2">
              <span>🔑</span>
              <span>Manual Token Input (إدخال التوكن يدوياً)</span>
            </summary>
            <div class="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-3">
              <p class="text-xs text-blue-800 dark:text-blue-300 mb-2">
                <strong>💡 للدخول بدون تسجيل دخول:</strong>
              </p>
              <ol class="text-xs text-blue-700 dark:text-blue-400 space-y-1 list-decimal list-inside">
                <li>احصل على Token من قاعدة البيانات (جدول admin_sessions)</li>
                <li>أو استخدم هذا التوكن التجريبي:</li>
              </ol>
              <code class="block mt-2 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 rounded text-xs break-all">
                test_token_abc123def456ghi789jkl012
              </code>
            </div>
            <div class="space-y-2">
              <input 
                v-model="manualToken"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm font-mono"
                placeholder="الصق التوكن هنا..."
              />
              <button 
                type="button"
                @click="setManualToken"
                class="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
              >
                ✓ Set Token & Login
              </button>
              <button 
                type="button"
                @click="goToTokenGenerator"
                class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                🔑 Generate New Token
              </button>
            </div>
          </details>
        </div> -->
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { setAuthToken } from '@/utils/auth'
import { setAdminSession } from '@/composables/useAdminSession'

const router = useRouter()

const credentials = ref({
  username: '',
  password: '',
  remember: false
})

const manualToken = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

const LOGIN_API_URL = 'https://data.horeca-in.com/dashboard/admin/login.php'

async function login() {
  loading.value = true
  error.value = null

  try {
    console.log('🔵 Credentials:', { username: credentials.value.username, password: '***' })

    const response = await fetch(LOGIN_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: credentials.value.username,
        password: credentials.value.password,
      })
    })

    console.log('🔵 Response:', response)
    console.log('🔵 Response status:', response.status, response.statusText)
    console.log('🔵 Response headers:', Object.fromEntries(response.headers.entries()))

    // Get response text first to handle non-JSON responses
    const responseText = await response.text()
    console.log('🔵 Response text:', responseText)
    
    // Special handling for empty 500 errors
    if (response.status === 500 && !responseText) {
      console.error('❌ Server returned 500 with empty response')
      throw new Error('خطأ في السيرفر (500). الرجاء التحقق من:\n1. اتصال قاعدة البيانات\n2. وجود جدول admins\n3. صحة بيانات الدخول\n\nأو استخدم "Manual Token Input" للدخول مؤقتاً')
    }

    // Try to parse as JSON
    let data
    try {
      data = JSON.parse(responseText)
      console.log('✅ Parsed JSON data:', data)
    } catch (jsonError) {
      console.error('❌ Failed to parse JSON:', jsonError)
      console.error('❌ Raw response:', responseText)
      throw new Error(`Server returned invalid JSON. Status: ${response.status}. Response: ${responseText.substring(0, 200)}`)
    }

    if (!response.ok) {
      console.error('❌ Response not OK:', response.status)
      throw new Error(data.error || data.message || `Server error: ${response.status}`)
    }

    if (!data.success) {
      console.error('❌ API returned success=false:', data)
      throw new Error(data.error || data.message || 'Login failed')
    }

    if (!data.token) {
      console.error('❌ No token in response:', data)
      throw new Error('No token received from server')
    }

    console.log('✅ Login successful! Token received:', data.token.substring(0, 20) + '...')
    setAuthToken(data.token, true)
    setAdminSession({
      admin_id: data.admin?.admin_id,
      username: data.admin?.username || credentials.value.username,
      displayName: data.admin?.name || data.admin?.username || credentials.value.username,
      email: data.admin?.email || ''
    })
    router.push('/')

  } catch (e) {
    const err = e as Error
    console.error('❌ Login error:', err)
    error.value = err.message
  } finally {
    loading.value = false
  }
}

function setManualToken() {
  if (manualToken.value) {
    setAuthToken(manualToken.value, true)
    setAdminSession({
      displayName: 'Manual Token Admin',
      username: 'manual-token'
    })
    alert('Token set successfully!')
    router.push('/')
  }
}

function goToTokenGenerator() {
  router.push('/token-generator')
}
</script>
