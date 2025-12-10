<template>
  <div class="history-view">
    <h1>播放历史</h1>
    <div v-if="items.length" class="list">
      <el-timeline>
        <el-timeline-item v-for="it in items" :key="it._id" :timestamp="formatTime(it.timestamp)">
          <div class="row" @click="play(it.track)">
            <img :src="it.track?.cover || defaultCover" class="cover" />
            <div class="meta">
              <div class="title">{{ it.track?.title || '未知曲目' }}</div>
              <div class="artist">{{ it.track?.artist || '' }}</div>
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>
    </div>
    <div v-else class="empty">暂无历史记录</div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import api from '@/api'
import { useAudioStore } from '@/store'

export default {
  name: 'HistoryView',
  setup() {
    const audioStore = useAudioStore()
    const items = ref([])
    const defaultCover = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIHZpZXdCb3g9IjAgMCA5NiA5NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIHJ4PSIxMiIgZmlsbD0iIzFBMUYzIi8+PHBhdGggZD0iTTI0IDY0QzI0IDUwLjc0NjYgMzQuNzQ2NiA0MCA0OCA0MEM2MS4yNTM0IDQwIDcyIDUwLjc0NjYgNzIgNjRDNzIgNzcuMjUzNCA2MS4yNTM0IDg4IDQ4IDg4QzM0Ljc0NjYgODggMjQgNzcuMjUzNCAyNCA2NFoiIGZpbGw9IiNEOUQ5RDkiLz48Y2lyY2xlIGN4PSI2NCIgY3k9IjQyIiByPSIxMCIgZmlsbD0iIzk5OTk5OSIvPjwvc3ZnPg=='

    const load = async () => {
      try {
        const history = api.engagement ? await api.engagement.getHistory(100) : []
        const library = JSON.parse(localStorage.getItem('musicLibrary') || '[]')
        items.value = history.map(h => ({
          _id: `${h.trackId}-${h.timestamp}`,
          track: library.find(t => String(t.id) === String(h.trackId)) || null,
          timestamp: h.timestamp
        }))
      } catch {
        items.value = []
      }
    }

    const play = (track) => {
      if (!track) return
      audioStore.setCurrentTrack(track)
      audioStore.play()
    }

    const formatTime = (ts) => new Date(ts).toLocaleString()

    onMounted(load)
    return { items, play, formatTime, defaultCover }
  }
}
</script>

<style scoped>
.history-view { padding: 1.5rem; background: #121212; min-height: 100vh; max-width: 900px; margin: 0 auto; }
.row { display:flex; align-items:center; gap:1rem; cursor:pointer; }
.cover { width:48px; height:48px; border-radius:8px; object-fit:cover; }
.meta .title { font-weight:700; color: var(--text-strong); }
.meta .artist { color: var(--text-muted); font-size:.9rem; }
.empty { color: var(--text-primary); padding: 2rem; text-align:center; }
</style>

