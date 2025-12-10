import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store'

// 静态导入组件，避免懒加载 chunk 首次加载异常
const HomeView = () => import('@/views/HomeView.vue')
const PlayerView = () => import('@/views/PlayerView.vue')
const LoginView = () => import('@/views/LoginView.vue')
const RegisterView = () => import('@/views/RegisterView.vue')
const LibraryView = () => import('@/views/LibraryView.vue')
const VisualizerView = () => import('@/views/VisualizerView.vue')
const AnalyticsView = () => import('@/views/AnalyticsView.vue')
const AdminView = () => import('@/views/AdminView.vue')
const ProfileView = () => import('@/views/ProfileView.vue')
const SettingsView = () => import('@/views/SettingsView.vue')
const SearchView = () => import('@/views/SearchView.vue')
const AudioDetailView = () => import('@/views/AudioDetailView.vue')
const ChartsView = () => import('@/views/ChartsView.vue')
const HistoryView = () => import('@/views/HistoryView.vue')
const RecommendView = () => import('@/views/RecommendView.vue')
const CreatorView = () => import('@/views/CreatorView.vue')

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL || '/'),
  scrollBehavior() { return { top: 0 } },
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: '首页', requiresAuth: true }
    },
    {
      path: '/player',
      name: 'player',
      component: PlayerView,
      meta: { title: '播放器 - Just Friends', requiresAuth: true }
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { title: '登录', guest: true }
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { title: '注册', guest: true }
    },
    {
      path: '/library',
      name: 'library',
      component: LibraryView,
      meta: { title: '音乐库', requiresAuth: true }
    },
    {
      path: '/visualizer',
      name: 'visualizer',
      component: VisualizerView,
      meta: { title: '音乐可视化', requiresAuth: true }
    },
    {
      path: '/analytics',
      name: 'analytics',
      component: AnalyticsView,
      meta: { title: '数据分析', requiresAuth: true, requiresAdmin: true }
    },
    {
      path: '/history',
      name: 'history',
      component: HistoryView,
      meta: { title: '播放历史', requiresAuth: true }
    },
    {
      path: '/admin',
      name: 'admin',
      component: AdminView,
      meta: { title: '系统管理', requiresAuth: true }
    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
      meta: { title: '个人中心', requiresAuth: true }
    },
    {
      path: '/settings',
      name: 'settings',
      component: SettingsView,
      meta: { title: '设置', requiresAuth: true }
    },
    {
      path: '/search',
      name: 'search',
      component: SearchView,
      meta: { title: '搜索', requiresAuth: true },
      props: route => ({ query: route.query.q })
    },
    {
      path: '/audio/:id',
      name: 'audio-detail',
      component: PlayerView,
      meta: { title: '播放器 - Just Friends', requiresAuth: true },
      props: true
    },
    {
      path: '/charts',
      name: 'charts',
      component: ChartsView,
      meta: { title: '排行榜', requiresAuth: true }
    },
    {
      path: '/recommend',
      name: 'recommend',
      component: RecommendView,
      meta: { title: '为你推荐', requiresAuth: true }
    },
    {
      path: '/creator',
      name: 'creator',
      component: CreatorView,
      meta: { title: '创作者中心', requiresAuth: true }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      redirect: '/'
    }
  ]
})

// 路由守卫 - 完善版
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 绘律音乐可视化系统`
  }
  
  // 白名单：允许未登录访问的页面（仅登录和注册）
  const whiteList = ['/login', '/register']
  const isInWhiteList = whiteList.includes(to.path)
  
  // 未登录且不在白名单内，跳转到登录页
  if (!userStore.isLoggedIn && !isInWhiteList) {
    next({ 
      path: '/login', 
      query: { redirect: to.fullPath } // 保存目标路径，登录后可跳转回来
    })
    return
  }
  
  // 已登录用户访问登录页，直接跳转到首页
  if (userStore.isLoggedIn && to.path === '/login') {
    next('/')
    return
  }
  
  // 检查是否需要管理员权限
  if (to.meta.requiresAdmin && !userStore.isAdmin) {
    // 提示无权限并跳转到首页
    console.warn('需要管理员权限才能访问此页面')
    next('/')
    return
  }
  
  // 通过所有检查，允许访问
  next()
})

// 路由后置钩子 - 可以添加一些日志或统计功能
router.afterEach((to, from) => {
  // 移除强制刷新逻辑，避免影响用户体验
  console.log(`路由跳转: ${from.path} -> ${to.path}`)
})

export default router
