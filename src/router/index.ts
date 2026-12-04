import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/tabs/home' },
  { path: '/login', component: () => import('@/views/auth/LoginPage.vue'), meta: { guestOnly: true } },
  { path: '/register', component: () => import('@/views/auth/RegisterPage.vue'), meta: { guestOnly: true } },
  {
    path: '/tabs/',
    component: () => import('@/views/user/TabsPage.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/tabs/home' },
      { path: 'home', component: () => import('@/views/user/HomePage.vue') },
      { path: 'search', component: () => import('@/views/user/SearchPage.vue') },
      { path: 'favoris', component: () => import('@/views/user/FavoritesPage.vue') },
      { path: 'notifications', component: () => import('@/views/user/NotificationsPage.vue') },
      { path: 'profile', component: () => import('@/views/user/ProfilePage.vue') },
    ],
  },
  { path: '/radios', component: () => import('@/views/user/RadioListPage.vue'), meta: { requiresAuth: true } },
  { path: '/radio/:id', component: () => import('@/views/user/RadioDetailPage.vue'), meta: { requiresAuth: true } },
  { path: '/player/:id', component: () => import('@/views/user/PlayerPage.vue'), meta: { requiresAuth: true } },

  { path: '/admin', component: () => import('@/views/admin/AdminDashboardPage.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/users', component: () => import('@/views/admin/AdminUserListPage.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/users/:uid', component: () => import('@/views/admin/AdminUserDetailPage.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/radios', component: () => import('@/views/admin/AdminRadioListPage.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/radios/new', component: () => import('@/views/admin/AdminRadioFormPage.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/radios/:id/edit', component: () => import('@/views/admin/AdminRadioFormPage.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/profile', component: () => import('@/views/admin/AdminProfilePage.vue'), meta: { requiresAdmin: true } },
];

const router = createRouter({ history: createWebHistory(import.meta.env.BASE_URL), routes });

// Guards côté interface uniquement : le backend refait toujours les vérifications.
router.beforeEach(async (to) => {
  const auth = useAuthStore();
  await auth.whenReady();
  if (to.meta.guestOnly && auth.user) return auth.isAdmin ? '/admin' : '/tabs/home';
  if ((to.meta.requiresAuth || to.meta.requiresAdmin) && !auth.user) return '/login';
  if (to.meta.requiresAdmin && !auth.isAdmin) return '/tabs/home';
  return true;
});

export default router;
