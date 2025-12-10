<template>
  <div class="bar-visualizer">
    <canvas ref="canvasRef" class="visualizer-canvas"></canvas>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, watch } from 'vue'

export default {
  name: 'BarVisualizer',
  props: {
    audioData: {
      type: Object,
      default: () => null
    },
    height: {
      type: Number,
      default: 120
    },
    barCount: {
      type: Number,
      default: 64
    },
    sensitivity: {
      type: Number,
      default: 1.2
    },
    smoothness: {
      type: Number,
      default: 0.75
    },
    colorScheme: {
      type: String,
      default: 'gradient' // gradient, rainbow, neon
    },
    mirrorMode: {
      type: Boolean,
      default: true
    }
  },
  setup(props) {
    const canvasRef = ref(null)
    let ctx = null
    let animationId = null
    let previousBarHeights = []
    
    // 初始化canvas
    const initializeCanvas = () => {
      if (!canvasRef.value) return
      
      const canvas = canvasRef.value
      const container = canvas.parentElement
      
      canvas.width = container.clientWidth
      canvas.height = props.height
      
      ctx = canvas.getContext('2d')
    }
    
    // 获取颜色（根据配置方案）
    const getBarColor = (index, value, total) => {
      const t = index / total
      
      switch (props.colorScheme) {
        case 'rainbow': {
          const hue = t * 360
          return `hsl(${hue}, 80%, ${50 + value * 20}%)`
        }
        case 'neon': {
          const colors = [
            [74, 158, 255],   // 蓝色
            [185, 103, 255],  // 紫色
            [30, 215, 96],    // 绿色
            [255, 193, 7]     // 黄色
          ]
          const colorIdx = Math.floor(t * (colors.length - 1))
          const nextIdx = Math.min(colorIdx + 1, colors.length - 1)
          const localT = (t * (colors.length - 1)) % 1
          
          const r = colors[colorIdx][0] + (colors[nextIdx][0] - colors[colorIdx][0]) * localT
          const g = colors[colorIdx][1] + (colors[nextIdx][1] - colors[colorIdx][1]) * localT
          const b = colors[colorIdx][2] + (colors[nextIdx][2] - colors[colorIdx][2]) * localT
          
          const brightness = 1 + value * 0.3
          return `rgba(${r * brightness}, ${g * brightness}, ${b * brightness}, ${0.9 + value * 0.1})`
        }
        default: { // gradient
          const startColor = [74, 158, 255]   // #4a9eff
          const endColor = [30, 215, 96]      // #1ed760
          
          const r = startColor[0] + (endColor[0] - startColor[0]) * t
          const g = startColor[1] + (endColor[1] - startColor[1]) * t
          const b = startColor[2] + (endColor[2] - startColor[2]) * t
          
          const brightness = 1 + value * 0.2
          return `rgba(${r * brightness}, ${g * brightness}, ${b * brightness}, ${0.85 + value * 0.15})`
        }
      }
    }
    
    // 绘制柱状图
    const drawBars = () => {
      if (!ctx || !canvasRef.value) return
      
      const canvas = canvasRef.value
      const width = canvas.width
      const height = canvas.height
      
      // 清空画布
      ctx.clearRect(0, 0, width, height)
      
      // 获取频谱数据
      const frequencyData = props.audioData?.frequencyData
      if (!frequencyData || frequencyData.length === 0) {
        animationId = requestAnimationFrame(drawBars)
        return
      }
      
      // 计算柱状图参数
      const barCount = props.barCount
      const barWidth = width / barCount
      const gap = barWidth * 0.15
      const actualBarWidth = barWidth - gap
      
      // 采样频谱数据
      const dataStep = Math.floor(frequencyData.length / barCount)
      
      for (let i = 0; i < barCount; i++) {
        // 获取频谱数据点
        const dataIndex = i * dataStep
        const rawValue = frequencyData[dataIndex] / 255
        
        // 应用灵敏度
        let value = rawValue * props.sensitivity
        value = Math.min(value, 1)
        
        // 平滑处理（避免抖动）
        if (!previousBarHeights[i]) {
          previousBarHeights[i] = value
        } else {
          const alpha = Math.max(0.05, 1 - props.smoothness)
          previousBarHeights[i] = previousBarHeights[i] + (value - previousBarHeights[i]) * alpha
        }
        
        const smoothValue = previousBarHeights[i]
        
        // 计算柱子高度（镜像模式时分成上下两半）
        const maxBarHeight = props.mirrorMode ? height / 2 - 4 : height - 8
        const barHeight = smoothValue * maxBarHeight
        
        // 计算位置
        const x = i * barWidth + gap / 2
        
        if (props.mirrorMode) {
          // 镜像模式：上下对称
          const centerY = height / 2
          
          // 上半部分
          ctx.fillStyle = getBarColor(i, smoothValue, barCount)
          ctx.fillRect(x, centerY - barHeight, actualBarWidth, barHeight)
          
          // 下半部分（镜像）
          ctx.fillStyle = getBarColor(i, smoothValue * 0.8, barCount)
          ctx.fillRect(x, centerY, actualBarWidth, barHeight)
          
          // 添加顶部高光
          if (barHeight > 5) {
            const gradient = ctx.createLinearGradient(x, centerY - barHeight, x, centerY - barHeight + 3)
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)')
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
            ctx.fillStyle = gradient
            ctx.fillRect(x, centerY - barHeight, actualBarWidth, 3)
          }
        } else {
          // 普通模式：从底部向上
          const y = height - barHeight - 4
          
          ctx.fillStyle = getBarColor(i, smoothValue, barCount)
          ctx.fillRect(x, y, actualBarWidth, barHeight)
          
          // 添加顶部高光
          if (barHeight > 5) {
            const gradient = ctx.createLinearGradient(x, y, x, y + 3)
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)')
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
            ctx.fillStyle = gradient
            ctx.fillRect(x, y, actualBarWidth, 3)
          }
        }
      }
      
      animationId = requestAnimationFrame(drawBars)
    }
    
    // 窗口大小变化时重新初始化
    const handleResize = () => {
      initializeCanvas()
    }
    
    // 生命周期
    onMounted(() => {
      initializeCanvas()
      drawBars()
      window.addEventListener('resize', handleResize)
    })
    
    onUnmounted(() => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
      window.removeEventListener('resize', handleResize)
    })
    
    // 监听音频数据变化
    watch(() => props.audioData, () => {
      if (animationId === null) {
        drawBars()
      }
    }, { deep: true })
    
    return {
      canvasRef
    }
  }
}
</script>

<style scoped>
.bar-visualizer {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.2);
}

.visualizer-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>

