<template>
  <canvas ref="radarCanvas" class="radar-canvas" :width="width" :height="height" />
</template>

<script>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'

export default {
  name: 'RadarVisualizer',
  props: {
    audioData: { type: Object, default: null },
    width: { type: Number, default: 400 },
    height: { type: Number, default: 300 }
  },
  setup(props) {
    const radarCanvas = ref(null)
    let ctx = null

    const draw = () => {
      if (!ctx) return
      const { width, height } = ctx.canvas
      ctx.clearRect(0, 0, width, height)

      // 背景
      ctx.fillStyle = '#0a0e27'
      ctx.fillRect(0, 0, width, height)

      // 坐标参数
      const cx = width / 2
      const cy = height / 2
      const radius = Math.min(cx, cy) - 10

      // 画同心圆
      ctx.strokeStyle = 'rgba(1,205,254,0.25)'
      ctx.lineWidth = 1
      for (let r = radius; r > 0; r -= radius / 4) {
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.stroke()
      }

      // 轴线
      ctx.beginPath()
      ctx.moveTo(cx - radius, cy)
      ctx.lineTo(cx + radius, cy)
      ctx.moveTo(cx, cy - radius)
      ctx.lineTo(cx, cy + radius)
      ctx.stroke()

      // 取特征：低/中/高频能量、RMS、谱质心、响度
      const features = props.audioData?.features || {}
      const values = [
        features.beatStrength?.bass || 0,
        features.beatStrength?.mid || 0,
        features.beatStrength?.high || 0,
        features.rms || 0,
        features.spectralCentroid || 0,
        features.loudness || 0
      ]
      const labels = ['低频', '中频', '高频', 'RMS', '质心', '响度']

      // 归一化
      const normalized = values.map((v, i) => {
        // 粗略归一化范围
        const ranges = [200, 200, 200, 0.5, 256, 255]
        return Math.max(0, Math.min(1, v / ranges[i]))
      })

      // 雷达顶点
      const n = normalized.length
      const points = normalized.map((nv, i) => {
        const angle = (-Math.PI / 2) + (i * 2 * Math.PI / n)
        const r = nv * radius
        return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
      })

      // 多边形填充
      ctx.beginPath()
      points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      })
      ctx.closePath()
      const gradient = ctx.createLinearGradient(0, 0, width, height)
      gradient.addColorStop(0, 'rgba(255,113,206,0.35)')
      gradient.addColorStop(1, 'rgba(1,205,254,0.35)')
      ctx.fillStyle = gradient
      ctx.fill()

      // 边框
      ctx.strokeStyle = 'rgba(255,113,206,0.8)'
      ctx.lineWidth = 2
      ctx.stroke()

      // 顶点发光
      ctx.fillStyle = '#01cdfe'
      points.forEach(p => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2)
        ctx.fill()
      })

      // 标签
      ctx.fillStyle = '#8fd3ff'
      ctx.font = '12px sans-serif'
      labels.forEach((label, i) => {
        const angle = (-Math.PI / 2) + (i * 2 * Math.PI / n)
        const tx = cx + (radius + 10) * Math.cos(angle)
        const ty = cy + (radius + 10) * Math.sin(angle)
        ctx.textAlign = Math.cos(angle) > 0.1 ? 'left' : (Math.cos(angle) < -0.1 ? 'right' : 'center')
        ctx.textBaseline = Math.sin(angle) > 0 ? 'top' : 'bottom'
        ctx.fillText(label, tx, ty)
      })
    }

    onMounted(() => {
      ctx = radarCanvas.value?.getContext('2d') || null
      draw()
    })

    watch(() => props.audioData, () => {
      draw()
    }, { deep: true })

    onBeforeUnmount(() => {
      ctx = null
    })

    return { radarCanvas }
  }
}
</script>

<style scoped>
.radar-canvas {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 12px;
  box-shadow: 0 0 20px rgba(1, 205, 254, 0.2);
  border: 1px solid rgba(1, 205, 254, 0.25);
  background: rgba(10, 14, 39, 0.6);
}
</style>


