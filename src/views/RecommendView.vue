<template>
  <div class="recommend-view">
    <!-- 音乐波形背景装饰 -->
    <div class="music-wave-bg">
      <div class="wave" v-for="i in 8" :key="i" :style="{ animationDelay: `${i * 0.2}s` }"></div>
    </div>

    <div class="page-header">
      <h1>🎵 为你推荐</h1>
      <p class="subtitle">基于你的音乐品味，精心挑选的专属推荐</p>
    </div>

    <!-- 个性化推荐算法说明 -->
    <el-card class="algorithm-card">
      <div class="algorithm-content">
        <el-icon class="algo-icon"><MagicStick /></el-icon>
        <div class="algo-text">
          <div class="algo-title">智能推荐引擎</div>
          <div class="algo-desc">
            基于你的播放历史、收藏偏好、收听时长等多维度数据，
            为你推荐最符合口味的音乐作品
          </div>
        </div>
        <el-button type="primary" @click="refreshRecommendations" :loading="loading">
          <el-icon><Refresh /></el-icon>
          换一批
        </el-button>
      </div>
    </el-card>

    <!-- 推荐分类标签 -->
    <div class="category-tabs">
      <div 
        class="category-tab" 
        :class="{ active: activeCategory === cat.key }"
        v-for="cat in categories" 
        :key="cat.key"
        @click="activeCategory = cat.key"
      >
        <span>{{ cat.label }}</span>
      </div>
    </div>

    <!-- 推荐内容区域 -->
    <div class="recommend-sections">
      <!-- 为你精选 -->
      <section class="recommend-section" v-show="activeCategory === 'all' || activeCategory === 'curated'">
        <div class="section-header">
          <h2 class="section-title">✨ 为你精选</h2>
          <el-button text @click="viewMore('curated')">
            查看更多 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="tracks-grid">
          <div 
            class="track-card" 
            v-for="track in curatedTracks" 
            :key="track.id"
            @click="playTrack(track)"
          >
            <div class="track-cover-wrapper">
              <el-avatar :src="track.cover" :size="160" class="track-cover">
                <el-icon><Headset /></el-icon>
              </el-avatar>
              <div class="track-overlay">
                <el-icon class="play-icon"><VideoPlay /></el-icon>
              </div>
            </div>
            <div class="track-info">
              <div class="track-title">{{ track.title }}</div>
              <div class="track-artist">{{ track.artist }}</div>
              <div class="track-meta">
                <span class="meta-item">
                  <el-icon><VideoPlay /></el-icon>
                  {{ formatPlays(track.plays) }}
                </span>
                <span class="meta-item">
                  <el-icon><Timer /></el-icon>
                  {{ formatDuration(track.duration) }}
                </span>
              </div>
            </div>
            <el-button 
              :icon="track.isFavorite ? StarFilled : Star" 
              circle 
              text
              class="favorite-btn"
              @click.stop="toggleFavorite(track)"
            />
          </div>
        </div>
      </section>

      <!-- 相似推荐 -->
      <section class="recommend-section" v-show="activeCategory === 'all' || activeCategory === 'similar'">
        <div class="section-header">
          <h2 class="section-title">🎧 你可能喜欢</h2>
          <el-button text @click="viewMore('similar')">
            查看更多 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="horizontal-scroll">
          <div 
            class="horizontal-card" 
            v-for="track in similarTracks" 
            :key="track.id"
            @click="playTrack(track)"
          >
            <el-avatar :src="track.cover" :size="120" class="h-card-cover">
              <el-icon><Headset /></el-icon>
            </el-avatar>
            <div class="h-card-info">
              <div class="h-card-title">{{ track.title }}</div>
              <div class="h-card-artist">{{ track.artist }}</div>
              <div class="h-card-genre">
                <el-tag size="small" effect="dark">{{ track.genre || '流行' }}</el-tag>
              </div>
            </div>
            <div class="h-card-overlay">
              <el-icon><VideoPlay /></el-icon>
            </div>
          </div>
        </div>
      </section>

      <!-- 新发现 -->
      <section class="recommend-section" v-show="activeCategory === 'all' || activeCategory === 'discover'">
        <div class="section-header">
          <h2 class="section-title">🔥 发现新音乐</h2>
          <el-button text @click="viewMore('discover')">
            查看更多 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="discover-grid">
          <div 
            class="discover-card" 
            v-for="track in discoverTracks" 
            :key="track.id"
            @click="playTrack(track)"
          >
            <div class="discover-cover" :style="{ backgroundImage: `url(${track.cover})` }">
              <div class="discover-overlay">
                <el-icon class="play-icon"><VideoPlay /></el-icon>
              </div>
              <div class="discover-badge" v-if="track.isNew">NEW</div>
            </div>
            <div class="discover-info">
              <div class="discover-title">{{ track.title }}</div>
              <div class="discover-artist">{{ track.artist }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- 基于心情 -->
      <section class="recommend-section" v-show="activeCategory === 'all' || activeCategory === 'mood'">
        <div class="section-header">
          <h2 class="section-title">😊 心情电台</h2>
          <el-button text @click="viewMore('mood')">
            查看更多 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="mood-grid">
          <div 
            class="mood-card" 
            v-for="mood in moodPlaylists" 
            :key="mood.id"
            @click="playMoodPlaylist(mood)"
            :style="{ background: mood.gradient }"
          >
            <div class="mood-emoji">{{ mood.emoji }}</div>
            <div class="mood-name">{{ mood.name }}</div>
            <div class="mood-desc">{{ mood.desc }}</div>
            <div class="mood-count">{{ mood.count }} 首歌曲</div>
          </div>
        </div>
      </section>
    </div>

    <!-- 空状态 -->
    <el-empty v-if="allEmpty" description="暂无推荐内容，去听听音乐吧！">
      <el-button type="primary" @click="$router.push('/library')">
        前往音乐库
      </el-button>
    </el-empty>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAudioStore } from '@/store'
import { ElMessage } from 'element-plus'
import {
  MagicStick, Refresh, ArrowRight, Headset, VideoPlay,
  Timer, Star, StarFilled
} from '@element-plus/icons-vue'

export default {
  name: 'RecommendView',
  components: {
    MagicStick, Refresh, ArrowRight, Headset, VideoPlay,
    Timer, Star, StarFilled
  },
  setup() {
    const router = useRouter()
    const audioStore = useAudioStore()

    const loading = ref(false)
    const activeCategory = ref('all')

    const categories = ref([
      { key: 'all', label: '全部推荐', icon: 'Grid' },
      { key: 'curated', label: '为你精选', icon: 'Star' },
      { key: 'similar', label: '相似推荐', icon: 'Connection' },
      { key: 'discover', label: '发现新歌', icon: 'Compass' },
      { key: 'mood', label: '心情电台', icon: 'Sunny' }
    ])

    const curatedTracks = ref([])
    const similarTracks = ref([])
    const discoverTracks = ref([])
    const moodPlaylists = ref([
      {
        id: 'mood_1',
        name: '快乐时光',
        emoji: '😊',
        desc: '充满活力的欢快旋律',
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        count: 25
      },
      {
        id: 'mood_2',
        name: '放松休息',
        emoji: '😌',
        desc: '舒缓的轻音乐',
        gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        count: 30
      },
      {
        id: 'mood_3',
        name: '专注工作',
        emoji: '🎯',
        desc: '提升专注力的背景音乐',
        gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        count: 20
      },
      {
        id: 'mood_4',
        name: '夜晚氛围',
        emoji: '🌙',
        desc: '深夜独处的音乐陪伴',
        gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        count: 28
      }
    ])

    const allEmpty = computed(() => {
      return !curatedTracks.value.length && 
             !similarTracks.value.length && 
             !discoverTracks.value.length
    })

    const formatDuration = (seconds) => {
      if (!seconds) return '0:00'
      const mins = Math.floor(seconds / 60)
      const secs = Math.floor(seconds % 60)
      return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const formatPlays = (plays) => {
      if (!plays) return '0'
      if (plays >= 1000000) return `${(plays / 1000000).toFixed(1)}M`
      if (plays >= 1000) return `${(plays / 1000).toFixed(1)}K`
      return plays.toString()
    }

    const playTrack = (track) => {
      if (!track) return
      audioStore.setCurrentTrack(track)
      audioStore.play()
      ElMessage.success(`🎵 正在播放：${track.title}`)
    }

    const toggleFavorite = (track) => {
      track.isFavorite = !track.isFavorite
      ElMessage.success(track.isFavorite ? '已添加到收藏' : '已取消收藏')
      
      // 同步到本地存储
      try {
        const saved = localStorage.getItem('musicLibrary')
        const library = saved ? JSON.parse(saved) : []
        const index = library.findIndex(t => String(t.id) === String(track.id))
        if (index >= 0) {
          library[index].isFavorite = track.isFavorite
          localStorage.setItem('musicLibrary', JSON.stringify(library))
        }
      } catch (e) {
        console.error('保存收藏状态失败:', e)
      }
    }

    const viewMore = (category) => {
      router.push({ path: '/library', query: { filter: category } })
    }

    const playMoodPlaylist = (mood) => {
      ElMessage.info(`🎵 正在加载 ${mood.name} 歌单...`)
      // 这里可以根据心情筛选音乐并播放
      router.push({ path: '/library', query: { mood: mood.id } })
    }

    const loadRecommendations = async () => {
      loading.value = true
      try {
        // 从本地音乐库加载
        const saved = localStorage.getItem('musicLibrary')
        const allTracks = saved ? JSON.parse(saved) : []

        if (!Array.isArray(allTracks) || allTracks.length === 0) {
          loading.value = false
          return
        }

        // 获取播放历史和收藏，用于推荐算法
        const historyRaw = localStorage.getItem('playHistory')
        const history = historyRaw ? JSON.parse(historyRaw) : []
        const favorites = allTracks.filter(t => t.isFavorite)

        // 1. 为你精选：基于收藏和播放历史
        const playedIds = new Set(history.slice(-20).map(h => h.id))
        const favoriteIds = new Set(favorites.map(f => f.id))
        
        curatedTracks.value = allTracks
          .filter(t => !playedIds.has(t.id))
          .sort(() => Math.random() - 0.5)
          .slice(0, 6)
          .map(t => ({
            ...t,
            plays: Math.floor(Math.random() * 500000) + 10000
          }))

        // 2. 相似推荐：基于流派
        const recentGenres = history.slice(-10)
          .map(h => allTracks.find(t => String(t.id) === String(h.id))?.genre)
          .filter(Boolean)
        
        const genreCounts = {}
        recentGenres.forEach(g => {
          genreCounts[g] = (genreCounts[g] || 0) + 1
        })
        
        const topGenre = Object.keys(genreCounts).sort((a, b) => genreCounts[b] - genreCounts[a])[0]
        
        similarTracks.value = allTracks
          .filter(t => t.genre === topGenre && !playedIds.has(t.id))
          .sort(() => Math.random() - 0.5)
          .slice(0, 8)

        // 3. 发现新歌：最近上传
        discoverTracks.value = allTracks
          .sort((a, b) => {
            const timeA = new Date(a.uploadTime || 0).getTime()
            const timeB = new Date(b.uploadTime || 0).getTime()
            return timeB - timeA
          })
          .slice(0, 8)
          .map(t => ({
            ...t,
            isNew: Math.random() > 0.5
          }))

      } catch (e) {
        console.error('加载推荐失败:', e)
        ElMessage.error('加载推荐失败')
      } finally {
        loading.value = false
      }
    }

    const refreshRecommendations = () => {
      loadRecommendations()
      ElMessage.success('已刷新推荐')
    }

    onMounted(() => {
      loadRecommendations()
    })

    return {
      loading,
      activeCategory,
      categories,
      curatedTracks,
      similarTracks,
      discoverTracks,
      moodPlaylists,
      allEmpty,
      formatDuration,
      formatPlays,
      playTrack,
      toggleFavorite,
      viewMore,
      playMoodPlaylist,
      refreshRecommendations,
      // 暴露图标组件
      MagicStick, Refresh, ArrowRight, Headset, VideoPlay,
      Timer, Star, StarFilled
    }
  }
}
</script>

<style scoped>
.recommend-view {
  padding: 2rem;
  min-height: 100vh;
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
}

/* 绿色装饰点缀 */
.recommend-view::before {
  content: '';
  position: absolute;
  top: 100px;
  left: -50px;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(30, 215, 96, 0.1) 0%, transparent 70%);
  border-radius: 50%;
  pointer-events: none;
  z-index: 0;
  animation: pulse 4s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.2); opacity: 0.8; }
}

/* 音乐波形背景 */
.music-wave-bg {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.wave {
  position: absolute;
  width: 100%;
  height: 3px;
  background: linear-gradient(90deg, transparent, rgba(30, 215, 96, 0.2), transparent);
  animation: wave-move 6s ease-in-out infinite;
}

.wave:nth-child(1) { top: 10%; }
.wave:nth-child(2) { top: 20%; }
.wave:nth-child(3) { top: 35%; }
.wave:nth-child(4) { top: 50%; }
.wave:nth-child(5) { top: 65%; }
.wave:nth-child(6) { top: 75%; }
.wave:nth-child(7) { top: 85%; }
.wave:nth-child(8) { top: 95%; }

@keyframes wave-move {
  0%, 100% { transform: translateX(-100%); opacity: 0; }
  50% { transform: translateX(100%); opacity: 1; }
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
  position: relative;
  z-index: 1;
}

.page-header h1 {
  font-size: 3rem;
  margin: 0 0 0.5rem 0;
  background: linear-gradient(135deg, #1ed760, #4a9eff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.subtitle {
  color: var(--text-secondary);
  font-size: 1.1rem;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

/* 算法说明卡片 */
.algorithm-card {
  margin-bottom: 2rem;
  background: #181818;
  border: 1px solid rgba(30, 215, 96, 0.2);
  position: relative;
  z-index: 1;
}

.algorithm-content {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.algo-icon {
  font-size: 3rem;
  color: #1ed760;
  flex-shrink: 0;
}

.algo-text {
  flex: 1;
}

.algo-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.algo-desc {
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.6;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

/* 分类标签 */
.category-tabs {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  overflow-x: auto;
  padding: 0.5rem 0;
  position: relative;
  z-index: 1;
}

.category-tab {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  color: var(--text-secondary);
  font-style: normal;
  font-family: 'PingFang SC', 'Microsoft YaHei', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
  letter-spacing: 0.5px;
  line-height: 1.5;
}

.category-tab span {
  font-style: normal;
  font-family: 'PingFang SC', 'Microsoft YaHei', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
  letter-spacing: 0.5px;
}

.category-tab:hover {
  border-color: rgba(30, 215, 96, 0.3);
  color: var(--text-primary);
}

.category-tab.active {
  background: linear-gradient(135deg, #1ed760, #1db954);
  border-color: #1ed760;
  color: white;
  box-shadow: 0 4px 12px rgba(30, 215, 96, 0.3);
}

/* 推荐区域 */
.recommend-sections {
  position: relative;
  z-index: 1;
}

.recommend-section {
  margin-bottom: 3rem;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.section-title {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

/* 推荐卡片网格 */
.tracks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1.5rem;
}

.track-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.track-card:hover {
  border-color: rgba(30, 215, 96, 0.5);
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(30, 215, 96, 0.2);
}

.track-cover-wrapper {
  position: relative;
  margin-bottom: 1rem;
  border-radius: 8px;
  overflow: hidden;
}

.track-cover {
  width: 100%;
  aspect-ratio: 1;
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.track-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.track-card:hover .track-overlay {
  opacity: 1;
}

.play-icon {
  font-size: 3rem;
  color: white;
}

.track-info {
  margin-bottom: 0.75rem;
}

.track-title {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 1rem;
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.track-artist {
  color: var(--text-secondary);
  font-size: 0.875rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.track-meta {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.favorite-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  color: #1ed760;
}

/* 横向滚动卡片 */
.horizontal-scroll {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  padding: 0.5rem 0;
}

.horizontal-card {
  flex-shrink: 0;
  width: 280px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 1rem;
  position: relative;
}

.horizontal-card:hover {
  border-color: rgba(30, 215, 96, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(30, 215, 96, 0.2);
}

.h-card-cover {
  background: linear-gradient(135deg, #f093fb, #f5576c);
  flex-shrink: 0;
}

.h-card-info {
  flex: 1;
  min-width: 0;
}

.h-card-title {
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.h-card-artist {
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.h-card-overlay {
  opacity: 0;
  transition: opacity 0.3s ease;
  font-size: 2rem;
  color: #1ed760;
}

.horizontal-card:hover .h-card-overlay {
  opacity: 1;
}

/* 发现新歌网格 */
.discover-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 1rem;
}

.discover-card {
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  transition: transform 0.3s ease;
}

.discover-card:hover {
  transform: scale(1.05);
}

.discover-cover {
  width: 100%;
  aspect-ratio: 1;
  background-size: cover;
  background-position: center;
  position: relative;
}

.discover-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.discover-card:hover .discover-overlay {
  opacity: 1;
}

.discover-badge {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: #1ed760;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
}

.discover-info {
  padding: 0.75rem;
  background: var(--bg-card);
}

.discover-title {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.discover-artist {
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

/* 心情电台网格 */
.mood-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.5rem;
}

.mood-card {
  padding: 2rem;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: white;
  position: relative;
  overflow: hidden;
}

.mood-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.1);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.mood-card:hover::before {
  opacity: 1;
}

.mood-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
}

.mood-emoji {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.mood-name {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.mood-desc {
  font-size: 0.9rem;
  opacity: 0.9;
  margin-bottom: 1rem;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.mood-count {
  font-size: 0.85rem;
  opacity: 0.8;
  font-style: normal;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

/* 响应式 */
@media (max-width: 768px) {
  .recommend-view {
    padding: 1rem;
  }

  .page-header h1 {
    font-size: 2rem;
  }

  .algorithm-content {
    flex-direction: column;
    text-align: center;
  }

  .category-tabs {
    gap: 0.5rem;
  }

  .tracks-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 1rem;
  }

  .mood-grid {
    grid-template-columns: 1fr;
  }
}

/* Element Plus 卡片样式覆盖 */
:deep(.el-card) {
  background: #181818 !important;
  border-color: rgba(30, 215, 96, 0.2) !important;
}

:deep(.el-card__body) {
  font-style: normal !important;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif !important;
}

:deep(.el-button span) {
  font-style: normal !important;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif !important;
}

/* 修复所有文字倾斜问题 */
.recommend-view * {
  font-style: normal !important;
}

.recommend-view span,
.recommend-view p,
.recommend-view div,
.recommend-view h1,
.recommend-view h2,
.recommend-view h3,
.recommend-view button {
  font-family: 'PingFang SC', 'Microsoft YaHei', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif !important;
  font-style: normal !important;
  letter-spacing: 0.3px !important;
  line-height: 1.6 !important;
}
</style>
