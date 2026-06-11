import { createRouter, createWebHistory } from 'vue-router'
import { getAuthToken } from '@/utils/auth'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue'),
    meta: { title: 'Dashboard' },
  },
  {
    path: '/roles',
    name: 'RoleManager',
    component: () => import('../views/Roles/RoleManager.vue'),
    meta: { title: 'Roles' },
  },
  {
    path: '/job-seekers',
    name: 'JobSeekers',
    component: () => import('../views/Users/Employees.vue'),
    meta: { title: 'Job Seekers' },
  },
  {
    path: '/companies',
    name: 'Companies',
    component: () => import('../views/Users/Companies.vue'),
    meta: { title: 'Companies' },
  },
  {
    path: '/academies',
    name: 'Academies',
    component: () => import('../views/Users/Academies.vue'),
    meta: { title: 'Academies' },
  },
  {
    path: '/admins',
    name: 'Admins',
    component: () => import('../views/Users/Admins.vue'),
    meta: { title: 'Admins' },
  },
  {
    path: '/courses',
    name: 'Courses',
    component: () => import('../views/Courses/CoursesList.vue'),
    meta: { title: 'Courses' },
  },
  {
    path: '/courses/:id',
    name: 'CourseDetails',
    component: () => import('../views/Courses/CourseDetails.vue'),
    meta: { title: 'Course Details' },
  },
  {
    path: '/jobs',
    name: 'Jobs',
    component: () => import('../views/Jobs/Jobs.vue'),
    meta: { title: 'Jobs' },
  },
  {
    path: '/services',
    name: 'Services',
    component: () => import('../views/Services/Services.vue'),
    meta: { title: 'Services' },
  },
  {
    path: '/ads',
    name: 'AdsManager',
    component: () => import('../views/Ads/AdsManager.vue'),
    meta: { title: 'Advertisements' },
  },
  {
    path: '/news',
    name: 'NewsManager',
    component: () => import('../views/News/NewsManager.vue'),
    meta: { title: 'News Management' },
  },
  {
    path: '/notifications',
    name: 'Notifications',
    component: () => import('../views/Notifications/Notifications.vue'),
    meta: { title: 'Notifications' },
  },
  {
    path: '/reports',
    name: 'Reports',
    component: () => import('../views/Others/Reports.vue'),
    meta: { title: 'Reports' },
  },
  {
    path: '/analytics',
    name: 'Analytics',
    component: () => import('../views/Others/Analytics.vue'),
    meta: { title: 'Analytics' },
  },
  {
    path: '/support-tickets',
    name: 'SupportTickets',
    component: () => import('../views/Others/SupportTickets.vue'),
    meta: { title: 'Support Tickets' },
  },
  {
    path: '/complaints',
    name: 'Complaints',
    component: () => import('../views/Others/Complaints.vue'),
    meta: { title: 'Complaints' },
  },
  {
    path: '/user/:id',
    name: 'UserProfile',
    component: () => import('../views/Users/UserProfile.vue'),
    meta: { title: 'User Profile' },
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/Others/User-Profile.vue'),
    meta: { title: 'Profile' },
  },
  {
    path: '/master-data',
    name: 'MasterData',
    component: () => import('../views/Settings/MasterData.vue'),
    meta: { title: 'Master Data' },
  },
  {
    path: '/signin',
    name: 'Signin',
    component: () => import('../views/Auth/Signin.vue'),
    meta: { title: 'Signin' },
  },
  {
    path: '/admin-login',
    name: 'AdminLogin',
    component: () => import('../views/Auth/AdminLogin.vue'),
    meta: { title: 'Admin Login' },
  },
  {
    path: '/token-generator',
    name: 'TokenGenerator',
    component: () => import('../views/Auth/TokenGenerator.vue'),
    meta: { title: 'Token Generator' },
  },
  {
    path: '/signup',
    name: 'Signup',
    component: () => import('../views/Auth/Signup.vue'),
    meta: { title: 'Signup' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { left: 0, top: 0 }
  },
  routes,
})

const publicRoutes = new Set(['/admin-login', '/signin', '/token-generator', '/api-test'])

router.beforeEach((to, _from, next) => {
  const token = getAuthToken()

  if (!token && !publicRoutes.has(to.path)) {
    return next('/admin-login')
  }

  if (token && publicRoutes.has(to.path)) {
    return next('/')
  }

  document.title = `Vue.js ${to.meta?.title ?? ''} | TailAdmin - Vue.js Tailwind CSS Dashboard Template`
  next()
})

export default router
