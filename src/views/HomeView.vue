<template>
  <div class="home-index">
    <!-- 特色播放器入口 -->
    <section class="featured-player">
      <div class="featured-content">
        <div class="featured-icon">🎵</div>
        <h2 class="featured-title">Just Friends</h2>
        <p class="featured-subtitle">体验全新的音乐可视化播放器</p>
        <div class="featured-features">
          <span class="feature-tag">✨ 实时频谱可视化</span>
          <span class="feature-tag">🎤 歌词同步滚动</span>
          <span class="feature-tag">🎨 3D 粒子效果</span>
        </div>
        <el-button type="primary" size="large" class="play-button" @click="$router.push('/player')">
          <el-icon><VideoPlay /></el-icon>
          立即播放
        </el-button>
      </div>
      <div class="featured-preview">
        <div class="preview-vinyl">
          <div class="vinyl-glow"></div>
          <div class="vinyl-disc"></div>
        </div>
      </div>
    </section>

    <!-- 顶部横幅/轮播 -->
    <section class="banner">
      <el-carousel height="280px" trigger="hover" indicator-position="none" :interval="5000">
        <el-carousel-item v-for="(b, i) in banners" :key="i">
          <div class="banner-slide" :style="{ backgroundImage: `url(${b.image})` }">
            <div class="banner-content">
              <h2 class="banner-title">{{ b.title }}</h2>
              <p class="banner-sub">{{ b.subtitle }}</p>
              <div class="banner-actions">
                <el-button type="primary" size="large" @click="b.action()">
                  <el-icon><VideoPlay /></el-icon>
                  {{ b.actionText }}
                </el-button>
                <el-button v-if="b.secondaryText" size="large" @click="b.secondaryAction && b.secondaryAction()">
                  <el-icon><Collection /></el-icon>
                  {{ b.secondaryText }}
                </el-button>
              </div>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </section>

    <!-- 音乐NFT收藏展示区 -->
    <section class="nft-gallery-section">
      <div class="section-header">
        <div>
          <h2 class="section-title-main">✨ 音乐收藏品</h2>
          <p class="section-desc">发现独特的音乐NFT，打造专属音乐品味空间</p>
        </div>
        <el-button type="primary" @click="$router.push('/library')">
          查看音乐库
          <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
      <div class="nft-grid">
        <NFTCard 
          v-for="nft in nftCollection" 
          :key="nft.id" 
          :item="nft"
          @play="playNFT"
          @collect="collectNFT"
        />
      </div>
    </section>

    <!-- 为你推荐模块 -->
    <section class="recommend-section-home">
      <div class="recommend-header">
        <div class="recommend-title-wrapper">
          <div class="recommend-icon">🎵</div>
          <div>
            <h2 class="recommend-title">为你推荐</h2>
            <p class="recommend-subtitle">基于你的音乐喜好的精忁选择</p>
          </div>
        </div>
        <el-button type="primary" @click="$router.push('/recommend')" size="large">
          查看全部推荐
          <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
      
      <div class="recommend-grid">
        <div 
          class="recommend-card" 
          v-for="track in recommendPreview" 
          :key="track.id"
          @click="playFromList([track], track)"
        >
          <div class="recommend-cover-wrapper">
            <img :src="track.cover || defaultCover" class="recommend-cover" @error="e=>e.target.src=defaultCover" />
            <div class="recommend-overlay">
              <el-icon class="play-icon-large"><VideoPlay /></el-icon>
            </div>
            <div class="recommend-badge" v-if="track.isHot">🔥 热门</div>
          </div>
          <div class="recommend-info">
            <div class="recommend-track-title">{{ track.title }}</div>
            <div class="recommend-track-artist">{{ track.artist }}</div>
            <div class="recommend-tags">
              <el-tag size="small" effect="dark" type="success">{{ track.genre || '流行' }}</el-tag>
              <el-tag size="small" effect="plain" v-if="track.matchScore">
                {{ track.matchScore }}% 匹配
              </el-tag>
            </div>
          </div>
        </div>
      </div>

      <div class="recommend-cta" @click="$router.push('/recommend')">
        <span>探索更多个性化推荐</span>
        <el-icon><ArrowRight /></el-icon>
      </div>
    </section>

    <!-- 新首页布局：主内容 + 右侧栏 -->
    <div class="page-grid">
      <section class="main">
        <div class="hero-card" :style="heroStyle">
          <div class="hero-meta">
            <span class="meta-pill">verified user</span>
            <span class="meta-sub">{{ heroSubtitle }}</span>
          </div>
          <h1 class="hero-title">{{ heroTitle }}</h1>
        </div>

        <div class="section-title-sm">Currently on tour</div>
        <div class="tour-grid">
          <div class="tour-pill" v-for="(s, i) in tourStops" :key="i">
            <div class="tour-date">{{ s.date }}</div>
            <div class="tour-city">{{ s.city }}</div>
            <div class="tour-place">{{ s.place }}</div>
          </div>
        </div>

        <div class="section-title-sm">Popular</div>
        <div class="popular-table" v-if="topTracksPlain.length">
          <div class="row head">
            <div class="col index">#</div>
            <div class="col title">Name</div>
            <div class="col album">Album</div>
            <div class="col duration">Time</div>
            <div class="col actions"></div>
          </div>
          <div class="row" v-for="(t, idx) in topTracksPlain" :key="t.id">
            <div class="col index">{{ (idx+1).toString().padStart(2,'0') }}</div>
            <div class="col title">
              <img :src="t.cover || defaultCover" class="mini-cover" @error="e=>e.target.src=defaultCover" />
              <div class="meta">
                <div class="name">{{ t.title }}</div>
                <div class="artist">{{ t.artist }}</div>
              </div>
            </div>
            <div class="col album">{{ t.album || '-' }}</div>
            <div class="col duration">{{ formatDuration(t.duration) }}</div>
            <div class="col actions">
              <el-button :icon="(t.isFavorite ? StarFilled : Star)" text circle @click.stop="toggleFavoriteRow(t)" />
              <el-dropdown>
                <el-button :icon="More" text circle />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click.stop="playFromList(topTracksPlain, t)">播放</el-dropdown-item>
                    <el-dropdown-item @click.stop="$router.push('/audio/'+t.id)">查看详情</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </div>
        <div v-else class="empty">暂无数据</div>
      </section>
      <aside class="rail">
        <el-carousel v-if="curatedList.length" height="320px" indicator-position="outside">
          <el-carousel-item v-for="(c,i) in curatedList" :key="i">
            <div class="curated-card">
              <img :src="c.cover || defaultCover" class="curated-cover" @error="e=>e.target.src=defaultCover" />
              <div class="curated-meta">
                <div class="label">CURATED</div>
                <div class="title">{{ c.title }}</div>
                <div class="desc">{{ c.desc }}</div>
              </div>
            </div>
          </el-carousel-item>
        </el-carousel>
        <div class="rail-list" v-if="recommendations.length">
          <div class="rail-item" v-for="t in recommendations" :key="t.id" @click="playFromList(recommendations, t)">
            <img :src="t.cover || defaultCover" class="rail-cover" @error="e=>e.target.src=defaultCover" />
            <div class="meta">
              <div class="name">{{ t.title }}</div>
              <div class="artist">{{ t.artist }}</div>
            </div>
            <div class="time">{{ formatDuration(t.duration) }}</div>
          </div>
        </div>
      </aside>
    </div>

    
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAudioStore } from '@/store'
import api from '@/api'
import { ElMessage } from 'element-plus'
import { VideoPlay, Collection, TrendCharts, Star, StarFilled, More, ArrowRight } from '@element-plus/icons-vue'
import NFTCard from '@/components/NFTCard.vue'
import { assignCoversToTracks, getCoverById } from '@/utils/coverHelper'

export default {
  name: 'HomeView',
  components: { VideoPlay, Collection, TrendCharts, Star, StarFilled, More, ArrowRight, NFTCard },
  setup() {
    const router = useRouter()
    const audioStore = useAudioStore()

    const defaultCover = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTQ0IiBoZWlnaHQ9IjE0NCIgdmlld0JveD0iMCAwIDE0NCAxNDQiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjE0NCIgaGVpZ2h0PSIxNDQiIHJ4PSIxNCIgZmlsbD0iIzFhMWYzIi8+PHBhdGggZD0iTTQwIDk2QzQwIDc2Ljk2NDQgNTUuOTY0NCA2MCA3NSA2MEM5NC4wMzU2IDYwIDExMCA3Ni45NjQ0IDExMCA5NkMxMTAgMTE1LjAzNiA5NC4wMzU2IDEzMiA3NSAxMzJDNTEuOTQ3IDEzMiA0MCAxMTUuMDM2IDQwIDk2WiIgZmlsbD0iI2I5NjdmZiIvPjxjaXJjbGUgY3g9Ijk2IiBjeT0iNjQiIHI9IjEwIiBmaWxsPSIjZmY3MWNlIi8+PC9zdmc+'

    const banners = ref([
      {
        title: '发现好音乐',
        subtitle: '千万曲库，随心畅听',
        image: 'https://picsum.photos/1200/400?random=11',
        actionText: '去搜索',
        action: () => router.push('/search'),
        secondaryText: '进音乐库',
        secondaryAction: () => router.push('/library')
      },
      {
        title: '热门单曲热播中',
        subtitle: '看看大家都在听什么',
        image: 'https://picsum.photos/1200/400?random=12',
        actionText: '排行榜',
        action: () => router.push('/charts')
      },
      {
        title: '音乐可视化',
        subtitle: '频谱·波形·3D 粒子，沉浸你的耳与眼',
        image: 'https://picsum.photos/1200/400?random=13',
        actionText: '开始可视化',
        action: () => router.push('/visualizer')
      }
    ])

    const allTracks = ref([])
    const topTracks = ref([]) // 可能来自 engagement 排行
    const newReleases = ref([])
    const featuredPlaylists = ref([])
    const recentPlayed = ref([])
    const recommendations = ref([])
    const nftCollection = ref([])

    // 首页推荐预览（显示4首）
    const recommendPreview = computed(() => {
      const preview = recommendations.value.slice(0, 4)
      return preview.map(track => ({
        ...track,
        isHot: Math.random() > 0.5,
        matchScore: Math.floor(Math.random() * 20) + 80 // 80-100的匹配度
      }))
    })

    const topTracksPlain = computed(() => topTracks.value.map(t => t.track || t))
  const heroTitle = ref('White Lies')
  const heroSubtitle = ref('132,093 listeners for the month')
  const heroImage = computed(() => (newReleases.value?.[0]?.cover) || (topTracksPlain.value?.[0]?.cover) || defaultCover)
  const heroStyle = computed(() => ({
    backgroundImage: `linear-gradient(180deg, rgba(14,18,23,.0) 20%, rgba(14,18,23,.85) 80%), url(${heroImage.value})`
  }))
  const curated = computed(() => {
    const t = recommendations.value?.[0]
    if (!t) return null
    return { title: t.title, cover: t.cover, desc: t.artist }
  })
  const curatedList = computed(() => {
    const list = recommendations.value?.slice(0, 5) || []
    return list.map(t => ({ title: t.title, cover: t.cover, desc: t.artist }))
  })
  const tourStops = ref([
    { date: '4 SEPT', city: 'London', place: 'Roundhouse' },
    { date: '13 SEPT', city: 'Barcelona', place: 'KeySC' },
    { date: '1 DEC', city: 'Berlin', place: 'TookClub' },
    { date: '8 SEPT', city: 'Paris', place: 'Djoon' },
    { date: '8 NOV', city: 'Hong Kong', place: 'Saiyuen Farm' },
    { date: '7 DEC', city: 'Amsterdam', place: 'Weco' }
  ])

    // 已移除分区锚点导航，保留更聚焦的首页模块

    const formatDuration = (seconds) => {
      const s = Number(seconds) || 0
      const m = Math.floor(s / 60)
      const sec = Math.floor(s % 60)
      return `${m}:${sec.toString().padStart(2, '0')}`
    }

    const playFromList = (list, track) => {
      if (!Array.isArray(list) || list.length === 0) return
      audioStore.playlist = [...list]
      const index = list.findIndex(t => String(t.id) === String(track.id))
      audioStore.setCurrentIndex(index >= 0 ? index : 0)
      audioStore.play()
      if (track?.id != null) router.push({ name: 'audio-detail', params: { id: track.id } })
    }

    const toggleFavoriteRow = async (t) => {
      try {
        if (api?.engagement?.toggleFavorite && t?.id != null) {
          const { track: updated } = await api.engagement.toggleFavorite(t.id)
          if (updated) Object.assign(t, { isFavorite: updated.isFavorite })
        } else {
          t.isFavorite = !t.isFavorite
        }
      } catch {}
    }

    const playNFT = (item) => {
      if (item.trackId) {
        const track = allTracks.value.find(t => String(t.id) === String(item.trackId))
        if (track) {
          playFromList([track], track)
          ElMessage.success(`🎵 正在播放：${item.title}`)
        }
      } else {
        ElMessage.info('此收藏品暂无关联音频')
      }
    }

    const collectNFT = (item) => {
      if (!item.owned) {
        item.owned = true
        ElMessage.success('✨ 已添加到我的收藏！')
        // 保存到本地存储
        try {
          localStorage.setItem('nftCollection', JSON.stringify(nftCollection.value))
        } catch {}
      }
    }

    const loadNFTCollection = () => {
      // 尝试从本地加载
      try {
        const saved = localStorage.getItem('nftCollection')
        if (saved) {
          nftCollection.value = JSON.parse(saved)
          return
        }
      } catch {}

      // 生成NFT收藏数据
      const genres = ['electronic', 'pop', 'rock', 'classical', 'indie', 'jazz']
      const rarities = [
        { type: 'legendary', weight: 5 },
        { type: 'epic', weight: 15 },
        { type: 'rare', weight: 30 },
        { type: 'common', weight: 50 }
      ]
      
      const getRandomRarity = () => {
        const total = rarities.reduce((sum, r) => sum + r.weight, 0)
        let random = Math.random() * total
        for (const r of rarities) {
          if (random < r.weight) return r.type
          random -= r.weight
        }
        return 'common'
      }

      const nftData = allTracks.value.slice(0, 6).map((track, i) => ({
        id: `nft_${Date.now()}_${i}`,
        title: track.title,
        artist: track.artist,
        artistAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${track.artist}`,
        cover: track.cover,
        genre: track.genre || genres[i % genres.length],
        rarity: getRandomRarity(),
        edition: Math.floor(Math.random() * 100) + 1,
        totalSupply: [5, 10, 50, 100, 500, 1000][Math.floor(Math.random() * 6)],
        plays: Math.floor(Math.random() * 500000) + 10000,
        rating: (4.5 + Math.random() * 0.5).toFixed(1),
        verified: Math.random() > 0.5,
        tags: [
          track.genre || '电子',
          ['热门', '新歌', '精选', '推荐'][Math.floor(Math.random() * 4)],
          ['治愈', '动感', '氛围', '节奏'][Math.floor(Math.random() * 4)]
        ],
        owned: i === 0, // 第一个默认已收藏
        trackId: track.id
      }))

      nftCollection.value = nftData
      
      // 保存到本地
      try {
        localStorage.setItem('nftCollection', JSON.stringify(nftData))
      } catch {}
    }

    

    const loadTracks = async () => {
      try {
        // 优先使用本地API
        const list = api?.audio?.list ? await api.audio.list() : (api?.audio?.getList ? await api.audio.getList() : [])
        allTracks.value = assignCoversToTracks(Array.isArray(list) ? list : [])
      } catch (e) {
        // 兜底：从 localStorage 读取
        try {
          const saved = localStorage.getItem('musicLibrary')
          allTracks.value = assignCoversToTracks(saved ? JSON.parse(saved) : [])
        } catch {
          allTracks.value = []
        }
      }

      // 首次运行无数据：内置示例数据（本地纯前端可用）
      if (!allTracks.value.length) {
        const now = Date.now()
        const demo = [
          { id: now + 1, title: 'Neon Dreams', artist: 'Cyberpunk Orchestra', duration: 245, cover: getCoverById(now + 1), genre: 'electronic', isFavorite: true, uploadTime: new Date(now - 86400000 * 1), src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
          { id: now + 2, title: 'Starlight', artist: 'Dream Catchers', duration: 234, cover: getCoverById(now + 2), genre: 'pop', isFavorite: false, uploadTime: new Date(now - 86400000 * 2), src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
          { id: now + 3, title: 'Electric Pulse', artist: 'Vapor Collective', duration: 267, cover: getCoverById(now + 3), genre: 'electronic', isFavorite: true, uploadTime: new Date(now - 86400000 * 3), src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
          { id: now + 4, title: '城市之光', artist: '都市旋律', duration: 198, cover: getCoverById(now + 4), genre: 'pop', isFavorite: false, uploadTime: new Date(now - 86400000 * 4) },
          { id: now + 5, title: 'Electric Storm', artist: 'Thunder Band', duration: 256, cover: getCoverById(now + 5), genre: 'rock', isFavorite: false, uploadTime: new Date(now - 86400000 * 5) },
          { id: now + 6, title: 'Moonlight Sonata', artist: 'Classical Ensemble', duration: 345, cover: getCoverById(now + 6), genre: 'classical', isFavorite: true, uploadTime: new Date(now - 86400000 * 6) }
        ]
        try {
          localStorage.setItem('musicLibrary', JSON.stringify(demo))
        } catch {}
        allTracks.value = demo

        // 种子歌单
        try {
          const pls = [
            { id: now + 100, name: '清晨通勤', tracks: [demo[0], demo[2], demo[1]] },
            { id: now + 101, name: '夜色电子', tracks: [demo[0], demo[2], demo[5]].filter(Boolean) }
          ]
          localStorage.setItem('playlists', JSON.stringify(pls))
        } catch {}
      }
    }

    const buildTopTracks = async () => {
      // 优先走 engagement 排行
      try {
        if (api?.engagement?.getRankings) {
          const ranked = await api.engagement.getRankings({ type: 'plays', limit: 10 })
          topTracks.value = Array.isArray(ranked) ? ranked : []
          return
        }
      } catch {}
      // 兜底：根据本地播放计数
      try {
        const countsRaw = localStorage.getItem('playCounts')
        const counts = countsRaw ? JSON.parse(countsRaw) : {}
        const scored = allTracks.value.map(t => ({ track: t, score: counts[t.id] || 0 }))
        scored.sort((a, b) => (b.score||0) - (a.score||0))
        topTracks.value = scored.slice(0, 10)
      } catch {
        topTracks.value = allTracks.value.slice(0, 10).map(t => ({ track: t, score: 0 }))
      }
      // 如果仍为空，使用前几首作为示例热门
      if (!topTracks.value.length) {
        topTracks.value = allTracks.value.slice(0, 6).map(t => ({ track: t, score: 0 }))
      }
    }

    const buildNewReleases = () => {
      const parseTime = (x) => {
        if (!x) return 0
        const d = new Date(x)
        return isNaN(d.getTime()) ? 0 : d.getTime()
      }
      const sorted = [...allTracks.value].sort((a, b) => parseTime(b.uploadTime) - parseTime(a.uploadTime))
      newReleases.value = sorted.slice(0, 12)
    }

    const loadPlaylists = async () => {
      try {
        const list = api?.playlist?.getList ? await api.playlist.getList() : (api?.playlist?.list ? await api.playlist.list() : [])
        featuredPlaylists.value = Array.isArray(list) ? list.slice(0, 8) : []
      } catch {
        // 本地兜底
        try {
          const saved = localStorage.getItem('playlists')
          const arr = saved ? JSON.parse(saved) : []
          featuredPlaylists.value = arr.slice(0, 8)
        } catch {
          featuredPlaylists.value = []
        }
      }
      if (!featuredPlaylists.value.length && allTracks.value.length) {
        featuredPlaylists.value = [
          { id: Date.now() + 201, name: '为你精选', tracks: allTracks.value.slice(0, 4) }
        ]
      }
    }

    const loadRecentPlayed = async () => {
      try {
        if (api?.engagement?.getHistory) {
          const history = await api.engagement.getHistory(10)
          const byId = new Map(allTracks.value.map(t => [String(t.id), t]))
          recentPlayed.value = history.map(h => byId.get(String(h.trackId))).filter(Boolean)
          return
        }
      } catch {}
      // 兜底：从本地 userActivity
      try {
        const actRaw = localStorage.getItem('userActivity')
        const acts = actRaw ? JSON.parse(actRaw) : []
        const plays = acts.filter(a => a.type === 'play').slice(-10).reverse()
        const byId = new Map(allTracks.value.map(t => [String(t.id), t]))
        recentPlayed.value = plays.map(h => byId.get(String(h.trackId))).filter(Boolean)
      } catch {
        recentPlayed.value = []
      }
      // 无历史时用热门补位，避免空白
      if (!recentPlayed.value.length && allTracks.value.length) {
        recentPlayed.value = allTracks.value.slice(0, 5)
      }
    }

    const loadRecommendations = async () => {
      try {
        if (api?.engagement?.getRadio) {
          const seed = recentPlayed.value?.[0]?.id || topTracksPlain.value?.[0]?.id || null
          const rec = await api.engagement.getRadio({ seedTrackId: seed, limit: 12 })
          recommendations.value = Array.isArray(rec) ? rec : []
          return
        }
      } catch {}
      // 兜底：随机挑选
      const arr = [...allTracks.value]
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
      }
      recommendations.value = arr.slice(0, 12)
      if (!recommendations.value.length) recommendations.value = allTracks.value.slice(0, 6)
    }

    const bootstrap = async () => {
      await loadTracks()
      await Promise.all([
        buildTopTracks(),
        loadPlaylists()
      ])
      buildNewReleases()
      await loadRecentPlayed()
      await loadRecommendations()
      loadNFTCollection()
      if (!allTracks.value.length) {
        ElMessage.info('音乐库为空，先到"音乐库/上传"添加一些歌曲吧')
      }
    }

    onMounted(() => {
      const q = router.currentRoute.value.query
      if (typeof q.heroTitle === 'string') heroTitle.value = q.heroTitle
      if (typeof q.heroSubtitle === 'string') heroSubtitle.value = q.heroSubtitle
      if (typeof q.heroImage === 'string' && q.heroImage) {
        // 覆盖背景图
        const url = decodeURIComponent(q.heroImage)
        ;(heroStyle).value && null
        // 由于 heroStyle 是 computed，不直接改它，改用本地 CSS 变量方式：
        const el = document.querySelector('.hero-card')
        if (el) el.style.backgroundImage = `linear-gradient(180deg, rgba(14,18,23,.0) 20%, rgba(14,18,23,.85) 80%), url(${url})`
      }
      bootstrap()
    })
    
    return {
      // 数据
      heroStyle,
      heroTitle,
      heroSubtitle,
      banners,
      topTracks,
      topTracksPlain,
      newReleases,
      featuredPlaylists,
      recentPlayed,
      recommendations,
      recommendPreview,
      curated,
      tourStops,
      defaultCover,
      nftCollection,
      // 方法
      playFromList,
      formatDuration,
      toggleFavoriteRow,
      playNFT,
      collectNFT,
      curatedList,
      // 图标用于 :icon 绑定
      Star,
      StarFilled,
      More,
      ArrowRight,
      VideoPlay
    }
  }
}
</script>

<style scoped>
.home-index {
  min-height: 100vh;
  background: #121212;
  padding: 2rem;
  position: relative;
  max-width: 1600px;
  margin: 0 auto;
}

/* 绿色装饰点缀 */
.home-index::after {
  content: '';
  position: absolute;
  bottom: 150px;
  left: -100px;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(30, 215, 96, 0.1) 0%, transparent 70%);
  border-radius: 50%;
  pointer-events: none;
  z-index: 0;
  animation: floatSlow 8s ease-in-out infinite;
}

@keyframes floatSlow {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(20px, -20px); }
}

/* 特色播放器入口 */
.featured-player {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  align-items: center;
  padding: 4rem 2rem;
  margin: 0 0 2rem 0;
  background: linear-gradient(135deg, rgba(74, 158, 255, 0.1) 0%, rgba(30, 215, 96, 0.1) 100%);
  border-radius: 20px;
  border: 2px solid rgba(74, 158, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.featured-player::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, 
    rgba(74, 158, 255, 0.8) 0%, 
    rgba(30, 215, 96, 0.8) 50%, 
    rgba(74, 158, 255, 0.8) 100%);
  animation: shimmer 3s ease-in-out infinite;
}

@keyframes shimmer {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

.featured-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.featured-icon {
  font-size: 4rem;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.featured-title {
  font-size: 3.5rem;
  font-weight: 900;
  background: linear-gradient(135deg, #4a9eff 0%, #1ed760 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
  letter-spacing: -0.02em;
}

.featured-subtitle {
  font-size: 1.25rem;
  color: #b3b3b3;
  margin: 0;
  font-weight: 400;
}

.featured-features {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.feature-tag {
  background: rgba(74, 158, 255, 0.1);
  border: 1px solid rgba(74, 158, 255, 0.3);
  color: #4a9eff;
  padding: 0.5rem 1rem;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 600;
}

.play-button {
  width: fit-content;
  padding: 1.5rem 3rem !important;
  font-size: 1.25rem !important;
  font-weight: 700 !important;
  border-radius: 999px !important;
  background: linear-gradient(135deg, #4a9eff 0%, #1ed760 100%) !important;
  border: none !important;
  box-shadow: 0 8px 24px rgba(74, 158, 255, 0.3) !important;
  transition: all 0.3s ease !important;
}

.play-button:hover {
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 12px 32px rgba(74, 158, 255, 0.4) !important;
}

.featured-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.preview-vinyl {
  position: relative;
  width: 300px;
  height: 300px;
  animation: rotate-slow 20s linear infinite;
}

@keyframes rotate-slow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.vinyl-glow {
  position: absolute;
  inset: -20px;
  background: radial-gradient(circle, rgba(74, 158, 255, 0.3) 0%, transparent 70%);
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.1); }
}

.vinyl-disc {
  position: relative;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: radial-gradient(circle, #1a1a1a 0%, #0a0a0a 50%, #000000 100%);
  box-shadow: 
    0 0 0 2px rgba(74, 158, 255, 0.5),
    0 0 30px rgba(74, 158, 255, 0.3),
    0 20px 60px rgba(0,0,0,0.8),
    inset 0 0 60px rgba(0,0,0,0.6);
}

.vinyl-disc::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, 
    rgba(255,255,255,0.1) 0%, 
    transparent 40%, 
    rgba(255,255,255,0.05) 100%
  );
}

.vinyl-disc::after {
  content: '♪';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 4rem;
  color: rgba(74, 158, 255, 0.5);
}

@media (max-width: 1024px) {
  .featured-player {
    grid-template-columns: 1fr;
    text-align: center;
  }
  
  .featured-content {
    align-items: center;
  }
  
  .featured-title {
    font-size: 2.5rem;
  }
  
  .play-button {
    width: 100%;
  }
  
  .preview-vinyl {
    width: 200px;
    height: 200px;
  }
  
  .vinyl-disc {
    width: 200px;
    height: 200px;
  }
}

/* 音乐NFT收藏展示区 */
.nft-gallery-section {
  margin: 0 0 2rem 0;
  padding: 2rem;
  background: linear-gradient(135deg, rgba(18, 18, 18, 0.95) 0%, rgba(24, 24, 24, 0.95) 100%);
  border-radius: 20px;
  border: 1px solid rgba(74, 158, 255, 0.1);
  position: relative;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.nft-gallery-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, 
    transparent 0%, 
    rgba(74, 158, 255, 0.5) 20%, 
    rgba(185, 103, 255, 0.5) 50%, 
    rgba(30, 215, 96, 0.5) 80%, 
    transparent 100%);
  opacity: 0.8;
}

.section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 2rem;
  gap: 2rem;
}

.section-title-main {
  background: linear-gradient(135deg, #4a9eff 0%, #b967ff 50%, #1ed760 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 900;
  font-size: 2.5rem;
  margin: 0 0 0.5rem 0;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.section-desc {
  color: #b3b3b3;
  font-size: 1rem;
  margin: 0;
  font-weight: 400;
}

.nft-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

@media (max-width: 1400px) {
  .nft-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }
}

@media (max-width: 1024px) {
  .nft-grid {
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 1rem;
  }
  
  .section-title-main {
    font-size: 2rem;
  }
  
  .nft-gallery-section {
    padding: 1.5rem;
  }
}

@media (max-width: 768px) {
  .nft-grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  }
  
  .section-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .section-header .el-button {
    width: 100%;
  }
  
  .section-title-main {
    font-size: 1.75rem;
  }
}

@media (max-width: 480px) {
  .nft-grid {
    grid-template-columns: 1fr;
  }
  
  .nft-gallery-section {
    padding: 1rem;
  }
}

/* 为你推荐模块样式 */
.recommend-section-home {
  margin: 0 0 2rem 0;
  padding: 2.5rem;
  background: linear-gradient(135deg, rgba(30, 215, 96, 0.05) 0%, rgba(74, 158, 255, 0.05) 100%);
  border-radius: 20px;
  border: 1px solid rgba(30, 215, 96, 0.2);
  position: relative;
  overflow: hidden;
}

.recommend-section-home::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, 
    transparent 0%, 
    rgba(30, 215, 96, 0.6) 30%, 
    rgba(74, 158, 255, 0.6) 70%, 
    transparent 100%);
  animation: recommend-glow 3s ease-in-out infinite;
}

@keyframes recommend-glow {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

.recommend-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
  gap: 2rem;
}

.recommend-title-wrapper {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.recommend-icon {
  font-size: 4rem;
  line-height: 1;
  animation: icon-bounce 2s ease-in-out infinite;
}

@keyframes icon-bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.recommend-title {
  font-size: 2.5rem;
  font-weight: 900;
  background: linear-gradient(135deg, #1ed760 0%, #4a9eff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 0.25rem 0;
  letter-spacing: -0.02em;
}

.recommend-subtitle {
  font-size: 1rem;
  color: var(--text-secondary);
  margin: 0;
}

.recommend-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.recommend-card {
  background: var(--bg-card);
  border: 1px solid rgba(30, 215, 96, 0.1);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.recommend-card:hover {
  border-color: rgba(30, 215, 96, 0.5);
  transform: translateY(-6px);
  box-shadow: 0 12px 32px rgba(30, 215, 96, 0.25);
}

.recommend-cover-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
}

.recommend-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.recommend-card:hover .recommend-cover {
  transform: scale(1.1);
}

.recommend-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.recommend-card:hover .recommend-overlay {
  opacity: 1;
}

.play-icon-large {
  font-size: 4rem;
  color: white;
  transition: transform 0.3s ease;
}

.recommend-card:hover .play-icon-large {
  transform: scale(1.2);
}

.recommend-badge {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  background: linear-gradient(135deg, #ff6b6b, #ff4757);
  color: white;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(255, 71, 87, 0.4);
}

.recommend-info {
  padding: 1rem;
}

.recommend-track-title {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 1rem;
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recommend-track-artist {
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-bottom: 0.75rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recommend-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.recommend-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 1.25rem;
  background: linear-gradient(135deg, rgba(30, 215, 96, 0.1), rgba(74, 158, 255, 0.1));
  border: 2px dashed rgba(30, 215, 96, 0.3);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1.1rem;
  font-weight: 600;
  color: #1ed760;
}

.recommend-cta:hover {
  background: linear-gradient(135deg, rgba(30, 215, 96, 0.2), rgba(74, 158, 255, 0.2));
  border-style: solid;
  border-color: rgba(30, 215, 96, 0.6);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(30, 215, 96, 0.2);
}

@media (max-width: 1200px) {
  .recommend-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 900px) {
  .recommend-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .recommend-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .recommend-section-home {
    padding: 1.5rem;
  }
}

@media (max-width: 600px) {
  .recommend-grid {
    grid-template-columns: 1fr;
  }
  
  .recommend-title {
    font-size: 2rem;
  }
  
  .recommend-icon {
    font-size: 3rem;
  }
  
  .recommend-section-home {
    padding: 1rem;
  }
}

/* Spotify风格布局 - 紧凑版 */
.page-grid { 
  display: grid; 
  grid-template-columns: 1fr 400px; 
  gap: 1rem; 
}

.main { 
  display: flex; 
  flex-direction: column; 
  gap: 1rem;
}

.rail { 
  display: flex; 
  flex-direction: column; 
  gap: 1rem;
}

/* Hero 卡片 - 大图背景风格（参考Spotify） */
.hero-card { 
  position: relative; 
  height: 380px; 
  background-size: cover; 
  background-position: center; 
  border-radius: 8px; 
  overflow: hidden;
  background-color: #1a1a1a;
  box-shadow: 0 8px 24px rgba(0,0,0,0.4);
}

.hero-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, 
    rgba(0,0,0,0.2) 0%, 
    rgba(0,0,0,0.4) 60%,
    rgba(0,0,0,0.8) 100%
  );
  z-index: 1;
}

.hero-meta { 
  position: absolute; 
  left: 24px; 
  bottom: 120px; 
  display: flex; 
  align-items: center; 
  gap: .5rem;
  z-index: 2;
}

.meta-pill { 
  background: transparent;
  border: none;
  color: #ffffff; 
  border-radius: 4px; 
  padding: 0; 
  font-size: .75rem;
  display: flex;
  align-items: center;
  gap: 4px;
}

.meta-pill::before {
  content: '✓';
  display: inline-block;
  width: 16px;
  height: 16px;
  background: #4a9eff;
  border-radius: 50%;
  text-align: center;
  line-height: 16px;
  font-size: 10px;
}

.meta-sub { 
  color: #b3b3b3; 
  font-size: .875rem; 
}

.hero-title { 
  position: absolute; 
  left: 24px; 
  bottom: 24px; 
  font-size: 6rem; 
  color: #ffffff; 
  font-weight: 900;
  letter-spacing: -.04em; 
  z-index: 2;
  margin: 0;
  line-height: 0.9;
  text-shadow: 0 4px 20px rgba(0,0,0,0.6);
}

.section-title-sm { 
  background: linear-gradient(135deg, #4a9eff 0%, #ffffff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 700; 
  font-size: 1.4rem;
  margin: 0 0 .5rem 0; 
  letter-spacing: -.02em;
}

.tour-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); 
  gap: .75rem; 
  margin-bottom: 1rem;
}

.tour-pill { 
  background: #181818; 
  border: none;
  border-radius: 6px; 
  padding: .875rem; 
  transition: all 0.2s;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.tour-pill::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 3px;
  height: 0;
  background: linear-gradient(180deg, #4a9eff 0%, #1ed760 100%);
  transition: height 0.2s;
}

.tour-pill:hover {
  background: #282828;
}

.tour-pill:hover::before {
  height: 100%;
}

.tour-date { 
  color: #4a9eff; 
  font-weight: 700; 
  font-size: .65rem; 
  text-transform: uppercase;
  letter-spacing: .12em;
  display: block;
  margin-bottom: .25rem;
}

.tour-city { 
  color: #ffffff; 
  font-weight: 700; 
  font-size: .95rem;
  margin: 0 0 .15rem 0;
  display: block;
}

.tour-place { 
  color: #b3b3b3; 
  font-size: .75rem; 
  display: block;
}

/* Popular 表格 - Spotify风格 */
.popular-table { 
  background: transparent;
  border: none;
  border-radius: 0; 
}

.popular-table .row { 
  display: grid; 
  grid-template-columns: 40px 1fr 1fr 100px 60px; 
  align-items: center; 
  padding: .5rem .5rem; 
  gap: .75rem; 
  border-radius: 4px;
  transition: background 0.2s;
}

.popular-table .row.head { 
  color: #6a6a6a; 
  font-weight: 600; 
  font-size: .7rem;
  text-transform: uppercase;
  letter-spacing: .12em;
  border-bottom: 1px solid rgba(255,255,255,0.03);
  padding: .5rem .5rem .75rem .5rem;
  margin-bottom: .25rem;
}

.popular-table .row:not(.head):hover { 
  background: #282828; 
}

.popular-table .col.index { 
  text-align: center; 
  color: #b3b3b3; 
  font-weight: 400; 
}

.popular-table .mini-cover { 
  width: 40px; 
  height: 40px; 
  border-radius: 4px; 
  object-fit: cover; 
  margin-right: .75rem; 
}

.popular-table .col.title { 
  display: flex; 
  align-items: center; 
}

.popular-table .col.title .name { 
  color: #ffffff; 
  font-weight: 400; 
}

.popular-table .col.title .artist { 
  color: #b3b3b3; 
  font-size: .875rem; 
}

.popular-table .col.album { 
  color: #b3b3b3; 
  font-size: .875rem;
}

.popular-table .col.duration { 
  color: #b3b3b3; 
  text-align: right; 
  font-size: .875rem;
}

.popular-table .col.actions { 
  opacity: 0; 
  display: flex; 
  gap: .5rem; 
  justify-content: flex-end; 
}

.popular-table .row:hover .col.actions { 
  opacity: 1; 
}

/* 右侧栏 - 参考图二风格 */
.curated-card { 
  background: linear-gradient(135deg, #1a1a1a 0%, #181818 100%);
  border: none;
  border-radius: 8px; 
  overflow: hidden; 
  transition: all 0.3s;
  cursor: pointer;
  position: relative;
}

.curated-card::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, #4a9eff 0%, transparent 100%);
  opacity: 0;
  transition: opacity 0.3s;
}

.curated-card:hover {
  background: linear-gradient(135deg, #222 0%, #1a1a1a 100%);
  transform: translateY(-2px);
}

.curated-card:hover::after {
  opacity: 1;
}

.curated-cover { 
  width: 100%; 
  aspect-ratio: 1/1; 
  object-fit: cover; 
  display: block;
  filter: brightness(0.9);
  transition: filter 0.3s;
}

.curated-card:hover .curated-cover {
  filter: brightness(1.1);
}

.curated-meta { 
  padding: 1.25rem; 
  background: transparent;
  margin-top: 0;
  position: relative;
  z-index: 2;
}

.curated-meta .label { 
  color: #4a9eff; 
  font-size: .65rem; 
  text-transform: uppercase;
  letter-spacing: .15em;
  margin-bottom: .75rem;
  font-weight: 700;
  display: block;
}

.curated-meta .title { 
  color: #ffffff; 
  font-weight: 700; 
  margin: 0 0 .5rem 0; 
  font-size: 1.25rem;
  line-height: 1.3;
}

.curated-meta .desc { 
  color: #b3b3b3; 
  font-size: .875rem; 
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.rail-list { 
  background: #181818;
  border-radius: 8px;
  padding: 0.75rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}

.rail-item { 
  display: grid; 
  grid-template-columns: 48px 1fr auto; 
  gap: .75rem; 
  align-items: center; 
  background: transparent;
  border: none;
  border-radius: 4px; 
  padding: .75rem; 
  cursor: pointer; 
  transition: all 0.2s;
  position: relative;
}

.rail-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 0;
  background: linear-gradient(180deg, #4a9eff 0%, #1ed760 100%);
  border-radius: 0 2px 2px 0;
  transition: height 0.2s;
}

.rail-item:hover::before {
  height: 60%;
}

.rail-item:hover { 
  background: #282828; 
  padding-left: 1rem;
}

.rail-cover { 
  width: 48px; 
  height: 48px; 
  border-radius: 4px; 
  object-fit: cover; 
  box-shadow: 0 2px 8px rgba(0,0,0,0.4);
}

.rail-item .meta {
  min-width: 0;
}

.rail-item .name { 
  color: #ffffff; 
  font-weight: 500; 
  font-size: .875rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rail-item .artist { 
  color: #b3b3b3; 
  font-size: .75rem; 
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rail-item .time { 
  color: #6a6a6a; 
  text-align: right; 
  font-size: .875rem;
  font-weight: 600;
}

.banner {
  margin: 0 0 1rem 0;
}

.banner :deep(.el-carousel__container) {
  border-radius: 8px;
  overflow: hidden;
}

.banner-slide {
  height: 280px;
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: flex-end;
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  background-color: #282828;
}

.banner-slide::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.7) 100%);
  z-index: 1;
}

.banner-content {
  padding: 0 0 2rem 2rem;
  position: relative;
  z-index: 2;
}

.banner-title {
  font-size: 3rem;
  font-weight: 900;
  color: #ffffff;
  margin-bottom: .5rem;
  letter-spacing: -.02em;
}

.banner-sub { 
  color: #b3b3b3; 
  font-size: 1rem;
  margin-bottom: 1.5rem;
  font-weight: 400;
}

.banner-actions { 
  display: flex; 
  gap: 1rem; 
}

.banner-actions .el-button {
  transition: all 0.2s ease;
}

.banner-actions .el-button:hover {
  transform: scale(1.05);
}

.block-section { margin: 2rem 0; }
.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: .75rem; }
.section-title { font-size: 1.25rem; color: var(--text-strong); font-weight: 800; letter-spacing: .08em; }
.section-subtitle { margin: 0; color: var(--text-muted); font-size: .95rem; }

.quick-nav { position: sticky; top: 64px; z-index: 5; padding: .5rem 0; backdrop-filter: blur(8px); }
.nav-chips { display: flex; gap: .5rem; overflow: auto; padding: 0 2rem; }
.chip { background: var(--panel-bg); border: 1px solid var(--panel-border); color: var(--text-strong); padding: .4rem .9rem; border-radius: 999px; cursor: pointer; }
.chip:hover { border-color: var(--primary); }

.tracks-list { display: flex; flex-direction: column; gap: .5rem; }
.track-row {
  display: grid;
  grid-template-columns: 36px 56px 1fr 80px;
  gap: .75rem;
  align-items: center;
  background: rgba(26,31,58,0.85);
  border: 1px solid rgba(1,205,254,0.25);
  border-radius: 10px;
  padding: .5rem .75rem;
  cursor: pointer;
}
.track-row:hover { border-color: var(--primary); box-shadow: 0 12px 28px rgba(155,140,255,.20); }
.track-index { color: var(--text-muted); font-weight: 800; text-align: center; }
.track-cover { width: 56px; height: 56px; border-radius: 8px; object-fit: cover; }
.track-meta .track-title { color: var(--text-strong); font-weight: 700; }
.track-meta .track-artist { color: var(--text-muted); font-size: .9rem; }
.track-extra { color: var(--text-primary); text-align: right; }

.grid-cards {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 1rem;
}
.albums { grid-auto-rows: 1fr; }
.albums .card.hero { grid-column: span 2; grid-row: span 2; }
.card { 
  background: #181818; 
  border: none;
  border-radius: 8px; 
  padding: 1rem; 
  cursor: pointer; 
  transition: background 0.2s ease;
}

.card:hover { 
  background: #282828;
}
.card-cover { width: 100%; aspect-ratio: 1/1; object-fit: cover; border-radius: 8px; }
.card-title { margin-top: .5rem; color: var(--text-white); font-weight: 700; }
.card-sub { color: var(--text-primary); font-size: .9rem; }
.row-scroll { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(180px, 1fr); gap: 1rem; overflow-x: auto; padding-bottom: .25rem; scroll-snap-type: x mandatory; }
.reco-card { scroll-snap-align: start; min-width: 180px; }

.playlists .playlist-cover { width: 100%; aspect-ratio: 1/1; border-radius: 8px; overflow: hidden; }
.playlists .playlist-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }

.empty { color: var(--text-primary); padding: .75rem 0; }

@media (max-width: 1200px) {
  .grid-cards { grid-template-columns: repeat(4, 1fr); }
}
@media (max-width: 768px) {
  .grid-cards { grid-template-columns: repeat(2, 1fr); }
  .track-row { grid-template-columns: 28px 48px 1fr 60px; }
}
@media (max-width: 480px) {
  .grid-cards { grid-template-columns: 1fr; }
}

@media (min-width: 1024px) {
  .tracks-list { display: grid; grid-template-columns: 1fr 1fr; gap: .75rem; }
}
</style>
