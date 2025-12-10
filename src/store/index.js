/**
 * 应用状态管理
 * 使用Pinia进行状态管理
 */
import { createPinia } from 'pinia'
import { defineStore } from 'pinia'
import api from '@/api'

// 创建Pinia实例
export const pinia = createPinia()

// 用户状态管理
export const useUserStore = defineStore('user', {
  state: () => ({
    isLoggedIn: false,
    userInfo: null,
    token: null,
    permissions: []
  }),
  
  getters: {
    isAdmin: (state) => state.permissions.includes('admin'),
    canUpload: (state) => state.permissions.includes('upload'),
    canManage: (state) => state.permissions.includes('manage')
  },
  
  actions: {
    login(userInfo, token) {
      this.isLoggedIn = true
      this.userInfo = userInfo
      this.token = token
      this.permissions = userInfo.permissions || []
      
      // 保存到本地存储
      localStorage.setItem('userToken', token)
      localStorage.setItem('userInfo', JSON.stringify(userInfo))
    },
    
    logout() {
      this.isLoggedIn = false
      this.userInfo = null
      this.token = null
      this.permissions = []
      
      // 清除本地存储
      localStorage.removeItem('userToken')
      localStorage.removeItem('userInfo')
    },
    
    updateUserInfo(userInfo) {
      this.userInfo = { ...this.userInfo, ...userInfo }
      localStorage.setItem('userInfo', JSON.stringify(this.userInfo))
    }
  }
})

// 音频状态管理
export const useAudioStore = defineStore('audio', {
  state: () => ({
    currentTrack: null,
    isPlaying: false,
    isPaused: false,
    currentTime: 0,
    duration: 0,
    volume: 0.8,
    playlist: [],
    currentIndex: 0,
    repeatMode: 'none', // none, one, all
    shuffleMode: false,
    audioData: null,  // Web Audio API 实时数据
    visualizationMode: 'spectrum',
    isSeeking: false  // 标记是否正在手动跳转
  }),
  
  getters: {
    currentTrackInfo: (state) => state.currentTrack,
    progress: (state) => state.duration > 0 ? state.currentTime / state.duration : 0,
    hasNext: (state) => state.currentIndex < state.playlist.length - 1,
    hasPrevious: (state) => state.currentIndex > 0
  },
  
  actions: {
    setCurrentTrack(track) {
      this.currentTrack = track
      this.duration = track.duration || 0
      this.currentTime = 0
    },
    
    play() {
      this.isPlaying = true
      this.isPaused = false
    },
    
    pause() {
      this.isPlaying = false
      this.isPaused = true
    },
    
    stop() {
      this.isPlaying = false
      this.isPaused = false
      this.currentTime = 0
    },
    
    setCurrentTime(time) {
      this.currentTime = time
    },
    
    seekTo(time) {
      this.isSeeking = true
      this.currentTime = Math.max(0, Math.min(this.duration || 0, time))
      // 延迟重置标记，给音频元素时间更新
      setTimeout(() => {
        this.isSeeking = false
      }, 200)
    },
    
    setVolume(volume) {
      this.volume = Math.max(0, Math.min(1, volume))
    },
    
    addToPlaylist(track) {
      this.playlist.push(track)
    },
    
    removeFromPlaylist(index) {
      this.playlist.splice(index, 1)
      if (index < this.currentIndex) {
        this.currentIndex--
      }
    },
    
    setCurrentIndex(index) {
      if (index >= 0 && index < this.playlist.length) {
        this.currentIndex = index
        this.setCurrentTrack(this.playlist[index])
      }
    },
    
    next() {
      if (this.hasNext) {
        this.setCurrentIndex(this.currentIndex + 1)
      } else if (this.repeatMode === 'all') {
        this.setCurrentIndex(0)
      }
    },
    
    previous() {
      if (this.hasPrevious) {
        this.setCurrentIndex(this.currentIndex - 1)
      } else if (this.repeatMode === 'all') {
        this.setCurrentIndex(this.playlist.length - 1)
      }
    },
    
    setRepeatMode(mode) {
      this.repeatMode = mode
    },
    
    toggleShuffle() {
      this.shuffleMode = !this.shuffleMode
    },
    
    updateAudioData(data) {
      this.audioData = data
    },
    
    setVisualizationMode(mode) {
      this.visualizationMode = mode
    }
  }
})

// 可视化状态管理
export const useVisualizationStore = defineStore('visualization', {
  state: () => ({
    isActive: false,
    mode: 'spectrum', // spectrum, waveform, particles, 3d
    colorScheme: 'rainbow', // rainbow, fire, ocean, neon
    sensitivity: 1.0,
    smoothness: 0.8,
    particleCount: 1000,
    barCount: 64,
    animationSpeed: 1.0,
    backgroundColor: '#000000',
    customSettings: {}
  }),
  
  getters: {
    isSpectrumMode: (state) => state.mode === 'spectrum',
    isWaveformMode: (state) => state.mode === 'waveform',
    isParticleMode: (state) => state.mode === 'particles',
    is3DMode: (state) => state.mode === '3d'
  },
  
  actions: {
    setActive(active) {
      this.isActive = active
    },
    
    setMode(mode) {
      this.mode = mode
    },
    
    setColorScheme(scheme) {
      this.colorScheme = scheme
    },
    
    setSensitivity(sensitivity) {
      this.sensitivity = Math.max(0.1, Math.min(3.0, sensitivity))
    },
    
    setSmoothness(smoothness) {
      this.smoothness = Math.max(0.1, Math.min(1.0, smoothness))
    },
    
    setParticleCount(count) {
      this.particleCount = Math.max(100, Math.min(5000, count))
    },
    
    setBarCount(count) {
      this.barCount = Math.max(16, Math.min(256, count))
    },
    
    setAnimationSpeed(speed) {
      this.animationSpeed = Math.max(0.1, Math.min(3.0, speed))
    },
    
    setBackgroundColor(color) {
      this.backgroundColor = color
    },
    
    updateCustomSettings(settings) {
      this.customSettings = { ...this.customSettings, ...settings }
    },
    
    resetToDefaults() {
      this.mode = 'spectrum'
      this.colorScheme = 'rainbow'
      this.sensitivity = 1.0
      this.smoothness = 0.8
      this.particleCount = 1000
      this.barCount = 64
      this.animationSpeed = 1.0
      this.backgroundColor = '#000000'
      this.customSettings = {}
    }
  }
})

// 系统设置状态管理
export const useSettingsStore = defineStore('settings', {
  state: () => ({
    theme: 'auto', // 外观模式: dark, light, auto
    themePreset: 'diffuse', // 风格预设: diffuse, modern
    language: 'zh-CN',
    audioQuality: 'high', // low, medium, high, lossless
    autoPlay: false,
    // 睡眠模式配置
    sleepMode: {
      enabled: false,
      // 自动关闭（分钟）
      autoShutdownMinutes: 30,
      // 播放策略: keep (不切歌), sequential (顺序), shuffle (随机)
      playStrategy: 'keep',
      // 睡眠风格（用于筛选/构建播放列表）: electronic/pop/rock/classical 或 all
      style: 'all',
      // 预计结束时间戳（ms），运行时计算
      endAt: null
    },
    showWaveform: true,
    showSpectrum: true,
    showParticles: true,
    enableNotifications: true,
    enableAnalytics: true,
    cacheSize: 100, // MB
    maxUploadSize: 50, // MB
    supportedFormats: ['mp3', 'wav', 'flac', 'aac', 'ogg'],
    apiEndpoint: 'http://localhost:3000/api'
  }),
  
  getters: {
    isDarkTheme: (state) => state.theme === 'dark',
    isLightTheme: (state) => state.theme === 'light',
    isAutoTheme: (state) => state.theme === 'auto'
  },
  
  actions: {
    setTheme(theme) {
      this.theme = theme
      localStorage.setItem('colorScheme', theme)
    },
    setThemePreset(preset) {
      this.themePreset = preset === 'vaporwave' ? 'diffuse' : preset
      localStorage.setItem('themePreset', this.themePreset)
      // 兼容旧版：历史上使用 'theme' 保存预设
      localStorage.setItem('theme', this.themePreset)
    },
    
    setLanguage(language) {
      this.language = language
      localStorage.setItem('language', language)
    },
    
    setAudioQuality(quality) {
      this.audioQuality = quality
    },
    
    setAutoPlay(autoPlay) {
      this.autoPlay = autoPlay
    },
    
    toggleWaveform() {
      this.showWaveform = !this.showWaveform
    },
    
    toggleSpectrum() {
      this.showSpectrum = !this.showSpectrum
    },
    
    toggleParticles() {
      this.showParticles = !this.showParticles
    },
    
    setNotifications(enabled) {
      this.enableNotifications = enabled
    },
    
    setAnalytics(enabled) {
      this.enableAnalytics = enabled
    },
    
    setCacheSize(size) {
      this.cacheSize = Math.max(10, Math.min(1000, size))
    },
    
    setMaxUploadSize(size) {
      this.maxUploadSize = Math.max(1, Math.min(500, size))
    },
    
    setApiEndpoint(endpoint) {
      this.apiEndpoint = endpoint
    },

    // 睡眠模式相关 actions
    enableSleepMode(config = {}) {
      this.sleepMode = {
        ...this.sleepMode,
        enabled: true,
        ...config,
        endAt: typeof config.autoShutdownMinutes === 'number'
          ? Date.now() + Math.max(1, config.autoShutdownMinutes) * 60 * 1000
          : (this.sleepMode.autoShutdownMinutes ? Date.now() + this.sleepMode.autoShutdownMinutes * 60 * 1000 : null)
      }
      localStorage.setItem('sleepMode', JSON.stringify(this.sleepMode))
    },
    disableSleepMode() {
      this.sleepMode.enabled = false
      this.sleepMode.endAt = null
      localStorage.setItem('sleepMode', JSON.stringify(this.sleepMode))
    },
    loadSleepMode() {
      try {
        const saved = localStorage.getItem('sleepMode')
        if (saved) this.sleepMode = JSON.parse(saved)
      } catch (e) {
        // ignore parse error
      }
    },
    
    loadFromStorage() {
      const colorScheme = localStorage.getItem('colorScheme')
      const preset = localStorage.getItem('themePreset')
      const legacyTheme = localStorage.getItem('theme')
      const language = localStorage.getItem('language')
      
      if (colorScheme) this.theme = colorScheme
      // 预设优先读取新键，其次兼容旧键
      if (preset) this.themePreset = preset
      else if (legacyTheme && ['diffuse','modern','vaporwave'].includes(legacyTheme)) {
        this.themePreset = legacyTheme === 'vaporwave' ? 'diffuse' : legacyTheme
      }
      if (language) this.language = language
      this.loadSleepMode()
    },
    
    saveToStorage() {
      localStorage.setItem('colorScheme', this.theme)
      localStorage.setItem('themePreset', this.themePreset)
      // 兼容旧版：同时写入旧键
      localStorage.setItem('theme', this.themePreset)
      localStorage.setItem('language', this.language)
      localStorage.setItem('sleepMode', JSON.stringify(this.sleepMode))
    }
  }
})

// 数据统计状态管理
export const useAnalyticsStore = defineStore('analytics', {
  state: () => ({
    totalPlays: 0,
    totalUploads: 0,
    totalUsers: 0,
    popularTracks: [],
    userActivity: [],
    systemStats: {
      cpuUsage: 0,
      memoryUsage: 0,
      diskUsage: 0,
      networkUsage: 0
    },
    realTimeData: {
      activeUsers: 0,
      currentPlays: 0,
      uploadSpeed: 0,
      downloadSpeed: 0
    }
  }),
  
  actions: {
    incrementPlays() {
      this.totalPlays++
    },
    
    incrementUploads() {
      this.totalUploads++
    },
    
    incrementUsers() {
      this.totalUsers++
    },
    
    addPopularTrack(track) {
      const existingIndex = this.popularTracks.findIndex(t => t.id === track.id)
      if (existingIndex >= 0) {
        this.popularTracks[existingIndex].plays++
      } else {
        this.popularTracks.push({ ...track, plays: 1 })
      }
      
      // 按播放次数排序
      this.popularTracks.sort((a, b) => b.plays - a.plays)
      
      // 只保留前10首
      if (this.popularTracks.length > 10) {
        this.popularTracks = this.popularTracks.slice(0, 10)
      }
    },
    
    addUserActivity(activity) {
      this.userActivity.push({
        ...activity,
        timestamp: Date.now()
      })
      
      // 只保留最近100条记录
      if (this.userActivity.length > 100) {
        this.userActivity = this.userActivity.slice(-100)
      }
    },
    
    updateSystemStats(stats) {
      this.systemStats = { ...this.systemStats, ...stats }
    },
    
    updateRealTimeData(data) {
      this.realTimeData = { ...this.realTimeData, ...data }
    }
  }
})

// 互动状态管理（点赞、评论、分享、播放计数、排行榜/电台）
export const useEngagementStore = defineStore('engagement', {
  state: () => ({
    trackLikesCountById: {},
    likedByMeByTrackId: {},
    commentsByTrackId: {},
    commentLikesCountById: {},
    commentLikedByMe: {},
  }),

  actions: {
    async refreshTrackLikes(trackId) {
      if (!api?.engagement?.getTrackLikes) return
      const res = await api.engagement.getTrackLikes(trackId)
      this.trackLikesCountById[trackId] = res.count
      this.likedByMeByTrackId[trackId] = !!res.likedByMe
    },
    async toggleTrackLike(trackId) {
      if (!api?.engagement?.toggleTrackLike) return
      const res = await api.engagement.toggleTrackLike(trackId)
      this.trackLikesCountById[trackId] = res.count
      this.likedByMeByTrackId[trackId] = !!res.liked
    },
    async fetchComments(trackId) {
      if (!api?.engagement?.getComments) return []
      const list = await api.engagement.getComments(trackId)
      this.commentsByTrackId[trackId] = list
      return list
    },
    async addComment(trackId, content, parentId = null) {
      if (!api?.engagement?.addComment) return null
      const c = await api.engagement.addComment({ trackId, content, parentId })
      const list = this.commentsByTrackId[trackId] || []
      this.commentsByTrackId[trackId] = [...list, c]
      return c
    },
    async deleteComment(trackId, commentId) {
      if (!api?.engagement?.deleteComment) return
      await api.engagement.deleteComment(commentId)
      this.commentsByTrackId[trackId] = (this.commentsByTrackId[trackId] || []).filter(c => c.id !== commentId)
    },
    async toggleCommentLike(commentId) {
      if (!api?.engagement?.toggleCommentLike) return
      const res = await api.engagement.toggleCommentLike(commentId)
      this.commentLikesCountById[commentId] = res.count
      this.commentLikedByMe[commentId] = !!res.liked
    },
    async shareTrack(trackId, target = 'link') {
      if (!api?.engagement?.shareTrack) return null
      return api.engagement.shareTrack({ trackId, target })
    },
    async incrementPlayCount(trackId) {
      if (!api?.engagement?.incrementPlayCount) return null
      return api.engagement.incrementPlayCount(trackId)
    },
    async getRankings(params) {
      if (!api?.engagement?.getRankings) return []
      return api.engagement.getRankings(params)
    },
    async getRadio(params) {
      if (!api?.engagement?.getRadio) return []
      return api.engagement.getRadio(params)
    }
  }
})

