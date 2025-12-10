<template>
  <div class="creator-view">
    <!-- 音乐主题背景装饰 -->
    <div class="music-bg-decoration">
      <div class="wave-line" v-for="i in 3" :key="i" :style="{ animationDelay: `${i * 0.4}s` }"></div>
    </div>

    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h1>创作者中心</h1>
          <p class="subtitle">管理您的音乐作品</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" :icon="Upload" @click="showUploadDialog = true" size="large">
            上传新作品
          </el-button>
        </div>
      </div>
    </div>

    <!-- 数据统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
          <el-icon><Headset /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ myTracks.length }}</div>
          <div class="stat-label">我的作品</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
          <el-icon><Star /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ totalFavorites }}</div>
          <div class="stat-label">总收藏数</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)">
          <el-icon><VideoPlay /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ totalPlays }}</div>
          <div class="stat-label">总播放量</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)">
          <el-icon><TrendCharts /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ avgRating }}</div>
          <div class="stat-label">平均评分</div>
        </div>
      </div>
    </div>

    <!-- 作品列表 -->
    <el-card class="tracks-section">
      <template #header>
        <div class="section-header">
          <div>
            <h2>我的作品</h2>
            <p class="section-subtitle">共 {{ myTracks.length }} 首音乐</p>
          </div>
          <el-input
            v-model="searchQuery"
            placeholder="搜索作品..."
            class="search-input"
            clearable
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
      </template>

      <div class="tracks-list">
        <div 
          v-for="(track, index) in filteredTracks" 
          :key="track.id"
          class="track-item"
          @click="playTrack(track)"
        >
          <div class="track-index">{{ String(index + 1).padStart(2, '0') }}</div>
          
          <div class="track-cover">
            <img :src="track.cover || '/default-cover.jpg'" :alt="track.title" />
            <div class="play-overlay">
              <el-icon><VideoPlay /></el-icon>
            </div>
          </div>

          <div class="track-info">
            <div class="track-title">{{ track.title }}</div>
            <div class="track-meta">
              <span class="track-genre">{{ track.genre || '未分类' }}</span>
              <span class="track-duration">{{ formatTime(track.duration) }}</span>
            </div>
          </div>

          <div class="track-stats">
            <div class="stat-item-small">
              <el-icon><VideoPlay /></el-icon>
              <span>{{ track.plays || 0 }}</span>
            </div>
            <div class="stat-item-small">
              <el-icon><Star /></el-icon>
              <span>{{ track.favorites || 0 }}</span>
            </div>
          </div>

          <div class="track-actions">
            <el-button :icon="Edit" circle text @click.stop="editTrack(track)" />
            <el-button :icon="Delete" circle text @click.stop="deleteTrack(track)" />
          </div>
        </div>

        <div v-if="filteredTracks.length === 0" class="empty-state">
          <el-icon class="empty-icon"><DocumentDelete /></el-icon>
          <p class="empty-text">暂无作品</p>
          <el-button type="primary" :icon="Upload" @click="showUploadDialog = true">
            上传第一首作品
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 上传对话框 -->
    <el-dialog
      v-model="showUploadDialog"
      title="上传新作品"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="uploadForm" label-width="100px">
        <el-form-item label="音乐文件">
          <el-upload
            class="upload-area"
            drag
            :auto-upload="false"
            :on-change="handleFileChange"
            accept="audio/*"
            :limit="1"
          >
            <el-icon class="upload-icon"><UploadFilled /></el-icon>
            <div class="upload-text">点击或拖拽文件到此处上传</div>
            <div class="upload-hint">支持 mp3/wav/flac 格式</div>
          </el-upload>
        </el-form-item>

        <el-form-item label="歌曲名称">
          <el-input v-model="uploadForm.title" placeholder="请输入歌曲名称" />
        </el-form-item>

        <el-form-item label="艺术家">
          <el-input v-model="uploadForm.artist" placeholder="请输入艺术家名称" />
        </el-form-item>

        <el-form-item label="音乐风格">
          <el-select v-model="uploadForm.genre" placeholder="选择音乐风格" style="width: 100%">
            <el-option label="电子" value="electronic" />
            <el-option label="流行" value="pop" />
            <el-option label="摇滚" value="rock" />
            <el-option label="古典" value="classical" />
            <el-option label="爵士" value="jazz" />
            <el-option label="嘻哈" value="hiphop" />
          </el-select>
        </el-form-item>

        <el-form-item label="封面图片">
          <el-upload
            class="cover-uploader"
            :auto-upload="false"
            :show-file-list="false"
            :on-change="handleCoverChange"
            accept="image/*"
          >
            <img v-if="uploadForm.cover" :src="uploadForm.cover" class="cover-preview" />
            <div v-else class="cover-placeholder">
              <el-icon><Plus /></el-icon>
              <span>上传封面</span>
            </div>
          </el-upload>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showUploadDialog = false">取消</el-button>
        <el-button type="primary" @click="handleUpload" :loading="uploading">
          上传
        </el-button>
      </template>
    </el-dialog>

    <!-- 编辑对话框 -->
    <el-dialog
      v-model="showEditDialog"
      title="编辑作品"
      width="600px"
    >
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="歌曲名称">
          <el-input v-model="editForm.title" />
        </el-form-item>

        <el-form-item label="艺术家">
          <el-input v-model="editForm.artist" />
        </el-form-item>

        <el-form-item label="音乐风格">
          <el-select v-model="editForm.genre" style="width: 100%">
            <el-option label="电子" value="electronic" />
            <el-option label="流行" value="pop" />
            <el-option label="摇滚" value="rock" />
            <el-option label="古典" value="classical" />
            <el-option label="爵士" value="jazz" />
            <el-option label="嘻哈" value="hiphop" />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="handleEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore, useAudioStore } from '@/store'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Upload, Headset, Star, VideoPlay, TrendCharts, Search,
  Edit, Delete, DocumentDelete, UploadFilled, Plus
} from '@element-plus/icons-vue'

export default {
  name: 'CreatorView',
  components: {
    Upload, Headset, Star, VideoPlay, TrendCharts, Search,
    Edit, Delete, DocumentDelete, UploadFilled, Plus
  },
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const audioStore = useAudioStore()

    const searchQuery = ref('')
    const showUploadDialog = ref(false)
    const showEditDialog = ref(false)
    const uploading = ref(false)
    const myTracks = ref([])
    const currentEditTrack = ref(null)

    const uploadForm = ref({
      title: '',
      artist: '',
      genre: '',
      cover: '',
      file: null
    })

    const editForm = ref({
      title: '',
      artist: '',
      genre: ''
    })

    // 计算属性
    const filteredTracks = computed(() => {
      if (!searchQuery.value) return myTracks.value
      const query = searchQuery.value.toLowerCase()
      return myTracks.value.filter(track => 
        track.title.toLowerCase().includes(query) ||
        track.artist.toLowerCase().includes(query) ||
        (track.genre && track.genre.toLowerCase().includes(query))
      )
    })

    const totalFavorites = computed(() => {
      return myTracks.value.reduce((sum, track) => sum + (track.favorites || 0), 0)
    })

    const totalPlays = computed(() => {
      return myTracks.value.reduce((sum, track) => sum + (track.plays || 0), 0)
    })

    const avgRating = computed(() => {
      if (myTracks.value.length === 0) return '0.0'
      const total = myTracks.value.reduce((sum, track) => sum + (track.rating || 0), 0)
      return (total / myTracks.value.length).toFixed(1)
    })

    // 方法
    const loadMyTracks = () => {
      try {
        const library = JSON.parse(localStorage.getItem('musicLibrary') || '[]')
        const currentUser = userStore.userInfo?.username
        
        // 模拟：筛选当前用户上传的音乐
        myTracks.value = library.map((track, index) => ({
          ...track,
          plays: Math.floor(Math.random() * 1000),
          favorites: Math.floor(Math.random() * 100),
          rating: (Math.random() * 2 + 3).toFixed(1)
        }))
      } catch (e) {
        console.error('加载作品失败:', e)
      }
    }

    const formatTime = (seconds) => {
      if (!seconds || isNaN(seconds)) return '0:00'
      const mins = Math.floor(seconds / 60)
      const secs = Math.floor(seconds % 60)
      return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const playTrack = (track) => {
      audioStore.setCurrentTrack(track)
      audioStore.play()
      ElMessage.success(`正在播放：${track.title}`)
    }

    const handleFileChange = (file) => {
      uploadForm.value.file = file.raw
      if (!uploadForm.value.title) {
        uploadForm.value.title = file.name.replace(/\.[^/.]+$/, '')
      }
    }

    const handleCoverChange = async (file) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        uploadForm.value.cover = e.target.result
      }
      reader.readAsDataURL(file.raw)
    }

    const handleUpload = async () => {
      if (!uploadForm.value.file) {
        ElMessage.warning('请选择音频文件')
        return
      }
      if (!uploadForm.value.title) {
        ElMessage.warning('请输入歌曲名称')
        return
      }

      try {
        uploading.value = true
        
        // 创建音频对象获取时长
        const objectUrl = URL.createObjectURL(uploadForm.value.file)
        const audio = new Audio(objectUrl)
        
        await new Promise((resolve) => {
          audio.addEventListener('loadedmetadata', () => {
            const newTrack = {
              id: Date.now(),
              title: uploadForm.value.title,
              artist: uploadForm.value.artist || userStore.userInfo?.username || '未知',
              genre: uploadForm.value.genre || 'electronic',
              duration: Math.floor(audio.duration),
              cover: uploadForm.value.cover || '',
              src: objectUrl,
              uploadTime: new Date(),
              plays: 0,
              favorites: 0,
              rating: 0
            }

            // 保存到本地存储
            const library = JSON.parse(localStorage.getItem('musicLibrary') || '[]')
            library.push(newTrack)
            localStorage.setItem('musicLibrary', JSON.stringify(library))

            myTracks.value.push(newTrack)
            ElMessage.success('上传成功！')
            
            showUploadDialog.value = false
            uploadForm.value = { title: '', artist: '', genre: '', cover: '', file: null }
            
            resolve()
          })
        })
      } catch (e) {
        console.error('上传失败:', e)
        ElMessage.error('上传失败，请重试')
      } finally {
        uploading.value = false
      }
    }

    const editTrack = (track) => {
      currentEditTrack.value = track
      editForm.value = {
        title: track.title,
        artist: track.artist,
        genre: track.genre
      }
      showEditDialog.value = true
    }

    const handleEdit = () => {
      if (!currentEditTrack.value) return

      currentEditTrack.value.title = editForm.value.title
      currentEditTrack.value.artist = editForm.value.artist
      currentEditTrack.value.genre = editForm.value.genre

      // 更新本地存储
      const library = JSON.parse(localStorage.getItem('musicLibrary') || '[]')
      const index = library.findIndex(t => t.id === currentEditTrack.value.id)
      if (index >= 0) {
        library[index] = { ...library[index], ...editForm.value }
        localStorage.setItem('musicLibrary', JSON.stringify(library))
      }

      ElMessage.success('修改成功！')
      showEditDialog.value = false
    }

    const deleteTrack = async (track) => {
      try {
        await ElMessageBox.confirm('确定要删除这首作品吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })

        const library = JSON.parse(localStorage.getItem('musicLibrary') || '[]')
        const newLibrary = library.filter(t => t.id !== track.id)
        localStorage.setItem('musicLibrary', JSON.stringify(newLibrary))

        myTracks.value = myTracks.value.filter(t => t.id !== track.id)
        ElMessage.success('删除成功！')
      } catch (e) {
        // 用户取消
      }
    }

    onMounted(() => {
      loadMyTracks()
    })

    return {
      searchQuery,
      showUploadDialog,
      showEditDialog,
      uploading,
      myTracks,
      uploadForm,
      editForm,
      filteredTracks,
      totalFavorites,
      totalPlays,
      avgRating,
      formatTime,
      playTrack,
      handleFileChange,
      handleCoverChange,
      handleUpload,
      editTrack,
      handleEdit,
      deleteTrack
    }
  }
}
</script>

<style scoped>
.creator-view {
  padding: 2rem;
  min-height: 100vh;
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  background: #121212;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* 背景装饰 */
.music-bg-decoration {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.wave-line {
  position: absolute;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(30, 215, 96, 0.3), transparent);
  animation: wave-flow 8s ease-in-out infinite;
}

.wave-line:nth-child(1) { top: 20%; }
.wave-line:nth-child(2) { top: 50%; }
.wave-line:nth-child(3) { top: 80%; }

@keyframes wave-flow {
  0%, 100% { transform: translateX(-100%); opacity: 0; }
  50% { transform: translateX(100%); opacity: 1; }
}

/* 页面头部 */
.page-header {
  position: relative;
  z-index: 1;
  margin-bottom: 2.5rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left h1 {
  margin: 0 0 0.5rem 0;
  font-size: 2.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, #1ed760 0%, #1db954 50%, #17c64e 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.02em;
}

.subtitle {
  color: rgba(255, 255, 255, 0.6);
  font-size: 1rem;
  font-weight: 500;
  margin: 0;
}

/* 统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
  margin-bottom: 2.5rem;
  position: relative;
  z-index: 1;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.75rem;
  background: #181818;
  border: 1px solid rgba(30, 215, 96, 0.15);
  border-radius: 16px;
  transition: all 0.3s ease;
  backdrop-filter: blur(20px);
}

.stat-card:hover {
  background: #202020;
  border-color: rgba(30, 215, 96, 0.35);
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(30, 215, 96, 0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.75rem;
  color: white;
  flex-shrink: 0;
}

.stat-value {
  font-size: 2rem;
  font-weight: 800;
  color: #f5f5f5;
  line-height: 1.2;
}

.stat-label {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 0.25rem;
}

/* 作品列表卡片 */
.tracks-section {
  position: relative;
  z-index: 1;
  background: #181818;
  border: 1px solid rgba(30, 215, 96, 0.15);
  border-radius: 16px;
  backdrop-filter: blur(20px);
}

.tracks-section :deep(.el-card__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding: 1.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-header h2 {
  margin: 0 0 0.25rem 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #f5f5f5;
}

.section-subtitle {
  margin: 0;
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.6);
}

.search-input {
  width: 400px;
}

.search-input :deep(.el-input__inner) {
  background: rgba(40, 40, 40, 0.6);
  border-color: rgba(30, 215, 96, 0.2);
  color: #fff;
}

/* 作品列表 */
.tracks-list {
  padding: 1rem;
}

.track-item {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 0.75rem;
}

.track-item:hover {
  background: rgba(30, 215, 96, 0.08);
  transform: translateX(4px);
}

.track-index {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.5);
  font-weight: 600;
  min-width: 30px;
  text-align: center;
}

.track-cover {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.track-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.play-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
  color: #1ed760;
  font-size: 1.5rem;
}

.track-item:hover .play-overlay {
  opacity: 1;
}

.track-info {
  flex: 1;
  min-width: 0;
}

.track-title {
  font-size: 1rem;
  font-weight: 600;
  color: #f5f5f5;
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.track-meta {
  display: flex;
  gap: 0.75rem;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.6);
}

.track-genre {
  padding: 0.25rem 0.6rem;
  background: rgba(30, 215, 96, 0.15);
  color: #1ed760;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.track-stats {
  display: flex;
  gap: 1.5rem;
}

.stat-item-small {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.875rem;
}

.track-actions {
  display: flex;
  gap: 0.5rem;
  opacity: 0;
  transition: opacity 0.3s;
}

.track-item:hover .track-actions {
  opacity: 1;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

.empty-icon {
  font-size: 4rem;
  color: rgba(255, 255, 255, 0.3);
  margin-bottom: 1rem;
}

.empty-text {
  font-size: 1.125rem;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 1.5rem;
}

/* 上传区域 */
.upload-area :deep(.el-upload-dragger) {
  background: rgba(40, 40, 40, 0.4);
  border-color: rgba(30, 215, 96, 0.3);
  border-radius: 12px;
}

.upload-area :deep(.el-upload-dragger:hover) {
  border-color: #1ed760;
}

.upload-icon {
  font-size: 4rem;
  color: #1ed760;
  margin-bottom: 1rem;
}

.upload-text {
  font-size: 1rem;
  color: #f5f5f5;
  margin-bottom: 0.5rem;
}

.upload-hint {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.6);
}

.cover-uploader {
  width: 120px;
  height: 120px;
}

.cover-uploader :deep(.el-upload) {
  width: 100%;
  height: 100%;
  border: 2px dashed rgba(30, 215, 96, 0.3);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  overflow: hidden;
}

.cover-uploader :deep(.el-upload:hover) {
  border-color: #1ed760;
}

.cover-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.875rem;
}

/* 响应式 */
@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .creator-view {
    padding: 1rem;
  }

  .header-content {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .section-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }

  .search-input {
    width: 100%;
  }
}
</style>
