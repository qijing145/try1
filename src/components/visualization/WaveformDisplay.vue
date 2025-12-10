<template>
  <div class="waveform-display">
    <div class="display-header">
      <h3>波形显示器</h3>
      <div class="controls">
        <el-button-group>
          <el-button 
            :type="displayMode === 'oscilloscope' ? 'primary' : 'default'"
            @click="setDisplayMode('oscilloscope')"
            size="small"
          >
            示波器
          </el-button>
          <el-button 
            :type="displayMode === 'waveform' ? 'primary' : 'default'"
            @click="setDisplayMode('waveform')"
            size="small"
          >
            波形图
          </el-button>
          <el-button 
            :type="displayMode === 'waterfall' ? 'primary' : 'default'"
            @click="setDisplayMode('waterfall')"
            size="small"
          >
            瀑布图
          </el-button>
        </el-button-group>
        
        <el-slider
          v-model="timeScale"
          :min="0.1"
          :max="5.0"
          :step="0.1"
          @change="updateTimeScale"
          class="time-scale-slider"
        />
        <span class="slider-label">时间缩放</span>
      </div>
    </div>
    
    <div class="display-content">
      <canvas 
        ref="canvasRef" 
        class="waveform-canvas"
        :width="canvasWidth"
        :height="canvasHeight"
      />
      
      <div class="time-labels" v-if="displayMode === 'waveform'">
        <div 
          v-for="(label, index) in timeLabels" 
          :key="index"
          class="time-label"
          :style="{ left: `${(index / (timeLabels.length - 1)) * 100}%` }"
        >
          {{ label }}
        </div>
      </div>
    </div>
    
    <div class="display-info">
      <div class="info-item">
        <span class="label">RMS:</span>
        <span class="value">{{ rms.toFixed(3) }}</span>
      </div>
      <div class="info-item">
        <span class="label">峰值:</span>
        <span class="value">{{ peak.toFixed(3) }}</span>
      </div>
      <div class="info-item">
        <span class="label">过零率:</span>
        <span class="value">{{ zeroCrossingRate.toFixed(3) }}</span>
      </div>
      <div class="info-item">
        <span class="label">动态范围:</span>
        <span class="value">{{ dynamicRange.toFixed(1) }} dB</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, watch } from 'vue'

export default {
  name: 'WaveformDisplay',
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
      default: 200
    }
  },
  setup(props) {
    const canvasRef = ref(null)
    const displayMode = ref('oscilloscope')
    const timeScale = ref(1.0)
    
    const canvasWidth = ref(props.width)
    const canvasHeight = ref(props.height)
    
    // 波形数据
    const timeDomainData = ref(null)
    const rms = ref(0)
    const peak = ref(0)
    const zeroCrossingRate = ref(0)
    const dynamicRange = ref(0)
    
    // 时间标签
    const timeLabels = ref(['0ms', '5ms', '10ms', '15ms', '20ms'])
    
    // 瀑布图数据
    const waterfallData = ref([])
    const maxWaterfallLines = 100
    
    // 动画相关
    let animationId = null
    let ctx = null
    
    // 颜色配置
    const colors = {
      oscilloscope: '#00ff88',
      waveform: '#ffaa00',
      waterfall: '#0088ff'
    }
    
    const initializeCanvas = () => {
      if (canvasRef.value) {
        ctx = canvasRef.value.getContext('2d')
        canvasRef.value.width = canvasWidth.value
        canvasRef.value.height = canvasHeight.value
      }
    }
    
    const drawOscilloscope = () => {
      if (!ctx || !timeDomainData.value) return
      
      ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
      
      const centerY = canvasHeight.value / 2
      const stepX = canvasWidth.value / timeDomainData.value.length
      
      ctx.beginPath()
      ctx.strokeStyle = colors.oscilloscope
      ctx.lineWidth = 2
      
      timeDomainData.value.forEach((value, index) => {
        const x = index * stepX
        const normalizedValue = (value - 128) / 128
        const y = centerY - (normalizedValue * centerY * timeScale.value)
        
        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })
      
      ctx.stroke()
      
      // 绘制中心线
      ctx.beginPath()
      ctx.strokeStyle = '#666'
      ctx.lineWidth = 1
      ctx.setLineDash([5, 5])
      ctx.moveTo(0, centerY)
      ctx.lineTo(canvasWidth.value, centerY)
      ctx.stroke()
      ctx.setLineDash([])
    }
    
    const drawWaveform = () => {
      if (!ctx || !timeDomainData.value) return
      
      ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
      
      const stepX = canvasWidth.value / timeDomainData.value.length
      const maxHeight = canvasHeight.value * 0.8
      
      // 绘制正半波
      ctx.beginPath()
      ctx.strokeStyle = colors.waveform
      ctx.lineWidth = 2
      
      timeDomainData.value.forEach((value, index) => {
        const x = index * stepX
        const normalizedValue = (value - 128) / 128
        const height = Math.abs(normalizedValue) * maxHeight * timeScale.value
        const y = canvasHeight.value / 2 - (normalizedValue > 0 ? height : 0)
        
        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })
      
      ctx.stroke()
      
      // 填充区域
      ctx.lineTo(canvasWidth.value, canvasHeight.value / 2)
      ctx.lineTo(0, canvasHeight.value / 2)
      ctx.closePath()
      
      const gradient = ctx.createLinearGradient(0, 0, 0, canvasHeight.value)
      gradient.addColorStop(0, colors.waveform + '80')
      gradient.addColorStop(1, 'transparent')
      ctx.fillStyle = gradient
      ctx.fill()
    }
    
    const drawWaterfall = () => {
      if (!ctx || !timeDomainData.value) return
      
      // 添加新的数据行到瀑布图
      waterfallData.value.unshift([...timeDomainData.value])
      
      // 限制瀑布图行数
      if (waterfallData.value.length > maxWaterfallLines) {
        waterfallData.value.pop()
      }
      
      ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
      
      const stepX = canvasWidth.value / timeDomainData.value.length
      const stepY = canvasHeight.value / maxWaterfallLines
      
      waterfallData.value.forEach((lineData, lineIndex) => {
        lineData.forEach((value, index) => {
          const x = index * stepX
          const y = lineIndex * stepY
          const normalizedValue = value / 255
          
          // 根据值设置颜色强度
          const intensity = Math.floor(normalizedValue * 255)
          const color = `rgb(${intensity}, ${intensity}, ${intensity})`
          
          ctx.fillStyle = color
          ctx.fillRect(x, y, stepX, stepY)
        })
      })
    }
    
    const updateWaveform = () => {
      if (!timeDomainData.value) return
      
      switch (displayMode.value) {
        case 'oscilloscope':
          drawOscilloscope()
          break
        case 'waveform':
          drawWaveform()
          break
        case 'waterfall':
          drawWaterfall()
          break
      }
    }
    
    const calculateWaveformFeatures = () => {
      if (!timeDomainData.value) return
      
      // 计算RMS
      let sumSquares = 0
      timeDomainData.value.forEach(value => {
        const normalized = (value - 128) / 128
        sumSquares += normalized * normalized
      })
      rms.value = Math.sqrt(sumSquares / timeDomainData.value.length)
      
      // 计算峰值
      let maxPeakValue = 0
      timeDomainData.value.forEach(value => {
        const normalized = Math.abs((value - 128) / 128)
        if (normalized > maxPeakValue) {
          maxPeakValue = normalized
        }
      })
      peak.value = maxPeakValue
      
      // 计算过零率
      let crossings = 0
      for (let i = 1; i < timeDomainData.value.length; i++) {
        if ((timeDomainData.value[i] >= 128) !== (timeDomainData.value[i - 1] >= 128)) {
          crossings++
        }
      }
      zeroCrossingRate.value = crossings / (timeDomainData.value.length - 1)
      
      // 计算动态范围
      const minValue = Math.min(...timeDomainData.value)
      const maxRangeValue = Math.max(...timeDomainData.value)
      dynamicRange.value = 20 * Math.log10((maxRangeValue - minValue) / 128)
    }
    
    const animate = () => {
      updateWaveform()
      animationId = requestAnimationFrame(animate)
    }
    
    const setDisplayMode = (mode) => {
      displayMode.value = mode
      if (mode === 'waterfall') {
        waterfallData.value = []
      }
    }
    
    const updateTimeScale = (value) => {
      timeScale.value = value
    }
    
    // 监听音频数据变化
    watch(() => props.audioData, (newData) => {
      if (newData && newData.timeDomainData) {
        timeDomainData.value = newData.timeDomainData
        calculateWaveformFeatures()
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
      displayMode,
      timeScale,
      canvasWidth,
      canvasHeight,
      timeLabels,
      rms,
      peak,
      zeroCrossingRate,
      dynamicRange,
      setDisplayMode,
      updateTimeScale
    }
  }
}
</script>

<style scoped>
.waveform-display {
  background: var(--panel-bg);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-strong);
  backdrop-filter: blur(10px);
}

.display-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.display-header h3 {
  margin: 0;
  color: var(--text-strong);
  font-size: 1.2rem;
}

.controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.time-scale-slider {
  width: 100px;
}

.slider-label {
  font-size: 0.9rem;
  color: var(--text-muted);
  white-space: nowrap;
}

.display-content {
  position: relative;
  margin-bottom: 1rem;
}

.waveform-canvas {
  width: 100%;
  height: 200px;
  border-radius: 8px;
  background: #000;
  display: block;
}

.time-labels {
  position: absolute;
  bottom: -20px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
}

.time-label {
  font-size: 0.8rem;
  color: var(--text-muted);
  transform: translateX(-50%);
}

.display-info {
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
  .display-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .controls {
    justify-content: center;
  }
  
  .display-info {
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
