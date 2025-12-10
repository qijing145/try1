<template>
  <div class="charts-view">
    <div class="header">
      <h1>排行榜与电台</h1>
      <div class="controls">
        <el-select v-model="type" size="small" style="width:160px">
          <el-option label="播放热度" value="plays" />
          <el-option label="点赞最多" value="likes" />
          <el-option label="收藏优先" value="favorites" />
        </el-select>
        <el-button size="small" type="primary" @click="load">刷新</el-button>
        <el-button size="small" type="success" @click="startRadio">开始电台</el-button>
      </div>
    </div>
    <el-card>
      <el-table :data="rows" style="width:100%">
        <el-table-column type="index" width="60" />
        <el-table-column label="封面" width="80">
          <template #default="{ row }">
            <el-avatar :src="row.track.cover" shape="square" size="small" />
          </template>
        </el-table-column>
        <el-table-column label="标题" prop="track.title" />
        <el-table-column label="艺术家" prop="track.artist" width="160" />
        <el-table-column label="播放数" prop="plays" width="100" />
        <el-table-column label="点赞" prop="likes" width="100" />
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button size="small" @click="playNow(row.track)">播放</el-button>
            <el-button size="small" @click="goDetail(row.track)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAudioStore, useEngagementStore } from '@/store'

export default {
  name: 'ChartsView',
  setup() {
    const router = useRouter()
    const audioStore = useAudioStore()
    const eng = useEngagementStore()
    const type = ref('plays')
    const rows = ref([])

    const load = async () => {
      rows.value = await eng.getRankings({ type: type.value, limit: 50 })
    }

    const startRadio = async () => {
      const list = await eng.getRadio({ limit: 50 })
      if (list && list.length) {
        audioStore.playlist = [...list]
        audioStore.setCurrentIndex(0)
        audioStore.play()
      }
    }

    const playNow = (track) => {
      audioStore.playlist = [track]
      audioStore.setCurrentIndex(0)
      audioStore.play()
    }

    const goDetail = (track) => {
      router.push({ name: 'audio-detail', params: { id: track.id } })
    }

    onMounted(load)
    
    return { type, rows, load, startRadio, playNow, goDetail }
  }
}
</script>

<style scoped>
.charts-view { padding: 1.5rem; background: #121212; min-height: 100vh; }
.header { display:flex; align-items:center; justify-content: space-between; margin-bottom: 1rem; }
.controls { display:flex; gap:.5rem; align-items:center }
</style>


