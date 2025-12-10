<template>
  <div class="audio-detail-view">
    <!-- 网易云风格：左侧唱片+可视化，右侧信息 -->
    <div class="player-layout">
      <!-- 左侧：唱片+可视化 -->
      <div class="player-left">
        <div class="vinyl-container">
          <!-- 唱片背景 -->
          <div class="vinyl-disc" :class="{ playing: audioStore.isPlaying }">
            <div class="disc-shine"></div>
            <div class="disc-center">
              <img :src="track?.cover || defaultCover" alt="cover" class="cover-image" />
            </div>
          </div>
          
          <!-- 可视化波纹叠加 -->
          <div class="visualization-ring" ref="canvasContainer">
            <canvas ref="mainCanvas" class="vis-canvas"></canvas>
          </div>
        </div>

        <!-- 工具栏 -->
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
          <el-button :icon="FullScreen" circle size="small" @click="toggleFullscreen" />
        </div>
      </div>

      <!-- 右侧：歌曲信息 -->
      <div class="player-right">
        <!-- 歌曲标题 -->
        <div class="track-header">
          <h1 class="track-title">{{ track?.title || '未知曲目' }}</h1>
          <div class="track-meta">
            <span class="label">专辑：</span>
            <span class="value">{{ track?.album || 'Worldwide' }}</span>
          </div>
          <div class="track-meta">
            <span class="label">歌手：</span>
            <span class="value">{{ track?.artist || '未知艺术家' }}</span>
          </div>
          <div class="track-meta" v-if="track?.genre">
            <span class="label">来源：</span>
            <span class="value">{{ track.genre }}</span>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="track-actions">
          <el-button @click="toggleFavorite" :icon="isFavorite ? 'StarFilled' : 'Star'">
            {{ isFavorite ? '已收藏' : '收藏' }}
          </el-button>
          <el-button @click="toggleLike">
            👍 {{ likesCount || 0 }}
          </el-button>
          <el-button @click="shareTrack">分享</el-button>
          <el-upload
            accept=".lrc,text/plain"
            :auto-upload="false"
            :show-file-list="false"
            :on-change="onLrcChange"
            style="display: inline-block;"
          >
            <el-button>导入歌词</el-button>
          </el-upload>
        </div>

        <!-- 歌词区域 -->
        <div class="lyrics-section">
          <el-tabs v-model="activeTab">
            <el-tab-pane label="歌词" name="lyrics">
              <!-- 频谱可视化（顶部） -->
              <div class="visualizer-wrapper">
                <BarVisualizer 
                  :audio-data="audioData" 
                  :height="140"
                  :bar-count="80"
                  :sensitivity="1.3"
                  :smoothness="0.75"
                  color-scheme="gradient"
                  :mirror-mode="true"
                />
              </div>
              
              <!-- 歌词显示 -->
              <div class="lyrics-container" v-if="lrcText">
                <LyricsKaraoke :lrc-text="lrcText" :current-time="currentTime" :energy="energy" :show-toggles="false" />
              </div>
              <div v-else class="no-lyrics">
                <p>暂无歌词</p>
                <el-button size="small" @click="() => {}">导入LRC文件</el-button>
              </div>
            </el-tab-pane>
            
            <el-tab-pane label="评论" name="comments">
              <div class="comment-input">
                <el-input v-model="commentText" type="textarea" :rows="3" placeholder="说点什么..." />
                <div class="right">
                  <el-button type="primary" size="small" @click="submitComment" :disabled="!commentText.trim()">发表</el-button>
                </div>
              </div>
              <div class="comments">
                <div v-for="c in comments" :key="c.id" class="comment-item">
                  <div class="c-head">
                    <el-avatar :src="c.avatar" size="small">{{ c.username?.charAt(0) }}</el-avatar>
                    <b class="user">{{ c.username }}</b>
                    <span class="time">{{ formatTimeStr(c.createdAt) }}</span>
                  </div>
                  <div class="c-body">{{ c.content }}</div>
                  <div class="c-actions">
                    <el-button link size="small" @click="likeComment(c)">赞</el-button>
                    <el-button link size="small" @click="delComment(c)">删</el-button>
                  </div>
                </div>
              </div>
            </el-tab-pane>

            <el-tab-pane label="相似推荐" name="similar">
              <div class="similar-tracks">
                <p style="color: #b3b3b3; text-align: center; padding: 2rem;">暂无推荐</p>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, computed, watch, markRaw, toRaw } from 'vue'
import { useRoute } from 'vue-router'
import { useAudioStore, useEngagementStore } from '@/store'
import api from '@/api'
import LyricsKaraoke from '@/components/LyricsKaraoke.vue'
import BarVisualizer from '@/components/visualization/BarVisualizer.vue'
import { ElMessage } from 'element-plus'
import { FullScreen, Camera, Refresh } from '@element-plus/icons-vue'
import { VisualizationEngine } from '@/core/VisualizationEngine'

export default {
  name: 'AudioDetailView',
  components: { LyricsKaraoke, BarVisualizer },
  setup() {
    const route = useRoute()
    const audioStore = useAudioStore()
    const engStore = useEngagementStore()
    const id = route.params.id
    const track = ref(null)
    const lrcText = ref('')
    const commentText = ref('')
    const comments = ref([])
    const activeTab = ref('lyrics')
    const defaultCover = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDQwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSI0MDAiIGZpbGw9IiMxODE4MTgiLz48cGF0aCBkPSJNMTUwIDI1MEMxNTAgMTk0Ljc3MiAxOTQuNzcyIDE1MCAyNTAgMTUwQzMwNS4yMjggMTUwIDM1MCAxOTQuNzcyIDM1MCAyNTBDMzUwIDMwNS4yMjggMzA1LjIyOCAzNTAgMjUwIDM1MEMxOTQuNzcyIDM1MCAxNTAgMzA1LjIyOCAxNTAgMjUwWiIgZmlsbD0iIzI4MjgyOCIvPjwvc3ZnPg=='

    const currentTime = computed(() => audioStore.currentTime)

    // 可视化相关
    const canvasContainer = ref(null)
    const mainCanvas = ref(null)
    const visualizationEngine = ref(null)
    const energy = ref(0)
    const visualizationMode = ref('combined')
    const colorTheme = ref('neon')
    const stylePreset = ref('modern')
    const availableModes = ['spectrum', 'waveform', 'particles']
    const selectedModeForTrack = ref(null)
    
    // 使用全局 audioStore 中的 audioData（由 App.vue 的 AudioProcessor 提供）
    const audioData = computed(() => audioStore.audioData)

    const likesCount = computed(() => engStore.trackLikesCountById[id] || 0)
    const likedByMe = computed(() => !!engStore.likedByMeByTrackId[id])
    const isFavorite = computed(() => !!track.value?.isFavorite)

    const loadTrack = async () => {
      try {
        if (api.audio.getDetail) track.value = await api.audio.getDetail(id)
        else if (api.audio.detail) track.value = await api.audio.detail(id)
        // 设置中心封面
        if (track.value?.cover && visualizationEngine.value?.setCoverImage) {
          visualizationEngine.value.setCoverImage(track.value.cover)
        }
      } catch (e) {
        track.value = null
      }
    }

    const loadComments = async () => {
      const list = await engStore.fetchComments(id)
      comments.value = list || []
    }

    const toggleFavorite = async () => {
      try {
        const res = await api.engagement.toggleFavorite(id)
        if (res?.track) track.value = res.track
      } catch (e) {
        // 忽略后端缺失或本地模式失败
        console.warn('toggleFavorite failed', e)
      }
    }

    const toggleLike = async () => {
      await engStore.toggleTrackLike(id)
    }

    const submitComment = async () => {
      const text = commentText.value.trim()
      if (!text) return
      try {
        await engStore.addComment(id, text)
        commentText.value = ''
        await loadComments()
      } catch (e) {
        ElMessage.error('评论失败')
      }
    }

    const likeComment = async (c) => {
      await engStore.toggleCommentLike(c.id)
    }

    const delComment = async (c) => {
      await engStore.deleteComment(id, c.id)
      await loadComments()
    }

    const shareTrack = async () => {
      try {
        await engStore.shareTrack(id, 'link')
        if (navigator.share) {
          try {
            await navigator.share({ title: track.value?.title, url: window.location.href })
          } catch (err) {
            // Fallback: 复制链接到剪贴板
            try { await navigator.clipboard?.writeText(window.location.href) } catch (e2) { console.warn('share fallback failed', e2) }
          }
        }
        ElMessage.success('已生成分享记录')
      } catch (e) {
        ElMessage.error('分享失败')
      }
    }

    const playInGlobal = () => {
      if (!track.value) return
      audioStore.playlist = [track.value]
      audioStore.setCurrentIndex(0)
      audioStore.play()
    }

    const onLrcChange = async (file) => {
      if (!file?.raw) return
      const text = await file.raw.text()
      lrcText.value = text
    }

    const formatTimeStr = (iso) => {
      try { return new Date(iso).toLocaleString() } catch { return '' }
    }

    onMounted(async () => {
      await loadTrack()
      await engStore.refreshTrackLikes(id)
      await loadComments()

      // 使用全局的 audioData（由 App.vue 的 AudioProcessor 提供）
      // 不再创建新的 AudioProcessor 以避免重复连接错误

      if (mainCanvas.value) {
        visualizationEngine.value = markRaw(new VisualizationEngine(mainCanvas.value))
        visualizationEngine.value.initialize()
        // 初始化应用默认设置
        visualizationEngine.value.setVisualizationMode(visualizationMode.value)
        visualizationEngine.value.setColorScheme(colorTheme.value)
        visualizationEngine.value.setStylePreset(stylePreset.value)
        if (track.value?.cover) {
          visualizationEngine.value.setCoverImage(track.value.cover)
        }
      }

      // 按当前曲目时长选择一个固定方案，并在本曲目期间保持不变
      const applyModeForDuration = () => {
        const dur = Number(track.value?.duration || audioStore.duration || 0)
        if (!dur || selectedModeForTrack.value) return
        const pick = (sec) => {
          if (sec < 180) return 'combined'      // 短曲：综合效果更抓眼
          if (sec < 300) return 'spectrum'      // 中等：圆环频谱信息量高
          return 'particles'                    // 长曲：3D 粒子耐看
        }
        const mode = pick(dur)
        selectedModeForTrack.value = mode
        updateVisualizationMode(mode)
      }
      // 初次尝试应用
      applyModeForDuration()
      // 如果时长稍后可得，再次尝试一次
      setTimeout(applyModeForDuration, 300)
    })
    const updateVisualizationMode = (mode) => {
      visualizationMode.value = mode
      if (visualizationEngine.value) {
        visualizationEngine.value.setVisualizationMode(mode)
      }
    }

    const updateColorTheme = (theme) => {
      colorTheme.value = theme
      if (visualizationEngine.value) {
        visualizationEngine.value.setColorScheme(theme)
      }
    }

    const updateStylePreset = (preset) => {
      stylePreset.value = preset
      if (visualizationEngine.value?.setStylePreset) {
        visualizationEngine.value.setStylePreset(preset)
      }
    }

    // 当封面更新时，刷新中心图
    watch(() => track.value?.cover, (url) => {
      if (url && visualizationEngine.value?.setCoverImage) {
        visualizationEngine.value.setCoverImage(url)
      }
    })

    const toggleFullscreen = () => {
      const el = canvasContainer.value
      if (!el) return
      if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen()
    }

    const screenshot = () => {
      const canvas = mainCanvas.value
      if (!canvas) return
      const link = document.createElement('a')
      link.download = `visualization-${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      ElMessage.success('截图已保存')
    }

    const resetVisualization = () => {
      if (visualizationEngine.value) {
        visualizationEngine.value.setBackgroundColor('#000000')
        visualizationEngine.value.setAnimationSpeed(1.0)
        visualizationEngine.value.setSensitivity(1.0)
        visualizationEngine.value.setSmoothness(0.8)
        visualizationEngine.value.setVisualizationMode(visualizationMode.value)
        visualizationEngine.value.setColorScheme(colorTheme.value)
      }
      ElMessage.success('可视化已重置')
    }

    // 监听 audioData 变化以更新 energy 和 visualization
    watch(() => audioStore.audioData, (data) => {
      if (!data) return
      
      // 计算能量：优先 RMS，其次频谱均值，否则时间域 RMS
      let level = 0
      try {
        if (data.features && typeof data.features.rms === 'number') {
          level = Math.min(Math.max(data.features.rms, 0), 1)
        } else if (data.frequencyData && data.frequencyData.length) {
          const avg = data.frequencyData.reduce((s, v) => s + v, 0) / data.frequencyData.length
          level = Math.min(Math.max(avg / 255, 0), 1)
        } else if (data.timeDomainData && data.timeDomainData.length) {
          let sumSq = 0
          for (let i = 0; i < data.timeDomainData.length; i++) {
            const n = (data.timeDomainData[i] - 128) / 128
            sumSq += n * n
          }
          const rms = Math.sqrt(sumSq / data.timeDomainData.length)
          level = Math.min(Math.max(rms, 0), 1)
        }
      } catch {}
      // 简单平滑，避免闪烁
      energy.value = energy.value * 0.8 + level * 0.2

      // 更新 3D 可视化引擎
      if (visualizationEngine.value) {
        visualizationEngine.value.updateAudioData(toRaw(data))
      }
    }, { deep: true })

    onUnmounted(() => {
      try { visualizationEngine.value?.destroy() } catch {}
    })

      return {
      track,
      lrcText,
      commentText,
      comments,
      activeTab,
      defaultCover,
      currentTime,
      energy,
      audioData,  // 添加 audioData
      likesCount,
      likedByMe,
      isFavorite,
      toggleFavorite,
      toggleLike,
      submitComment,
      likeComment,
      delComment,
      shareTrack,
      playInGlobal,
      onLrcChange,
      formatTimeStr,
      audioStore,
      // 可视化相关
      canvasContainer,
      mainCanvas,
      visualizationMode,
      colorTheme,
      stylePreset,
      updateVisualizationMode,
      updateColorTheme,
      updateStylePreset,
      toggleFullscreen,
      screenshot,
      resetVisualization,
      FullScreen,
      Camera,
      Refresh
    }
  }
}
</script>

<style scoped>
.audio-detail-view { 
  padding: 2rem; 
  background: #121212;
  min-height: 100vh;
}

/* 网易云风格：左右布局 */
.player-layout {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 3rem;
  max-width: 1400px;
  margin: 0 auto;
}

/* 左侧：唱片区域 */
.player-left {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.vinyl-container {
  position: relative;
  width: 400px;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 旋转唱片 */
.vinyl-disc {
  position: absolute;
  width: 400px;
  height: 400px;
  border-radius: 50%;
  background: radial-gradient(circle, #1a1a1a 0%, #0a0a0a 50%, #000000 100%);
  box-shadow: 
    0 0 0 2px rgba(74, 158, 255, 0.3),
    0 0 20px rgba(74, 158, 255, 0.2),
    0 20px 60px rgba(0,0,0,0.8),
    inset 0 0 60px rgba(0,0,0,0.6);
  z-index: 2;
  transition: transform 0.3s ease;
}

.vinyl-disc.playing {
  animation: rotate 20s linear infinite;
  box-shadow: 
    0 0 0 2px rgba(74, 158, 255, 0.6),
    0 0 30px rgba(74, 158, 255, 0.4),
    0 0 50px rgba(30, 215, 96, 0.2),
    0 20px 60px rgba(0,0,0,0.8),
    inset 0 0 60px rgba(0,0,0,0.6);
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 唱片中心（封面） */
.disc-center {
  position: absolute;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  overflow: hidden;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: #000;
  box-shadow: 0 0 20px rgba(0,0,0,0.8);
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 唱片反光效果 */
.disc-shine {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, 
    rgba(255,255,255,0.1) 0%, 
    transparent 40%, 
    rgba(255,255,255,0.05) 100%
  );
  pointer-events: none;
}

/* 可视化波纹环绕 */
.visualization-ring {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.vis-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

/* 控制栏 */
.vis-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: center;
}

.control-select {
  width: 120px;
}

/* 右侧：歌曲信息 */
.player-right {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.track-header {
  padding-bottom: 1.5rem;
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

.track-title {
  font-size: 2.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #4a9eff 0%, #1ed760 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 1rem 0;
  letter-spacing: -.02em;
}

.track-meta {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.track-meta .label {
  color: #4a9eff;
  font-weight: 600;
}

.track-meta .value {
  color: #b3b3b3;
}

.track-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

/* 歌词区域 */
.lyrics-section {
  flex: 1;
  min-height: 400px;
}

.lyrics-section :deep(.el-tabs__header) {
  margin-bottom: 1.5rem;
}

.lyrics-section :deep(.el-tabs__nav-wrap::after) {
  background: rgba(255,255,255,0.05);
}

/* 可视化包装器 */
.visualizer-wrapper {
  margin-bottom: 2rem;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 
    0 4px 12px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
  background: linear-gradient(135deg, rgba(18, 18, 18, 0.95) 0%, rgba(24, 24, 24, 0.95) 100%);
  border: 1px solid rgba(74, 158, 255, 0.1);
  position: relative;
}

.visualizer-wrapper::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, 
    transparent 0%, 
    rgba(74, 158, 255, 0.5) 30%, 
    rgba(30, 215, 96, 0.5) 70%, 
    transparent 100%);
  opacity: 0.6;
}

.lyrics-section :deep(.el-tabs__item) {
  color: #b3b3b3;
  font-size: 0.875rem;
  font-weight: 500;
}

.lyrics-section :deep(.el-tabs__item:hover) {
  color: #4a9eff;
}

.lyrics-section :deep(.el-tabs__item.is-active) {
  color: #4a9eff;
  font-weight: 600;
}

.lyrics-section :deep(.el-tabs__active-bar) {
  background: linear-gradient(90deg, #4a9eff 0%, #1ed760 100%);
  height: 3px;
}

.lyrics-container {
  max-height: 400px;
  overflow-y: auto;
  padding: 1rem 0;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  margin-top: 1rem;
}

.no-lyrics {
  text-align: center;
  padding: 3rem 0;
  color: #6a6a6a;
}
.comment-input { 
  display:flex; 
  flex-direction: column; 
  gap:.75rem; 
}

.comment-input .right { 
  display:flex; 
  justify-content: flex-end; 
}

.comments { 
  display: flex; 
  flex-direction: column; 
  gap: 1rem; 
}

.comment-item { 
  padding: 1rem; 
  background: #121212;
  border-radius: 8px;
  border: none;
}

.c-head { 
  display:flex; 
  align-items:center; 
  gap:.75rem; 
  margin-bottom: .5rem;
}

.c-head .user { 
  color: #ffffff;
  font-weight: 600;
}

.c-head .time { 
  color: #6a6a6a; 
  font-size:.75rem;
}

.c-body { 
  color: #b3b3b3;
  line-height: 1.5;
}

.c-actions { 
  margin-top: .5rem;
}

/* 歌词样式优化 */
.lyrics-container :deep(.lyric-line) {
  text-align: center;
  padding: 0.75rem 0;
  color: #6a6a6a;
  font-size: 1.05rem;
  line-height: 1.8;
  transition: all 0.3s ease;
  font-weight: 400;
}

.lyrics-container :deep(.lyric-line.active) {
  color: #ffffff;
  font-size: 1.35rem;
  font-weight: 700;
  transform: scale(1.08);
  text-shadow: 0 2px 8px rgba(74, 158, 255, 0.3);
  background: linear-gradient(135deg, rgba(74, 158, 255, 0.05) 0%, rgba(30, 215, 96, 0.05) 100%);
  border-radius: 8px;
  margin: 0.5rem 0;
  padding: 1rem;
}

.lyrics-container :deep(.lyric-word) {
  display: inline-block;
  transition: all 0.2s ease;
}

.lyrics-container :deep(.lyric-word.active) {
  color: #1ed760;
  text-shadow: 0 0 10px rgba(30, 215, 96, 0.5);
  transform: scale(1.05);
}

/* 响应式 */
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
}

@media (max-width: 768px) {
  .vinyl-disc {
    width: 280px;
    height: 280px;
  }

  .disc-center {
    width: 160px;
    height: 160px;
  }

  .vinyl-container {
    height: 400px;
  }

  .track-title {
    font-size: 2rem;
  }
}
</style>
















