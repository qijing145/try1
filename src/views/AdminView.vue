<template>
  <div class="admin-view">
    <div class="page-header">
      <h1>系统管理</h1>
      <p class="subtitle">查看系统状态与进行基础维护</p>
    </div>

    <div class="grid">
      <el-card class="card">
        <template #header>
          <div class="card-header">
            <el-icon><DataAnalysis /></el-icon>
            <span>系统统计</span>
          </div>
        </template>
        <div class="stats">
          <div class="stat">
            <div class="label">CPU</div>
            <div class="value">{{ systemStats.cpuUsage }}%</div>
          </div>
          <div class="stat">
            <div class="label">内存</div>
            <div class="value">{{ systemStats.memoryUsage }}%</div>
          </div>
          <div class="stat">
            <div class="label">磁盘</div>
            <div class="value">{{ systemStats.diskUsage }}%</div>
          </div>
          <div class="stat">
            <div class="label">网络</div>
            <div class="value">{{ systemStats.networkUsage }}%</div>
          </div>
        </div>
      </el-card>

      <el-card class="card">
        <template #header>
          <div class="card-header">
            <el-icon><Tools /></el-icon>
            <span>维护工具</span>
          </div>
        </template>
        <div class="tools">
          <el-button @click="clearCache" :loading="working">清理缓存</el-button>
          <el-button @click="backup" :loading="working">备份数据</el-button>
          <el-button type="danger" @click="restart" :loading="working">重启服务</el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { DataAnalysis, Tools } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

export default {
  name: 'AdminView',
  components: { DataAnalysis, Tools },
  setup() {
    const working = ref(false)
    const systemStats = ref({ cpuUsage: 12, memoryUsage: 45, diskUsage: 37, networkUsage: 5 })

    const load = () => {
      // 这里可接入后端 API，目前展示示例数据
    }

    const clearCache = async () => {
      working.value = true
      await new Promise(r => setTimeout(r, 600))
      working.value = false
      ElMessage.success('缓存已清理')
    }
    
    const backup = async () => {
      working.value = true
      await new Promise(r => setTimeout(r, 800))
      working.value = false
      ElMessage.success('数据已备份')
    }
    
    const restart = async () => {
      working.value = true
      await new Promise(r => setTimeout(r, 1200))
      working.value = false
      ElMessage.success('服务已重启')
    }

    onMounted(load)
    
    return { 
      working, 
      systemStats, 
      clearCache, 
      backup, 
      restart
    }
  }
}
</script>

<style scoped>
.admin-view { 
  padding: 1.5rem; 
  background: #121212;
  min-height: 100vh;
}

.page-header { 
  text-align: center; 
  margin-bottom: 2rem; 
}

.page-header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #4a9eff 0%, #1ed760 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 0.5rem;
  letter-spacing: -.02em;
}

.subtitle { 
  color: #b3b3b3; 
  font-size: 1rem;
}

.grid { 
  display: grid; 
  grid-template-columns: 1fr; 
  gap: 1.5rem; 
}

.card-header { 
  display: flex; 
  align-items: center; 
  gap: .75rem;
  font-size: 1.1rem;
  font-weight: 600;
}

.stats { 
  display: grid; 
  grid-template-columns: repeat(4, 1fr); 
  gap: 1.5rem; 
}

.stat { 
  background: #181818; 
  border: none;
  border-radius: 8px; 
  padding: 1.5rem; 
  text-align: center; 
  transition: background 0.2s ease;
  cursor: pointer;
}

.stat:hover {
  background: #282828;
}

.stat .label { 
  color: #b3b3b3; 
  margin-bottom: .5rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .1em;
}

.stat .value { 
  font-size: 2.5rem; 
  color: #ffffff;
  font-weight: 900;
}

.tools { 
  display: flex; 
  gap: 1rem; 
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .stats { grid-template-columns: 1fr 1fr; }
}
</style>

