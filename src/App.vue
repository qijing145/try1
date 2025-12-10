<template>
  <div class="melody-app">
    <!-- 顶部导航栏 -->
    <header class="app-header">
      <nav class="navbar">
        <div class="nav-brand">
          <el-button 
            class="sidebar-toggle-btn"
            :icon="sidebarCollapsed ? Expand : Fold"
            @click="toggleSidebar"
            text
          />
          <router-link to="/" class="brand-link">
            <el-icon class="brand-icon"><Headset /></el-icon>
            <span class="brand-text">绘律</span>
          </router-link>
        </div>
        
        <div class="nav-center">
          <div class="nav-tabs">
            <button class="tab" :class="{active: activeTopTab==='artists'}" @click="gotoTab('artists')">Artists</button>
            <button class="tab" :class="{active: activeTopTab==='top'}" @click="gotoTab('top')">Top 2024</button>
          </div>
          <el-input
            v-model="searchQuery"
            placeholder="搜索音乐..."
            class="search-input"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
        
        <div class="nav-actions">
          <template v-if="userStore.isLoggedIn">
            <el-button 
              type="primary" 
              :icon="Upload" 
              @click="showUploadDialog = true"
            >
              上传
            </el-button>
            <div class="user-entry">
              <el-avatar 
                :src="userStore.userInfo?.avatar" 
                class="user-avatar"
                @click="gotoProfile"
              >
                {{ userStore.userInfo?.username?.charAt(0) }}
              </el-avatar>
              <el-dropdown trigger="click" @command="handleUserCommand">
                <el-button class="user-menu-btn" text circle>
                  <el-icon><MoreFilled /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="profile">
                      <el-icon><User /></el-icon>
                      个人中心
                    </el-dropdown-item>
                    <el-dropdown-item command="settings">
                      <el-icon><Setting /></el-icon>
                      设置
                    </el-dropdown-item>
                    <el-dropdown-item divided command="logout">
                      <el-icon><SwitchButton /></el-icon>
                      退出登录
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
          
          <template v-else>
            <el-button @click="$router.push('/login')">登录</el-button>
            <el-button type="primary" @click="$router.push('/register')">注册</el-button>
          </template>
        </div>
      </nav>
    </header>

    <!-- 侧边栏 -->
    <aside class="app-sidebar" :class="{ collapsed: sidebarCollapsed }">
      <div class="sidebar-header">
        <el-button 
          :icon="sidebarCollapsed ? Expand : Fold" 
          @click="toggleSidebar"
          text
        />
      </div>

      <!-- 用户信息：头像与昵称放在侧边栏上方 -->
      <div class="sidebar-user" v-if="userStore.isLoggedIn">
        <el-avatar 
          :size="sidebarCollapsed ? 32 : 56" 
          :src="userStore.userInfo?.avatar" 
          class="sidebar-user-avatar"
          @click="gotoProfile"
        >
          {{ (userStore.userInfo?.username || 'U')?.charAt(0) }}
        </el-avatar>
        <div class="sidebar-user-meta" v-show="!sidebarCollapsed">
          <div class="sidebar-user-name">{{ userStore.userInfo?.nickname || userStore.userInfo?.username || '用户' }}</div>
          <div class="sidebar-user-sub">{{ userStore.userInfo?.signature || '欢迎回来' }}</div>
        </div>
      </div>
      <div class="sidebar-user sidebar-user-guest" v-else>
        <el-avatar :size="sidebarCollapsed ? 32 : 56" class="sidebar-user-avatar">
          <el-icon><User /></el-icon>
        </el-avatar>
        <div class="sidebar-user-meta" v-show="!sidebarCollapsed">
          <div class="sidebar-user-name">未登录</div>
          <div class="sidebar-user-actions">
            <el-button size="small" @click="$router.push('/login')">登录</el-button>
            <el-button size="small" type="primary" @click="$router.push('/register')">注册</el-button>
          </div>
        </div>
      </div>
      
      <el-menu
        :default-active="activeMenu"
        :collapse="sidebarCollapsed"
        router
        class="sidebar-menu"
      >
        <el-menu-item index="/">
          <el-icon><House /></el-icon>
          <span>首页</span>
        </el-menu-item>
        
        <el-menu-item index="/recommend">
          <el-icon><MagicStick /></el-icon>
          <span>为你推荐</span>
        </el-menu-item>
        
        <el-menu-item index="/player">
          <el-icon><VideoPlay /></el-icon>
          <span>播放器</span>
        </el-menu-item>
        
        <el-menu-item index="/library">
          <el-icon><Collection /></el-icon>
          <span>音乐库</span>
        </el-menu-item>
        
        <el-menu-item index="/creator">
          <el-icon><Upload /></el-icon>
          <span>创作者中心</span>
        </el-menu-item>
        
        <el-menu-item index="/visualizer">
          <el-icon><DataAnalysis /></el-icon>
          <span>可视化</span>
        </el-menu-item>
        
        <el-menu-item index="/charts">
          <el-icon><TrendCharts /></el-icon>
          <span>排行榜</span>
        </el-menu-item>
        
        <el-menu-item index="/history">
          <el-icon><Timer /></el-icon>
          <span>播放历史</span>
        </el-menu-item>
        
        <el-menu-item index="/analytics" v-if="userStore.isAdmin">
          <el-icon><TrendCharts /></el-icon>
          <span>数据分析</span>
        </el-menu-item>
        
        <el-menu-item index="/admin">
          <el-icon><Tools /></el-icon>
          <span>系统管理</span>
        </el-menu-item>

        <el-menu-item index="/settings">
          <el-icon><Setting /></el-icon>
          <span>设置</span>
        </el-menu-item>
      </el-menu>

      <!-- 分组：My music -->
      <div class="sidebar-group" v-show="!sidebarCollapsed">
        <div class="sidebar-section-title">My music</div>
        <div class="sidebar-badges">
          <span class="badge">Tracks</span>
          <span class="badge">Favorite</span>
          <span class="badge">Podcast</span>
        </div>
      </div>
    </aside>

    <!-- 主内容区域 -->
    <main class="app-main" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <div v-if="offlineBanner" class="offline-banner">当前处于离线状态，部分功能不可用</div>
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" :key="$route.fullPath" />
        </transition>
      </router-view>
    </main>

    <!-- 底部播放器 - 增强版 -->
    <footer class="app-player" v-if="audioStore.currentTrack">
      <!-- 进度条（顶部）带音频可视化 -->
      <div class="player-progress-bar">
        <!-- 迷你可视化效果 -->
        <canvas ref="miniVisualizerCanvas" class="mini-visualizer" width="1920" height="4"></canvas>
        
        <el-slider
          v-model="audioStore.currentTime"
          :max="audioStore.duration"
          :show-tooltip="false"
          @change="seekTo"
          class="top-progress-slider"
        />
      </div>

      <div class="player-content">
        <!-- 左侧：歌曲信息 -->
        <div class="track-info">
          <div class="track-cover-wrapper" @click="showLyricsPanel = !showLyricsPanel">
            <el-avatar :src="audioStore.currentTrack.cover" class="track-cover">
              <el-icon><Headset /></el-icon>
            </el-avatar>
            <div class="cover-overlay">
              <el-icon><View /></el-icon>
            </div>
          </div>
          <div class="track-details">
            <div class="track-title">{{ audioStore.currentTrack.title }}</div>
            <div class="track-artist">{{ audioStore.currentTrack.artist }}</div>
          </div>
          <div class="track-actions">
            <el-button 
              :icon="audioStore.currentTrack.isFavorite ? StarFilled : Star" 
              @click="toggleFavorite"
              text 
              circle
              :class="{ 'is-favorite': audioStore.currentTrack.isFavorite }"
            />
          </div>
        </div>
        
        <!-- 中间：播放控制 -->
        <div class="player-center">
          <div class="player-controls">
            <el-button 
              :icon="audioStore.shuffleMode ? RefreshLeft : Refresh" 
              @click="audioStore.toggleShuffle()"
              :type="audioStore.shuffleMode ? 'primary' : ''"
              text 
              circle
              size="small"
            />
            <el-button :icon="ArrowLeft" @click="audioStore.previous()" text circle />
            <el-button 
              :icon="audioStore.isPlaying ? VideoPause : VideoPlay" 
              @click="togglePlay"
              type="primary"
              circle
              size="large"
              class="play-button"
            />
            <el-button :icon="ArrowRight" @click="audioStore.next()" text circle />
            <el-dropdown @command="handleRepeatMode">
              <el-button 
                :icon="getRepeatIcon()" 
                :type="audioStore.repeatMode !== 'none' ? 'primary' : ''"
                text 
                circle
                size="small"
              />
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="none">
                    <el-icon><Close /></el-icon> 不重复
                  </el-dropdown-item>
                  <el-dropdown-item command="one">
                    <el-icon><Refresh /></el-icon> 单曲循环
                  </el-dropdown-item>
                  <el-dropdown-item command="all">
                    <el-icon><RefreshLeft /></el-icon> 列表循环
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          
          <div class="player-time">
            <span class="time">{{ formatTime(audioStore.currentTime) }}</span>
            <span class="time-divider">/</span>
            <span class="time">{{ formatTime(audioStore.duration) }}</span>
          </div>
        </div>
        
        <!-- 右侧：音量和更多操作 -->
        <div class="player-actions">
          <el-button 
            :icon="showLyricsPanel ? ChatDotSquare : ChatLineSquare" 
            @click="showLyricsPanel = !showLyricsPanel"
            text 
            circle
            title="歌词"
          />
          <el-button 
            :icon="showPlaylistPanel ? List : List" 
            @click="showPlaylistPanel = !showPlaylistPanel"
            text 
            circle
            title="播放列表"
          />
          <div class="volume-control">
            <el-icon class="volume-icon" @click="toggleMute">
              <component :is="getVolumeIcon()" />
            </el-icon>
            <el-slider
              v-model="audioStore.volume"
              :max="1"
              :step="0.01"
              :show-tooltip="false"
              @change="audioStore.setVolume"
              class="volume-slider"
            />
          </div>
          <el-button 
            @click="toggleFullPlayer"
            :icon="FullScreen"
            text 
            circle
            title="全屏播放器"
          />
        </div>
      </div>

      <!-- 歌词面板 -->
      <transition name="slide-up">
        <div class="lyrics-panel" v-if="showLyricsPanel">
          <div class="lyrics-header">
            <h3>歌词</h3>
            <el-button :icon="Close" @click="showLyricsPanel = false" text circle size="small" />
          </div>
          <div class="lyrics-content" ref="lyricsContainer">
            <template v-if="audioStore.currentTrack.lrc">
              <div 
                class="lyrics-line"
                v-for="(line, index) in parsedLyrics"
                :key="index"
                :class="{ active: currentLyricIndex === index }"
              >
                {{ line.text }}
              </div>
            </template>
            <div v-else class="no-lyrics">
              <el-icon><DocumentDelete /></el-icon>
              <p>暂无歌词</p>
            </div>
          </div>
        </div>
      </transition>

      <!-- 播放列表面板 -->
      <transition name="slide-up">
        <div class="playlist-panel" v-if="showPlaylistPanel">
          <div class="playlist-header">
            <h3>播放列表 ({{ audioStore.playlist.length }})</h3>
            <el-button @click="audioStore.clearPlaylist()" text size="small">清空</el-button>
            <el-button :icon="Close" @click="showPlaylistPanel = false" text circle size="small" />
          </div>
          <div class="playlist-content">
            <div 
              v-for="(track, index) in audioStore.playlist"
              :key="track.id"
              class="playlist-item"
              :class="{ active: index === audioStore.currentIndex }"
              @click="audioStore.setCurrentIndex(index)"
            >
              <span class="playlist-index">{{ index + 1 }}</span>
              <el-avatar :src="track.cover" :size="40" />
              <div class="playlist-track-info">
                <div class="playlist-track-title">{{ track.title }}</div>
                <div class="playlist-track-artist">{{ track.artist }}</div>
              </div>
              <div class="playlist-track-duration">{{ formatTime(track.duration) }}</div>
              <el-button 
                :icon="Delete" 
                @click.stop="removeFromPlaylist(index)"
                text 
                circle 
                size="small"
              />
            </div>
          </div>
        </div>
      </transition>
    </footer>

    <!-- 全局音频元素（隐藏） -->
    <audio id="global-audio" ref="globalAudio" style="display:none" />

    <!-- 睡眠模式按钮（右下角浮动） -->
    <el-button
      class="sleep-fab"
      type="primary"
      circle
      @click="showSleepDialog = true"
      :title="isSleepEnabled ? '睡眠中' : '开启睡眠模式'"
    >
      <el-icon><Timer /></el-icon>
    </el-button>

    <!-- 睡眠模式配置对话框 -->
    <el-dialog v-model="showSleepDialog" title="睡眠模式" width="420px">
      <el-form label-width="110px">
        <el-form-item label="自动关闭">
          <el-input-number v-model="sleepConfig.autoShutdownMinutes" :min="5" :max="240" />
          <span style="margin-left:.5rem">分钟</span>
        </el-form-item>
        <el-form-item label="播放策略">
          <el-select v-model="sleepConfig.playStrategy" style="width:100%">
            <el-option label="不切歌（保持当前）" value="keep" />
            <el-option label="顺序播放" value="sequential" />
            <el-option label="随机播放" value="shuffle" />
          </el-select>
        </el-form-item>
        <el-form-item label="音乐风格">
          <el-select v-model="sleepConfig.style" style="width:100%">
            <el-option label="全部" value="all" />
            <el-option label="电子" value="electronic" />
            <el-option label="流行" value="pop" />
            <el-option label="摇滚" value="rock" />
            <el-option label="古典" value="classical" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showSleepDialog = false">取消</el-button>
        <el-button v-if="!isSleepEnabled" type="primary" @click="startSleepMode">开始</el-button>
        <el-button v-else type="danger" @click="stopSleepMode">停止</el-button>
      </template>
    </el-dialog>
    <!-- 上传对话框 -->
    <el-dialog
      v-model="showUploadDialog"
      title="上传音频文件"
      width="500px"
    >
      <el-upload
        class="upload-demo"
        drag
        :action="isLocalMode ? '' : uploadUrl"
        :headers="isLocalMode ? {} : uploadHeaders"
        :auto-upload="!isLocalMode"
        :on-success="isLocalMode ? null : handleUploadSuccess"
        :on-error="isLocalMode ? null : handleUploadError"
        :on-change="isLocalMode ? handleLocalChange : null"
        :before-upload="isLocalMode ? beforeLocalImport : beforeUpload"
        accept="audio/*"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 mp3/wav/flac/aac/ogg 格式，文件大小不超过 50MB
          </div>
        </template>
      </el-upload>
    </el-dialog>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore, useAudioStore, useSettingsStore } from '@/store'
import { ElMessage } from 'element-plus'
import { AudioProcessor } from '@/core/AudioProcessor'
import {
  Headset, Search, Upload, User, Setting, SwitchButton,
  Expand, Fold, House, Collection, List, DataAnalysis,
  TrendCharts, Tools, ArrowLeft, VideoPause, VideoPlay,
  ArrowRight, Switch, UploadFilled, Timer, Star, StarFilled,
  Refresh, RefreshLeft, Close, View, ChatDotSquare, ChatLineSquare,
  Mute, MuteNotification, FullScreen, MoreFilled,
  Delete, DocumentDelete, MagicStick
} from '@element-plus/icons-vue'
export default {
  name: 'App',
  components: {
    Headset, Search, Upload, User, Setting, SwitchButton,
    Expand, Fold, House, Collection, List, DataAnalysis,
    TrendCharts, Tools, ArrowLeft, VideoPause, VideoPlay,
    ArrowRight, Switch, UploadFilled, Timer,
    Star, StarFilled, Refresh, RefreshLeft, Close, View,
    ChatDotSquare, ChatLineSquare, Mute, MuteNotification,
    FullScreen, MoreFilled, Delete, DocumentDelete, MagicStick
  },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const userStore = useUserStore()
    const audioStore = useAudioStore()
    const globalAudio = ref(null)
    
    // 响应式数据
    const searchQuery = ref('')
    const activeTopTab = ref('top')
    const sidebarCollapsed = ref(false)
    const showUploadDialog = ref(false)
    const showSleepDialog = ref(false)
    const showLyricsPanel = ref(false)
    const showPlaylistPanel = ref(false)
    const lyricsContainer = ref(null)
    const currentLyricIndex = ref(0)
    const previousVolume = ref(0.5)
    const miniVisualizerCanvas = ref(null)
    let miniVisualizerCtx = null
    let miniVisualizerAnimationId = null
    const globalAudioProcessor = ref(null)
    const globalAudioData = ref(null)
    
    // 计算属性
    const activeMenu = computed(() => route.path)
    const uploadUrl = computed(() => `${process.env.VUE_APP_API_BASE_URL || 'http://localhost:3000/api'}/audio/upload`)
    const uploadHeaders = computed(() => ({
      'Authorization': `Bearer ${userStore.token}`
    }))
    const isLocalMode = computed(() => (process.env.VUE_APP_USE_LOCAL_API || 'true') === 'true')

    // 主题风格预设（diffuse/modern），外观模式（dark/light/auto 由 settingsStore 管理）
    const settingsStore = useSettingsStore()
    // 路由页面标识：登录 / 首页 / 可视化
    const pageAttr = computed(() => {
      if (route.path.startsWith('/login')) return 'login'
      if (route.path === '/' || route.path.startsWith('/home')) return 'home'
      if (route.path.startsWith('/visualizer')) return 'visualizer'
      return 'default'
    })

    const applyThemeAttrs = () => {
      if (typeof document === 'undefined') return
      const html = document.documentElement
      // 强制现代浅色 + 页面标识
      html.setAttribute('data-theme', 'modern')
      html.setAttribute('data-page', pageAttr.value)
      html.setAttribute('data-scheme', 'light')
    }

    // 外观模式（深浅/自动）
    const updateSchemeAttr = () => {/* no-op: 统一浅色 */}

    // 从本地恢复设置
    settingsStore.loadFromStorage()
    // 首次应用主题与外观
    applyThemeAttrs()
    updateSchemeAttr()

    // 统一固定主题与模式
    watch(() => settingsStore.theme, () => { /* no-op */ })
    watch(() => route.path, () => applyThemeAttrs())
    
    // 方法
    const toggleSidebar = () => {
      sidebarCollapsed.value = !sidebarCollapsed.value
    }
    
    const handleSearch = () => {
      if (searchQuery.value.trim()) {
        router.push({ path: '/search', query: { q: searchQuery.value } })
      }
    }

    const gotoTab = (key) => {
      activeTopTab.value = key
      if (key === 'artists') {
        router.push({ path: '/search', query: { q: 'artist:' } })
      } else if (key === 'top') {
        router.push({ path: '/charts' })
      }
    }
    
    const gotoProfile = () => {
      router.push('/profile')
    }
    
    const handleUserCommand = (command) => {
      if (command === 'profile') {
        router.push('/profile')
      } else if (command === 'settings') {
        router.push('/settings')
      } else if (command === 'logout') {
        handleLogout()
      }
    }

    const handleLogout = () => {
      userStore.logout()
      router.push('/login')
    }
    
    const togglePlay = () => {
      if (audioStore.isPlaying) {
        audioStore.pause()
        if (globalAudio.value) globalAudio.value.pause()
      } else {
        audioStore.play()
        if (globalAudio.value) globalAudio.value.play()
      }
    }
    
    const seekTo = (time) => {
      audioStore.setCurrentTime(time)
      if (globalAudio.value) {
        globalAudio.value.currentTime = Math.min(Math.max(0, time), audioStore.duration || 0)
      }
    }
    
    const formatTime = (seconds) => {
      if (!seconds || isNaN(seconds)) return '0:00'
      const mins = Math.floor(seconds / 60)
      const secs = Math.floor(seconds % 60)
      return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    // 歌词解析
    const parsedLyrics = computed(() => {
      if (!audioStore.currentTrack?.lrc) return []
      const lines = audioStore.currentTrack.lrc.split('\n')
      return lines.map(line => {
        const match = line.match(/\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/)
        if (match) {
          const minutes = parseInt(match[1])
          const seconds = parseInt(match[2])
          const time = minutes * 60 + seconds
          return { time, text: match[4].trim() }
        }
        return null
      }).filter(Boolean)
    })

    // 更新当前歌词索引
    watch(() => audioStore.currentTime, (time) => {
      if (parsedLyrics.value.length === 0) return
      for (let i = 0; i < parsedLyrics.value.length; i++) {
        if (i === parsedLyrics.value.length - 1 || time < parsedLyrics.value[i + 1].time) {
          currentLyricIndex.value = i
          break
        }
      }
    })

    // 播放器功能
    const toggleFavorite = () => {
      if (audioStore.currentTrack) {
        audioStore.currentTrack.isFavorite = !audioStore.currentTrack.isFavorite
        ElMessage.success(audioStore.currentTrack.isFavorite ? '已添加到收藏' : '已取消收藏')
      }
    }

    const handleRepeatMode = (mode) => {
      audioStore.setRepeatMode(mode)
    }

    const getRepeatIcon = () => {
      return audioStore.repeatMode === 'one' ? Refresh : RefreshLeft
    }

    const toggleMute = () => {
      if (audioStore.volume > 0) {
        previousVolume.value = audioStore.volume
        audioStore.setVolume(0)
      } else {
        audioStore.setVolume(previousVolume.value || 0.5)
      }
    }

    const getVolumeIcon = () => {
      const vol = audioStore.volume
      if (vol === 0) return Mute
      if (vol < 0.5) return Mute
      return MuteNotification
    }

    const toggleFullPlayer = () => {
      router.push('/visualizer')
    }

    const removeFromPlaylist = (index) => {
      audioStore.playlist.splice(index, 1)
      if (index < audioStore.currentIndex) {
        audioStore.currentIndex--
      } else if (index === audioStore.currentIndex) {
        if (audioStore.playlist.length > 0) {
          audioStore.setCurrentIndex(Math.min(index, audioStore.playlist.length - 1))
        }
      }
    }

    // 睡眠模式逻辑
    const sleepConfig = ref({
      autoShutdownMinutes: 30,
      playStrategy: 'keep',
      style: 'all'
    })
    let sleepTimer = null

    const applySleepStrategy = () => {
      if (sleepConfig.value.playStrategy === 'keep') return
      if (sleepConfig.value.playStrategy === 'shuffle') {
        audioStore.shuffleMode = true
      } else {
        audioStore.shuffleMode = false
      }
    }

    const buildSleepPlaylist = () => {
      if (sleepConfig.value.playStrategy === 'keep') return
      try {
        const saved = localStorage.getItem('musicLibrary')
        let list = saved ? JSON.parse(saved) : []
        if (sleepConfig.value.style && sleepConfig.value.style !== 'all') {
          list = list.filter(t => (t.genre || '').toLowerCase() === sleepConfig.value.style)
        }
        if (!Array.isArray(list) || list.length === 0) {
          ElMessage.warning('未找到匹配的睡眠风格曲目，将保留当前列表')
          return
        }
        audioStore.playlist = [...list]
        // 选择起始曲目
        if (sleepConfig.value.playStrategy === 'shuffle') {
          const rnd = Math.floor(Math.random() * audioStore.playlist.length)
          audioStore.setCurrentIndex(rnd)
        } else {
          // 顺序播放：如果当前曲目在列表中，就从它开始，否则从第一首
          const current = audioStore.currentTrack
          if (current) {
            const idx = audioStore.playlist.findIndex(t => String(t.id) === String(current.id))
            audioStore.setCurrentIndex(idx >= 0 ? idx : 0)
          } else {
            audioStore.setCurrentIndex(0)
          }
        }
        if (!audioStore.isPlaying) audioStore.play()
      } catch (e) {
        // 忽略解析错误
      }
    }

    const startSleepMode = () => {
      settingsStore.enableSleepMode({ ...sleepConfig.value })
      applySleepStrategy()
      buildSleepPlaylist()
      if (sleepTimer) clearTimeout(sleepTimer)
      const endAt = settingsStore.sleepMode.endAt
      if (endAt) {
        const ms = Math.max(0, endAt - Date.now())
        sleepTimer = setTimeout(() => {
          // 到时停止播放并退出睡眠
          audioStore.stop()
          settingsStore.disableSleepMode()
          ElMessage.success('睡眠时间到，已停止播放')
        }, ms)
      }
      showSleepDialog.value = false
      ElMessage.success('睡眠模式已开启')
    }

    const stopSleepMode = () => {
      if (sleepTimer) clearTimeout(sleepTimer)
      settingsStore.disableSleepMode()
      ElMessage.success('已退出睡眠模式')
    }
    
    const handleUploadSuccess = () => {
      ElMessage.success('上传成功')
      showUploadDialog.value = false
      // 刷新音乐库
      router.push('/library')
    }
    
    const handleUploadError = (error) => {
      ElMessage.error('上传失败: ' + error.message)
    }
    
    // 本地模式：拦截上传并写入本地音乐库
    const beforeLocalImport = (file) => {
      const isValidType = ['audio/mpeg', 'audio/wav', 'audio/flac', 'audio/aac', 'audio/ogg'].includes(file.type)
      const isLt200M = file.size / 1024 / 1024 < 200
      if (!isValidType) {
        ElMessage.error('只支持音频文件格式!')
        return false
      }
      if (!isLt200M) {
        ElMessage.error('文件过大，建议小于 200MB')
        return false
      }
      return false // 阻止默认上传
    }

    const handleLocalChange = async (file) => {
      try {
        if (!file || !file.raw) return
        const newTrack = await createTrackFromFile(file.raw)
        const saved = localStorage.getItem('musicLibrary')
        const list = saved ? JSON.parse(saved) : []
        list.push(newTrack)
        localStorage.setItem('musicLibrary', JSON.stringify(list))
        ElMessage.success(`已导入：${newTrack.title}`)
        showUploadDialog.value = false
        router.push('/library')
      } catch (e) {
        console.error('本地导入失败:', e)
        ElMessage.error('本地导入失败')
      }
    }

    const createTrackFromFile = (file) => {
      return new Promise((resolve) => {
        const objectUrl = URL.createObjectURL(file)
        const audio = new Audio()
        audio.src = objectUrl
        const cleanup = () => {
          audio.removeEventListener('loadedmetadata', onLoaded)
          audio.removeEventListener('error', onError)
        }
        const onLoaded = () => {
          cleanup()
          const duration = Math.floor(audio.duration || 0)
          resolve({
            id: Date.now() + Math.floor(Math.random() * 1000),
            title: file.name.replace(/\.[^/.]+$/, ''),
            artist: '本地导入',
            duration,
            cover: '',
            genre: '',
            isFavorite: false,
            uploadTime: new Date(),
            src: objectUrl
          })
        }
        const onError = () => {
          cleanup()
          resolve({
            id: Date.now() + Math.floor(Math.random() * 1000),
            title: file.name.replace(/\.[^/.]+$/, ''),
            artist: '本地导入',
            duration: 0,
            cover: '',
            genre: '',
            isFavorite: false,
            uploadTime: new Date(),
            src: objectUrl
          })
        }
        audio.addEventListener('loadedmetadata', onLoaded)
        audio.addEventListener('error', onError)
      })
    }

    const beforeUpload = (file) => {
      const isValidType = ['audio/mpeg', 'audio/wav', 'audio/flac', 'audio/aac', 'audio/ogg'].includes(file.type)
      const isLt50M = file.size / 1024 / 1024 < 50
      
      if (!isValidType) {
        ElMessage.error('只支持音频文件格式!')
        return false
      }
      if (!isLt50M) {
        ElMessage.error('文件大小不能超过 50MB!')
        return false
      }
      return true
    }
    
    // 迷你可视化绘制函数（使用真实的Web Audio API数据）
    const drawMiniVisualizer = () => {
      if (!miniVisualizerCanvas.value || !miniVisualizerCtx) return
      
      const canvas = miniVisualizerCanvas.value
      const ctx = miniVisualizerCtx
      const width = canvas.width
      const height = canvas.height
      
      // 清空画布
      ctx.clearRect(0, 0, width, height)
      
      // 如果没有音频在播放，就不绘制
      if (!audioStore.isPlaying) {
        miniVisualizerAnimationId = requestAnimationFrame(drawMiniVisualizer)
        return
      }
      
      // 从Web Audio API获取真实的频谱数据
      const frequencyData = globalAudioData.value?.frequencyData
      if (!frequencyData || frequencyData.length === 0) {
        miniVisualizerAnimationId = requestAnimationFrame(drawMiniVisualizer)
        return
      }
      
      const barCount = 120
      const barWidth = width / barCount
      const dataStep = Math.floor(frequencyData.length / barCount)
      
      for (let i = 0; i < barCount; i++) {
        // 从真实频谱数据获取值
        const dataIndex = i * dataStep
        const value = frequencyData[dataIndex] / 255
        const barHeight = value * height * 1.2 // 增加一点灵敏度
        
        // 颜色渐变
        const t = i / barCount
        const r = 74 + (30 - 74) * t
        const g = 158 + (215 - 158) * t
        const b = 255 + (96 - 255) * t
        
        // 根据音频强度调整透明度和亮度
        const brightness = 1 + value * 0.3
        ctx.fillStyle = `rgba(${r * brightness}, ${g * brightness}, ${b * brightness}, ${0.6 + value * 0.4})`
        ctx.fillRect(i * barWidth, height - barHeight, barWidth * 0.8, barHeight)
      }
      
      miniVisualizerAnimationId = requestAnimationFrame(drawMiniVisualizer)
    }

    // 生命周期
    onMounted(() => {
      // 应用初始主题/外观与页面属性
      applyThemeAttrs(); updateSchemeAttr()
      // 统一主题，无自定义主色
      // 监听系统外观变化（auto 时）
      const mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null
      if (mql && mql.addEventListener) {
        mql.addEventListener('change', () => settingsStore.theme === 'auto' && updateSchemeAttr())
      }
      
      // 初始化全局AudioProcessor（Web Audio API）
      try {
        globalAudioProcessor.value = new AudioProcessor()
        globalAudioProcessor.value.initialize().then(() => {
          const audioEl = globalAudio.value
          if (audioEl) {
            globalAudioProcessor.value.connectToMediaElement(audioEl)
            // 设置数据更新回调 - 更新到 store 中供所有组件使用
            globalAudioProcessor.value.onDataUpdate = (data) => {
              globalAudioData.value = data
              // 同时更新到 audioStore，供其他组件使用
              audioStore.audioData = data
            }
          }
        })
      } catch (e) {
        console.warn('全局AudioProcessor初始化失败:', e)
      }

      // 初始化迷你可视化
      if (miniVisualizerCanvas.value) {
        miniVisualizerCtx = miniVisualizerCanvas.value.getContext('2d')
        drawMiniVisualizer()
      }
      // 从本地存储恢复用户状态
      const token = localStorage.getItem('userToken')
      const userInfo = localStorage.getItem('userInfo')
      
      if (token && userInfo) {
        userStore.login(JSON.parse(userInfo), token)
      }
      
      // 初始化全局音频事件
      if (globalAudio.value) {
        const a = globalAudio.value
        a.addEventListener('timeupdate', () => {
          // 如果正在手动跳转，不更新store（避免冲突）
          if (!audioStore.isSeeking) {
            audioStore.setCurrentTime(a.currentTime || 0)
          }
          if (!audioStore.duration && !isNaN(a.duration)) {
            audioStore.duration = a.duration
          }
        })
        a.addEventListener('ended', () => {
          // 播放结束：切到下一首或停止
          if (audioStore.repeatMode === 'one') {
            a.currentTime = 0
            a.play()
          } else if (audioStore.hasNext || audioStore.repeatMode === 'all') {
            audioStore.next()
          } else {
            audioStore.stop()
          }
        })
        a.addEventListener('play', () => audioStore.play())
        a.addEventListener('pause', () => { if (!a.seeking) audioStore.pause() })
        a.volume = audioStore.volume
      }

      // 响应音量变化
      watch(() => audioStore.volume, (v) => {
        if (globalAudio.value) globalAudio.value.volume = Math.max(0, Math.min(1, v))
      })
      
      // 响应时间跳转（用于手动seek）
      watch(() => audioStore.currentTime, (newTime) => {
        if (!globalAudio.value || audioStore.isSeeking) {
          // 如果是手动跳转，更新音频元素
          if (audioStore.isSeeking) {
            globalAudio.value.currentTime = Math.max(0, Math.min(newTime, audioStore.duration || 0))
          }
          return
        }
      })
      
      // 监听isSeeking状态，确保在seeking时更新音频元素
      watch(() => audioStore.isSeeking, (seeking) => {
        if (seeking && globalAudio.value) {
          globalAudio.value.currentTime = Math.max(0, Math.min(audioStore.currentTime, audioStore.duration || 0))
        }
      })

      // 响应当前曲目变化
      watch(() => audioStore.currentTrack, (track) => {
        if (!globalAudio.value) return
        if (!track) return
        if (track.src) {
          globalAudio.value.src = track.src
          if (audioStore.isPlaying) {
            globalAudio.value.play()
          }
        }
      }, { immediate: true })

      // 响应播放/暂停状态
      watch(() => audioStore.isPlaying, (playing) => {
        if (!globalAudio.value) return
        if (playing) globalAudio.value.play().catch(() => {})
        else globalAudio.value.pause()
      })

      // 恢复侧边栏状态
      const sidebarState = localStorage.getItem('sidebarCollapsed')
      if (sidebarState) {
        sidebarCollapsed.value = JSON.parse(sidebarState)
      }

      // 恢复睡眠模式
      if (settingsStore.sleepMode?.enabled && settingsStore.sleepMode.endAt) {
        const left = settingsStore.sleepMode.endAt - Date.now()
        if (left > 0) {
          sleepConfig.value = {
            autoShutdownMinutes: settingsStore.sleepMode.autoShutdownMinutes,
            playStrategy: settingsStore.sleepMode.playStrategy,
            style: settingsStore.sleepMode.style
          }
          sleepTimer = setTimeout(() => {
            audioStore.stop()
            settingsStore.disableSleepMode()
            ElMessage.success('睡眠时间到，已停止播放')
          }, left)
          applySleepStrategy()
          buildSleepPlaylist()
        } else {
          settingsStore.disableSleepMode()
        }
      }
    })
    
    // 监听侧边栏状态变化
    watch(sidebarCollapsed, (newVal) => {
      localStorage.setItem('sidebarCollapsed', JSON.stringify(newVal))
    })
    
    // 离线提示
    const isOnline = ref(true)
    const offlineBanner = ref(false)
    const updateOnline = () => {
      isOnline.value = navigator.onLine
      offlineBanner.value = !navigator.onLine
    }
    onMounted(() => {
      window.addEventListener('online', updateOnline)
      window.addEventListener('offline', updateOnline)
      updateOnline()
    })

    const isSleepEnabled = computed(() => !!settingsStore?.sleepMode?.enabled)

    // 组件卸载时清理
    onUnmounted(() => {
      if (miniVisualizerAnimationId) {
        cancelAnimationFrame(miniVisualizerAnimationId)
      }
      if (globalAudioProcessor.value) {
        try {
          globalAudioProcessor.value.destroy()
        } catch (e) {
          console.warn('清理AudioProcessor失败:', e)
        }
      }
    })

    return {
      userStore,
      audioStore,
      searchQuery,
      activeTopTab,
      sidebarCollapsed,
      showUploadDialog,
      globalAudio,
      activeMenu,
      uploadUrl,
      uploadHeaders,
      isLocalMode,
      toggleSidebar,
      handleSearch,
      gotoTab,
      handleLogout,
      gotoProfile,
      handleUserCommand,
      togglePlay,
      seekTo,
      formatTime,
      handleUploadSuccess,
      handleUploadError,
      beforeLocalImport,
      handleLocalChange,
      createTrackFromFile,
      beforeUpload,
      // 增强播放器
      showLyricsPanel,
      showPlaylistPanel,
      lyricsContainer,
      currentLyricIndex,
      parsedLyrics,
      toggleFavorite,
      handleRepeatMode,
      getRepeatIcon,
      toggleMute,
      getVolumeIcon,
      toggleFullPlayer,
      removeFromPlaylist,
      miniVisualizerCanvas,
      // 睡眠模式
      settingsStore,
      showSleepDialog,
      sleepConfig,
      startSleepMode,
      stopSleepMode,
      isSleepEnabled,
      isOnline,
      offlineBanner,
      // 主题固定为 modern/light，保留方法以便内部调用
      applyThemeAttrs,
      // 图标组件
      Upload,
      Expand,
      Fold,
      Headset,
      ArrowLeft,
      VideoPause,
      VideoPlay,
      ArrowRight,
      Switch,
      Star,
      StarFilled,
      Refresh,
      RefreshLeft,
      ChatLineSquare,
      List,
      FullScreen,
      MoreFilled
    }
  }
}
</script>

<style scoped>
/* 睡眠模式悬浮按钮 */
.sleep-fab {
  position: fixed;
  right: 20px;
  bottom: 100px;
  z-index: 1200;
  box-shadow: 0 10px 24px rgba(0,0,0,.25);
}
.offline-banner {
  background: var(--panel-bg);
  color: var(--text-strong);
  border: 1px solid var(--panel-border);
  padding: .5rem 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}
.melody-app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: transparent;
  position: relative;
  z-index: 1;
}

/* 移除全局背景层 - 改为在主内容区域添加 */

/* 顶部导航栏 - Spotify风格 */
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 64px;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.95);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  height: 80px;
}

.nav-brand {
  display: flex;
  align-items: center;
}

.sidebar-toggle-btn {
  margin-right: 0.5rem;
}

.brand-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: var(--text-strong);
  font-weight: 900;
  font-size: 1.6rem;
  font-family: 'Poppins', sans-serif;
  letter-spacing: 0.08em;
  transition: color 0.3s ease, transform 0.2s ease;
}

.brand-link:hover { transform: translateY(-1px) scale(1.02); }

.brand-icon {
  margin-right: 0.5rem;
  font-size: 1.8rem;
  color: var(--primary);
}

.brand-text { 
  color: #ffffff;
  font-weight: 900;
  font-size: 1.4rem;
  letter-spacing: 0.08em;
}

.nav-center {
  flex: 1;
  max-width: 560px;
  margin: 0 2rem;
  display: flex;
  align-items: center;
  gap: .75rem;
}

.nav-tabs { display: flex; gap: .5rem; margin: 0; }
.nav-tabs .tab { background: #111; color: #cfd3dc; border: 1px solid #2a2a2a; padding: .35rem .8rem; border-radius: 999px; cursor: pointer; font-weight: 600; }
.nav-tabs .tab.active { background: #1f2937; color: #e5e7eb; border-color: #374151; }

.search-input {
  width: 100%;
}
.search-input :deep(.el-input__wrapper) {
  background: rgba(255,255,255,.06) !important;
  border: 1px solid rgba(255,255,255,.08) !important;
  border-radius: 999px !important;
  box-shadow: none !important;
  height: 40px;
}
.search-input :deep(.el-input__inner) {
  color: var(--text-strong);
}
.search-input :deep(.el-input__inner::placeholder) {
  color: var(--text-muted);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-entry {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.user-menu-btn {
  color: var(--text-muted);
  transition: color 0.2s ease, transform 0.2s ease;
}

.user-menu-btn:hover {
  color: var(--text-strong);
  transform: translateY(-1px);
}

.user-avatar {
  cursor: pointer;
  transition: transform 0.2s ease;
}

.user-avatar:hover {
  transform: scale(1.1);
}

/* 侧边栏 - Spotify风格（纯黑背景） */
.app-sidebar {
  position: fixed;
  left: 0;
  top: 64px;
  bottom: 90px;
  width: 240px;
  background: #000000;
  border-right: none;
  transition: transform 0.3s ease;
  z-index: 999;
  padding: 1.5rem 0;
  overflow-y: auto;
}

.app-sidebar.collapsed {
  transform: translateX(-280px);
}

.sidebar-header {
  padding: 1.25rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem;
  border-bottom: 1px solid rgba(30, 215, 96, 0.15);
  background: #1a1a1a;
}

.sidebar-user-avatar {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
  cursor: pointer;
}

.sidebar-user-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.sidebar-user-name {
  color: #ffffff;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.sidebar-user-sub {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.85rem;
}

.sidebar-user-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.sidebar-group { padding: 1.25rem; }
.sidebar-section-title { color: #9aa3b2; font-weight: 700; font-size: .9rem; margin: .25rem 0 .5rem; }
.sidebar-badges { display: flex; gap: .75rem; flex-wrap: wrap; }
.sidebar-badges .badge { background: #141414; border: 1px solid #2a2a2a; color: #cfd3dc; padding: .25rem .6rem; border-radius: 999px; font-size: .8rem; }

.sidebar-menu {
  border: none;
  background: transparent;
}

.sidebar-menu .el-menu-item {
  margin: 0.5rem 1.25rem;
  border-radius: 10px;
  transition: all 0.25s ease;
  border: 1px solid #1f232a;
  background: #0f1318;
  color: #e5e7eb;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: .6rem .9rem;
  min-height: auto;
  position: relative;
}

.sidebar-menu .el-menu-item:hover {
  background: #14181e;
  color: #ffffff;
  border-color: #2a2f36;
  box-shadow: none;
  transform: translateX(4px);
}

.sidebar-menu .el-menu-item.is-active {
  background: #14181e;
  color: #ffffff;
  border-color: #3a3a3a;
  box-shadow: none;
  font-weight: 700;
}

.sidebar-menu .el-menu-item.is-active::before {
  content: '';
  position: absolute;
  left: -1px;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 3px;
  background: linear-gradient(180deg, #6c63ff, #2ce3ff);
}

/* 主内容区域 - Spotify风格（深灰背景） */
.app-main {
  margin-left: 240px;
  margin-top: 64px;
  margin-bottom: 90px;
  padding: 2rem;
  min-height: calc(100vh - 154px);
  transition: margin-left 0.3s ease;
  background: #0a0a0a;
  color: var(--text-primary);
  position: relative;
  overflow-x: hidden;
  overflow-y: auto;
}

/* 统一页面内容容器宽度 */
.app-main > * {
  max-width: 1600px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

/* 主内容区域背景图片 - 固定填充整个滚动区域 */
.app-main::before {
  content: '';
  position: fixed;
  top: 64px;
  left: 240px;
  right: 0;
  bottom: 90px;
  background-image: url('@/assets/images/background.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  opacity: 0.12;
  pointer-events: none;
  z-index: 0;
  transition: left 0.3s ease;
}

.app-main.sidebar-collapsed {
  margin-left: 0;
}

/* 侧边栏收起时调整背景位置 */
.app-main.sidebar-collapsed::before {
  left: 0;
}

/* Spotify 绿色装饰元素 */
/* 顶部绿色高亮条 */
.app-header::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, 
    transparent 0%, 
    rgba(30, 215, 96, 0.4) 20%,
    rgba(30, 215, 96, 0.6) 50%,
    rgba(30, 215, 96, 0.4) 80%,
    transparent 100%);
  animation: greenGlow 3s ease-in-out infinite;
}

@keyframes greenGlow {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

/* 侧边栏绿色装饰 */
.app-sidebar::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 1px;
  height: 100%;
  background: linear-gradient(180deg,
    transparent 0%,
    rgba(30, 215, 96, 0.2) 20%,
    rgba(30, 215, 96, 0.3) 50%,
    rgba(30, 215, 96, 0.2) 80%,
    transparent 100%);
  z-index: 10;
}

/* 页面角落绿色点缀 */
.app-main::after {
  content: '';
  position: fixed;
  top: 80px;
  right: 20px;
  width: 150px;
  height: 150px;
  background: radial-gradient(circle, rgba(30, 215, 96, 0.15) 0%, transparent 70%);
  border-radius: 50%;
  pointer-events: none;
  z-index: 0;
  animation: floatGreen 6s ease-in-out infinite;
}

@keyframes floatGreen {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(-10px, -10px) scale(1.1); }
  50% { transform: translate(10px, -5px) scale(0.9); }
  75% { transform: translate(-5px, 10px) scale(1.05); }
}

/* 底部播放器 - 增强版 */
.app-player {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #181818;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  z-index: 1000;
  transition: height 0.3s ease;
}

.player-progress-bar {
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  position: relative;
}

/* 迷你可视化效果 */
.mini-visualizer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  opacity: 0.5;
  pointer-events: none;
  z-index: 0;
}

.top-progress-slider {
  height: 4px;
  position: relative;
  z-index: 1;
}
.top-progress-slider :deep(.el-slider__runway) {
  height: 4px;
  margin: 0;
  background: transparent;
}
.top-progress-slider :deep(.el-slider__bar) {
  height: 4px;
  background: var(--brand-gradient);
}
.top-progress-slider :deep(.el-slider__button-wrapper) {
  display: none;
}
.top-progress-slider:hover :deep(.el-slider__button-wrapper) {
  display: block;
}

.player-content {
  display: flex;
  align-items: center;
  height: 90px;
  padding: 0 2rem;
  gap: 2rem;
}

/* 左侧：歌曲信息 */
.track-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 280px;
}

.track-cover-wrapper {
  position: relative;
  cursor: pointer;
}

.track-cover {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  transition: transform 0.3s;
}

.track-cover-wrapper:hover .track-cover {
  transform: scale(1.05);
}

.cover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.track-cover-wrapper:hover .cover-overlay {
  opacity: 1;
}

.track-details {
  flex: 1;
  min-width: 0;
}

.track-title {
  font-weight: 600;
  color: var(--text-strong);
  margin-bottom: 0.25rem;
  font-size: 0.95rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.track-artist {
  color: var(--text-muted);
  font-size: 0.85rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.track-actions .is-favorite {
  color: #1ed760;
}

/* 中间：播放控制 */
.player-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  max-width: 600px;
}

.player-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.play-button {
  transform: scale(1.2);
}

.player-time {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.time-divider {
  color: rgba(255, 255, 255, 0.3);
}

/* 右侧：音量和更多操作 */
.player-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 240px;
  justify-content: flex-end;
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.volume-icon {
  cursor: pointer;
  font-size: 1.2rem;
  color: var(--text-muted);
  transition: color 0.3s;
}

.volume-icon:hover {
  color: var(--text-strong);
}

.volume-slider {
  width: 100px;
}
.volume-slider :deep(.el-slider__runway) {
  background: rgba(255, 255, 255, 0.1);
}
.volume-slider :deep(.el-slider__bar) {
  background: var(--brand-gradient);
}
.volume-slider :deep(.el-slider__button) {
  border-color: #7b61ff;
}

/* 歌词面板 */
.lyrics-panel {
  position: absolute;
  bottom: 94px;
  left: 0;
  right: 0;
  max-height: 300px;
  background: #282828;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.3);
}

.lyrics-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.lyrics-header h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-strong);
}

.lyrics-content {
  padding: 1.5rem 2rem;
  max-height: 240px;
  overflow-y: auto;
  text-align: center;
}

.lyrics-line {
  padding: 0.5rem 0;
  color: var(--text-muted);
  font-size: 0.95rem;
  line-height: 1.6;
  transition: all 0.3s;
}

.lyrics-line.active {
  color: var(--text-strong);
  font-weight: 600;
  font-size: 1.1rem;
  transform: scale(1.05);
}

.no-lyrics {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  color: var(--text-muted);
}

.no-lyrics .el-icon {
  font-size: 3rem;
  margin-bottom: 0.5rem;
}

/* 播放列表面板 */
.playlist-panel {
  position: absolute;
  bottom: 94px;
  right: 0;
  width: 400px;
  max-height: 400px;
  background: #282828;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: -4px -4px 12px rgba(0, 0, 0, 0.3);
}

.playlist-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.playlist-header h3 {
  flex: 1;
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-strong);
}

.playlist-content {
  max-height: 340px;
  overflow-y: auto;
}

.playlist-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1.5rem;
  cursor: pointer;
  transition: background 0.2s;
}

.playlist-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.playlist-item.active {
  background: rgba(30, 215, 96, 0.1);
}

.playlist-index {
  width: 24px;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.85rem;
}

.playlist-track-info {
  flex: 1;
  min-width: 0;
}

.playlist-track-title {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--text-strong);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 0.15rem;
}

.playlist-track-artist {
  font-size: 0.8rem;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.playlist-track-duration {
  font-size: 0.85rem;
  color: var(--text-muted);
}

/* 过渡动画 */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from {
  transform: translateY(100%);
  opacity: 0;
}

.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

/* 主题选择器样式 */
.theme-select { min-width: 140px; }
.theme-color-picker { margin-left: .25rem; }

/* 上传对话框 */
.upload-demo {
  width: 100%;
}

/* 页面过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar {
    padding: 0 1rem;
  }
  
  .nav-center {
    display: none;
  }
  
  .app-sidebar {
    transform: translateX(-280px);
  }
  
  .app-sidebar.collapsed {
    transform: translateX(0);
  }
  
  .app-main {
    margin-left: 0;
    padding: 1rem;
  }
  
  .player-content {
    padding: 0 1rem;
    gap: 1rem;
  }
  
  .track-info {
    min-width: 150px;
  }
  
  .player-actions {
    min-width: 100px;
  }
  
  .volume-slider {
    width: 60px;
  }
}

@media (max-width: 480px) {
  .player-content {
    flex-wrap: wrap;
    height: auto;
    padding: 1rem;
  }
  
  .player-progress {
    order: 3;
    width: 100%;
    margin-top: 1rem;
  }
  
  .player-actions {
    order: 2;
    min-width: auto;
  }
}
</style>
