<template>
  <div class="profile-view">
    <!-- 音乐主题背景装饰 -->
    <div class="music-bg-decoration">
      <div class="wave-line" v-for="i in 5" :key="i" :style="{ animationDelay: `${i * 0.3}s` }"></div>
    </div>

    <div class="page-header">
      <h1>个人中心</h1>
      <p class="subtitle">管理您的音乐旅程</p>
    </div>

    <div class="grid">
      <!-- 账户信息 -->
      <el-card class="card profile-card">
        <template #header>
          <div class="card-header">
            <el-icon><User /></el-icon>
            <span>账户信息</span>
            <span class="spacer" />
            <el-button type="primary" @click="saveProfile" :loading="saving">保存</el-button>
          </div>
        </template>

        <div class="profile">
          <div class="avatar-block">
            <div class="avatar-wrapper">
              <el-avatar :size="88" :src="form.avatar" class="user-avatar">
                {{ (form.username || 'U').charAt(0).toUpperCase() }}
              </el-avatar>
              <!-- 音乐脉动效果 -->
              <div class="avatar-pulse"></div>
            </div>
            <el-upload
              :auto-upload="false"
              :show-file-list="false"
              accept="image/*"
              @change="onAvatarChange"
            >
              <el-button class="mt8" size="small">更换头像</el-button>
            </el-upload>
          </div>

          <el-form :model="form" label-width="90px" class="profile-form">
            <el-form-item label="用户名">
              <el-input v-model="form.username" maxlength="20" placeholder="请输入用户名" />
            </el-form-item>
            <el-form-item label="昵称">
              <el-input v-model="form.nickname" maxlength="30" placeholder="请输入昵称" />
            </el-form-item>
            <el-form-item label="个性签名">
              <el-input v-model="form.signature" maxlength="50" placeholder="分享你的音乐态度" />
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="form.email" type="email" placeholder="请输入邮箱" />
            </el-form-item>
            <el-form-item label="账户角色">
              <div class="permissions-tags">
                <el-tag v-for="p in form.permissions" :key="p" class="mr8" type="success" effect="dark">
                  {{ formatPermission(p) }}
                </el-tag>
                <el-tag v-if="!form.permissions || form.permissions.length === 0" type="info">普通用户</el-tag>
              </div>
            </el-form-item>
          </el-form>
        </div>
      </el-card>

      <!-- 音乐数据统计 -->
      <el-card class="card stats-card">
        <template #header>
          <div class="card-header">
            <el-icon><Headset /></el-icon>
            <span>音乐统计</span>
          </div>
        </template>
        <div class="music-stats">
          <div class="stat-item">
            <el-icon class="stat-icon"><Collection /></el-icon>
            <div class="stat-content">
              <div class="stat-value">{{ libraryCount }}</div>
              <div class="stat-label">音乐库曲目</div>
            </div>
          </div>
          <div class="stat-item">
            <el-icon class="stat-icon"><Star /></el-icon>
            <div class="stat-content">
              <div class="stat-value">{{ favoriteCount }}</div>
              <div class="stat-label">收藏曲目</div>
            </div>
          </div>
          <div class="stat-item">
            <el-icon class="stat-icon"><Timer /></el-icon>
            <div class="stat-content">
              <div class="stat-value">{{ formatDuration(totalPlayTime) }}</div>
              <div class="stat-label">累计播放时长</div>
            </div>
          </div>
          <div class="stat-item">
            <el-icon class="stat-icon"><VideoPlay /></el-icon>
            <div class="stat-content">
              <div class="stat-value">{{ playCount }}</div>
              <div class="stat-label">播放次数</div>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 修改密码 -->
      <el-card class="card password-card">
        <template #header>
          <div class="card-header">
            <el-icon><Lock /></el-icon>
            <span>安全设置</span>
          </div>
        </template>
        <el-form :model="pwd" label-width="100px" class="password-form">
          <el-form-item label="当前密码">
            <el-input 
              v-model="pwd.current" 
              type="password" 
              show-password 
              placeholder="请输入当前密码"
            />
          </el-form-item>
          <el-form-item label="新密码">
            <el-input 
              v-model="pwd.next" 
              type="password" 
              show-password 
              placeholder="请输入新密码（至少6位）"
            />
          </el-form-item>
          <el-form-item label="确认新密码">
            <el-input 
              v-model="pwd.confirm" 
              type="password" 
              show-password 
              placeholder="再次输入新密码"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="changePassword" :loading="changing">修改密码</el-button>
            <el-button @click="resetPasswordForm">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- 最近活动 -->
      <el-card class="card activity-card">
        <template #header>
          <div class="card-header">
            <el-icon><Clock /></el-icon>
            <span>最近活动</span>
            <span class="spacer" />
            <el-button text size="small" @click="$router.push('/history')">
              查看全部 <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </template>
        <div class="recent-activity">
          <div 
            class="activity-item clickable" 
            v-for="(activity, index) in recentActivities" 
            :key="index"
            @click="handleActivityClick(activity)"
          >
            <el-icon class="activity-icon" :style="{ color: activity.color }">
              <component :is="activity.icon" />
            </el-icon>
            <div class="activity-content">
              <div class="activity-text">{{ activity.text }}</div>
              <div class="activity-time">{{ formatTime(activity.time) }}</div>
            </div>
            <el-icon class="activity-arrow"><ArrowRight /></el-icon>
          </div>
          <div v-if="recentActivities.length === 0" class="empty-activity">
            <el-icon><DocumentDelete /></el-icon>
            <p>暂无活动记录</p>
            <el-button type="primary" @click="$router.push('/library')" class="mt8">
              前往音乐库
            </el-button>
          </div>
        </div>
      </el-card>

      <!-- 快捷入口 -->
      <el-card class="card shortcuts-card">
        <template #header>
          <div class="card-header">
            <el-icon><Grid /></el-icon>
            <span>快捷功能</span>
          </div>
        </template>
        <div class="shortcuts-grid">
          <div 
            class="shortcut-item" 
            v-for="shortcut in shortcuts" 
            :key="shortcut.path"
            @click="$router.push(shortcut.path)"
          >
            <div class="shortcut-icon" :style="{ background: shortcut.gradient }">
              <el-icon><component :is="shortcut.icon" /></el-icon>
            </div>
            <div class="shortcut-info">
              <div class="shortcut-title">{{ shortcut.title }}</div>
              <div class="shortcut-desc">{{ shortcut.desc }}</div>
            </div>
            <el-icon class="shortcut-arrow"><ArrowRight /></el-icon>
          </div>
        </div>
      </el-card>

      <!-- 收藏的音乐 -->
      <el-card class="card favorites-card" v-if="favoriteCount > 0">
        <template #header>
          <div class="card-header">
            <el-icon><Star /></el-icon>
            <span>我的收藏 ({{ favoriteCount }})</span>
            <span class="spacer" />
            <el-button text size="small" @click="goToFavorites">
              查看全部 <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </template>
        <div class="favorites-list">
          <div 
            class="favorite-item" 
            v-for="track in favoriteTracks.slice(0, 3)" 
            :key="track.id"
            @click="playTrack(track)"
          >
            <el-avatar :src="track.cover" :size="50" class="track-cover">
              <el-icon><Headset /></el-icon>
            </el-avatar>
            <div class="track-info">
              <div class="track-title">{{ track.title }}</div>
              <div class="track-artist">{{ track.artist }}</div>
            </div>
            <el-button 
              :icon="VideoPlay" 
              circle 
              text
              class="play-btn"
              @click.stop="playTrack(track)"
            />
          </div>
          <div class="view-all-btn" @click="goToFavorites">
            <span>查看全部收藏</span>
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>
      </el-card>

      <!-- 推荐功能 -->
      <el-card class="card recommend-card">
        <template #header>
          <div class="card-header">
            <el-icon><MagicStick /></el-icon>
            <span>探索更多</span>
          </div>
        </template>
        <div class="recommend-list">
          <div 
            class="recommend-item" 
            v-for="item in recommendations" 
            :key="item.id"
            @click="$router.push(item.path)"
          >
            <div class="recommend-cover" :style="{ background: item.gradient }">
              <el-icon class="recommend-icon"><component :is="item.icon" /></el-icon>
            </div>
            <div class="recommend-content">
              <div class="recommend-title">{{ item.title }}</div>
              <div class="recommend-desc">{{ item.desc }}</div>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore, useAudioStore } from '@/store'
import { ElMessage } from 'element-plus'
import { 
  User, Lock, DataAnalysis, Headset, Collection, Star, 
  Timer, VideoPlay, Clock, DocumentDelete, Upload, ArrowRight,
  Grid, MagicStick, TrendCharts, Setting, Tools
} from '@element-plus/icons-vue'

export default {
  name: 'ProfileView',
  components: { 
    User, Lock, DataAnalysis, Headset, Collection, Star, 
    Timer, VideoPlay, Clock, DocumentDelete, Upload, ArrowRight,
    Grid, MagicStick, TrendCharts, Setting, Tools
  },
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const audioStore = useAudioStore()

    const form = ref({ 
      username: '', 
      email: '', 
      avatar: '', 
      nickname: '',
      signature: '',
      permissions: [] 
    })
    const saving = ref(false)

    const pwd = ref({ current: '', next: '', confirm: '' })
    const changing = ref(false)

    const libraryCount = computed(() => {
      try {
        const saved = localStorage.getItem('musicLibrary')
        const arr = saved ? JSON.parse(saved) : []
        return Array.isArray(arr) ? arr.length : 0
      } catch {
        return 0
      }
    })

    const favoriteCount = computed(() => {
      try {
        const saved = localStorage.getItem('musicLibrary')
        const arr = saved ? JSON.parse(saved) : []
        return Array.isArray(arr) ? arr.filter(t => t.isFavorite).length : 0
      } catch {
        return 0
      }
    })

    const totalPlayTime = computed(() => {
      try {
        const history = localStorage.getItem('playHistory')
        const arr = history ? JSON.parse(history) : []
        if (!Array.isArray(arr)) return 0
        return arr.reduce((total, item) => total + (item.duration || 0), 0)
      } catch {
        return 0
      }
    })

    const playCount = computed(() => {
      try {
        const history = localStorage.getItem('playHistory')
        const arr = history ? JSON.parse(history) : []
        return Array.isArray(arr) ? arr.length : 0
      } catch {
        return 0
      }
    })

    const recentActivities = computed(() => {
      try {
        const history = localStorage.getItem('playHistory')
        const arr = history ? JSON.parse(history) : []
        if (!Array.isArray(arr)) return []
        return arr.slice(-5).reverse().map(item => ({
          icon: VideoPlay,
          text: `播放了 《${item.title || '未知曲目'}》`,
          time: item.timestamp || Date.now(),
          color: '#1ed760',
          trackId: item.id,
          action: 'play'
        }))
      } catch {
        return []
      }
    })

    const favoriteTracks = computed(() => {
      try {
        const saved = localStorage.getItem('musicLibrary')
        const arr = saved ? JSON.parse(saved) : []
        if (!Array.isArray(arr)) return []
        return arr.filter(t => t.isFavorite)
      } catch {
        return []
      }
    })

    const shortcuts = ref([
      {
        path: '/library',
        icon: markRaw(Collection),
        title: '音乐库',
        desc: '管理你的音乐收藏',
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      },
      {
        path: '/visualizer',
        icon: markRaw(DataAnalysis),
        title: '可视化',
        desc: '沉浸式音乐体验',
        gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
      },
      {
        path: '/charts',
        icon: markRaw(TrendCharts),
        title: '排行榜',
        desc: '发现热门音乐',
        gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
      },
      {
        path: '/settings',
        icon: markRaw(Setting),
        title: '设置',
        desc: '个性化你的体验',
        gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
      }
    ])

    const recommendations = ref([
      {
        id: 1,
        path: '/visualizer',
        icon: markRaw(DataAnalysis),
        title: '体验可视化效果',
        desc: '让音乐可见，开启全新视听盛宴',
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      },
      {
        id: 2,
        path: '/charts',
        icon: markRaw(TrendCharts),
        title: '探索音乐排行',
        desc: '发现最受欢迎的音乐作品',
        gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
      },
      {
        id: 3,
        path: '/admin',
        icon: markRaw(Tools),
        title: '系统管理',
        desc: '查看系统状态与用户管理',
        gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
      }
    ])

    const load = () => {
      const info = userStore.userInfo || { 
        username: '', 
        email: '', 
        avatar: '', 
        nickname: '',
        signature: '',
        permissions: [] 
      }
      form.value = { 
        username: info.username || '',
        email: info.email || '',
        avatar: info.avatar || '',
        nickname: info.nickname || '',
        signature: info.signature || '',
        permissions: info.permissions || [] 
      }
    }

    const toDataUrl = (file) => new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })

    const onAvatarChange = async (file) => {
      try {
        if (!file || !file.raw) return
        form.value.avatar = await toDataUrl(file.raw)
        ElMessage.success('头像已更新（未保存）')
      } catch {
        ElMessage.error('头像更新失败')
      }
    }

    const saveProfile = async () => {
      // 验证必填字段
      if (!form.value.username || !form.value.username.trim()) {
        ElMessage.warning('用户名不能为空')
        return
      }
      if (!form.value.email || !form.value.email.trim()) {
        ElMessage.warning('邮箱不能为空')
        return
      }
      // 验证邮箱格式
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(form.value.email)) {
        ElMessage.warning('请输入有效的邮箱地址')
        return
      }

      try {
        saving.value = true
        userStore.updateUserInfo({
          username: form.value.username.trim(),
          email: form.value.email.trim(),
          avatar: form.value.avatar,
          nickname: form.value.nickname ? form.value.nickname.trim() : '',
          signature: form.value.signature ? form.value.signature.trim() : ''
        })

        // 同步到 users 列表（仅本地模拟）
        const users = JSON.parse(localStorage.getItem('users') || '[]')
        const idx = users.findIndex(u => String(u.id) === String(userStore.userInfo?.id))
        if (idx >= 0) {
          users[idx] = { 
            ...users[idx], 
            username: form.value.username.trim(), 
            email: form.value.email.trim(), 
            avatar: form.value.avatar,
            nickname: form.value.nickname ? form.value.nickname.trim() : '',
            signature: form.value.signature ? form.value.signature.trim() : ''
          }
          localStorage.setItem('users', JSON.stringify(users))
        }

        ElMessage.success('个人资料已保存')
      } catch (e) {
        console.error('保存失败:', e)
        ElMessage.error('保存失败，请重试')
      } finally {
        saving.value = false
      }
    }

    const changePassword = () => {
      if (!pwd.value.current || !pwd.value.next || !pwd.value.confirm) {
        ElMessage.warning('请填写所有密码字段')
        return
      }
      if (pwd.value.next.length < 6) {
        ElMessage.warning('新密码长度至少为6位')
        return
      }
      if (pwd.value.next !== pwd.value.confirm) {
        ElMessage.error('两次输入的新密码不一致')
        return
      }
      if (pwd.value.current === pwd.value.next) {
        ElMessage.warning('新密码不能与当前密码相同')
        return
      }
      
      try {
        changing.value = true
        // 校验旧密码并更新（仅本地模拟）
        const users = JSON.parse(localStorage.getItem('users') || '[]')
        const idx = users.findIndex(u => String(u.id) === String(userStore.userInfo?.id))
        if (idx < 0) {
          ElMessage.error('找不到用户信息')
          return
        }
        if (users[idx].password !== pwd.value.current) {
          ElMessage.error('当前密码错误')
          return
        }
        users[idx].password = pwd.value.next
        localStorage.setItem('users', JSON.stringify(users))
        ElMessage.success('密码修改成功，请妥善保管')
        pwd.value = { current: '', next: '', confirm: '' }
      } catch (e) {
        console.error('修改密码失败:', e)
        ElMessage.error('修改失败，请重试')
      } finally {
        changing.value = false
      }
    }

    const resetPasswordForm = () => {
      pwd.value = { current: '', next: '', confirm: '' }
    }

    const formatPermission = (permission) => {
      const permissionMap = {
        'admin': '管理员',
        'upload': '上传权限',
        'manage': '管理权限',
        'user': '普通用户'
      }
      return permissionMap[permission] || permission
    }

    const formatDuration = (seconds) => {
      if (!seconds || isNaN(seconds)) return '0分钟'
      const hours = Math.floor(seconds / 3600)
      const minutes = Math.floor((seconds % 3600) / 60)
      if (hours > 0) {
        return `${hours}小时${minutes}分钟`
      }
      return `${minutes}分钟`
    }

    const formatTime = (timestamp) => {
      if (!timestamp) return ''
      const now = Date.now()
      const diff = now - timestamp
      const minute = 60 * 1000
      const hour = 60 * minute
      const day = 24 * hour
      
      if (diff < minute) return '刚刚'
      if (diff < hour) return `${Math.floor(diff / minute)}分钟前`
      if (diff < day) return `${Math.floor(diff / hour)}小时前`
      if (diff < 7 * day) return `${Math.floor(diff / day)}天前`
      
      const date = new Date(timestamp)
      return `${date.getMonth() + 1}月${date.getDate()}日`
    }

    const handleActivityClick = (activity) => {
      if (activity.action === 'play' && activity.trackId) {
        // 跳转到播放历史页面
        router.push('/history')
      }
    }

    const goToFavorites = () => {
      router.push({ path: '/library', query: { filter: 'favorites' } })
    }

    const playTrack = (track) => {
      if (!track) return
      audioStore.setCurrentTrack(track)
      audioStore.play()
      ElMessage.success(`开始播放：${track.title}`)
      router.push('/player')
    }

    onMounted(() => {
      load()
      // 记录访问活动
      try {
        const history = JSON.parse(localStorage.getItem('playHistory') || '[]')
        // 限制历史记录数量
        if (history.length > 100) {
          localStorage.setItem('playHistory', JSON.stringify(history.slice(-100)))
        }
      } catch (e) {
        console.error('加载历史记录失败:', e)
      }
    })

    return { 
      userStore, 
      audioStore,
      form, 
      saving, 
      pwd, 
      changing, 
      libraryCount, 
      favoriteCount,
      totalPlayTime,
      playCount,
      recentActivities,
      favoriteTracks,
      shortcuts,
      recommendations,
      onAvatarChange, 
      saveProfile, 
      changePassword,
      resetPasswordForm,
      formatPermission,
      formatDuration,
      formatTime,
      handleActivityClick,
      goToFavorites,
      playTrack,
      // 暴露图标组件
      User, Lock, DataAnalysis, Headset, Collection, Star, 
      Timer, VideoPlay, Clock, DocumentDelete, Upload, ArrowRight,
      Grid, MagicStick, TrendCharts, Setting, Tools
    }
  }
}
</script>

<style scoped>
.profile-view {
  padding: 2rem;
  min-height: 100vh;
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  background: #0a0a0a;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: #ffffff;
}

/* 音乐主题背景装饰 */
.music-bg-decoration {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
  background: 
    radial-gradient(circle at 20% 80%, rgba(30, 215, 96, 0.06) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(74, 158, 255, 0.06) 0%, transparent 50%);
}

.wave-line {
  position: absolute;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(30, 215, 96, 0.3), transparent);
  animation: wave-flow 8s ease-in-out infinite;
  box-shadow: 0 0 15px rgba(30, 215, 96, 0.2);
}

.wave-line:nth-child(1) { top: 10%; }
.wave-line:nth-child(2) { top: 30%; }
.wave-line:nth-child(3) { top: 50%; }
.wave-line:nth-child(4) { top: 70%; }
.wave-line:nth-child(5) { top: 90%; }

@keyframes wave-flow {
  0%, 100% { transform: translateX(-100%); opacity: 0; }
  50% { transform: translateX(100%); opacity: 1; }
}

.page-header { 
  text-align: center; 
  margin-bottom: 3rem; 
  position: relative;
  z-index: 1;
}

.page-header h1 { 
  margin: 0 0 0.75rem 0;
  font-size: 3rem;
  font-weight: 800;
  background: linear-gradient(135deg, #1ed760 0%, #1db954 50%, #17c64e 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.02em;
  text-shadow: 0 0 40px rgba(30, 215, 96, 0.3);
}

.subtitle { 
  color: rgba(255, 255, 255, 0.7); 
  font-size: 1.1rem;
  font-weight: 500;
  letter-spacing: 0.02em;
}

.grid { 
  display: grid; 
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  position: relative;
  z-index: 1;
}

/* 卡片样式优化 - 统一深色主题 */
.card {
  background: #1a1a1a;
  border: 1px solid rgba(30, 215, 96, 0.15);
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(20px) saturate(180%);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4), 
              0 0 0 1px rgba(255, 255, 255, 0.03) inset;
  color: #ffffff;
}

/* Element Plus 卡片组件样式覆盖 */
.card :deep(.el-card__header) {
  background: #1a1a1a !important;
  border-bottom: 1px solid rgba(30, 215, 96, 0.15) !important;
  padding: 1.5rem !important;
}

.card :deep(.el-card__body) {
  background: #1a1a1a !important;
  padding: 1.5rem !important;
}

.card:hover {
  background: #252525;
  border-color: rgba(30, 215, 96, 0.4);
  box-shadow: 0 8px 24px rgba(30, 215, 96, 0.15),
              0 0 0 1px rgba(30, 215, 96, 0.08) inset;
  transform: translateY(-2px) scale(1.005);
}

.profile-card {
  grid-column: 1 / -1;
}

.card-header { 
  display: flex; 
  align-items: center; 
  gap: 0.75rem;
  font-weight: 700;
  font-size: 1.25rem;
  color: #ffffff;
  letter-spacing: -0.01em;
}

.card-header .spacer { flex: 1; }

/* 头像区域 */
.profile { 
  display: grid; 
  grid-template-columns: 180px 1fr; 
  gap: 2rem; 
  align-items: start;
  padding: 1rem 0;
}

.avatar-block { 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  gap: 1rem;
}

.avatar-wrapper {
  position: relative;
  display: inline-block;
}

.user-avatar {
  background: linear-gradient(135deg, #1ed760, #1db954);
  font-size: 2rem;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.user-avatar:hover {
  transform: scale(1.05);
}

.avatar-pulse {
  position: absolute;
  top: -4px;
  left: -4px;
  right: -4px;
  bottom: -4px;
  border-radius: 50%;
  border: 2px solid rgba(30, 215, 96, 0.4);
  animation: pulse-ring 2s ease-out infinite;
}

@keyframes pulse-ring {
  0% { transform: scale(1); opacity: 0.8; }
  100% { transform: scale(1.3); opacity: 0; }
}

.profile-form { 
  width: 100%; 
}

/* Element Plus 表单项标签颜色增强 */
.profile-form :deep(.el-form-item__label) {
  color: rgba(255, 255, 255, 0.85) !important;
  font-weight: 600;
}

.profile-form :deep(.el-input__inner) {
  background: #1a1a1a !important;
  border-color: rgba(30, 215, 96, 0.2) !important;
  color: #ffffff !important;
}

.profile-form :deep(.el-input__inner):focus {
  border-color: rgba(30, 215, 96, 0.5) !important;
}

.profile-form :deep(.el-input__inner)::placeholder {
  color: rgba(255, 255, 255, 0.4) !important;
}

.permissions-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.mr8 { margin-right: 0.5rem; }
.mt8 { margin-top: 0.5rem; }

/* 音乐统计卡片 */
.music-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  padding: 1rem 0;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: rgba(30, 215, 96, 0.05);
  border: 1px solid rgba(30, 215, 96, 0.12);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.stat-item:hover {
  background: rgba(30, 215, 96, 0.08);
  border-color: rgba(30, 215, 96, 0.25);
  transform: translateX(4px);
}

.stat-icon {
  font-size: 2rem;
  color: #1ed760;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: 800;
  color: #ffffff;
  line-height: 1.2;
  text-shadow: 0 2px 8px rgba(30, 215, 96, 0.3);
}

.stat-label {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.75);
  margin-top: 0.3rem;
  font-weight: 500;
  letter-spacing: 0.02em;
}

/* 密码表单 */
.password-form {
  padding: 1rem 0;
}

.password-form :deep(.el-form-item__label) {
  color: rgba(255, 255, 255, 0.85) !important;
  font-weight: 600;
}

.password-form :deep(.el-input__inner) {
  background: #1a1a1a !important;
  border-color: rgba(30, 215, 96, 0.2) !important;
  color: #ffffff !important;
}

.password-form :deep(.el-input__inner):focus {
  border-color: rgba(30, 215, 96, 0.5) !important;
}

.password-form :deep(.el-input__inner)::placeholder {
  color: rgba(255, 255, 255, 0.4) !important;
}

/* 最近活动 */
.recent-activity {
  padding: 1rem 0;
  max-height: 400px;
  overflow-y: auto;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: 8px;
  transition: all 0.2s ease;
  position: relative;
}

.activity-item.clickable {
  cursor: pointer;
}

.activity-item.clickable:hover {
  background: rgba(30, 215, 96, 0.1);
  transform: translateX(4px);
}

.activity-arrow {
  color: var(--text-muted);
  font-size: 1.2rem;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.activity-item.clickable:hover .activity-arrow {
  opacity: 1;
}

.activity-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.activity-content {
  flex: 1;
  min-width: 0;
}

.activity-text {
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-time {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.8rem;
  margin-top: 0.25rem;
  font-weight: 400;
}

.empty-activity {
  text-align: center;
  padding: 3rem 1rem;
  color: rgba(255, 255, 255, 0.4);
}

.empty-activity .el-icon {
  font-size: 3.5rem;
  margin-bottom: 1rem;
  opacity: 0.4;
  color: rgba(30, 215, 96, 0.3);
}

/* 快捷入口样式 */
.shortcuts-grid {
  display: grid;
  gap: 1rem;
  padding: 1rem 0;
}

.shortcut-item {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem;
  border-radius: 12px;
  background: #1a1a1a;
  border: 1px solid rgba(30, 215, 96, 0.12);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.shortcut-item:hover {
  background: #252525;
  border-color: rgba(30, 215, 96, 0.35);
  transform: translateX(6px);
  box-shadow: 0 4px 16px rgba(30, 215, 96, 0.12);
}

.shortcut-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.75rem;
  flex-shrink: 0;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}

.shortcut-info {
  flex: 1;
  min-width: 0;
}

.shortcut-title {
  font-weight: 700;
  color: #ffffff;
  font-size: 1.1rem;
  margin-bottom: 0.3rem;
  letter-spacing: -0.01em;
}

.shortcut-desc {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
}

.shortcut-arrow {
  color: rgba(255, 255, 255, 0.5);
  font-size: 1.3rem;
  transition: transform 0.3s ease;
}

.shortcut-item:hover .shortcut-arrow {
  transform: translateX(6px);
  color: #1ed760;
}

/* 收藏列表样式 */
.favorites-list {
  padding: 1rem 0;
}

.favorite-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 0.5rem;
}

.favorite-item:hover {
  background: rgba(30, 215, 96, 0.08);
  transform: translateX(4px);
}

.track-cover {
  flex-shrink: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.track-info {
  flex: 1;
  min-width: 0;
}

.track-title {
  font-weight: 600;
  color: #ffffff;
  font-size: 1rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: -0.01em;
}

.track-artist {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 0.3rem;
  font-weight: 500;
}

.play-btn {
  opacity: 0;
  transition: opacity 0.2s ease;
  color: #1ed760;
}

.favorite-item:hover .play-btn {
  opacity: 1;
}

.view-all-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  margin-top: 0.5rem;
  border-radius: 8px;
  border: 1px dashed rgba(30, 215, 96, 0.3);
  color: #1ed760;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-all-btn:hover {
  background: rgba(30, 215, 96, 0.05);
  border-style: solid;
}

/* 推荐功能样式 */
.recommend-list {
  display: grid;
  gap: 1rem;
  padding: 1rem 0;
}

.recommend-item {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem;
  border-radius: 12px;
  background: #1a1a1a;
  border: 1px solid rgba(30, 215, 96, 0.12);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.recommend-item:hover {
  background: #252525;
  border-color: rgba(30, 215, 96, 0.35);
  transform: scale(1.02);
  box-shadow: 0 6px 20px rgba(30, 215, 96, 0.12);
}

.recommend-cover {
  width: 64px;
  height: 64px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}

.recommend-icon {
  font-size: 2.25rem;
  color: white;
}

.recommend-content {
  flex: 1;
  min-width: 0;
}

.recommend-title {
  font-weight: 700;
  color: #ffffff;
  font-size: 1.1rem;
  margin-bottom: 0.3rem;
  letter-spacing: -0.01em;
}

.recommend-desc {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
}

/* 响应式布局 */
@media (max-width: 1024px) {
  .grid {
    grid-template-columns: 1fr;
  }
  
  .music-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .profile-view {
    padding: 1rem;
  }
  
  .profile { 
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .avatar-block {
    flex-direction: row;
    justify-content: center;
  }
  
  .music-stats {
    grid-template-columns: 1fr;
  }
  
  .page-header h1 {
    font-size: 2rem;
  }
  
  .shortcuts-grid,
  .recommend-list {
    gap: 0.75rem;
  }
  
  .shortcut-item,
  .recommend-item {
    padding: 0.75rem;
  }
}
</style>














