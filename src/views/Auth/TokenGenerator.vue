<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
    <div class="max-w-2xl mx-auto">
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          🔑 Token Generator
        </h1>
        <p class="text-gray-600 dark:text-gray-400 mb-8">
          مولد التوكن - للتطوير والاختبار فقط
        </p>

        <!-- Generate Random Token -->
        <div class="mb-8">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            1. توليد توكن عشوائي
          </h2>
          <button 
            @click="generateRandomToken"
            class="w-full px-6 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors font-medium mb-4"
          >
            🎲 Generate Random Token
          </button>
          
          <div v-if="randomToken" class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm font-medium text-green-800 dark:text-green-300">Generated Token:</span>
              <button 
                @click="copyToClipboard(randomToken)"
                class="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
              >
                📋 Copy
              </button>
            </div>
            <code class="block px-3 py-2 bg-green-100 dark:bg-green-900/30 rounded text-xs break-all font-mono">
              {{ randomToken }}
            </code>
          </div>
        </div>

        <!-- SQL Query to Insert Token -->
        <div class="mb-8">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            2. استعلام SQL لإدراج التوكن في قاعدة البيانات
          </h2>
          
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Admin ID (معرف المشرف):
            </label>
            <input 
              v-model="adminId"
              type="number"
              min="1"
              class="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              placeholder="1"
            />
          </div>

          <button 
            @click="generateSQL"
            class="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium mb-4"
          >
            📝 Generate SQL Query
          </button>

          <div v-if="sqlQuery" class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm font-medium text-blue-800 dark:text-blue-300">SQL Query:</span>
              <button 
                @click="copyToClipboard(sqlQuery)"
                class="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
              >
                📋 Copy
              </button>
            </div>
            <pre class="px-3 py-2 bg-blue-100 dark:bg-blue-900/30 rounded text-xs overflow-x-auto font-mono whitespace-pre-wrap">{{ sqlQuery }}</pre>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="border-t border-gray-200 dark:border-gray-700 pt-6">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            3. إجراءات سريعة
          </h2>
          
          <div class="space-y-3">
            <button 
              @click="goToLogin"
              class="w-full px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium flex items-center justify-center gap-2"
            >
              <span>🔐</span>
              <span>Go to Login Page</span>
            </button>
            
            <button 
              v-if="randomToken"
              @click="setTokenAndLogin"
              class="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
            >
              <span>✓</span>
              <span>Set This Token & Login</span>
            </button>
          </div>
        </div>

        <!-- Instructions -->
        <div class="mt-8 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
          <h3 class="text-sm font-semibold text-yellow-900 dark:text-yellow-200 mb-2">📌 التعليمات:</h3>
          <ol class="text-xs text-yellow-800 dark:text-yellow-300 space-y-1 list-decimal list-inside">
            <li>اضغط "Generate Random Token" لتوليد توكن عشوائي</li>
            <li>أدخل Admin ID (معرف المشرف من جدول admins)</li>
            <li>اضغط "Generate SQL Query" للحصول على استعلام SQL</li>
            <li>نفذ الاستعلام في قاعدة البيانات (phpMyAdmin أو MySQL)</li>
            <li>ارجع لصفحة Login والصق التوكن في "Manual Token Input"</li>
          </ol>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { setAuthToken } from '@/utils/auth'

const router = useRouter()

const randomToken = ref('')
const adminId = ref(1)
const sqlQuery = ref('')

function generateRandomToken() {
  // Generate 96-character random hex string (like PHP's bin2hex(random_bytes(48)))
  const chars = '0123456789abcdef'
  let token = ''
  for (let i = 0; i < 96; i++) {
    token += chars[Math.floor(Math.random() * chars.length)]
  }
  randomToken.value = token
  sqlQuery.value = '' // Reset SQL query
}

function generateSQL() {
  if (!randomToken.value) {
    generateRandomToken()
  }
  
  const now = new Date()
  const expiresAt = new Date(now.getTime() + 8 * 60 * 60 * 1000) // +8 hours
  
  const formatDateTime = (date: Date) => {
    return date.toISOString().slice(0, 19).replace('T', ' ')
  }
  
  sqlQuery.value = `-- Insert admin session with generated token
INSERT INTO admin_sessions (admin_id, token, issued_at, expires_at)
VALUES (
  ${adminId.value},
  '${randomToken.value}',
  '${formatDateTime(now)}',
  '${formatDateTime(expiresAt)}'
)
ON DUPLICATE KEY UPDATE token = VALUES(token);

-- Or delete old sessions and insert new one:
-- DELETE FROM admin_sessions WHERE admin_id = ${adminId.value};
-- INSERT INTO admin_sessions (admin_id, token, issued_at, expires_at)
-- VALUES (${adminId.value}, '${randomToken.value}', '${formatDateTime(now)}', '${formatDateTime(expiresAt)}');`
}

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text).then(() => {
    alert('✓ Copied to clipboard!')
  }).catch(() => {
    alert('❌ Failed to copy. Please copy manually.')
  })
}

function goToLogin() {
  router.push('/admin-login')
}

function setTokenAndLogin() {
  if (randomToken.value) {
    setAuthToken(randomToken.value, true)
    alert('✓ Token set successfully! Redirecting to dashboard...')
    router.push('/')
  }
}
</script>
