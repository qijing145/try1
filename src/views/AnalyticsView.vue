<template>
  <div class="analytics-view">
    <h1>数据分析</h1>
    <div class="stats" v-if="stats">
      <el-card class="stat-card">
        <div class="stat-item"><span>曲目总数</span><strong>{{ stats.totalTracks }}</strong></div>
        <div class="stat-item"><span>收藏曲目</span><strong>{{ stats.favorites }}</strong></div>
        <div class="stat-item"><span>累计播放</span><strong>{{ stats.totalPlays }}</strong></div>
      </el-card>
    </div>
    <div v-else>加载中...</div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import api from '@/api'

export default {
  name: 'AnalyticsView',
  setup() {
    const stats = ref(null)
    const load = async () => {
      try {
        if (api.engagement) {
          stats.value = await api.engagement.getStats()
        } else {
          stats.value = { totalTracks: 0, favorites: 0, totalPlays: 0 }
        }
      } catch {
        stats.value = { totalTracks: 0, favorites: 0, totalPlays: 0 }
      }
    }
    onMounted(load)
    return { stats }
  }
}
</script>

<style scoped>
.analytics-view {
  padding: 1.5rem;
  background: #121212;
  min-height: 100vh;
  text-align: center;
}
.stats { max-width: 600px; margin: 1rem auto; }
.stat-card { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
.stat-item { padding: 1rem; background: var(--panel-bg); border: 1px solid var(--panel-border); border-radius: 12px; box-shadow: var(--shadow-strong); }
.stat-item span { display:block; color: var(--text-muted); margin-bottom: .25rem; }
.stat-item strong { font-size: 1.5rem; color: var(--text-strong); }
</style>

