<template>
  <div class="player-view" :class="{ 'is-playing': audioStore.isPlaying }">
    <!-- 播放页面布局 -->
    <div class="player-layout">
      <!-- 左侧：唱片+可视化 -->
      <div class="player-left">
        <div class="cover-container">
          <!-- 封面图片 -->
          <div class="cover-wrapper">
            <img :src="currentTrack.cover" alt="cover" class="cover-image" />
          </div>
        </div>

        <!-- 播放控制面板 -->
        <div class="playback-controls">
          <!-- 进度条 -->
          <div class="progress-section">
            <span class="time-display">{{ formatTime(currentTime) }}</span>
            <el-slider
              v-model="currentTime"
              :max="duration"
              :show-tooltip="false"
              @change="seekTo"
              class="progress-slider"
            />
            <span class="time-display">{{ formatTime(duration) }}</span>
          </div>

          <!-- 控制按钮 -->
          <div class="control-buttons">
            <el-button circle @click="audioStore.previous" :disabled="!hasPrevious">
              <el-icon><DArrowLeft /></el-icon>
            </el-button>
            <el-button type="primary" circle size="large" @click="togglePlay" class="play-btn">
              <el-icon size="24"><VideoPause v-if="audioStore.isPlaying" /><VideoPlay v-else /></el-icon>
            </el-button>
            <el-button circle @click="audioStore.next" :disabled="!hasNext">
              <el-icon><DArrowRight /></el-icon>
            </el-button>
          </div>

          <!-- 音量控制 -->
          <div class="volume-section">
            <el-icon @click="toggleMute" class="volume-icon">
              <Mute v-if="isMuted" />
              <MuteNotification v-else />
            </el-icon>
            <el-slider
              v-model="volume"
              :show-tooltip="false"
              @input="changeVolume"
              class="volume-slider"
            />
            <span class="volume-display">{{ volume }}%</span>
          </div>
        </div>

        <!-- 可视化工具栏 -->
        <div class="vis-controls">
          <el-select v-model="visualizationMode" size="small" class="control-select" @change="updateVisualizationMode">
            <el-option label="频谱" value="spectrum" />
            <el-option label="波形" value="waveform" />
            <el-option label="粒子" value="particles" />
            <el-option label="组合" value="combined" />
          </el-select>
          <el-select v-model="stylePreset" size="small" class="control-select" @change="updateStylePreset">
            <el-option label="现代" value="modern" />
            <el-option label="极简" value="minimal" />
            <el-option label="绚丽" value="vivid" />
          </el-select>
          <el-button :icon="FullScreen" circle size="small" @click="toggleFullscreen" title="全屏 (F)" />
          <el-button circle size="small" @click="downloadLyrics" title="下载歌词 (D)">
            <el-icon><Download /></el-icon>
          </el-button>
        </div>
      </div>

      <!-- 右侧：歌曲信息 + 可视化 + 歌词 -->
      <div class="player-right">
        <!-- 紧凑的歌曲信息头部 -->
        <div class="track-header-compact">
          <div class="title-section">
            <h1 class="track-title">{{ currentTrack.title }}</h1>
            <div class="track-subtitle">
              <span class="artist">{{ currentTrack.artist }}</span>
              <span class="separator">·</span>
              <span class="album">{{ currentTrack.album }}</span>
            </div>
          </div>
          
          <!-- 紧凑的操作栏 -->
          <div class="track-actions-compact">
            <el-button 
              @click="toggleFavorite" 
              :icon="isFavorite ? StarFilled : Star"
              :type="isFavorite ? 'primary' : ''"
              circle
              size="small"
              class="icon-btn"
              title="收藏"
            />
            <el-button 
              @click="toggleLike" 
              :type="isLiked ? 'primary' : ''"
              circle
              size="small"
              class="icon-btn"
              title="点赞"
            >
              <span class="like-count">{{ formatCount(likesCount) }}</span>
            </el-button>
            <el-button 
              @click="shareTrack"
              :icon="Share"
              circle
              size="small"
              class="icon-btn"
              title="分享 (S)"
            />
            <el-button 
              @click="downloadLyrics"
              :icon="Download"
              circle
              size="small"
              class="icon-btn"
              title="下载歌词 (D)"
            />
            <el-dropdown trigger="click" @command="handleMoreAction">
              <el-button circle size="small" class="icon-btn" title="更多">
                <el-icon><More /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="info">
                    <el-icon><InfoFilled /></el-icon>
                    详细信息
                  </el-dropdown-item>
                  <el-dropdown-item command="stats">
                    <el-icon><TrendCharts /></el-icon>
                    播放统计
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>

        <!-- 扩大的可视化区域 - 性能优化 -->
        <div class="visualizer-large">
          <BarVisualizer 
            :audio-data="audioData" 
            :height="200"
            :bar-count="32"
            :sensitivity="1.2"
            :smoothness="0.85"
            color-scheme="gradient"
            :mirror-mode="false"
          />
        </div>
        
        <!-- 扩大的歌词显示区域 -->
        <div class="lyrics-large">
          <LyricsKaraoke 
            :lrc-text="lrcText" 
            :current-time="currentTime" 
            :energy="energy" 
            :show-toggles="false" 
          />
        </div>
      </div>

      <!-- 详细信息弹窗 -->
      <el-dialog 
        v-model="showInfoDialog" 
        title="详细信息" 
        width="500px"
        :append-to-body="true"
      >
        <div class="info-dialog-content">
          <div class="info-row">
            <span class="info-label">歌曲名称</span>
            <span class="info-value">{{ currentTrack.title }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">艺术家</span>
            <span class="info-value">{{ currentTrack.artist }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">专辑</span>
            <span class="info-value">{{ currentTrack.album }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">类型</span>
            <span class="info-value">{{ currentTrack.genre }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">播放次数</span>
            <span class="info-value">{{ formatCount(playCount) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">音质</span>
            <span class="info-value">320kbps</span>
          </div>
          <div class="info-row">
            <span class="info-label">格式</span>
            <span class="info-value">MP3</span>
          </div>
          <div class="info-row">
            <span class="info-label">大小</span>
            <span class="info-value">4.8 MB</span>
          </div>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useAudioStore } from '@/store'
import LyricsKaraoke from '@/components/LyricsKaraoke.vue'
import BarVisualizer from '@/components/visualization/BarVisualizer.vue'
import { 
  FullScreen, Star, StarFilled, Download, Share, InfoFilled,
  VideoPlay, VideoPause, DArrowLeft, DArrowRight, Mute, MuteNotification,
  More, TrendCharts
} from '@element-plus/icons-vue'
import { ElMessage, ElNotification } from 'element-plus'
import { getCoverById } from '@/utils/coverHelper'

export default {
  name: 'PlayerView',
  components: { 
    LyricsKaraoke, 
    BarVisualizer,
    FullScreen,
    Star,
    StarFilled,
    Download,
    Share,
    InfoFilled,
    VideoPlay,
    VideoPause,
    DArrowLeft,
    DArrowRight,
    Mute,
    MuteNotification,
    More,
    TrendCharts
  },
  setup() {
    const audioStore = useAudioStore()
    
    // 固定的曲目信息
    const currentTrack = ref({
      id: 'just-friends',
      title: 'Just Friends',
      artist: 'Demo Artist',
      album: 'Demo Album',
      genre: '流行/Pop',
      cover: getCoverById('just-friends'),
      src: '/audio/Just Friends.mp3',
      duration: 120 // 2分钟
    })

    // 歌词内容
    const lrcText = ref(`[ti:Just Friends]
[ar:Demo Artist]
[al:Demo Album]
[by:AI Generated]
[00:00.00]
[00:10.50]We started as strangers in the night
[00:15.00]Two souls lost searching for the light
[00:20.50]Now we're just friends under the stars
[00:25.00]Playing our guitars in the backyard
[00:30.00]
[00:30.50]Just friends we say to everyone
[00:35.00]But hearts can't lie when the day is done
[00:40.50]Just friends dancing in the moonlight glow
[00:45.00]But deeper feelings start to show
[00:50.00]
[00:50.50]Your smile lights up my darkest days
[00:55.00]I wish that I could find the ways
[01:00.50]To tell you all that's in my heart
[01:05.00]But I'm afraid we'll fall apart
[01:10.00]
[01:10.50]Just friends we say to everyone
[01:15.00]But hearts can't lie when the day is done
[01:20.50]Just friends dancing in the moonlight glow
[01:25.00]But deeper feelings start to show
[01:30.00]
[01:30.50]Maybe someday we'll find our way
[01:35.00]To something more than just friends they say
[01:40.50]But for now we'll cherish every moment
[01:45.00]In this friendship heaven sent
[01:50.00]
[01:50.50]Just friends forever more
[01:55.00]But maybe there's something we're looking for
[02:00.00]`)

    const isFavorite = ref(false)
    const isLiked = ref(false)
    const likesCount = ref(1024)
    const playCount = ref(3580)
    const showInfoDialog = ref(false)
    
    // 播放控制
    const currentTime = computed({
      get: () => audioStore.currentTime,
      set: (val) => { /* 由 seekTo 处理 */ }
    })
    const duration = computed(() => audioStore.duration || 120)
    const hasPrevious = computed(() => audioStore.currentIndex > 0)
    const hasNext = computed(() => audioStore.currentIndex < audioStore.playlist.length - 1)
    
    // 音量控制
    const volume = ref(audioStore.volume * 100 || 70)
    const isMuted = ref(false)
    const previousVolume = ref(70)
    
    const energy = ref(0)

    // 可视化相关（仅用于右侧）
    const visualizationMode = ref('combined')
    const stylePreset = ref('modern')

    // 使用全局 audioStore 中的 audioData
    const audioData = computed(() => audioStore.audioData)

    // 初始化播放
    const initPlayer = () => {
      // 设置当前曲目到 store
      audioStore.currentTrack = currentTrack.value
      audioStore.playlist = [currentTrack.value]
      audioStore.currentIndex = 0
      
      // 如果还没有播放，自动开始播放
      if (!audioStore.isPlaying) {
        setTimeout(() => {
          audioStore.play()
        }, 500)
      }
    }

    // 播放控制函数
    const togglePlay = () => {
      if (audioStore.isPlaying) {
        audioStore.pause()
      } else {
        audioStore.play()
      }
    }

    const seekTo = (time) => {
      audioStore.seekTo(time)
    }

    const formatTime = (seconds) => {
      const s = Math.floor(seconds) || 0
      const m = Math.floor(s / 60)
      const sec = s % 60
      return `${m}:${sec.toString().padStart(2, '0')}`
    }

    // 音量控制
    const changeVolume = (val) => {
      audioStore.setVolume(val / 100)
      if (val > 0) {
        isMuted.value = false
      }
    }

    const toggleMute = () => {
      if (isMuted.value) {
        isMuted.value = false
        audioStore.setVolume(previousVolume.value / 100)
        volume.value = previousVolume.value
      } else {
        isMuted.value = true
        previousVolume.value = volume.value
        audioStore.setVolume(0)
        volume.value = 0
      }
    }

    // 互动功能
    const toggleFavorite = () => {
      isFavorite.value = !isFavorite.value
      ElMessage.success(isFavorite.value ? '已添加到收藏' : '已取消收藏')
    }

    const toggleLike = () => {
      isLiked.value = !isLiked.value
      if (isLiked.value) {
        likesCount.value++
        ElMessage.success('感谢你的喜欢！')
      } else {
        likesCount.value--
      }
    }

    const shareTrack = () => {
      const shareUrl = `${window.location.origin}/player`
      navigator.clipboard.writeText(shareUrl).then(() => {
        ElMessage.success('链接已复制到剪贴板')
      }).catch(() => {
        ElMessage.info('分享链接：' + shareUrl)
      })
    }

    const downloadLyrics = () => {
      try {
        const blob = new Blob([lrcText.value], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${currentTrack.value.title}.lrc`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        ElMessage.success('歌词下载成功')
      } catch (error) {
        ElMessage.error('歌词下载失败')
      }
    }

    const formatCount = (count) => {
      if (count >= 10000) {
        return (count / 10000).toFixed(1) + 'w'
      }
      return count.toString()
    }

    const handleMoreAction = (command) => {
      if (command === 'info' || command === 'stats') {
        showInfoDialog.value = true
      }
    }

    const updateVisualizationMode = (mode) => {
      visualizationMode.value = mode
      ElMessage.info(`切换可视化模式: ${mode}`)
    }

    const updateStylePreset = (preset) => {
      stylePreset.value = preset
      ElMessage.info(`切换风格预设: ${preset}`)
    }

    const toggleFullscreen = () => {
      ElMessage.info('全屏功能')
    }

    // 节流函数 - 进一步降低更新频率
    let lastUpdateTime = 0
    const UPDATE_INTERVAL = 100 // 10fps，大幅降低更新频率
    
    // 监听 audioData 变化以更新 energy 和 visualization
    watch(() => audioStore.audioData, (data) => {
      if (!data) return
      
      const now = Date.now()
      if (now - lastUpdateTime < UPDATE_INTERVAL) {
        return // 节流，跳过过于频繁的更新
      }
      lastUpdateTime = now
      
      // 计算能量
      let level = 0
      try {
        if (data.features && typeof data.features.rms === 'number') {
          level = Math.min(Math.max(data.features.rms, 0), 1)
        } else if (data.frequencyData && data.frequencyData.length) {
          const avg = data.frequencyData.reduce((s, v) => s + v, 0) / data.frequencyData.length
          level = Math.min(Math.max(avg / 255, 0), 1)
        }
      } catch {}
      
      // 简单平滑
      energy.value = energy.value * 0.85 + level * 0.15

    })

    // 键盘快捷键
    const handleKeyPress = (e) => {
      // 避免在输入框中触发
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      
      switch(e.key.toLowerCase()) {
        case ' ':
          e.preventDefault()
          togglePlay()
          break
        case 'arrowleft':
          e.preventDefault()
          seekTo(Math.max(0, currentTime.value - 5))
          break
        case 'arrowright':
          e.preventDefault()
          seekTo(Math.min(duration.value, currentTime.value + 5))
          break
        case 'arrowup':
          e.preventDefault()
          volume.value = Math.min(100, volume.value + 5)
          changeVolume(volume.value)
          break
        case 'arrowdown':
          e.preventDefault()
          volume.value = Math.max(0, volume.value - 5)
          changeVolume(volume.value)
          break
        case 'f':
          e.preventDefault()
          toggleFullscreen()
          break
        case 'm':
          e.preventDefault()
          toggleMute()
          break
        case 'd':
          e.preventDefault()
          downloadLyrics()
          break
        case 'l':
          e.preventDefault()
          toggleLike()
          break
        case 's':
          e.preventDefault()
          shareTrack()
          break
      }
    }

    onMounted(() => {
      initPlayer()
      document.addEventListener('keydown', handleKeyPress)
      
      // 显示快捷键提示
      ElNotification({
        title: '快捷键提示',
        message: '空格: 播放/暂停 | ←→: 快进/快退 | ↑↓: 音量 | M: 静音',
        duration: 5000,
        position: 'bottom-right'
      })
    })

    onUnmounted(() => {
      document.removeEventListener('keydown', handleKeyPress)
    })

    return {
      audioStore,
      currentTrack,
      lrcText,
      isFavorite,
      isLiked,
      likesCount,
      playCount,
      showInfoDialog,
      currentTime,
      duration,
      hasPrevious,
      hasNext,
      volume,
      isMuted,
      energy,
      audioData,
      visualizationMode,
      stylePreset,
      togglePlay,
      seekTo,
      formatTime,
      changeVolume,
      toggleMute,
      toggleFavorite,
      toggleLike,
      shareTrack,
      downloadLyrics,
      formatCount,
      handleMoreAction,
      updateVisualizationMode,
      updateStylePreset,
      toggleFullscreen,
      FullScreen,
      Star,
      StarFilled,
      Download,
      Share,
      InfoFilled,
      VideoPlay,
      VideoPause,
      DArrowLeft,
      DArrowRight,
      Mute,
      MuteNotification,
      More,
      TrendCharts
    }
  }
}
</script>

<style scoped>
.player-view {
  padding: 2rem;
  background: #000;
  min-height: calc(100vh - 154px);
  position: relative;
  overflow: hidden;
}

/* 背景图片层 - 使用 fixed 确保填充整个区域 */
.player-view::before {
  content: '';
  position: fixed;
  top: 64px;
  left: 240px;
  right: 0;
  bottom: 90px;
  background-image: url(../assets/images/background.png);
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  opacity: 0.18; /* 适中的透明度 */
  pointer-events: none;
  z-index: 0;
}

/* 轻微的渐变遮罩确保文字可读性 */
.player-view::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.2) 0%,
    rgba(0, 0, 0, 0.5) 100%
  );
  pointer-events: none;
  z-index: 0;
}

/* 播放器布局 */
.player-layout {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 3rem;
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

/* 左侧：唱片区域 */
.player-left {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* 封面容器 */
.cover-container {
  position: relative;
  width: 400px;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 封面包装器 */
.cover-wrapper {
  position: relative;
  width: 400px;
  height: 400px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(74, 158, 255, 0.2);
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* 播放控制面板 */
.playback-controls {
  background: linear-gradient(135deg, rgba(18, 18, 18, 0.95) 0%, rgba(24, 24, 24, 0.95) 100%);
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(74, 158, 255, 0.1);
}

.progress-section {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.time-display {
  color: #b3b3b3;
  font-size: 0.875rem;
  font-weight: 500;
  min-width: 40px;
  text-align: center;
}

.progress-slider {
  flex: 1;
}

.control-buttons {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.play-btn {
  width: 64px !important;
  height: 64px !important;
  box-shadow: 0 4px 12px rgba(74, 158, 255, 0.3) !important;
}

.volume-section {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.volume-icon {
  cursor: pointer;
  font-size: 1.25rem;
  color: #b3b3b3;
}

.volume-slider {
  flex: 1;
  max-width: 200px;
}

.volume-display {
  color: #b3b3b3;
  font-size: 0.875rem;
  font-weight: 500;
  min-width: 40px;
  text-align: right;
}

/* 可视化控制栏 */
.vis-controls {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

.control-select {
  width: 120px;
}

/* 右侧：主内容区 */
.player-right {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  height: 100%;
}

/* 紧凑的歌曲信息头部 - 性能优化 */
.track-header-compact {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  background: rgba(18, 18, 18, 0.95);
  border-radius: 16px;
  border: 1px solid rgba(74, 158, 255, 0.15);
}

.title-section {
  flex: 1;
  min-width: 0;
}

.track-title {
  font-size: 2rem;
  font-weight: 800;
  background: linear-gradient(135deg, #4a9eff 0%, #1ed760 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 0.5rem 0;
  letter-spacing: -0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.track-subtitle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.95rem;
  color: #b3b3b3;
}

.track-subtitle .artist {
  color: #e0e0e0;
  font-weight: 500;
}

.track-subtitle .separator {
  color: #4a9eff;
  font-weight: 300;
}

.track-subtitle .album {
  color: #9a9a9a;
  font-weight: 400;
}

/* 紧凑的操作栏 */
.track-actions-compact {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-shrink: 0;
}

.icon-btn {
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(74, 158, 255, 0.2) !important;
}

.like-count {
  font-size: 0.8rem;
  font-weight: 600;
}

/* 扩大的可视化区域 - 性能优化 */
.visualizer-large {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  background: rgba(18, 18, 18, 0.95);
  border: 1px solid rgba(74, 158, 255, 0.15);
  position: relative;
}

.visualizer-large::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, 
    transparent 0%, 
    rgba(74, 158, 255, 0.5) 50%, 
    transparent 100%);
  opacity: 0.6;
}

.visualizer-large::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: linear-gradient(0deg, 
    rgba(18, 18, 18, 0.95) 0%, 
    transparent 100%);
  pointer-events: none;
}

/* 扩大的歌词区域 - 性能优化 */
.lyrics-large {
  flex: 1;
  min-height: 500px;
  max-height: 600px;
  overflow-y: auto;
  padding: 2rem 1.5rem;
  background: rgba(18, 18, 18, 0.95);
  border-radius: 16px;
  border: 1px solid rgba(74, 158, 255, 0.15);
  position: relative;
}

/* 简化歌词遮罩效果 */
.lyrics-large::before,
.lyrics-large::after {
  content: '';
  position: sticky;
  display: block;
  height: 40px;
  pointer-events: none;
  z-index: 2;
}

.lyrics-large::before {
  top: 0;
  background: linear-gradient(180deg, rgba(18, 18, 18, 0.95) 0%, transparent 100%);
  margin-bottom: -40px;
}

.lyrics-large::after {
  bottom: 0;
  background: linear-gradient(0deg, rgba(18, 18, 18, 0.95) 0%, transparent 100%);
  margin-top: -40px;
}

/* 自定义滚动条 - 简化版 */
.lyrics-large::-webkit-scrollbar {
  width: 8px;
}

.lyrics-large::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.2);
}

.lyrics-large::-webkit-scrollbar-thumb {
  background: rgba(74, 158, 255, 0.4);
  border-radius: 4px;
}

/* 优化的歌词样式 - 性能优化 */
.lyrics-large :deep(.lyric-line) {
  text-align: center;
  padding: 1rem 0;
  color: #6a6a6a;
  font-size: 1.15rem;
  line-height: 2;
  font-weight: 400;
}

.lyrics-large :deep(.lyric-line.active) {
  color: #ffffff;
  font-size: 1.4rem;
  font-weight: 600;
  background: rgba(74, 158, 255, 0.08);
  border-radius: 12px;
  margin: 0.5rem 0;
  padding: 1rem 1.5rem;
}

.lyrics-large :deep(.lyric-word) {
  display: inline-block;
  margin: 0 0.1rem;
}

.lyrics-large :deep(.lyric-word.active) {
  color: #1ed760;
}

/* 详细信息弹窗样式 */
.info-dialog-content {
  padding: 1rem 0;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 0.9rem;
  color: #b3b3b3;
  font-weight: 500;
}

.info-value {
  font-size: 1rem;
  color: #4a9eff;
  font-weight: 600;
}

/* 响应式优化 */
@media (max-width: 1200px) {
  .player-layout {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .vinyl-container {
    width: 100%;
    max-width: 480px;
    margin: 0 auto;
  }

  .orb-1, .orb-2, .orb-3 {
    width: 400px;
    height: 400px;
  }
}

@media (max-width: 768px) {
  .player-view {
    padding: 1rem;
  }

  .cover-container {
    width: 100%;
    max-width: 100%;
    height: 350px;
    margin: 0 auto;
  }

  .cover-wrapper {
    width: 280px;
    height: 280px;
  }

  .track-header-compact {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }

  .track-title {
    font-size: 1.5rem;
  }

  .track-subtitle {
    font-size: 0.85rem;
  }

  .track-actions-compact {
    width: 100%;
    justify-content: center;
  }

  .playback-controls {
    padding: 1rem;
  }

  .control-buttons {
    gap: 0.5rem;
  }

  .play-btn {
    width: 56px !important;
    height: 56px !important;
  }

  .volume-section {
    flex-direction: column;
  }

  .volume-slider {
    max-width: 100%;
  }

  .visualizer-large {
    height: auto;
  }

  .lyrics-large {
    min-height: 400px;
    max-height: 500px;
    padding: 1.5rem 1rem;
  }

  .lyrics-large :deep(.lyric-line) {
    font-size: 1rem;
  }

  .lyrics-large :deep(.lyric-line.active) {
    font-size: 1.35rem;
  }

  .orb-1, .orb-2, .orb-3 {
    width: 300px;
    height: 300px;
  }
}

/* 移除不必要的动画和过渡 */
</style>

