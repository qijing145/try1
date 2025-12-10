<template>
  <div class="library-view">
    <div class="library-header">
      <h1>音乐库</h1>
      <div class="header-actions">
        <div class="search-container">
          <el-input
            v-model="searchQuery"
            placeholder="搜索本地音乐..."
            class="search-input"
            @input="handleSearch"
            clearable
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
        <el-button type="primary" @click="showUploadDialog = true">
          <el-icon><Upload /></el-icon>
          上传音乐
        </el-button>
        <el-button @click="showExternalDialog = true">
          添加外链播放器
        </el-button>
        <el-button @click="randomPlay">
          <el-icon><Refresh /></el-icon>
          随机播放
        </el-button>
      </div>
    </div>
    
    <div class="library-filters">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="全部" name="all" />
        <el-tab-pane label="最近播放" name="recent" />
        <el-tab-pane label="收藏" name="favorites" />
        <el-tab-pane label="上传" name="uploaded" />
      </el-tabs>
      
      <div class="filter-options">
        <el-select v-model="sortBy" placeholder="排序方式" @change="handleSort">
          <el-option label="按名称" value="name" />
          <el-option label="按艺术家" value="artist" />
          <el-option label="按时长" value="duration" />
          <el-option label="按上传时间" value="uploadTime" />
        </el-select>
        
        <el-select v-model="filterGenre" placeholder="音乐类型" @change="handleFilter">
          <el-option label="全部类型" value="" />
          <el-option label="流行" value="pop" />
          <el-option label="摇滚" value="rock" />
          <el-option label="电子" value="electronic" />
          <el-option label="古典" value="classical" />
        </el-select>
      </div>
    </div>
    
    <div class="library-content">
      <!-- 本地音乐 -->
      <div class="music-grid" v-if="filteredMusic.length > 0">
        <div 
          v-for="track in filteredMusic" 
          :key="track.id"
          class="music-card"
          @click="playTrack(track)"
        >
          <div class="card-image">
            <img :src="track.cover || defaultCover" :alt="track.title" @error="e=>e.target.src=defaultCover" />
            <div class="play-overlay">
              <el-button 
                type="primary" 
                :icon="VideoPlay" 
                circle 
                size="large"
                @click.stop="playTrack(track)"
              />
            </div>
          </div>
          
          <div class="card-content">
            <h3 class="track-title">{{ track.title }}</h3>
            <p class="track-artist">{{ track.artist }}</p>
            <p class="track-duration">{{ formatDuration(track.duration) }}</p>
            
            <div class="card-actions">
              <el-button 
                :icon="track.isFavorite ? StarFilled : Star" 
                circle 
                size="small"
                @click.stop="toggleFavorite(track)"
                :class="{ 'favorited': track.isFavorite }"
              />
              <el-button :icon="More" circle size="small" @click.stop="showTrackMenu(track)" />
            </div>
          </div>
        </div>
      </div>
      
      <div class="empty-state" v-else>
        <el-icon class="empty-icon"><Collection /></el-icon>
        <h3>暂无音乐</h3>
        <p>上传您的第一首音乐开始体验</p>
        <el-button type="primary" @click="showUploadDialog = true">
          上传音乐
        </el-button>
      </div>
    </div>
    
    <!-- 上传对话框 -->
    <el-dialog
      v-model="showUploadDialog"
      title="导入音乐（本地，不上传服务器）"
      width="500px"
      center
    >
      <el-upload
        class="upload-demo"
        drag
        :auto-upload="false"
        :on-change="handleLocalChange"
        :before-upload="beforeLocalImport"
        accept="audio/*"
        multiple
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将音频文件拖到此处，或<em>点击选择</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            文件仅在本地读取并保存到浏览器（localStorage），不上传服务器。
          </div>
        </template>
      </el-upload>
    </el-dialog>

    

    <!-- 添加网易云外链播放器 -->
    <el-dialog
      v-model="showExternalDialog"
      title="添加网易云外链播放器"
      width="520px"
      center
    >
      <el-form label-width="88px">
        <el-form-item label="类型">
          <el-select v-model="externalType" class="w140">
            <el-option label="歌单" value="0" />
            <el-option label="专辑" value="1" />
            <el-option label="单曲" value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="资源ID">
          <el-input v-model="externalId" placeholder="如 2233842197（从链接中获取）" />
        </el-form-item>
        <el-form-item label="自动播放">
          <el-switch v-model="externalAuto" active-value="1" inactive-value="0" />
        </el-form-item>
        <el-form-item label="高度">
          <el-input v-model.number="externalHeight" type="number" placeholder="默认 430（歌单/专辑）/ 86（单曲）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showExternalDialog = false">取消</el-button>
        <el-button type="primary" :disabled="!externalId" @click="addExternalPlayer">添加</el-button>
      </template>
    </el-dialog>
    
    <!-- 音乐菜单 -->
    <el-dropdown
      ref="trackMenuRef"
      trigger="click"
      @command="handleMenuCommand"
    >
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="play">播放</el-dropdown-item>
          <el-dropdown-item command="addToPlaylist">添加到播放列表</el-dropdown-item>
          <el-dropdown-item command="download">下载</el-dropdown-item>
          <el-dropdown-item command="share">分享</el-dropdown-item>
          <el-dropdown-item command="delete" divided>删除</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>

    <!-- 外链播放器列表 -->
    <div class="external-players" v-if="externalPlayers.length">
      <h3 class="ext-title">网易云外链播放器</h3>
      <div class="ext-grid">
        <el-card v-for="(p, idx) in externalPlayers" :key="p.id" class="external-card">
          <div class="ext-actions">
            <el-tag size="small" type="info">{{ labelByType(p.type) }}</el-tag>
            <span class="spacer" />
            <el-button text size="small" type="danger" @click="removeExternalPlayer(idx)">删除</el-button>
          </div>
          <iframe
            :src="p.src"
            width="100%"
            :height="p.height || 430"
            frameborder="0"
            border="0"
            marginwidth="0"
            marginheight="0"
            allow="autoplay"
          ></iframe>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/api'
import { localDb } from '@/api/localDb'
import { useAudioStore } from '@/store'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search, Upload, Collection, UploadFilled, VideoPlay, Star, StarFilled, More, Refresh
} from '@element-plus/icons-vue'
import { assignCoversToTracks, assignCoverToTrack } from '@/utils/coverHelper'

export default {
  name: 'LibraryView',
  components: {
    Search, Upload, Collection, UploadFilled, Refresh
  },
  setup() {
    const router = useRouter()
    const audioStore = useAudioStore()
    
    const searchQuery = ref('')
    const activeTab = ref('all')
    const sortBy = ref('name')
    const filterGenre = ref('')
    const showUploadDialog = ref(false)
    
    const showExternalDialog = ref(false)
    const externalType = ref('0') // 0=歌单 1=专辑 2=单曲
    const externalId = ref('')
    const externalAuto = ref('0')
    const externalHeight = ref(430)
    const externalPlayers = ref([])
    const trackMenuRef = ref(null)
    const currentTrack = ref(null)
    
    const musicList = ref([])
    
    const defaultCover = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxjaXJjbGUgY3g9IjEwMCIgY3k9IjEwMCIgcj0iNDAiIGZpbGw9IiNEOUQ5RDkiLz4KPHBhdGggZD0iTTg1IDg1TDEyMCAxMDBMODUgMTE1Vjg1WiIgZmlsbD0iIzk5OTk5OSIvPgo8L3N2Zz4='
    
    // 纯前端本地导入，无需后端 URL 与请求头
    
    const filteredMusic = computed(() => {
      let filtered = [...musicList.value]
      
      // 搜索过滤
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        filtered = filtered.filter(track => 
          track.title.toLowerCase().includes(query) ||
          track.artist.toLowerCase().includes(query)
        )
      }
      
      // 标签过滤
      switch (activeTab.value) {
        case 'recent':
          // 这里应该根据实际播放历史过滤
          break
        case 'favorites':
          filtered = filtered.filter(track => track.isFavorite)
          break
        case 'uploaded':
          // 这里应该根据用户上传过滤
          break
      }
      
      // 类型过滤
      if (filterGenre.value) {
        filtered = filtered.filter(track => track.genre === filterGenre.value)
      }
      
      // 排序
      filtered.sort((a, b) => {
        switch (sortBy.value) {
          case 'name':
            return a.title.localeCompare(b.title)
          case 'artist':
            return a.artist.localeCompare(b.artist)
          case 'duration':
            return a.duration - b.duration
          case 'uploadTime':
            return b.uploadTime - a.uploadTime
          default:
            return 0
        }
      })
      
      return filtered
    })
    
    const handleSearch = () => {
      // 搜索逻辑已在计算属性中处理
    }
    
    const handleTabChange = (tab) => {
      activeTab.value = tab
    }
    
    const handleSort = () => {
      // 排序逻辑已在计算属性中处理
    }
    
    const handleFilter = () => {
      // 过滤逻辑已在计算属性中处理
    }
    
    const playTrack = (track) => {
      audioStore.setCurrentTrack(track)
      audioStore.play()
      // 记录播放历史（本地 API 可用时）
      if (api.engagement && track.id != null) {
        api.engagement.addHistory({ trackId: track.id }).catch(() => {})
      }
      // 跳转到歌词+可视化详情页
      if (track?.id != null) router.push({ name: 'audio-detail', params: { id: track.id } })
    }

    const randomPlay = () => {
      if (!musicList.value.length) {
        ElMessage.info('暂无可播放的音乐')
        return
      }
      // 将当前列表作为播放列表
      audioStore.playlist = [...musicList.value]
      const randomIndex = Math.floor(Math.random() * audioStore.playlist.length)
      audioStore.setCurrentIndex(randomIndex)
      audioStore.play()
      ElMessage.success(`🎲 随机播放：${audioStore.playlist[randomIndex].title}`)
    }
    
    const toggleFavorite = async (track) => {
      try {
        if (api.engagement && track.id != null) {
          const { track: updated } = await api.engagement.toggleFavorite(track.id)
          // 同步本地内存与视图
          const idx = musicList.value.findIndex(t => t.id === updated.id)
          if (idx >= 0) {
            musicList.value[idx] = { ...musicList.value[idx], isFavorite: updated.isFavorite }
          }
          saveMusicList()
          ElMessage.success(updated.isFavorite ? '🌊 已添加到收藏' : '已取消收藏')
        } else {
          // 兜底：直接本地切换
          track.isFavorite = !track.isFavorite
          saveMusicList()
          ElMessage.success(track.isFavorite ? '🌊 已添加到收藏' : '已取消收藏')
        }
      } catch (e) {
        ElMessage.error('收藏操作失败')
      }
    }
    
    const showTrackMenu = (track) => {
      currentTrack.value = track
      trackMenuRef.value?.handleOpen()
    }
    
    const handleMenuCommand = (command) => {
      if (!currentTrack.value) return
      
      switch (command) {
        case 'play':
          playTrack(currentTrack.value)
          break
        case 'addToPlaylist':
          ElMessage.info('添加到播放列表功能开发中')
          break
        case 'download':
          ElMessage.info('下载功能开发中')
          break
        case 'share':
          ElMessage.info('分享功能开发中')
          break
        case 'delete':
          deleteTrack(currentTrack.value)
          break
      }
    }
    
    const deleteTrack = (track) => {
      ElMessageBox.confirm(
        `确定要删除 "${track.title}" 吗？`,
        '确认删除',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      ).then(() => {
        const index = musicList.value.findIndex(t => t.id === track.id)
        if (index > -1) {
          musicList.value.splice(index, 1)
          saveMusicList()
          ElMessage.success('✨ 删除成功')
        }
      }).catch(() => {
        ElMessage.info('已取消删除')
      })
    }
    
    const formatDuration = (seconds) => {
      const mins = Math.floor(seconds / 60)
      const secs = seconds % 60
      return `${mins}:${secs.toString().padStart(2, '0')}`
    }
    
    const beforeLocalImport = (file) => {
      const isValidType = ['audio/mpeg', 'audio/wav', 'audio/flac', 'audio/aac', 'audio/ogg'].includes(file.type)
      const isLt200M = file.size / 1024 / 1024 < 200
      if (!isValidType) {
        ElMessage.error('只支持音频文件格式!')
        return false
      }
      if (!isLt200M) {
        ElMessage.error('文件过大，建议小于 200MB')
        return false
      }
      // 阻止默认上传，改为本地解析
      return false
    }

    const handleLocalChange = async (file) => {
      try {
        // 仅处理新增的这一个文件（Element Plus on-change 每次变更都会触发）
        if (!file || !file.raw) return
        const newTrack = await createTrackFromFile(file.raw)
        musicList.value.push(assignCoverToTrack(newTrack))
        saveMusicList()
        ElMessage.success(`已导入：${newTrack.title}`)
      } catch (e) {
        console.error('本地导入失败:', e)
        ElMessage.error('本地导入失败')
      } finally {
        // 可选：导入后自动关闭对话框
        // showUploadDialog.value = false
      }
    }

    

    const saveExternalPlayers = () => {
      localStorage.setItem('externalPlayers', JSON.stringify(externalPlayers.value))
    }

    const loadExternalPlayers = () => {
      try {
        const saved = localStorage.getItem('externalPlayers')
        externalPlayers.value = saved ? JSON.parse(saved) : []
      } catch { externalPlayers.value = [] }
    }

    const defaultHeightByType = (type) => {
      if (String(type) === '2') return 86 // 单曲
      return 430 // 歌单/专辑
    }

    const genOutchainSrc = ({ type, id, auto, height }) => {
      const h = Number(height) || defaultHeightByType(type)
      return `https://music.163.com/outchain/player?type=${type}&id=${encodeURIComponent(id)}&auto=${auto}&height=${h}`
    }

    const addExternalPlayer = () => {
      const id = (externalId.value || '').trim()
      if (!id) return
      const height = externalHeight.value || defaultHeightByType(externalType.value)
      const entry = {
        id: `ext_${Date.now()}_${Math.floor(Math.random()*1000)}`,
        type: String(externalType.value),
        nid: id,
        auto: String(externalAuto.value || '0'),
        height,
        src: genOutchainSrc({ type: String(externalType.value), id, auto: String(externalAuto.value||'0'), height })
      }
      externalPlayers.value.unshift(entry)
      saveExternalPlayers()
      showExternalDialog.value = false
      // reset
      externalId.value = ''
      externalAuto.value = '0'
      externalHeight.value = defaultHeightByType(externalType.value)
    }

    const removeExternalPlayer = (index) => {
      externalPlayers.value.splice(index, 1)
      saveExternalPlayers()
    }

    const labelByType = (type) => {
      switch (String(type)) {
        case '0': return '歌单'
        case '1': return '专辑'
        case '2': return '单曲'
        default: return '未知'
      }
    }

    const createTrackFromFile = (file) => {
      return new Promise((resolve) => {
        const objectUrl = URL.createObjectURL(file)
        const audio = new Audio()
        audio.src = objectUrl
        const cleanup = () => {
          audio.removeEventListener('loadedmetadata', onLoaded)
          audio.removeEventListener('error', onError)
        }
        const onLoaded = () => {
          cleanup()
          const duration = Math.floor(audio.duration || 0)
          const trackId = Date.now() + Math.floor(Math.random() * 1000)
          resolve({
            id: trackId,
            title: file.name.replace(/\.[^/.]+$/, ''),
            artist: '本地导入',
            duration,
            cover: assignCoverToTrack({ id: trackId }).cover,
            genre: '',
            isFavorite: false,
            uploadTime: new Date(),
            src: objectUrl
          })
        }
        const onError = () => {
          cleanup()
          // 元数据读取失败也允许加入列表（无时长）
          const trackId = Date.now() + Math.floor(Math.random() * 1000)
          resolve({
            id: trackId,
            title: file.name.replace(/\.[^/.]+$/, ''),
            artist: '本地导入',
            duration: 0,
            cover: assignCoverToTrack({ id: trackId }).cover,
            genre: '',
            isFavorite: false,
            uploadTime: new Date(),
            src: objectUrl
          })
        }
        audio.addEventListener('loadedmetadata', onLoaded)
        audio.addEventListener('error', onError)
      })
    }
    
    const loadMusicList = async () => {
      try {
        // 从localStorage加载音乐列表
        const savedMusic = localStorage.getItem('musicLibrary')
        if (savedMusic) {
          const parsedMusic = JSON.parse(savedMusic)
          // 转换日期字符串回Date对象，并分配封面
          const tracks = parsedMusic.map(track => ({
            ...track,
            uploadTime: new Date(track.uploadTime)
          }))
          musicList.value = assignCoversToTracks(tracks)
        }
      } catch (error) {
        console.error('加载音乐列表失败:', error)
      }
    }
    
    const saveMusicList = () => {
      localStorage.setItem('musicLibrary', JSON.stringify(musicList.value))
    }

    onMounted(async () => {
      loadMusicList()
      loadExternalPlayers()
      // 如果localStorage为空，保存默认音乐列表
      if (!localStorage.getItem('musicLibrary')) {
        saveMusicList()
      }
    })
    
    return {
      searchQuery,
      activeTab,
      sortBy,
      filterGenre,
      showUploadDialog,
      showExternalDialog,
      externalType,
      externalId,
      externalAuto,
      externalHeight,
      externalPlayers,
      trackMenuRef,
      currentTrack,
      musicList,
      defaultCover,
      filteredMusic,
      handleSearch,
      handleTabChange,
      handleSort,
      handleFilter,
      playTrack,
      randomPlay,
      toggleFavorite,
      showTrackMenu,
      handleMenuCommand,
      formatDuration,
      beforeLocalImport,
      handleLocalChange,
      addExternalPlayer,
      removeExternalPlayer,
      labelByType,
      VideoPlay,
      Star,
      StarFilled,
      More,
      Refresh
    }
  }
}
</script>

<style scoped>
.library-view {
  padding: 1.5rem;
  background: #121212;
  min-height: 100vh;
}

.library-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.library-header h1 { 
  margin: 0; 
  font-size: 2.5rem; 
  font-weight: 700;
  background: linear-gradient(135deg, #4a9eff 0%, #1ed760 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -.02em; 
}

.header-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.search-container {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.search-input {
  width: 350px;
}

/* 网易云搜索结果样式 */
.search-results-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid rgba(255,255,255,0.1);
}

.section-header h2 {
  margin: 0;
  font-size: 1.5rem;
  color: var(--text-strong);
}

.music-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.music-list-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: rgba(255,255,255,0.03);
  border-radius: 8px;
  transition: all 0.3s;
}

.music-list-item:hover {
  background: rgba(255,255,255,0.06);
  transform: translateX(4px);
}

.item-index {
  width: 30px;
  text-align: center;
  color: var(--text-muted);
  font-weight: 600;
}

.item-cover {
  width: 50px;
  height: 50px;
  border-radius: 6px;
  object-fit: cover;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-title {
  font-weight: 600;
  color: var(--text-strong);
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-artist {
  font-size: 0.875rem;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-duration {
  color: var(--text-muted);
  font-size: 0.875rem;
  min-width: 60px;
}

.item-actions {
  display: flex;
  gap: 0.5rem;
}

.library-filters {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.filter-options {
  display: flex;
  gap: 1rem;
}

.library-content {
  min-height: 400px;
}

.music-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 2rem;
}

.music-card { 
  background: #181818; 
  border-radius: 8px; 
  overflow: hidden; 
  border: none;
  transition: background 0.2s ease; 
  cursor: pointer; 
  position: relative; 
}

.music-card:hover { 
  background: #282828;
}

.card-image {
  position: relative;
  width: 100%;
  height: 200px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.play-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.music-card:hover .play-overlay {
  opacity: 1;
}

.card-content {
  padding: 1.5rem;
}

.track-title { font-size: 1.1rem; font-weight: 700; margin: 0 0 0.5rem 0; color: var(--text-strong); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: 0.02em; }

.track-artist { color: var(--text-muted); margin: 0 0 0.5rem 0; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.track-duration {
  color: var(--text-primary);
  margin: 0 0 1rem 0;
  font-size: 0.8rem;
  font-family: 'Rajdhani', sans-serif;
}

.card-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.favorited {
  color: #ffaa00 !important;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: var(--text-primary);
}

.empty-icon { font-size: 4rem; color: var(--primary); margin-bottom: 1rem; }

.empty-state h3 { margin: 0 0 0.5rem 0; color: var(--text-strong); letter-spacing: .02em; }

.empty-state p {
  margin: 0 0 2rem 0;
  font-family: 'Rajdhani', sans-serif;
}

.upload-demo {
  width: 100%;
}

/* 外链播放器样式 */
.external-players { margin-top: 2rem; }
.ext-title { margin: 0 0 .5rem 0; color: var(--text-strong); }
.ext-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1rem; }
.external-card { overflow: hidden; }
.ext-actions { display:flex; align-items:center; gap:.5rem; margin-bottom: .5rem; }
.ext-actions .spacer { flex: 1; }
.w140 { width: 140px; }

/* 响应式设计 */
@media (max-width: 768px) {
  .library-view {
    padding: 1rem;
  }
  
  .library-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .library-header h1 {
    font-size: 2rem;
    text-align: center;
  }
  
  .header-actions {
    justify-content: center;
  }
  
  .search-input {
    width: 100%;
  }
  
  .library-filters {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-options {
    justify-content: center;
  }
  
  .music-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1rem;
  }
  
  .card-content {
    padding: 1rem;
  }
}

@media (max-width: 480px) {
  .music-grid {
    grid-template-columns: 1fr;
  }
  
  .filter-options {
    flex-direction: column;
  }
}
</style>
