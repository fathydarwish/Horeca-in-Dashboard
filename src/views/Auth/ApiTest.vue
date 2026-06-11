<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
    <div class="max-w-4xl mx-auto">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">API Testing Tool</h1>
      
      <!-- Test Results -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4">Test Login API</h2>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2">Username</label>
            <input 
              v-model="testUsername"
              type="text"
              class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
              placeholder="Enter username"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium mb-2">Password</label>
            <input 
              v-model="testPassword"
              type="password"
              class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
              placeholder="Enter password"
            />
          </div>
          
          <div class="flex gap-3">
            <button 
              @click="testViaProxy"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Test via Proxy (/api/...)
            </button>
            
            <button 
              @click="testDirect"
              class="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Test Direct (https://...)
            </button>
          </div>
        </div>
      </div>

      <!-- Response Display -->
      <div v-if="testResult" class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <h3 class="text-lg font-semibold mb-4">Response:</h3>
        
        <div class="space-y-4">
          <div>
            <div class="text-sm font-medium text-gray-500 mb-1">Status:</div>
            <div class="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded font-mono text-sm">
              {{ testResult.status }} {{ testResult.statusText }}
            </div>
          </div>
          
          <div>
            <div class="text-sm font-medium text-gray-500 mb-1">Headers:</div>
            <pre class="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded font-mono text-xs overflow-x-auto">{{ JSON.stringify(testResult.headers, null, 2) }}</pre>
          </div>
          
          <div>
            <div class="text-sm font-medium text-gray-500 mb-1">Raw Response:</div>
            <pre class="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded font-mono text-xs overflow-x-auto max-h-96">{{ testResult.text }}</pre>
          </div>
          
          <div v-if="testResult.json">
            <div class="text-sm font-medium text-gray-500 mb-1">Parsed JSON:</div>
            <pre class="px-3 py-2 bg-green-50 dark:bg-green-900/20 rounded font-mono text-xs overflow-x-auto">{{ JSON.stringify(testResult.json, null, 2) }}</pre>
          </div>
          
          <div v-if="testResult.error" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-4">
            <div class="text-sm font-medium text-red-600 mb-1">Error:</div>
            <div class="text-red-800 dark:text-red-300">{{ testResult.error }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface TestResult {
  status?: number
  statusText?: string
  headers?: Record<string, string>
  text?: string
  json?: unknown
  error?: string
}

const testUsername = ref('')
const testPassword = ref('')
const testResult = ref<TestResult | null>(null)

async function testViaProxy() {
  testResult.value = null
  
  try {
    const url = '/api/dashboard/admin/login.php'
    console.log('🧪 Testing via proxy:', url)
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: testUsername.value,
        password: testPassword.value,
      })
    })
    
    const text = await response.text()
    const headers = Object.fromEntries(response.headers.entries())
    
    let json = null
    let error = null
    
    try {
      json = JSON.parse(text)
    } catch (e) {
      error = 'Failed to parse JSON: ' + (e as Error).message
    }
    
    testResult.value = {
      status: response.status,
      statusText: response.statusText,
      headers,
      text,
      json,
      error: error || undefined,
    }
    
    console.log('🧪 Test result:', testResult.value)
    
  } catch (e) {
    testResult.value = {
      error: (e as Error).message
    }
  }
}

async function testDirect() {
  testResult.value = null
  
  try {
    const url = 'https://data.horeca-in.com/dashboard/admin/login.php'
    console.log('🧪 Testing direct:', url)
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: testUsername.value,
        password: testPassword.value,
      })
    })
    
    const text = await response.text()
    const headers = Object.fromEntries(response.headers.entries())
    let json = null
    let error = null
    
    try {
      json = JSON.parse(text)
    } catch (e) {
      error = 'Failed to parse JSON: ' + (e as Error).message
    }
    
    testResult.value = {
      status: response.status,
      statusText: response.statusText,
      headers,
      text,
      json,
      error: error || undefined,
    }
    
    console.log('🧪 Test result:', testResult.value)
    
  } catch (e) {
    testResult.value = {
      error: (e as Error).message
    }
  }
}
</script>
