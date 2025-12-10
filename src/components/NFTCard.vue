<template>
  <div class="nft-card" :class="rarityClass" @click="$emit('play', item)">
    <div class="nft-card-inner">
      <!-- 封面图 -->
      <div class="nft-cover">
        <img :src="item.cover" :alt="item.title" @error="handleImageError" />
        <div class="nft-overlay">
          <el-button 
            :icon="VideoPlay" 
            circle 
            size="large"
            type="primary"
            @click.stop="$emit('play', item)"
          />
        </div>
        
        <!-- 稀有度标签 -->
        <div class="rarity-badge" :class="rarityClass">
          <span>{{ rarityLabel }}</span>
        </div>
        
        <!-- 已收藏标记 -->
        <div v-if="item.owned" class="owned-badge">
          <el-icon><Check /></el-icon>
        </div>
      </div>

      <!-- 卡片内容 -->
      <div class="nft-content">
        <div class="nft-header">
          <h3 class="nft-title">{{ item.title }}</h3>
          <el-icon v-if="item.verified" class="verified-icon"><Select /></el-icon>
        </div>

        <div class="nft-artist">
          <img :src="item.artistAvatar || defaultAvatar" class="artist-avatar" />
          <span>{{ item.artist }}</span>
        </div>

        <div class="nft-stats">
          <div class="stat-item">
            <el-icon><Headset /></el-icon>
            <span>{{ formatPlays(item.plays) }}</span>
          </div>
          <div class="stat-item">
            <el-icon><Star /></el-icon>
            <span>{{ item.rating || '4.8' }}</span>
          </div>
        </div>

        <div class="nft-tags">
          <span v-for="tag in item.tags?.slice(0, 3)" :key="tag" class="tag">
            {{ tag }}
          </span>
        </div>

        <div class="nft-edition">
          <span class="edition-label">版本</span>
          <span class="edition-value">#{{ item.edition }}/{{ item.totalSupply }}</span>
        </div>

        <!-- 操作按钮 -->
        <div class="nft-actions">
          <el-button 
            v-if="!item.owned"
            type="primary" 
            size="small"
            @click.stop="$emit('collect', item)"
          >
            <el-icon><Plus /></el-icon>
            收藏
          </el-button>
          <el-button 
            v-else
            size="small"
            disabled
          >
            <el-icon><Check /></el-icon>
            已收藏
          </el-button>
          <el-button 
            :icon="Share" 
            size="small"
            @click.stop="handleShare"
          />
        </div>
      </div>
    </div>

    <!-- 发光效果 -->
    <div class="nft-glow" :class="rarityClass"></div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { VideoPlay, Star, Headset, Plus, Share, Check, Select } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

export default {
  name: 'NFTCard',
  components: { VideoPlay, Star, Headset, Plus, Share, Check, Select },
  props: {
    item: {
      type: Object,
      required: true
    }
  },
  emits: ['play', 'collect'],
  setup(props) {
    const defaultAvatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'

    const rarityClass = computed(() => {
      return `rarity-${props.item.rarity || 'common'}`
    })

    const rarityLabel = computed(() => {
      const labels = {
        common: '普通',
        rare: '稀有',
        epic: '史诗',
        legendary: '传说'
      }
      return labels[props.item.rarity] || '普通'
    })

    const formatPlays = (plays) => {
      if (!plays) return '0'
      if (plays >= 1000000) return `${(plays / 1000000).toFixed(1)}M`
      if (plays >= 1000) return `${(plays / 1000).toFixed(1)}K`
      return plays.toString()
    }

    const handleImageError = (e) => {
      e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDQwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSI0MDAiIGZpbGw9IiMxYTFmMjMiLz48Y2lyY2xlIGN4PSIyMDAiIGN5PSIyMDAiIHI9IjgwIiBmaWxsPSIjMmEyZjM4Ii8+PC9zdmc+'
    }

    const handleShare = () => {
      ElMessage.success('分享功能开发中...')
    }

    return {
      rarityClass,
      rarityLabel,
      formatPlays,
      handleImageError,
      handleShare,
      defaultAvatar,
      VideoPlay,
      Star,
      Headset,
      Plus,
      Share,
      Check,
      Select
    }
  }
}
</script>

<style scoped>
.nft-card {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  background: linear-gradient(135deg, #1a1d23 0%, #252a32 100%);
  border: 2px solid transparent;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.nft-card-inner {
  position: relative;
  z-index: 2;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.nft-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

/* 稀有度边框颜色 */
.nft-card.rarity-common { border-color: rgba(156, 163, 175, 0.3); }
.nft-card.rarity-rare { border-color: rgba(59, 130, 246, 0.5); }
.nft-card.rarity-epic { border-color: rgba(168, 85, 247, 0.5); }
.nft-card.rarity-legendary { border-color: rgba(251, 191, 36, 0.6); }

.nft-card:hover.rarity-common { border-color: rgba(156, 163, 175, 0.6); }
.nft-card:hover.rarity-rare { border-color: rgba(59, 130, 246, 0.8); }
.nft-card:hover.rarity-epic { border-color: rgba(168, 85, 247, 0.8); }
.nft-card:hover.rarity-legendary { border-color: rgba(251, 191, 36, 1); }

/* 发光效果 */
.nft-glow {
  position: absolute;
  inset: -2px;
  border-radius: 16px;
  opacity: 0;
  transition: opacity 0.4s;
  z-index: 1;
  pointer-events: none;
}

.nft-card:hover .nft-glow {
  opacity: 0.6;
}

.nft-glow.rarity-common { background: radial-gradient(circle at 50% 0%, rgba(156, 163, 175, 0.2), transparent 70%); }
.nft-glow.rarity-rare { background: radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.3), transparent 70%); }
.nft-glow.rarity-epic { background: radial-gradient(circle at 50% 0%, rgba(168, 85, 247, 0.3), transparent 70%); }
.nft-glow.rarity-legendary { 
  background: radial-gradient(circle at 50% 0%, rgba(251, 191, 36, 0.4), transparent 70%);
  animation: legendary-pulse 2s ease-in-out infinite;
}

@keyframes legendary-pulse {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.8; }
}

/* 封面 */
.nft-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  background: #1a1d23;
}

.nft-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s;
}

.nft-card:hover .nft-cover img {
  transform: scale(1.1);
}

.nft-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.nft-card:hover .nft-overlay {
  opacity: 1;
}

/* 稀有度标签 */
.rarity-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  backdrop-filter: blur(8px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.rarity-badge.rarity-common { background: rgba(156, 163, 175, 0.9); color: #1f2937; }
.rarity-badge.rarity-rare { background: rgba(59, 130, 246, 0.9); color: #ffffff; }
.rarity-badge.rarity-epic { background: rgba(168, 85, 247, 0.9); color: #ffffff; }
.rarity-badge.rarity-legendary { 
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.95), rgba(245, 158, 11, 0.95));
  color: #1f2937;
  animation: shine 2s ease-in-out infinite;
}

@keyframes shine {
  0%, 100% { box-shadow: 0 0 20px rgba(251, 191, 36, 0.5); }
  50% { box-shadow: 0 0 30px rgba(251, 191, 36, 0.8); }
}

/* 已收藏标记 */
.owned-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #10b981, #059669);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

/* 卡片内容 */
.nft-content {
  padding: 1.25rem;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.nft-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nft-title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: #ffffff;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.verified-icon {
  color: #3b82f6;
  font-size: 18px;
  flex-shrink: 0;
}

.nft-artist {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #9ca3af;
  font-size: 0.9rem;
}

.artist-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid #374151;
}

.nft-stats {
  display: flex;
  gap: 1rem;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #9ca3af;
  font-size: 0.85rem;
}

.stat-item .el-icon {
  color: #6b7280;
}

.nft-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.tag {
  padding: 4px 10px;
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.3);
  border-radius: 12px;
  font-size: 0.75rem;
  color: #60a5fa;
  font-weight: 500;
}

.nft-edition {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  font-size: 0.85rem;
}

.edition-label {
  color: #9ca3af;
}

.edition-value {
  color: #ffffff;
  font-weight: 600;
}

.nft-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: auto;
}

.nft-actions .el-button {
  flex: 1;
}

/* 响应式 */
@media (max-width: 768px) {
  .nft-content {
    padding: 1rem;
    gap: 0.5rem;
  }

  .nft-title {
    font-size: 1rem;
  }
}
</style>

