<template>
  <div class="lyrics-karaoke">
    <div class="lyrics-controls" v-if="showToggles">
      <el-switch v-model="showTranslation" active-text="翻译" />
      <el-switch v-model="showRomaji" active-text="罗马音" />
    </div>
    <div class="lyrics-container" ref="containerRef">
      <div 
        v-for="(line, i) in lines" 
        :key="i" 
        class="lyric-line"
        :class="{ active: i === activeLineIndex }"
        :style="i === activeLineIndex ? activeStyle() : null"
      >
        <template v-if="line.words && line.words.length">
          <span 
            v-for="(word, wi) in line.words" 
            :key="wi" 
            class="lyric-word"
            :class="{ active: wi === (i === activeLineIndex ? activeWordIndex : -1) }"
          >{{ word.w }} </span>
        </template>
        <template v-else>
          {{ line.text }}
        </template>
        <template v-if="showTranslation && translations[i]">
          <div class="sub-line">{{ translations[i] }}</div>
        </template>
        <template v-if="showRomaji && romaji[i]">
          <div class="sub-line romaji">{{ romaji[i] }}</div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, watch, onMounted, nextTick } from 'vue'
import { parseEnhancedLRC, findActiveLineIndex, findActiveWordIndex } from '@/utils/lrc'

export default {
  name: 'LyricsKaraoke',
  props: {
    lrcText: { type: String, default: '' },
    currentTime: { type: Number, default: 0 },
    translations: { type: Array, default: () => [] },
    romaji: { type: Array, default: () => [] },
    showToggles: { type: Boolean, default: true },
    // 0-1 的音频能量，用于视觉强化
    energy: { type: Number, default: 0 }
  },
  setup(props) {
    const lines = ref([])
    const activeLineIndex = ref(-1)
    const activeWordIndex = ref(-1)
    const showTranslation = ref(false)
    const showRomaji = ref(false)
    const containerRef = ref(null)

    const parse = () => {
      lines.value = parseEnhancedLRC(props.lrcText)
    }

    const scrollIntoView = async () => {
      await nextTick()
      const container = containerRef.value
      if (!container) return
      const active = container.querySelector('.lyric-line.active')
      if (active) {
        const top = active.offsetTop - container.clientHeight / 2 + active.clientHeight / 2
        container.scrollTo({ top, behavior: 'smooth' })
      }
    }

    watch(() => props.lrcText, () => { parse(); activeLineIndex.value = -1; activeWordIndex.value = -1 })
    watch(() => props.currentTime, (t) => {
      activeLineIndex.value = findActiveLineIndex(lines.value, t)
      const words = lines.value[activeLineIndex.value]?.words || []
      activeWordIndex.value = findActiveWordIndex(words, t)
      scrollIntoView()
    })

    onMounted(parse)

    const activeStyle = () => {
      const scale = 1 + Math.min(Math.max(props.energy, 0), 1) * 0.12
      const glow = Math.round(props.energy * 14)
      return {
        transform: `scale(${scale})`,
        textShadow: glow > 0 ? `0 0 ${glow}px rgba(123,97,255,.7)` : 'none'
      }
    }

    return {
      lines,
      activeLineIndex,
      activeWordIndex,
      showTranslation,
      showRomaji,
      containerRef,
      activeStyle
    }
  }
}
</script>

<style scoped>
.lyrics-karaoke { max-height: 420px; display: flex; flex-direction: column; gap: .5rem; }
.lyrics-controls { display:flex; gap: 1rem; align-items:center; }
.lyrics-container { overflow: auto; max-height: 360px; padding: 1rem; background: rgba(255,255,255,.05); border-radius: 8px; }
.lyric-line { padding: .25rem 0; color: #9ab; transition: color .2s; }
.lyric-line.active { color: var(--text-strong); font-weight: 700; }
.lyric-word { opacity: .5; transition: opacity .1s; }
.lyric-word.active { opacity: 1; color: var(--primary); }
.sub-line { font-size: .9rem; color: #a9a; }
.sub-line.romaji { color: #9a9; }
</style>


