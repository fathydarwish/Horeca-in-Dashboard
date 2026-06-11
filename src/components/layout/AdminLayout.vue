<template>
  <div class="min-h-screen xl:flex">
    <app-sidebar />
    <Backdrop />
    <div
      class="flex-1 transition-all duration-300 ease-in-out"
      :class="[contentMarginClass]"
    >
      <app-header />
      <div class="p-4 mx-auto max-w-(--breakpoint-2xl)">
        <slot></slot>
      </div>
    </div>
  </div>
</template>
 
 <script setup lang="ts">
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'
import { useSidebar } from '@/composables/useSidebar'
import Backdrop from './Backdrop.vue'
import { computed } from 'vue'
import { useLocale } from '@/composables/useLocale'

const { isExpanded, isHovered, isMobileOpen } = useSidebar()
const { locale } = useLocale()

const isRTL = computed(() => locale.value === 'ar')

const contentMarginClass = computed(() => {
  // If mobile sidebar is open it overlays the content -> no margin
  if (isMobileOpen.value) return isRTL.value ? 'lg:mr-0' : 'lg:ml-0'

  // When sidebar is expanded (desktop) reserve space
  if (isExpanded.value || isHovered.value) return isRTL.value ? 'lg:mr-[290px]' : 'lg:ml-[290px]'

  // When collapsed, keep 90px margin for icon-only sidebar
  return isRTL.value ? 'lg:mr-[90px]' : 'lg:ml-[90px]'
})
</script>
