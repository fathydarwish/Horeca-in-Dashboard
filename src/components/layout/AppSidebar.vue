<template>
  <aside :class="[
    'mt-16 flex flex-col lg:mt-0 top-0 px-5 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-99999',
    sideClass,
    borderClass,
    {
      'lg:fixed lg:w-[290px]': isExpanded || isHovered,
      'lg:fixed lg:w-[90px]': !isExpanded && !isHovered,
      'absolute w-[290px] inset-y-0': true,
      'translate-x-0': isMobileOpen,
      '-translate-x-full': !isMobileOpen && !isRTL,
      'translate-x-full': !isMobileOpen && isRTL,
      'lg:translate-x-0': true,
      'lg:block': true,
    },
  ]" @mouseenter="!isExpanded && (isHovered = true)" @mouseleave="isHovered = false">
    <div :class="[
      'py-8 flex',
      !isExpanded && !isHovered ? 'lg:justify-center' : justifyWhenExpanded,
    ]">
      <router-link to="/">
        <div class="flex items-center gap-2">
          <img v-if="isExpanded || isHovered || isMobileOpen" src="/images/logo/LOGO-4.png" alt="Logo"
            width="40" height="40" />
          <img v-if="isExpanded || isHovered || isMobileOpen" src="/images/logo/logo.png" alt="Logo"
             style="height: 40px;" />
        </div>
      </router-link>
    </div>
    <div class="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar" style="overflow: auto; height: 84vh;">
      <nav class="mb-6">
        <div class="flex flex-col gap-0">
          <div v-for="(menuGroup, groupIndex) in menuGroups" :key="groupIndex">
            <h2 v-if="menuGroup.label" :class="[
              'mb-2 text-xs uppercase flex leading-[20px] text-gray-400 tracking-[0.2em]',
              !isExpanded && !isHovered
                ? 'lg:justify-center'
                : justifyWhenExpanded,
            ]">
              {{ getGroupLabel(menuGroup) }}
            </h2>
            <ul class="flex flex-col gap-4">
              <li v-for="(item, index) in menuGroup.items" :key="item.name">
                <button v-if="item.subItems" @click="toggleSubmenu(groupIndex, index)" :class="[
                  'menu-item group w-full',
                  {
                    'menu-item-active': isSubmenuOpen(groupIndex, index),
                    'menu-item-inactive': !isSubmenuOpen(groupIndex, index),
                  },
                  !isExpanded && !isHovered
                    ? 'lg:justify-center'
                    : justifyWhenExpandedLg,
                ]">
                  <span :class="[
                    isSubmenuOpen(groupIndex, index)
                      ? 'menu-item-icon-active'
                      : 'menu-item-icon-inactive',
                  ]">
                    <component :is="item.icon" />
                  </span>
                  <span v-if="isExpanded || isHovered || isMobileOpen" class="menu-item-text">{{ getLabel(item.name, item.nameAr) }}</span>
                  <ChevronDownIcon v-if="isExpanded || isHovered || isMobileOpen" :class="[
                    autoMarginClass,
                    'w-5 h-5 transition-transform duration-200',
                    {
                      'rotate-180 text-brand-500': isSubmenuOpen(
                        groupIndex,
                        index
                      ),
                    },
                  ]" />
                </button>
                <router-link v-else-if="item.path" :to="item.path" :class="[
                  'menu-item group',
                  {
                    'menu-item-active': isActive(item.path),
                    'menu-item-inactive': !isActive(item.path),
                  },
                ]">
                  <span :class="[
                    isActive(item.path)
                      ? 'menu-item-icon-active'
                      : 'menu-item-icon-inactive',
                  ]">
                    <component :is="item.icon" />
                  </span>
                  <span v-if="isExpanded || isHovered || isMobileOpen" class="menu-item-text">{{ getLabel(item.name, item.nameAr) }}</span>
                </router-link>
                <transition @enter="startTransition" @after-enter="endTransition" @before-leave="startTransition"
                  @after-leave="endTransition">
                  <div v-show="isSubmenuOpen(groupIndex, index) &&
                    (isExpanded || isHovered || isMobileOpen)
                    ">
                    <ul :class="subMenuIndentClass">
                      <li v-for="subItem in item.subItems" :key="subItem.name">
                        <router-link :to="subItem.path" :class="[
                          'menu-dropdown-item',
                          {
                            'menu-dropdown-item-active': isActive(
                              subItem.path
                            ),
                            'menu-dropdown-item-inactive': !isActive(
                              subItem.path
                            ),
                          },
                        ]">
                          {{ getLabel(subItem.name, subItem.nameAr) }}
                          <span :class="['flex items-center gap-1', autoMarginClass]">
                            <span v-if="subItem.new" :class="[
                              'menu-dropdown-badge',
                              {
                                'menu-dropdown-badge-active': isActive(
                                  subItem.path
                                ),
                                'menu-dropdown-badge-inactive': !isActive(
                                  subItem.path
                                ),
                              },
                            ]">
                              new
                            </span>
                            <span v-if="subItem.pro" :class="[
                              'menu-dropdown-badge',
                              {
                                'menu-dropdown-badge-active': isActive(
                                  subItem.path
                                ),
                                'menu-dropdown-badge-inactive': !isActive(
                                  subItem.path
                                ),
                              },
                            ]">
                              pro
                            </span>
                          </span>
                        </router-link>
                      </li>
                    </ul>
                  </div>
                </transition>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useLocale } from '@/composables/useLocale';

import {
  GridIcon,       // أيقونة الشبكة - تستخدم للداشبورد
  UserGroupIcon,  // أيقونة مجموعة المستخدمين - تستخدم لإدارة الباحثين عن عمل
  // BarChartIcon,   // أيقونة الرسم البياني - تستخدم للتقارير
  BellIcon,       // أيقونة الجرس - تستخدم للإشعارات
  // SupportIcon,    // أيقونة الدعم - تستخدم لصفحة الدعم والشكاوى
  SettingsIcon,   // أيقونة الإعدادات - تستخدم لصفحة الإعدادات
  // PieChartIcon,   // أيقونة الرسم البياني الدائري - تستخدم للإحصائيات
  ChevronDownIcon,// أيقونة السهم لأسفل - تستخدم للقوائم المنسدلة
  FolderIcon,     // أيقونة المجلد - مناسبة لصفحة الكورسات
  ArchiveIcon,    // أيقونة مستودع - مناسبة لصفحة الإعلانات
} from "../../icons";
import BoxCubeIcon from "@/icons/BoxCubeIcon.vue";
// import { PlugInIcon } from "../../icons";
import { useSidebar } from "@/composables/useSidebar";

const route = useRoute();

const { isExpanded, isMobileOpen, isHovered, openSubmenu } = useSidebar();

interface SubMenuItem {
  name: string;
  nameAr?: string;
  path: string;
  pro?: boolean;
  new?: boolean;
}

import type { Component } from 'vue';

interface MenuItem {
  icon: Component
  name: string
  nameAr?: string
  path?: string
  subItems?: SubMenuItem[]
}

interface MenuGroup {
  label?: string
  labelAr?: string
  items: MenuItem[]
}

const menuGroups: MenuGroup[] = [
  {
    label: 'Overview',
    labelAr: 'نظرة عامة',
    items: [
      {
        icon: GridIcon,
        name: "Dashboard",
        nameAr: "لوحة القيادة",
        path: "/",
      },
      {
        icon: BellIcon,
        name: "Notifications",
        nameAr: "الإشعارات",
        path: "/notifications",
      },
    ],
  },
  {
    label: 'Settings',
    labelAr: 'الإعدادات العامة',
    items: [
      {
        icon: SettingsIcon,
        name: "Administration",
        nameAr: "إدارة الحوكمة",
        subItems: [
          { name: "Admin Management", nameAr: "إدارة المشرفين", path: "/admins", pro: false },
          { name: "Master Data", nameAr: "البيانات الأساسية", path: "/master-data", pro: false },
          // { name: "System Settings", nameAr: "إعدادات النظام", path: "/settings", pro: false },
        ],
      },
    ],
  },
  {
    label: 'Operational Control',
    labelAr: 'العمليات التشغيلية',
    items: [
      {
        icon: UserGroupIcon,
        name: "Users Management",
        nameAr: "إدارة المستخدمين",
        subItems: [
          { name: "Job Seekers", nameAr: "الباحثين عن عمل", path: "/job-seekers", pro: false },
          { name: "Companies", nameAr: "الشركات", path: "/companies", pro: false },
          { name: "Academies", nameAr: "الأكاديميات", path: "/academies", pro: false },
        ],
      },
      {
        icon: FolderIcon,
        name: "Courses",
        nameAr: "الكورسات",
        path: "/courses",
      },
      {
        icon: BoxCubeIcon,
        name: "Jobs Management",
        nameAr: "إدارة الوظائف",
        path: "/jobs",
      },
      // {
      //   icon: PlugInIcon,
      //   name: "Services",
      //   nameAr: "الخدمات",
      //   path: "/services",
      // },
    ],
  },
  {
    label: 'Marketing',
    labelAr: 'التسويق',
    items: [
      {
        icon: ArchiveIcon,
        name: "Ads",
        nameAr: "الإعلانات",
        path: "/ads",
      },
      {
        icon: ArchiveIcon, // Using ArchiveIcon for News as well, or I can search for another
        name: "News",
        nameAr: "إدارة الأخبار",
        path: "/news",
      },
    ],
  },
  // {
  //   label: 'Insights & Support',
  //   labelAr: 'التحليلات والدعم',
  //   items: [
  //     {
  //       icon: BarChartIcon,
  //       name: "Reports & Analytics",
  //       nameAr: "التقارير والتحليلات",
  //       subItems: [
  //         { name: "Reports", nameAr: "التقارير", path: "/reports", pro: false },
  //         { name: "Analytics Overview", nameAr: "ملخص التحليلات", path: "/analytics", pro: false },
  //       ],
  //     },
  //     {
  //       icon: SupportIcon,
  //       name: "Support & Complaints",
  //       nameAr: "الدعم والشكاوى",
  //       subItems: [
  //         { name: "Support Tickets", nameAr: "تذاكر الدعم", path: "/support-tickets", pro: false },
  //         { name: "Complaints", nameAr: "الشكاوى", path: "/complaints", pro: false },
  //       ],
  //     },
  //     // {
  //     //   name: "Subscriptions & Payments",
  //     //   nameAr: "الاشتراكات والمدفوعات",
  //     //   icon: PieChartIcon,
  //     //   subItems: [
  //     //     { name: "Manage Packages", nameAr: "إدارة الباقات", path: "/packages", pro: false },
  //     //     { name: "Payment History", nameAr: "سجل المدفوعات", path: "/payments", pro: false },
  //     //     { name: "Financial Analytics", nameAr: "تحليلات مالية", path: "/financial-analytics", pro: false },
  //     //   ],
  //     // },
  //   ],
  // },
]

// Helper to display label based on current locale
const { locale } = useLocale()
const getLabel = (en: string, ar?: string) => (locale.value === 'ar' && ar ? ar : en)
const getGroupLabel = (group: MenuGroup) => (locale.value === 'ar' && group.labelAr ? group.labelAr : group.label ?? '')

// Computed helpers for RTL/LTR adjustments
const isRTL = computed(() => locale.value === 'ar')
const sideClass = computed(() => (isRTL.value ? 'right-0' : 'left-0'))
const borderClass = computed(() => (isRTL.value ? 'border-l border-gray-200' : 'border-r border-gray-200'))
const justifyWhenExpanded = computed(() => (isRTL.value ? 'justify-start' : 'justify-start'))
const justifyWhenExpandedLg = computed(() => (isRTL.value ? 'lg:justify-start' : 'lg:justify-start'))
const subMenuIndentClass = computed(() => (isRTL.value ? 'mt-2 space-y-1 mr-9' : 'mt-2 space-y-1 ml-9'))
const autoMarginClass = computed(() => (isRTL.value ? 'mr-auto' : 'ml-auto'))

const isActive = (path: string): boolean => route.path === path;

const toggleSubmenu = (groupIndex: number, itemIndex: number): void => {
  const key = `${groupIndex}-${itemIndex}`;
  openSubmenu.value = openSubmenu.value === key ? null : key;
};

const isAnySubmenuRouteActive = computed((): boolean => {
  return menuGroups.some((group) =>
    group.items.some(
      (item) =>
        item.subItems && item.subItems.some((subItem) => isActive(subItem.path))
    )
  );
});

const isSubmenuOpen = (groupIndex: number, itemIndex: number): boolean => {
  const key = `${groupIndex}-${itemIndex}`;
  const currentItem = menuGroups[groupIndex]?.items[itemIndex];
  if (!currentItem?.subItems) return false;
  return (
    openSubmenu.value === key ||
    (isAnySubmenuRouteActive.value &&
      currentItem.subItems.some((subItem) => isActive(subItem.path)))
  );
};

// interface TransitionElement extends HTMLElement {
//   style: CSSStyleDeclaration;
//   scrollHeight: number;
//   offsetHeight: number;
// }

const startTransition = (el: Element): void => {
  const element = el as HTMLElement;
  requestAnimationFrame(() => {
    element.style.height = "auto";
    const height = element.scrollHeight;
    element.style.height = "0px";
    void element.offsetHeight; // force reflow
    element.style.height = `${height}px`;
  });
};

const endTransition = (el: Element): void => {
  const element = el as HTMLElement;
  element.style.height = "";
};
</script>
