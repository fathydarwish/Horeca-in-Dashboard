<template>
  <AdminLayout>
    <div class="p-6 space-y-8">
      <header class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ t('roles.title') }}</h1>
          <p class="text-sm text-gray-600 dark:text-gray-400">{{ t('roles.subtitle') }}</p>
        </div>
      </header>

      <section class="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 space-y-4 shadow-sm">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">{{ t('roles.createRoleTitle') }}</h2>
          <span v-if="createRoleMessage" class="text-sm text-brand-600 dark:text-brand-400">{{ createRoleMessage }}</span>
        </div>
        <form @submit.prevent="createRole" class="space-y-4">
          <div>
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('roles.roleNameLabel') }}</label>
            <input
              v-model.trim="roleForm.role_name"
              type="text"
              required
              class="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="role_for_sales"
            />
          </div>
          <div>
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('roles.descriptionLabel') }}</label>
            <input
              v-model.trim="roleForm.role_desc"
              type="text"
              class="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="Optional description"
            />
          </div>
          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="creatingRole"
              class="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {{ creatingRole ? t('roles.saving') : t('roles.createRoleButton') }}
            </button>
          </div>
        </form>
      </section>

      <section class="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 space-y-4 shadow-sm">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">{{ t('roles.assignPermissionsTitle') }}</h2>
          <span v-if="permissionMessage" class="text-sm text-brand-600 dark:text-brand-400">{{ permissionMessage }}</span>
        </div>
        <form @submit.prevent="assignPermissions" class="space-y-4">
          <div>
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('roles.roleIdLabel') }}</label>
            <select
              v-model.number="permissionForm.role_id"
              required
              class="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white"
            >
              <option value="0" disabled>Select role</option>
              <option v-for="role in rolesList" :key="role.role_id" :value="role.role_id">
                {{ role.role_name }} (#{{ role.role_id }})
              </option>
            </select>
          </div>

          <div class="space-y-3">
            <p class="text-sm text-gray-600 dark:text-gray-300">{{ t('roles.permissionsHelperText') }}</p>
            <div
              v-for="(permission, index) in permissionForm.permissions"
              :key="index"
              class="grid gap-2 md:grid-cols-2 items-end"
            >
              <div>
                <label class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('roles.permissionCodeLabel') }}</label>
                <input
                  v-model.trim="permission.code"
                  type="text"
                  class="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white"
                  placeholder="e.g. admins.view"
                />
              </div>
              <div>
                <label class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('roles.permissionDescriptionLabel') }}</label>
                <input
                  v-model.trim="permission.description"
                  type="text"
                  class="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white"
                  placeholder="Short explanation"
                />
              </div>
              <button
                v-if="permissionForm.permissions.length > 1"
                type="button"
                @click="removePermissionRow(index)"
                class="text-sm text-red-500 self-start"
              >
                {{ t('roles.removePermissionButton') }}
              </button>
            </div>
            <button
              type="button"
              @click="addPermissionRow"
              class="text-sm text-brand-600 hover:underline"
            >
              {{ t('roles.addPermissionButton') }}
            </button>
          </div>

          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="assigningPermissions"
              class="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {{ assigningPermissions ? t('roles.applying') : t('roles.assignPermissionsButton') }}
            </button>
          </div>
        </form>
      </section>

      <section class="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 space-y-4 shadow-sm">
        <div class="flex flex-col gap-2">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">{{ t('roles.assignRoleTitle') }}</h2>
            <span v-if="assignmentMessage" class="text-sm text-brand-600 dark:text-brand-400">{{ assignmentMessage }}</span>
          </div>
          <p v-if="listError" class="text-sm text-red-600">{{ listError }}</p>
        </div>
        <form @submit.prevent="assignRole" class="space-y-4">
          <div class="grid gap-4 md:grid-cols-2">
            <div>
              <label class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('roles.adminIdLabel') }}</label>
              <select
                v-model.number="assignmentForm.admin_id"
                required
                class="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white"
              >
                <option value="0" disabled>{{ t('roles.selectAdminPlaceholder') }}</option>
                <option v-for="admin in adminsList" :key="admin.admin_id" :value="admin.admin_id">
                  {{ admin.username }} (#{{ admin.admin_id }})
                </option>
              </select>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ t('roles.roleIdLabel') }}</label>
              <select
                v-model.number="assignmentForm.role_id"
                required
                class="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white"
              >
                <option value="0" disabled>{{ t('roles.selectRolePlaceholder') }}</option>
                <option v-for="role in rolesList" :key="role.role_id" :value="role.role_id">
                  {{ role.role_name }} (#{{ role.role_id }})
                </option>
              </select>
            </div>
          </div>
          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="assigningRole"
              class="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {{ assigningRole ? t('roles.assigning') : t('roles.assignRoleButton') }}
            </button>
          </div>
        </form>
      </section>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import { getAuthHeaders } from '@/utils/auth'
import { useTranslation } from '@/composables/useTranslation'

const roleForm = ref({ role_name: '', role_desc: '' })
const permissionForm = ref({ role_id: 0, permissions: [{ code: '', description: '' }] })
const assignmentForm = ref({ admin_id: 0, role_id: 0 })
const rolesList = ref<{ role_id: number; role_name: string }[]>([])
const adminsList = ref<{ admin_id: number; username: string }[]>([])
const listError = ref<string | null>(null)

const { t } = useTranslation()

const createRoleMessage = ref<string | null>(null)
const permissionMessage = ref<string | null>(null)
const assignmentMessage = ref<string | null>(null)

const creatingRole = ref(false)
const assigningPermissions = ref(false)
const assigningRole = ref(false)

const handleResponse = async (response: Response) => {
  const text = await response.text()
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(text || 'Unexpected response')
  }
}

const createRole = async () => {
  if (!roleForm.value.role_name.trim()) return
  creatingRole.value = true
  createRoleMessage.value = null

  try {
    const res = await fetch('https://data.horeca-in.com/dashboard/admin/roles/create.php', {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(roleForm.value)
    })

    const payload = await handleResponse(res)
    if (!res.ok || !payload.success) {
      throw new Error(payload.error || `HTTP ${res.status}`)
    }

    createRoleMessage.value = payload.role_id
      ? `Created role #${payload.role_id}`
      : 'Role created'

    roleForm.value.role_name = ''
    roleForm.value.role_desc = ''
  } catch (error) {
    createRoleMessage.value = (error as Error).message
  } finally {
    creatingRole.value = false
  }
}

const addPermissionRow = () => {
  permissionForm.value.permissions.push({ code: '', description: '' })
}

const removePermissionRow = (index: number) => {
  if (permissionForm.value.permissions.length <= 1) return
  permissionForm.value.permissions.splice(index, 1)
}

const assignPermissions = async () => {
  const entries = permissionForm.value.permissions
    .map(({ code, description }) => ({
      code: code.trim(),
      description: description.trim()
    }))
    .filter(entry => entry.code)

  if (!permissionForm.value.role_id || !entries.length) {
    permissionMessage.value = 'Please provide a role ID and at least one permission.'
    return
  }

  assigningPermissions.value = true
  permissionMessage.value = null

  try {
    const res = await fetch('https://data.horeca-in.com/dashboard/admin/roles/assign_permissions.php', {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        role_id: permissionForm.value.role_id,
        permissions: entries.map(entry => ({
          permission_code: entry.code,
          permission_desc: entry.description || entry.code
        }))
      })
    })

    const decoded = await handleResponse(res)
    if (!res.ok || !decoded.success) {
      throw new Error(decoded.error || `HTTP ${res.status}`)
    }

    permissionMessage.value = `Assigned ${decoded.count ?? '0'} permissions`
    permissionForm.value.permissions = [{ code: '', description: '' }]
  } catch (error) {
    permissionMessage.value = (error as Error).message
  } finally {
    assigningPermissions.value = false
  }
}

const loadRoleAdminLists = async () => {
  listError.value = null
  try {
    const res = await fetch('https://data.horeca-in.com/dashboard/admin/roles/get_role.php', {
      headers: getAuthHeaders()
    })

    const data = await handleResponse(res)
    if (!res.ok || !data.success) {
      throw new Error(data.error || `HTTP ${res.status}`)
    }

    rolesList.value = Array.isArray(data.roles_list) ? data.roles_list : []
    adminsList.value = Array.isArray(data.admins_list) ? data.admins_list : []
  } catch (error) {
    listError.value = (error as Error).message
  }
}

onMounted(() => {
  loadRoleAdminLists()
})

const assignRole = async () => {
  if (!assignmentForm.value.admin_id || !assignmentForm.value.role_id) return
  assigningRole.value = true
  assignmentMessage.value = null

  try {
    const res = await fetch('https://data.horeca-in.com/dashboard/admin/roles/assign_admin.php', {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(assignmentForm.value)
    })

    const decoded = await handleResponse(res)
    if (!res.ok || !decoded.success) {
      throw new Error(decoded.error || `HTTP ${res.status}`)
    }

    assignmentMessage.value = 'Role attached successfully'
  } catch (error) {
    assignmentMessage.value = (error as Error).message
  } finally {
    assigningRole.value = false
  }
}
</script>
