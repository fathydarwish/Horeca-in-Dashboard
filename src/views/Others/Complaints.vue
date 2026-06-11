<template>
  <admin-layout>
    <div class="grid grid-cols-12 gap-4 md:gap-6">
      <div class="col-span-12">
        <component-card title="Complaints">
          <div class="p-6">
            <p class="text-gray-600">Complaints page is under development.</p>
          </div>
        </component-card>
      </div>
    </div>
  </admin-layout>
</template>

<script lang="ts">
import AdminLayout from '../../components/layout/AdminLayout.vue'
import ComponentCard from '@/components/common/ComponentCard.vue'

export default {
  components: {
    AdminLayout,
    ComponentCard,
  },
  name: 'Complaints',
}
</script>