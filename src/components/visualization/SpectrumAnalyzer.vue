<template>
  <div class="spectrum-analyzer">
    <div class="analyzer-header">
      <h3>频谱分析器</h3>
      <div class="controls">
        <el-button-group>
          <el-button 
            :type="mode === 'bars' ? 'primary' : 'default'"
            @click="setMode('bars')"
            size="small"
          >
            柱状图
          </el-button>
          <el-button 
            :type="mode === 'line' ? 'primary' : 'default'"
            @click="setMode('line')"
            size="small"
          >
            线性图
          </el-button>
          <el-button 
            :type="mode === 'circular' ? 'primary' : 'default'"
            @click="setMode('circular')"
            size="small"
          >
            圆形图
          </el-button>
        </el-button-group>
        
        <el-slider
          v-model="sensitivity"
          :min="0.1"
          :max="3.0"
          :step="0.1"
          @change="updateSensitivity"
          class="sensitivity-slider"
        />
        <span class="slider-label">敏感度</span>
      </div>
    </div>
    
    <div class="analyzer-content">
      <canvas 
        ref="canvasRef" 
        class="spectrum-canvas"
        :width="canvasWidth"
        :height="canvasHeight"
      />
      
      <div class="frequency-labels" v-if="mode === 'bars'">
        <div 
          v-for="(label, index) in frequencyLabels" 
          :key="index"
          class="frequency-label"
          :style="{ left: `${(index / (frequencyLabels.length - 1)) * 100}%` }"
        >
          {{ label }}
        </div>
      </div>
    </div>
    
    <div class="analyzer-info">
      <div class="info-item">
        <span class="label">峰值频率:</span>
        <span class="value">{{ peakFrequency }} Hz</span>
      </div>
      <div class="info-item">
        <span class="label">平均能量:</span>
        <span class="value">{{ averageEnergy.toFixed(2) }}</span>
      </div>
      <div class="info-item">
        <span class="label">频谱质心:</span>
        <span class="value">{{ spectralCentroid.toFixed(2) }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, watch } from 'vue'

export default {
  name: 'SpectrumAnalyzer',
  props: {
    audioData: {
      type: Object,
      default: () => null
    },
    width: {
      type: Number,
      default: 800
    },
    height: {
      type: Number,
      default: 300
    }
  },
  setup(props) {
    const canvasRef = ref(null)
    const mode = ref('bars')
    const sensitivity = ref(1.0)
    
    const canvasWidth = ref(props.width)
    const canvasHeight = ref(props.height)
    
    // 频谱数据
    const frequencyData = ref(null)
    const peakFrequency = ref(0)
    const averageEnergy = ref(0)
    const spectralCentroid = ref(0)
    
    // 频率标签
    const frequencyLabels = ref(['20Hz', '100Hz', '1kHz', '10kHz', '20kHz'])
    
    // 动画相关
    let animationId = null
    let ctx = null
    
    // 颜色配置
    const colors = {
      bars: {
        low: '#00ff88',
        mid: '#ffaa00',
        high: '#ff0088'
      },
      line: '#00ff88',
      circular: '#00ff88'
    }
    
    const initializeCanvas = () => {
      if (canvasRef.value) {
        ctx = canvasRef.value.getContext('2d')
        canvasRef.value.width = canvasWidth.value
        canvasRef.value.height = canvasHeight.value
      }
    }
    
    const drawBars = () => {
      if (!ctx || !frequencyData.value) return
      
      ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
      
      const barWidth = canvasWidth.value / frequencyData.value.length
      const maxHeight = canvasHeight.value * 0.8
      
      frequencyData.value.forEach((value, index) => {
        const height = (value / 255) * maxHeight * sensitivity.value
        const x = index * barWidth
        const y = canvasHeight.value - height
        
        // 根据频率范围选择颜色
        let color
        if (index < frequencyData.value.length / 3) {
          color = colors.bars.low
        } else if (index < (frequencyData.value.length * 2) / 3) {
          color = colors.bars.mid
        } else {
          color = colors.bars.high
        }
        
        // 绘制柱状图
        ctx.fillStyle = color
        ctx.fillRect(x, y, barWidth - 1, height)
        
        // 添加渐变效果
        const gradient = ctx.createLinearGradient(0, y, 0, canvasHeight.value)
        gradient.addColorStop(0, color)
        gradient.addColorStop(1, 'transparent')
        ctx.fillStyle = gradient
        ctx.fillRect(x, y, barWidth - 1, height)
      })
    }
    
    const drawLine = () => {
      if (!ctx || !frequencyData.value) return
      
      ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
      
      const stepX = canvasWidth.value / frequencyData.value.length
      const maxHeight = canvasHeight.value * 0.8
      
      ctx.beginPath()
      ctx.strokeStyle = colors.line
      ctx.lineWidth = 2
      
      frequencyData.value.forEach((value, index) => {
        const x = index * stepX
        const y = canvasHeight.value - ((value / 255) * maxHeight * sensitivity.value)
        
        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })
      
      ctx.stroke()
      
      // 填充区域
      ctx.lineTo(canvasWidth.value, canvasHeight.value)
      ctx.lineTo(0, canvasHeight.value)
      ctx.closePath()
      
      const gradient = ctx.createLinearGradient(0, 0, 0, canvasHeight.value)
      gradient.addColorStop(0, colors.line + '80')
      gradient.addColorStop(1, 'transparent')
      ctx.fillStyle = gradient
      ctx.fill()
    }
    
    const drawCircular = () => {
      if (!ctx || !frequencyData.value) return
      
      ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
      
      const centerX = canvasWidth.value / 2
      const centerY = canvasHeight.value / 2
      const radius = Math.min(canvasWidth.value, canvasHeight.value) / 2 - 20
      
      const angleStep = (Math.PI * 2) / frequencyData.value.length
      
      frequencyData.value.forEach((value, index) => {
        const angle = index * angleStep
        const barHeight = (value / 255) * radius * 0.8 * sensitivity.value
        
        const x1 = centerX + Math.cos(angle) * radius
        const y1 = centerY + Math.sin(angle) * radius
        const x2 = centerX + Math.cos(angle) * (radius + barHeight)
        const y2 = centerY + Math.sin(angle) * (radius + barHeight)
        
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.strokeStyle = colors.circular
        ctx.lineWidth = 2
        ctx.stroke()
      })
    }
    
    const updateSpectrum = () => {
      if (!frequencyData.value) return
      
      switch (mode.value) {
        case 'bars':
          drawBars()
          break
        case 'line':
          drawLine()
          break
        case 'circular':
          drawCircular()
          break
      }
    }
    
    const calculateSpectrumFeatures = () => {
      if (!frequencyData.value) return
      
      // 计算峰值频率
      let maxIndex = 0
      let maxValue = 0
      frequencyData.value.forEach((value, index) => {
        if (value > maxValue) {
          maxValue = value
          maxIndex = index
        }
      })
      peakFrequency.value = Math.round((maxIndex / frequencyData.value.length) * 20000)
      
      // 计算平均能量
      const sum = frequencyData.value.reduce((acc, value) => acc + value, 0)
      averageEnergy.value = sum / frequencyData.value.length
      
      // 计算频谱质心
      let weightedSum = 0
      let magnitudeSum = 0
      frequencyData.value.forEach((value, index) => {
        weightedSum += index * value
        magnitudeSum += value
      })
      spectralCentroid.value = magnitudeSum > 0 ? weightedSum / magnitudeSum : 0
    }
    
    const animate = () => {
      updateSpectrum()
      animationId = requestAnimationFrame(animate)
    }
    
    const setMode = (newMode) => {
      mode.value = newMode
    }
    
    const updateSensitivity = (value) => {
      sensitivity.value = value
    }
    
    // 监听音频数据变化
    watch(() => props.audioData, (newData) => {
      if (newData && newData.frequencyData) {
        frequencyData.value = newData.frequencyData
        calculateSpectrumFeatures()
      }
    }, { deep: true })
    
    onMounted(() => {
      initializeCanvas()
      animate()
    })
    
    onUnmounted(() => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    })
    
    return {
      canvasRef,
      mode,
      sensitivity,
      canvasWidth,
      canvasHeight,
      frequencyLabels,
      peakFrequency,
      averageEnergy,
      spectralCentroid,
      setMode,
      updateSensitivity
    }
  }
}
</script>

<style scoped>
.spectrum-analyzer {
  background: var(--panel-bg);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-strong);
  backdrop-filter: blur(10px);
}

.analyzer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.analyzer-header h3 {
  margin: 0;
  color: var(--text-strong);
  font-size: 1.2rem;
}

.controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.sensitivity-slider {
  width: 100px;
}

.slider-label {
  font-size: 0.9rem;
  color: var(--text-muted);
  white-space: nowrap;
}

.analyzer-content {
  position: relative;
  margin-bottom: 1rem;
}

.spectrum-canvas {
  width: 100%;
  height: 300px;
  border-radius: 8px;
  background: #000;
  display: block;
}

.frequency-labels {
  position: absolute;
  bottom: -20px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
}

.frequency-label {
  font-size: 0.8rem;
  color: var(--text-muted);
  transform: translateX(-50%);
}

.analyzer-info {
  display: flex;
  justify-content: space-around;
  padding-top: 1rem;
  border-top: 1px solid var(--panel-border);
}

.info-item {
  text-align: center;
}

.info-item .label {
  display: block;
  font-size: 0.9rem;
  color: var(--text-muted);
  margin-bottom: 0.25rem;
}

.info-item .value {
  display: block;
  font-size: 1.1rem;
  font-weight: bold;
  color: var(--text-strong);
}

@media (max-width: 768px) {
  .analyzer-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .controls {
    justify-content: center;
  }
  
  .analyzer-info {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .info-item .label,
  .info-item .value {
    display: inline;
  }
}
</style>
