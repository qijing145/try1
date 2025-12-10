<template>
  <div class="visualizer-view" :class="{ fullscreen: isFullscreen }">
    <!-- 动态背景层 -->
    <div class="background-gradient" :style="{ background: gradientBackground }">
      <div class="gradient-orb orb-1"></div>
      <div class="gradient-orb orb-2"></div>
      <div class="gradient-orb orb-3"></div>
    </div>
    
    <!-- 音频反应光环 -->
    <div class="audio-rings" v-if="audioData && isPlaying">
      <div class="ring ring-1" :style="{ transform: `scale(${1 + (audioData.features?.energy || 0) / 10000})` }"></div>
      <div class="ring ring-2" :style="{ transform: `scale(${1 + (audioData.features?.energy || 0) / 8000})` }"></div>
      <div class="ring ring-3" :style="{ transform: `scale(${1 + (audioData.features?.energy || 0) / 6000})` }"></div>
    </div>
    
    <!-- 极简顶部栏 -->
    <div class="minimal-header">
      <div class="header-left">
        <button class="icon-btn" @click="$router.back()">
          <el-icon><Back /></el-icon>
        </button>
        <div class="header-title">
          <span class="title-text">音乐可视化</span>
          <span class="title-badge">LIVE</span>
        </div>
      </div>
      <div class="header-right">
        <button class="icon-btn" @click="showSettings = !showSettings" :class="{ active: showSettings }">
          <el-icon><Setting /></el-icon>
        </button>
        <button class="icon-btn" @click="showPlaylist = !showPlaylist" :class="{ active: showPlaylist }">
          <el-icon><List /></el-icon>
        </button>
        <button class="icon-btn" @click="toggleFullscreen">
          <el-icon><component :is="isFullscreen ? CloseBold : FullScreen" /></el-icon>
        </button>
      </div>
    </div>
    
    <!-- 主可视化画布 -->
    <div class="main-visualizer" ref="visualizerContainer">
      <canvas ref="mainCanvas" class="visualizer-canvas"></canvas>
      <div class="particle-container" ref="particleContainer"></div>
      
      <!-- 频谱网格叠加层 -->
      <div class="spectrum-overlay" v-if="audioData && isPlaying">
        <div 
          v-for="i in 32" 
          :key="i" 
          class="spectrum-bar"
          :style="{ 
            height: `${(audioData.frequencyData?.[i * 8] || 0) / 255 * 100}%`,
            animationDelay: `${i * 0.01}s`
          }"
        ></div>
      </div>
    </div>

    <!-- 现代化歌曲信息卡片 -->
    <transition name="slide-fade">
      <div class="modern-track-card" v-if="currentTrack">
        <div class="cover-container">
          <div class="cover-glow" :style="{ backgroundImage: `url(${currentTrack.cover})` }"></div>
          <div class="cover-wrapper" :class="{ playing: isPlaying }">
            <img :src="currentTrack.cover" :alt="currentTrack.title" class="cover-image" />
            <div class="vinyl-overlay" :class="{ spinning: isPlaying }">
              <div class="vinyl-center"></div>
            </div>
            <div class="play-pulse" v-if="isPlaying"></div>
          </div>
        </div>
        
        <div class="track-metadata">
          <div class="track-primary">
            <h1 class="track-name">{{ currentTrack.title }}</h1>
            <p class="track-creator">{{ currentTrack.artist }}</p>
          </div>
          <div class="track-secondary">
            <span class="genre-pill">{{ currentTrack.genre }}</span>
            <span class="duration-text">{{ formatTime(currentTrack.duration) }}</span>
          </div>
          
          <div class="audio-features" v-if="audioData">
            <div class="feature-item">
              <span class="feature-label">能量</span>
              <div class="feature-bar">
                <div class="feature-fill" :style="{ width: `${Math.min(100, (audioData.features?.energy || 0) / 50)}%` }"></div>
              </div>
            </div>
            <div class="feature-item">
              <span class="feature-label">节奏</span>
              <div class="feature-bar">
                <div class="feature-fill" :style="{ width: `${Math.min(100, (audioData.features?.beatStrength?.overall || 0))}%` }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- 现代化播放控制台 -->
    <div class="control-panel" v-if="currentTrack">
      <div class="progress-area">
        <div class="time-display">{{ formatTime(currentTime) }}</div>
        <div class="progress-track" @click="handleProgressClick" ref="progressTrack">
          <div class="progress-base"></div>
          <div class="progress-buffer"></div>
          <div class="progress-active" :style="{ width: `${progressPercent}%` }">
            <div class="progress-glow"></div>
          </div>
          <canvas ref="waveformCanvas" class="mini-waveform" width="1000" height="40"></canvas>
          <div class="progress-handle" :style="{ left: `${progressPercent}%` }"></div>
        </div>
        <div class="time-display">{{ formatTime(duration) }}</div>
      </div>
      
      <div class="main-controls">
        <div class="control-group left-controls">
          <button class="control-btn shuffle-btn" @click="toggleShuffle" :class="{ active: shuffleMode }" title="随机播放">
            <el-icon><Sort /></el-icon>
          </button>
          <button class="control-btn prev-btn" @click="previousTrack" title="上一首">
            <el-icon><RefreshLeft /></el-icon>
          </button>
        </div>
        
        <button class="play-btn-main" @click="togglePlay">
          <div class="play-btn-bg"></div>
          <el-icon class="play-icon">
            <component :is="isPlaying ? VideoPause : VideoPlay" />
          </el-icon>
          <div class="play-ripple" v-if="isPlaying"></div>
        </button>
        
        <div class="control-group right-controls">
          <button class="control-btn next-btn" @click="nextTrack" title="下一首">
            <el-icon><RefreshRight /></el-icon>
          </button>
          <button class="control-btn repeat-btn" @click="toggleRepeat" :class="{ active: repeatMode !== 'none', 'repeat-one': repeatMode === 'one' }" :title="repeatMode === 'one' ? '单曲循环' : repeatMode === 'all' ? '列表循环' : '不循环'">
            <el-icon><Switch /></el-icon>
            <span v-if="repeatMode === 'one'" class="repeat-indicator">1</span>
          </button>
        </div>
      </div>
      
      <div class="volume-control">
        <button class="volume-icon" @click="toggleMute">
          <el-icon><component :is="volume === 0 ? MuteNotification : Notification" /></el-icon>
        </button>
        <div class="volume-slider-wrapper">
          <el-slider v-model="volume" :max="1" :step="0.01" @change="handleVolumeChange" :show-tooltip="false" />
        </div>
        <span class="volume-percent">{{ Math.round(volume * 100) }}%</span>
      </div>
    </div>

    <!-- 现代化设置侧边栏 -->
    <el-drawer v-model="showSettings" title="" direction="rtl" size="400px" :show-close="false" class="modern-drawer">
      <template #header>
        <div class="drawer-header">
          <h2 class="drawer-title">可视化设置</h2>
          <button class="close-drawer" @click="showSettings = false">
            <el-icon><CloseBold /></el-icon>
          </button>
        </div>
      </template>
      
      <div class="modern-settings">
        <div class="settings-section">
          <h3 class="section-title">可视化模式</h3>
          <div class="mode-grid">
            <div v-for="mode in visualizationModes" :key="mode.value" class="mode-card" :class="{ active: visualizationMode === mode.value }" @click="updateVisualizationMode(mode.value)">
              <div class="mode-icon">{{ mode.icon }}</div>
              <div class="mode-name">{{ mode.label }}</div>
            </div>
          </div>
        </div>
        
        <div class="settings-section">
          <h3 class="section-title">颜色主题</h3>
          <div class="theme-grid">
            <div v-for="theme in colorThemes" :key="theme.value" class="theme-card" :class="{ active: colorTheme === theme.value }" @click="updateColorTheme(theme.value)">
              <div class="theme-preview" :style="{ background: theme.gradient }"></div>
              <div class="theme-name">{{ theme.label }}</div>
            </div>
          </div>
        </div>
        
        <div class="settings-section">
          <h3 class="section-title">参数调节</h3>
          
          <div class="param-item">
            <div class="param-header">
              <span class="param-label">敏感度</span>
              <span class="param-value">{{ sensitivity.toFixed(1) }}</span>
            </div>
            <el-slider v-model="sensitivity" :min="0.1" :max="3.0" :step="0.1" @change="updateSensitivity" :show-tooltip="false" />
          </div>
          
          <div class="param-item">
            <div class="param-header">
              <span class="param-label">平滑度</span>
              <span class="param-value">{{ smoothness.toFixed(1) }}</span>
            </div>
            <el-slider v-model="smoothness" :min="0.1" :max="1.0" :step="0.1" @change="updateSmoothness" :show-tooltip="false" />
          </div>
          
          <div class="param-item">
            <div class="param-header">
              <span class="param-label">动画速度</span>
              <span class="param-value">{{ animationSpeed.toFixed(1) }}</span>
            </div>
            <el-slider v-model="animationSpeed" :min="0.5" :max="2.0" :step="0.1" :show-tooltip="false" />
          </div>
        </div>
        
        <div class="settings-section">
          <button class="reset-btn" @click="resetSettings">
            <el-icon><Refresh /></el-icon>
            <span>恢复默认设置</span>
          </button>
        </div>
      </div>
    </el-drawer>

    <!-- 现代化播放列表 -->
    <el-drawer v-model="showPlaylist" title="" direction="rtl" size="400px" :show-close="false" class="modern-drawer">
      <template #header>
        <div class="drawer-header">
          <div>
            <h2 class="drawer-title">播放列表</h2>
            <p class="drawer-subtitle">共 {{ playlist.length }} 首歌曲</p>
          </div>
          <button class="close-drawer" @click="showPlaylist = false">
            <el-icon><CloseBold /></el-icon>
          </button>
        </div>
      </template>
      
      <div class="modern-playlist">
        <div class="playlist-actions">
          <button class="action-btn" @click="loadLibrary">
            <el-icon><Refresh /></el-icon>
            <span>加载音乐库</span>
          </button>
        </div>
        
        <div class="playlist-tracks">
          <transition-group name="list" tag="div">
            <div v-for="(track, index) in playlist" :key="track.id" class="track-item" :class="{ active: currentTrack && currentTrack.id === track.id, playing: isPlaying && currentTrack && currentTrack.id === track.id }" @click="playTrack(track)">
              <div class="track-index">{{ String(index + 1).padStart(2, '0') }}</div>
              
              <div class="track-cover-mini">
                <img :src="track.cover" :alt="track.title" />
                <div class="track-playing-indicator" v-if="currentTrack && currentTrack.id === track.id">
                  <div class="playing-bars" v-if="isPlaying">
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <el-icon v-else><VideoPause /></el-icon>
                </div>
              </div>
              
              <div class="track-details-mini">
                <div class="track-title-mini">{{ track.title }}</div>
                <div class="track-artist-mini">{{ track.artist }}</div>
              </div>
              
              <div class="track-meta">
                <span class="track-genre">{{ track.genre }}</span>
                <span class="track-duration">{{ formatTime(track.duration) }}</span>
              </div>
            </div>
          </transition-group>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, watch, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { useAudioStore, useVisualizationStore } from '@/store'
import { VisualizationEngine } from '@/core/VisualizationEngine'
import { ElMessage } from 'element-plus'
import {
  VideoPlay, VideoPause, Setting, FullScreen, CloseBold, Refresh,
  RefreshLeft, RefreshRight, Sort, Switch, Notification, MuteNotification,
  List, Back
} from '@element-plus/icons-vue'

export default {
  name: 'VisualizerView',
  components: {
    VideoPlay, VideoPause, Setting, FullScreen, CloseBold, Refresh,
    RefreshLeft, RefreshRight, Sort, Switch, Notification, MuteNotification,
    List, Back
  },
  setup() {
    const router = useRouter()
    const audioStore = useAudioStore()
    const visualizationStore = useVisualizationStore()
    
    const mainCanvas = ref(null)
    const waveformCanvas = ref(null)
    const visualizerContainer = ref(null)
    const particleContainer = ref(null)
    
    const visualizationEngine = ref(null)
    const showSettings = ref(false)
    const showPlaylist = ref(false)
    const isFullscreen = ref(false)
    const animationSpeed = ref(1.0)
    const lastVolume = ref(0.8)
    
    const currentTrack = computed(() => audioStore.currentTrack)
    const isPlaying = computed(() => audioStore.isPlaying)
    const currentTime = computed(() => audioStore.currentTime)
    const duration = computed(() => audioStore.duration)
    const volume = computed({
      get: () => audioStore.volume,
      set: (val) => audioStore.setVolume(val)
    })
    const shuffleMode = computed(() => audioStore.shuffleMode)
    const repeatMode = computed(() => audioStore.repeatMode)
    const playlist = computed(() => audioStore.playlist)
    const audioData = computed(() => audioStore.audioData)
    
    const visualizationMode = ref('spectrum')
    const colorTheme = ref('rainbow')
    const sensitivity = ref(1.0)
    const smoothness = ref(0.8)
    
    const visualizationModes = [
      { value: 'spectrum', label: '频谱分析', icon: '🌈' },
      { value: 'waveform', label: '波形显示', icon: '🌊' },
      { value: 'particles', label: '3D粒子', icon: '✨' },
      { value: 'combined', label: '组合模式', icon: '🎨' }
    ]
    
    const colorThemes = [
      { value: 'rainbow', label: '彩虹', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
      { value: 'fire', label: '火焰', gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
      { value: 'ocean', label: '海洋', gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
      { value: 'neon', label: '霓虹', gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }
    ]
    
    const progressPercent = computed(() => {
      if (!duration.value) return 0
      return (currentTime.value / duration.value) * 100
    })
    
    const gradientBackground = computed(() => {
      if (!audioData.value?.features) {
        return 'radial-gradient(circle at 50% 50%, rgba(30, 215, 96, 0.1) 0%, rgba(0, 0, 0, 0.8) 100%)'
      }
      
      const energy = audioData.value.features.energy || 0
      const bass = audioData.value.features.beatStrength?.bass || 0
      const intensity = Math.min(energy / 5000, 1)
      const hue = (bass / 100) * 360
      
      return `radial-gradient(circle at 50% 50%, 
        hsla(${hue}, 70%, ${20 + intensity * 30}%, 0.3) 0%, 
        hsla(${(hue + 60) % 360}, 60%, ${15 + intensity * 20}%, 0.2) 50%, 
        #000000 100%)`
    })
    
    const initializeVisualizationEngine = () => {
      if (mainCanvas.value) {
        visualizationEngine.value = markRaw(new VisualizationEngine(mainCanvas.value))
        visualizationEngine.value.initialize()
      }
    }
    
    const togglePlay = () => {
      if (isPlaying.value) {
        audioStore.pause()
      } else {
        audioStore.play()
      }
    }
    
    const previousTrack = () => {
      audioStore.previous()
    }
    
    const nextTrack = () => {
      audioStore.next()
    }
    
    const toggleShuffle = () => {
      audioStore.toggleShuffle()
    }
    
    const toggleRepeat = () => {
      if (repeatMode.value === 'none') {
        audioStore.setRepeatMode('one')
      } else if (repeatMode.value === 'one') {
        audioStore.setRepeatMode('all')
      } else {
        audioStore.setRepeatMode('none')
      }
    }
    
    const toggleMute = () => {
      if (volume.value > 0) {
        lastVolume.value = volume.value
        audioStore.setVolume(0)
      } else {
        audioStore.setVolume(lastVolume.value || 0.8)
      }
    }
    
    const handleVolumeChange = (val) => {
      audioStore.setVolume(val)
    }
    
    const handleProgressClick = (event) => {
      const rect = event.currentTarget.getBoundingClientRect()
      const x = event.clientX - rect.left
      const percent = x / rect.width
      const newTime = percent * duration.value
      audioStore.seekTo(newTime)
    }
    
    const playTrack = (track) => {
      audioStore.setCurrentTrack(track)
      audioStore.play()
      ElMessage.success(`🎵 正在播放：${track.title}`)
    }
    
    const loadLibrary = () => {
      const saved = localStorage.getItem('musicLibrary')
      if (saved) {
        const library = JSON.parse(saved)
        audioStore.playlist = []
        library.forEach(track => {
          audioStore.addToPlaylist(track)
        })
        ElMessage.success(`加载了 ${library.length} 首歌曲`)
        
        if (!currentTrack.value && library.length > 0) {
          audioStore.setCurrentTrack(library[0])
        }
      } else {
        ElMessage.warning('音乐库为空')
      }
    }
    
    const formatTime = (seconds) => {
      if (!seconds || isNaN(seconds)) return '0:00'
      const mins = Math.floor(seconds / 60)
      const secs = Math.floor(seconds % 60)
      return `${mins}:${secs.toString().padStart(2, '0')}`
    }
    
    const updateVisualizationMode = (mode) => {
      visualizationMode.value = mode
      visualizationStore.setMode(mode)
      if (visualizationEngine.value) {
        visualizationEngine.value.setVisualizationMode(mode)
      }
    }
    
    const updateColorTheme = (theme) => {
      colorTheme.value = theme
      visualizationStore.setColorScheme(theme)
      if (visualizationEngine.value) {
        visualizationEngine.value.setColorScheme(theme)
      }
    }
    
    const updateSensitivity = (value) => {
      sensitivity.value = value
      visualizationStore.setSensitivity(value)
      if (visualizationEngine.value) {
        visualizationEngine.value.setSensitivity(value)
      }
    }
    
    const updateSmoothness = (value) => {
      smoothness.value = value
      visualizationStore.setSmoothness(value)
      if (visualizationEngine.value) {
        visualizationEngine.value.setSmoothness(value)
      }
    }
    
    const resetSettings = () => {
      visualizationMode.value = 'spectrum'
      colorTheme.value = 'rainbow'
      sensitivity.value = 1.0
      smoothness.value = 0.8
      animationSpeed.value = 1.0
      
      updateVisualizationMode('spectrum')
      updateColorTheme('rainbow')
      updateSensitivity(1.0)
      updateSmoothness(0.8)
      
      ElMessage.success('已恢复默认设置')
    }
    
    const toggleFullscreen = () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen()
        isFullscreen.value = true
      } else {
        document.exitFullscreen()
        isFullscreen.value = false
      }
    }
    
    const drawWaveformPreview = () => {
      if (!waveformCanvas.value || !audioData.value) return
      
      const canvas = waveformCanvas.value
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      
      ctx.clearRect(0, 0, width, height)
      
      const waveform = audioData.value.waveform || []
      if (waveform.length === 0) return
      
      ctx.strokeStyle = 'rgba(30, 215, 96, 0.3)'
      ctx.lineWidth = 1
      ctx.beginPath()
      
      const step = width / waveform.length
      for (let i = 0; i < waveform.length; i++) {
        const x = i * step
        const y = height / 2 + (waveform[i] * height / 4)
        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      
      ctx.stroke()
    }
    
    watch(audioData, (newData) => {
      if (visualizationEngine.value && newData) {
        visualizationEngine.value.updateAudioData(newData)
      }
      drawWaveformPreview()
    }, { deep: false })
    
    onMounted(() => {
      initializeVisualizationEngine()
      
      visualizationMode.value = visualizationStore.mode
      colorTheme.value = visualizationStore.colorScheme
      sensitivity.value = visualizationStore.sensitivity
      smoothness.value = visualizationStore.smoothness
      
      if (playlist.value.length === 0) {
        loadLibrary()
      }
    })
    
    onUnmounted(() => {
      if (visualizationEngine.value) {
        visualizationEngine.value.destroy()
      }
    })
    
    return {
      mainCanvas,
      waveformCanvas,
      progressTrack,
      visualizerContainer,
      particleContainer,
      currentTrack,
      isPlaying,
      currentTime,
      duration,
      volume,
      shuffleMode,
      repeatMode,
      playlist,
      audioData,
      progressPercent,
      gradientBackground,
      showSettings,
      showPlaylist,
      isFullscreen,
      animationSpeed,
      visualizationMode,
      colorTheme,
      sensitivity,
      smoothness,
      visualizationModes,
      colorThemes,
      togglePlay,
      previousTrack,
      nextTrack,
      toggleShuffle,
      toggleRepeat,
      toggleMute,
      handleVolumeChange,
      handleProgressClick,
      playTrack,
      loadLibrary,
      formatTime,
      updateVisualizationMode,
      updateColorTheme,
      updateSensitivity,
      updateSmoothness,
      resetSettings,
      toggleFullscreen,
      VideoPlay,
      VideoPause,
      Setting,
      FullScreen,
      CloseBold,
      Refresh,
      RefreshLeft,
      RefreshRight,
      Sort,
      Switch,
      Notification,
      MuteNotification,
      List,
      Back
    }
  }
}
</script>

<style scoped>
.visualizer-view {
  position: fixed;
  inset: 0;
  background: #000;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif;
}

.background-gradient {
  position: absolute;
  inset: 0;
  transition: background 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1;
}

.gradient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.3;
  animation: float 20s ease-in-out infinite;
}

.orb-1 {
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, #1ed760 0%, transparent 70%);
  top: -150px;
  left: -150px;
}

.orb-2 {
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, #667eea 0%, transparent 70%);
  bottom: -100px;
  right: -100px;
  animation-delay: 7s;
}

.orb-3 {
  width: 350px;
  height: 350px;
  background: radial-gradient(circle, #f093fb 0%, transparent 70%);
  top: 50%;
  right: 20%;
  animation-delay: 14s;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(50px, -50px) scale(1.1); }
  50% { transform: translate(-30px, 30px) scale(0.9); }
  75% { transform: translate(30px, 50px) scale(1.05); }
}

.audio-rings {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 800px;
  height: 800px;
  pointer-events: none;
  z-index: 2;
}

.ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1px solid rgba(30, 215, 96, 0.2);
  transition: transform 0.1s ease-out;
}

.ring-1 { animation: ringPulse 3s ease-in-out infinite; }
.ring-2 { animation: ringPulse 3s ease-in-out infinite 1s; border-color: rgba(30, 215, 96, 0.15); }
.ring-3 { animation: ringPulse 3s ease-in-out infinite 2s; border-color: rgba(30, 215, 96, 0.1); }

@keyframes ringPulse {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 0.6; }
}

.minimal-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 80px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 2.5rem;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.8) 0%, transparent 100%);
  backdrop-filter: blur(20px) saturate(180%);
  z-index: 100;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.icon-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
}

.icon-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #1ed760;
  transform: scale(1.05);
}

.icon-btn.active {
  background: rgba(30, 215, 96, 0.15);
  color: #1ed760;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.title-text {
  font-size: 1.25rem;
  font-weight: 600;
  color: #fff;
  letter-spacing: -0.02em;
}

.title-badge {
  padding: 0.25rem 0.6rem;
  background: linear-gradient(135deg, #1ed760, #1db954);
  color: #000;
  font-size: 0.7rem;
  font-weight: 700;
  border-radius: 12px;
  letter-spacing: 0.05em;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.main-visualizer {
  position: absolute;
  top: 80px;
  left: 0;
  right: 0;
  bottom: 160px;
  z-index: 3;
}

.visualizer-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.particle-container {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.spectrum-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 200px;
  display: flex;
  align-items: flex-end;
  justify-content: space-evenly;
  padding: 0 2rem;
  pointer-events: none;
  gap: 4px;
}

.spectrum-bar {
  flex: 1;
  background: linear-gradient(180deg, #1ed760 0%, rgba(30, 215, 96, 0.3) 100%);
  border-radius: 4px 4px 0 0;
  min-height: 2px;
  transition: height 0.1s ease-out;
  box-shadow: 0 0 20px rgba(30, 215, 96, 0.4);
}

.modern-track-card {
  position: absolute;
  top: 120px;
  left: 3rem;
  width: 480px;
  z-index: 50;
  display: flex;
  gap: 2rem;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(40px) saturate(180%);
  border-radius: 24px;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05) inset;
}

.cover-container {
  position: relative;
  flex-shrink: 0;
}

.cover-glow {
  position: absolute;
  inset: -20px;
  background-size: cover;
  background-position: center;
  filter: blur(40px);
  opacity: 0.4;
  border-radius: 16px;
  z-index: -1;
}

.cover-wrapper {
  position: relative;
  width: 160px;
  height: 160px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
  transition: transform 0.3s ease;
}

.cover-wrapper.playing {
  animation: coverFloat 3s ease-in-out infinite;
}

@keyframes coverFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.vinyl-overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, transparent 25%, rgba(0, 0, 0, 0.1) 25%, transparent 26%), conic-gradient(from 0deg, transparent, rgba(0, 0, 0, 0.05), transparent);
  border-radius: inherit;
  opacity: 0;
  transition: opacity 0.5s ease;
}

.vinyl-overlay.spinning {
  opacity: 1;
  animation: vinylSpin 3s linear infinite;
}

@keyframes vinylSpin {
  to { transform: rotate(360deg); }
}

.vinyl-center {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 40px;
  height: 40px;
  background: radial-gradient(circle, #000 0%, #333 100%);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
}

.play-pulse {
  position: absolute;
  inset: -10px;
  border-radius: inherit;
  border: 2px solid #1ed760;
  animation: playPulse 1.5s ease-out infinite;
}

@keyframes playPulse {
  0% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(1.2); }
}

.track-metadata {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}

.track-primary {
  margin-bottom: 0.75rem;
}

.track-name {
  margin: 0 0 0.5rem 0;
  font-size: 1.75rem;
  font-weight: 700;
  color: #fff;
  line-height: 1.2;
  letter-spacing: -0.02em;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.track-creator {
  margin: 0;
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  font-weight: 500;
}

.track-secondary {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.genre-pill {
  padding: 0.35rem 0.9rem;
  background: rgba(30, 215, 96, 0.15);
  color: #1ed760;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid rgba(30, 215, 96, 0.3);
}

.duration-text {
  padding: 0.35rem 0.9rem;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.audio-features {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.feature-item {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.feature-label {
  font-size: 0.7rem;
  color: rgba(255, 255, 255, 0.5);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 600;
}

.feature-bar {
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
}

.feature-fill {
  height: 100%;
  background: linear-gradient(90deg, #1ed760, #1db954);
  border-radius: 3px;
  transition: width 0.3s ease;
  box-shadow: 0 0 10px rgba(30, 215, 96, 0.5);
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.control-panel {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 160px;
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.8) 60%, transparent 100%);
  backdrop-filter: blur(40px) saturate(180%);
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  flex-direction: column;
  padding: 1.5rem 3rem 2rem;
  gap: 1.25rem;
  z-index: 100;
}

.progress-area {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.time-display {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  min-width: 50px;
  text-align: center;
}

.progress-track {
  flex: 1;
  height: 50px;
  position: relative;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.progress-base {
  position: absolute;
  left: 0;
  right: 0;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

.progress-buffer {
  position: absolute;
  left: 0;
  height: 6px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 3px;
  width: 50%;
}

.progress-active {
  position: relative;
  height: 6px;
  background: linear-gradient(90deg, #1ed760, #1db954);
  border-radius: 3px;
  transition: width 0.1s linear;
  z-index: 2;
}

.progress-glow {
  position: absolute;
  inset: 0;
  background: inherit;
  filter: blur(8px);
  opacity: 0.6;
}

.mini-waveform {
  position: absolute;
  left: 0;
  right: 0;
  height: 100%;
  opacity: 0.2;
  pointer-events: none;
}

.progress-handle {
  position: absolute;
  top: 50%;
  width: 16px;
  height: 16px;
  background: #fff;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  opacity: 0;
  transition: opacity 0.2s ease;
  z-index: 3;
}

.progress-track:hover .progress-handle {
  opacity: 1;
}

.main-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 2.5rem;
}

.control-group {
  display: flex;
  gap: 1rem;
}

.control-btn {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
  font-size: 22px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  transform: scale(1.05);
}

.control-btn.active {
  color: #1ed760;
  background: rgba(30, 215, 96, 0.15);
}

.repeat-indicator {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 16px;
  height: 16px;
  background: #1ed760;
  color: #000;
  border-radius: 50%;
  font-size: 10px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-btn-main {
  position: relative;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #1ed760, #1db954);
  color: #000;
  font-size: 28px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 16px rgba(30, 215, 96, 0.4), 0 0 0 0 rgba(30, 215, 96, 0.5);
}

.play-btn-main:hover {
  transform: scale(1.08);
  box-shadow: 0 6px 24px rgba(30, 215, 96, 0.5), 0 0 0 4px rgba(30, 215, 96, 0.2);
}

.play-btn-main:active {
  transform: scale(0.98);
}

.play-btn-bg {
  position: absolute;
  inset: -10px;
  background: inherit;
  border-radius: 50%;
  filter: blur(20px);
  opacity: 0.3;
  z-index: -1;
}

.play-icon {
  font-size: 32px;
  z-index: 1;
}

.play-ripple {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid #1ed760;
  animation: ripple 1.5s ease-out infinite;
}

@keyframes ripple {
  0% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(1.5); }
}

.volume-control {
  position: absolute;
  bottom: 2rem;
  right: 3rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1.25rem;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(20px);
  border-radius: 50px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.volume-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.volume-icon:hover {
  color: #1ed760;
}

.volume-slider-wrapper {
  width: 120px;
}

.volume-percent {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
  font-weight: 600;
  min-width: 40px;
  text-align: right;
}

.modern-drawer :deep(.el-drawer__header) {
  margin-bottom: 0;
  padding: 0;
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.drawer-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #fff;
}

.drawer-subtitle {
  margin: 0.25rem 0 0 0;
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.5);
}

.close-drawer {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-drawer:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.modern-settings {
  padding: 1.5rem;
}

.settings-section {
  margin-bottom: 2.5rem;
}

.section-title {
  margin: 0 0 1.25rem 0;
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.5);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 600;
}

.mode-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.mode-card {
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 16px;
  border: 2px solid rgba(255, 255, 255, 0.05);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.mode-card:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(30, 215, 96, 0.3);
  transform: translateY(-2px);
}

.mode-card.active {
  background: rgba(30, 215, 96, 0.1);
  border-color: #1ed760;
}

.mode-icon {
  font-size: 2rem;
}

.mode-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

.theme-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.theme-card {
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  border: 2px solid rgba(255, 255, 255, 0.05);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.theme-card:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(30, 215, 96, 0.3);
}

.theme-card.active {
  background: rgba(30, 215, 96, 0.1);
  border-color: #1ed760;
}

.theme-preview {
  height: 60px;
  border-radius: 8px;
}

.theme-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  text-align: center;
}

.param-item {
  margin-bottom: 1.5rem;
}

.param-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.param-label {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 600;
}

.param-value {
  font-size: 0.875rem;
  color: #1ed760;
  font-weight: 700;
}

.reset-btn {
  width: 100%;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.reset-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: #1ed760;
  color: #1ed760;
}

.modern-playlist {
  padding: 0;
}

.playlist-actions {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.action-btn {
  width: 100%;
  padding: 0.875rem 1.25rem;
  background: rgba(30, 215, 96, 0.1);
  border: 1px solid rgba(30, 215, 96, 0.3);
  border-radius: 12px;
  color: #1ed760;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.action-btn:hover {
  background: rgba(30, 215, 96, 0.15);
  border-color: #1ed760;
}

.playlist-tracks {
  padding: 1rem;
  max-height: calc(100vh - 240px);
  overflow-y: auto;
}

.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

.track-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  margin-bottom: 0.5rem;
}

.track-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.track-item.active {
  background: rgba(30, 215, 96, 0.1);
  border: 1px solid rgba(30, 215, 96, 0.3);
}

.track-index {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.4);
  font-weight: 600;
  min-width: 30px;
  text-align: center;
}

.track-item.active .track-index {
  color: #1ed760;
}

.track-cover-mini {
  position: relative;
  width: 56px;
  height: 56px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
}

.track-cover-mini img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.track-playing-indicator {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1ed760;
}

.playing-bars {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 24px;
}

.playing-bars span {
  width: 3px;
  background: #1ed760;
  border-radius: 2px;
  animation: audioBar 1.2s ease-in-out infinite;
}

.playing-bars span:nth-child(1) { animation-delay: 0s; height: 60%; }
.playing-bars span:nth-child(2) { animation-delay: 0.2s; height: 100%; }
.playing-bars span:nth-child(3) { animation-delay: 0.4s; height: 40%; }
.playing-bars span:nth-child(4) { animation-delay: 0.6s; height: 80%; }

@keyframes audioBar {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(0.3); }
}

.track-details-mini {
  flex: 1;
  min-width: 0;
}

.track-title-mini {
  font-size: 0.95rem;
  font-weight: 600;
  color: #fff;
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.track-artist-mini {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.track-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.track-genre {
  font-size: 0.7rem;
  color: rgba(255, 255, 255, 0.4);
}

.track-duration {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
  font-weight: 600;
}

@media (max-width: 768px) {
  .minimal-header {
    padding: 0 1.5rem;
  }
  
  .modern-track-card {
    left: 1.5rem;
    right: 1.5rem;
    width: auto;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .control-panel {
    padding: 1rem 1.5rem 1.5rem;
  }
  
  .volume-control {
    right: 1.5rem;
  }
}
</style>
