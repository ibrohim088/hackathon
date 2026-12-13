import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Discover' } },
    { path: '/destination/:id', name: 'destination', component: () => import('./views/DestinationView.vue'), props: true, meta: { title: 'Destination' } },
    { path: '/checker', name: 'checker', component: () => import('./views/CheckerView.vue'), meta: { title: 'AI Checker' } },
    { path: '/admin', name: 'admin', component: () => import('./views/AdminView.vue'), meta: { title: 'Admin' } },
    { path: '/:pathMatch(.*)*', name: 'notfound', component: () => import('./views/NotFoundView.vue'), meta: { title: 'Not found' } },
  ],
  scrollBehavior(to, _from, saved) {
    if (saved) return saved
    if (to.hash) return new Promise((res) => setTimeout(() => res({ el: to.hash, top: 130, behavior: 'smooth' }), 450))
    return { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = `${to.meta.title ?? ''} · Boramizmi AI`
})
