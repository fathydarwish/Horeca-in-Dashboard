<template>
    <admin-layout>
        <div class="grid grid-cols-12 gap-4 md:gap-6">
            <div class="col-span-12">
                <component-card :title="t('notifications.sendNotification')">
                    <form @submit.prevent="sendNotification" class="space-y-4">
                        <div class="grid grid-cols-12 gap-4">
                            <div class="col-span-12 md:col-span-6">
                                <label for="topic" class="block text-sm font-medium text-gray-700">{{
                                    t('notifications.topic') }}</label>
                                <select id="topic" v-model="form.topic" required
                                    class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                                    <option value="broadcast">{{ t('notifications.Broadcast') }}</option>
                                    <option value="jobs">{{ t('notifications.Jobs') }}</option>
                                    <option value="companies">{{ t('notifications.Companies') }}</option>
                                    <option value="academies">{{ t('notifications.Academies') }}</option>
                                </select>
                            </div>
                            <div class="col-span-12 md:col-span-6">
                                <label for="title" class="block text-sm font-medium text-gray-700">{{
                                    t('notifications.notificationTitle') }}</label>
                                <input id="title" v-model="form.title" type="text" required
                                    class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                    :placeholder="t('notifications.titlePlaceholder')" />
                            </div>
                        </div>
                        <div>
                            <label for="body" class="block text-sm font-medium text-gray-700">{{ t('notifications.body')
                                }}</label>
                            <textarea id="body" v-model="form.body" required rows="4"
                                class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                :placeholder="t('notifications.bodyPlaceholder')"></textarea>
                        </div>
                        <div>
                            <label for="route" class="block text-sm font-medium text-gray-700">{{
                                t('notifications.route') }}</label>
                            <input id="route" v-model="form.route" type="text"
                                class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                :placeholder="t('notifications.routePlaceholder')" />
                        </div>
                        <button type="submit" :disabled="loading"
                            class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50">
                            {{ loading ? t('notifications.sending') : t('notifications.send') }}
                        </button>
                    </form>
                    <div v-if="resultMessage" class="mt-4">
                        <p :class="[
                            'rounded-md p-4',
                            isSuccess ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700',
                        ]">
                            {{ resultMessage }}
                        </p>
                    </div>
                </component-card>
            </div>
        </div>
    </admin-layout>
</template>

<script lang="ts">
import { ref } from 'vue'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import ComponentCard from '@/components/common/ComponentCard.vue'
import { useTranslation } from '@/composables/useTranslation'

export default {
    components: {
        AdminLayout,
        ComponentCard,
    },
    name: 'Notifications',
    setup() {
        const { t } = useTranslation()
        const form = ref({
            topic: '',
            title: '',
            body: '',
            route: '',
        })
        const loading = ref(false)
        const resultMessage = ref('')
        const isSuccess = ref<boolean | null>(null)

        const sendNotification = async () => {
            loading.value = true
            resultMessage.value = ''
            isSuccess.value = null

            try {
                const res = await fetch('/fcm/send.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(form.value),
                })

                const data = await res.json()
                if (res.ok && data?.success) {
                    isSuccess.value = true
                    resultMessage.value = t('notifications.successMessage')
                } else {
                    isSuccess.value = false
                    resultMessage.value = t('notifications.failureMessage')
                }
            } catch (err) {
                isSuccess.value = false
                resultMessage.value = t('notifications.failureMessage')
            } finally {
                loading.value = false
            }
        }

        return {
            form,
            loading,
            resultMessage,
            isSuccess,
            sendNotification,
            t,
        }
    },
}
</script>