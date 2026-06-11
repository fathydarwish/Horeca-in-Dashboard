<template>
  <admin-layout>
    <div class="grid grid-cols-12 gap-4 md:gap-6">
      <!-- User Metrics Cards - Full Width -->
      <div class="col-span-12">
        <ecommerce-metrics />
      </div>

      <!-- Monthly Target & Applications Status -->
      <div class="col-span-12 lg:col-span-6">
        <monthly-target />
      </div>
      <div class="col-span-12 lg:col-span-6">
        <applications-status />
      </div>

      <!-- Applications Timeline Chart - Full Width -->
      <div class="col-span-12">
        <statistics-chart />
      </div>
    </div>
  </admin-layout>
</template>

<script lang="ts">
import AdminLayout from '../components/layout/AdminLayout.vue'
import EcommerceMetrics from '../components/ecommerce/EcommerceMetrics.vue'
import MonthlyTarget from '../components/ecommerce/MonthlySale.vue'
import ApplicationsStatus from '../components/ecommerce/ApplicationsStatus.vue'
import StatisticsChart from '../components/ecommerce/StatisticsChart.vue'

export default {
  components: {
    AdminLayout,
    EcommerceMetrics,
    MonthlyTarget,
    ApplicationsStatus,
    StatisticsChart,
  },
  name: 'AdminDashboard',
}
</script>
