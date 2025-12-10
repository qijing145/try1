<template>
  <div class="settings-view">
    <div class="page-header">
      <h1>设置</h1>
      <p class="subtitle">个性化你的使用体验</p>
    </div>

    <el-card class="card">
      <template #header>
        <div class="card-header">
          <el-icon><Setting /></el-icon>
          <span>偏好设置</span>
        </div>
      </template>

      <div class="form-grid">
        <div class="form-item">
          <label>语言</label>
          <el-select v-model="language" @change="saveLanguage">
            <el-option label="简体中文" value="zh-CN" />
            <el-option label="English" value="en-US" />
          </el-select>
        </div>

        <div class="form-item">
          <label>音质</label>
          <el-select v-model="audioQuality">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="无损" value="lossless" />
          </el-select>
        </div>

        <div class="form-item">
          <label>自动播放</label>
          <el-switch v-model="autoPlay" />
        </div>

        <div class="form-item">
          <label>通知</label>
          <el-switch v-model="enableNotifications" />
        </div>
      </div>

      <div class="actions">
        <el-button type="primary" @click="saveAll">保存设置</el-button>
      </div>
    </el-card>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { Setting } from '@element-plus/icons-vue'

export default {
  name: 'SettingsView',
  components: { Setting },
  setup() {
    const language = ref('zh-CN')
    const audioQuality = ref('high')
    const autoPlay = ref(false)
    const enableNotifications = ref(true)

    const load = () => {
      try {
        language.value = localStorage.getItem('language') || 'zh-CN'
      } catch (e) {
        /* ignore storage errors */
      }
    }

    const saveLanguage = (v) => localStorage.setItem('language', v)
    const saveAll = () => {
      saveLanguage(language.value)
    }

    onMounted(() => { load() })
    return { language, audioQuality, autoPlay, enableNotifications, saveLanguage, saveAll }
  }
}
</script>

<style scoped>
.settings-view { 
  padding: 1.5rem; 
  background: #121212;
  min-height: 100vh;
  max-width: 1200px;
  margin: 0 auto;
}

.settings-view h1 {
  color: #ffffff;
  font-size: 2.5rem;
  font-weight: 700;
  letter-spacing: -.02em;
}

.page-header { 
  text-align: center; 
  margin-bottom: 2rem; 
}

.subtitle { 
  color: #b3b3b3; 
  font-size: 1rem;
}
.card-header { display: flex; align-items: center; gap: .5rem; }
.form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
.form-item { display: flex; flex-direction: column; gap: .5rem; }
.actions { margin-top: 1rem; text-align: right; }
</style>














