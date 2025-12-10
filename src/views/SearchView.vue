<template>
  <div class="search-view">
    <h1>搜索：{{ query }}</h1>
    <div class="filters">
      <el-select v-model="genre" placeholder="风格" class="w120">
        <el-option label="全部" value="" />
        <el-option label="电子" value="electronic" />
        <el-option label="流行" value="pop" />
        <el-option label="摇滚" value="rock" />
        <el-option label="古典" value="classical" />
      </el-select>
      <el-select v-model="durationRange" placeholder="时长" class="w120">
        <el-option label="不限" value="all" />
        <el-option label="< 3 分钟" value="lt3" />
        <el-option label="3-5 分钟" value="3to5" />
        <el-option label="> 5 分钟" value="gt5" />
      </el-select>
      <el-select v-model="sortBy" placeholder="排序" class="w140">
        <el-option label="相关度" value="relevance" />
        <el-option label="时长↑" value="durationAsc" />
        <el-option label="时长↓" value="durationDesc" />
        <el-option label="标题A-Z" value="titleAsc" />
      </el-select>
      <el-button @click="applyFilters">筛选</el-button>
      <el-button text @click="shareSearch">分享</el-button>
    </div>
    <!-- 快速筛选标签 -->
    <div class="quick-tags">
      <div class="tag-group">
        <span class="group-title">风格：</span>
        <button class="chip" :class="{active: genre===''}" @click="genre=''">全部</button>
        <button class="chip" :class="{active: genre==='electronic'}" @click="genre='electronic'">电子</button>
        <button class="chip" :class="{active: genre==='pop'}" @click="genre='pop'">流行</button>
        <button class="chip" :class="{active: genre==='rock'}" @click="genre='rock'">摇滚</button>
        <button class="chip" :class="{active: genre==='classical'}" @click="genre='classical'">古典</button>
      </div>
      <div class="tag-group">
        <span class="group-title">时长：</span>
        <button class="chip" :class="{active: durationRange==='all'}" @click="durationRange='all'">不限</button>
        <button class="chip" :class="{active: durationRange==='lt3'}" @click="durationRange='lt3'">短(<3m)</button>
        <button class="chip" :class="{active: durationRange==='3to5'}" @click="durationRange='3to5'">中(3-5m)</button>
        <button class="chip" :class="{active: durationRange==='gt5'}" @click="durationRange='gt5'">长(>5m)</button>
      </div>
    </div>
    <el-skeleton v-if="loading" :rows="5" animated class="skeleton" />
    <div class="results" v-else-if="results.length">
      <div 
        class="result-item"
        v-for="track in results"
        :key="track.id"
        @click="playTrack(track)"
      >
        <img :src="track.cover || defaultCover" alt="cover" class="cover" loading="lazy" decoding="async" @error="e=>e.target.src=defaultCover" />
        <div class="meta">
          <div class="title">{{ track.title }}</div>
          <div class="artist">{{ track.artist }}</div>
        </div>
        <div class="duration">{{ formatDuration(track.duration) }}</div>
      </div>
    </div>
    <div class="empty" v-else>
      <div>未找到匹配的音乐，试试这些推荐：</div>
      <div class="suggestions">
        <div class="sugg-card" v-for="t in suggestions" :key="t.id" @click="playTrack(t)">
          <img :src="t.cover || defaultCover" class="sugg-cover" loading="lazy" decoding="async" @error="e=>e.target.src=defaultCover" />
          <div class="sugg-title">{{ t.title }}</div>
          <div class="sugg-artist">{{ t.artist }}</div>
        </div>
      </div>
    </div>
  </div>
  
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAudioStore } from '@/store'

export default {
  name: 'SearchView',
  props: { query: { type: String, default: '' } },
  setup(props) {
    const router = useRouter()
    const audioStore = useAudioStore()
    const musicList = ref([])
    const loading = ref(true)
    const appliedAt = ref(0)
    const genre = ref('')
    const durationRange = ref('all')
    const sortBy = ref('relevance')
    const defaultCover = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIHZpZXdCb3g9IjAgMCA5NiA5NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2IiByeD0iMTIiIGZpbGw9IiMxQTFGMyIvPgo8cGF0aCBkPSJNMjQgNjRDMjQgNTAuNzQ2NiAzNC43NDY2IDQwIDQ4IDQwQzYxLjI1MzQgNDAgNzIgNTAuNzQ2NiA3MiA2NEM3MiA3Ny4yNTM0IDYxLjI1MzQgODggNDggODhDMzQuNzQ2NiA4OCAyNCA3Ny4yNTM0IDI0IDY0WiIgZmlsbD0iI0Q5RDlEOSIvPgo8Y2lyY2xlIGN4PSI2NCIgY3k9IjQyIiByPSIxMCIgZmlsbD0iIzk5OTk5OSIvPgo8L3N2Zz4='

    const loadMusic = () => {
      loading.value = true
      try {
        const saved = localStorage.getItem('musicLibrary')
        musicList.value = saved ? JSON.parse(saved) : []
      } catch (e) {
        musicList.value = []
      }
      if (!Array.isArray(musicList.value) || musicList.value.length === 0) {
        const now = Date.now()
        const demo = [
          { id: now + 1, title: 'Neon Dreams', artist: 'Cyberpunk Orchestra', duration: 245, cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop', genre: 'electronic', isFavorite: true, uploadTime: new Date(now - 86400000 * 1), src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
          { id: now + 2, title: 'Starlight', artist: 'Dream Catchers', duration: 234, cover: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=400&h=400&fit=crop', genre: 'pop', isFavorite: false, uploadTime: new Date(now - 86400000 * 2), src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
          { id: now + 3, title: 'Electric Pulse', artist: 'Vapor Collective', duration: 267, cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=400&fit=crop', genre: 'electronic', isFavorite: true, uploadTime: new Date(now - 86400000 * 3), src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' }
        ]
        try { localStorage.setItem('musicLibrary', JSON.stringify(demo)) } catch {}
        musicList.value = demo
      }
      loading.value = false
    }

    const results = computed(() => {
      const q = (props.query || '').trim().toLowerCase()
      if (!q) return []
      let list = musicList.value.filter(t =>
        (t.title || '').toLowerCase().includes(q) ||
        (t.artist || '').toLowerCase().includes(q) ||
        (t.album || '').toLowerCase().includes(q) ||
        (t.genre || '').toLowerCase().includes(q)
      )
      if (genre.value) list = list.filter(t => (t.genre || '').toLowerCase() === genre.value)
      if (durationRange.value !== 'all') {
        const dur = (x) => Number(x?.duration) || 0
        if (durationRange.value === 'lt3') list = list.filter(t => dur(t) < 180)
        if (durationRange.value === '3to5') list = list.filter(t => dur(t) >= 180 && dur(t) <= 300)
        if (durationRange.value === 'gt5') list = list.filter(t => dur(t) > 300)
      }
      switch (sortBy.value) {
        case 'durationAsc': list.sort((a,b) => (a.duration||0)-(b.duration||0)); break
        case 'durationDesc': list.sort((a,b) => (b.duration||0)-(a.duration||0)); break
        case 'titleAsc': list.sort((a,b) => (a.title||'').localeCompare(b.title||'')); break
        default: break
      }
      return list
    })

    const suggestions = computed(() => {
      // 从库中选取不同风格的前几首作为推荐
      const arr = [...musicList.value]
      const seen = new Set()
      const out = []
      for (const t of arr) {
        const key = String(t.id)
        if (!seen.has(key)) { out.push(t); seen.add(key) }
        if (out.length >= 6) break
      }
      return out
    })

    const playTrack = (track) => {
      audioStore.playlist = [...results.value]
      const index = results.value.findIndex(t => t.id === track.id)
      audioStore.setCurrentIndex(index >= 0 ? index : 0)
      audioStore.play()
      if (track?.id != null) router.push({ name: 'audio-detail', params: { id: track.id } })
    }

    const formatDuration = (seconds) => {
      const s = Number(seconds) || 0
      const mins = Math.floor(s / 60)
      const secs = Math.floor(s % 60)
      return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    onMounted(loadMusic)
    watch(() => props.query, loadMusic)

    const applyFilters = () => {
      // 计算属性已响应式生效，这里仅记录一次触发时间（可扩展埋点/统计）
      appliedAt.value = Date.now()
    }

    const shareSearch = async () => {
      const url = new URL(window.location.href)
      const params = url.searchParams
      params.set('q', props.query || '')
      if (genre.value) params.set('g', genre.value); else params.delete('g')
      if (durationRange.value && durationRange.value !== 'all') params.set('d', durationRange.value); else params.delete('d')
      if (sortBy.value && sortBy.value !== 'relevance') params.set('s', sortBy.value); else params.delete('s')
      url.search = params.toString()
      const shareData = { title: '搜索结果', text: `搜索：${props.query || ''}`, url: url.toString() }
      try {
        if (navigator.share) await navigator.share(shareData)
        else await navigator.clipboard.writeText(url.toString())
      } catch (e) { /* ignore */ }
    }

    return { results, playTrack, formatDuration, defaultCover, genre, durationRange, sortBy, applyFilters, shareSearch, appliedAt, loading, suggestions }
  }
}
</script>

<style scoped>
.search-view {
  padding: 1.5rem;
  background: #121212;
  min-height: 100vh;
}

.search-view h1 {
  background: linear-gradient(135deg, #4a9eff 0%, #1ed760 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-size: 2.5rem;
  font-weight: 700;
  letter-spacing: -.02em;
  margin-bottom: 1.5rem;
}

.filters {
  margin-bottom: 1.5rem;
}

.quick-tags { 
  display: flex; 
  flex-direction: column; 
  gap: .75rem; 
  margin: 1rem 0 1.5rem; 
}

.tag-group { 
  display: flex; 
  align-items: center; 
  gap: .5rem; 
  flex-wrap: wrap; 
}

.group-title { 
  color: #b3b3b3; 
  font-size: .75rem; 
  text-transform: uppercase;
  letter-spacing: .1em;
  font-weight: 600;
}

.chip { 
  background: #181818; 
  border: none;
  color: #ffffff; 
  padding: .5rem 1rem; 
  border-radius: 20px; 
  cursor: pointer; 
  transition: background 0.2s;
  font-size: .875rem;
}

.chip:hover {
  background: #282828;
}

.chip.active { 
  background: linear-gradient(135deg, #4a9eff 0%, #1ed760 100%);
  color: #ffffff;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(74, 158, 255, 0.3);
}
.skeleton { margin-top: .75rem; }
.results {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 900px;
}
.result-item {
  display: grid;
  grid-template-columns: 56px 1fr 80px;
  gap: 1rem;
  align-items: center;
  background: var(--panel-bg);
  border: 1px solid var(--panel-border);
  border-radius: 10px;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
}
.result-item:hover { border-color: var(--primary); box-shadow: 0 12px 28px rgba(155,140,255,.22); }
.cover {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  object-fit: cover;
}
.meta .title { color: var(--text-strong); font-weight: 700; }
.meta .artist { color: var(--text-muted); font-size: 0.9rem; }
.duration { color: var(--text-primary); text-align: right; }
.empty { color: var(--text-primary); padding: 1rem 0; }
.suggestions { display: grid; grid-template-columns: repeat(6, 1fr); gap: .75rem; max-width: 900px; }
.sugg-card { background: rgba(26,31,58,0.85); border: 1px solid rgba(1,205,254,0.25); border-radius: 10px; padding: .5rem; cursor: pointer; }
.sugg-card:hover { border-color: var(--primary); box-shadow: 0 12px 28px rgba(155,140,255,.22); }
.sugg-cover { width: 100%; aspect-ratio: 1/1; object-fit: cover; border-radius: 8px; display: block; }
.sugg-title { color: var(--text-strong); font-weight: 700; margin-top: .25rem; }
.sugg-artist { color: var(--text-muted); font-size: .9rem; }
@media (max-width: 768px) { .suggestions { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 480px) { .suggestions { grid-template-columns: repeat(2, 1fr); } }
</style>





