<template>
  <div class="particle-system-3d">
    <div class="system-header">
      <h3>3D粒子系统</h3>
      <div class="controls">
        <el-button-group>
          <el-button 
            :type="particleType === 'spheres' ? 'primary' : 'default'"
            @click="setParticleType('spheres')"
            size="small"
          >
            球体
          </el-button>
          <el-button 
            :type="particleType === 'cubes' ? 'primary' : 'default'"
            @click="setParticleType('cubes')"
            size="small"
          >
            立方体
          </el-button>
          <el-button 
            :type="particleType === 'lines' ? 'primary' : 'default'"
            @click="setParticleType('lines')"
            size="small"
          >
            线条
          </el-button>
        </el-button-group>
        
        <el-slider
          v-model="particleCount"
          :min="100"
          :max="5000"
          :step="100"
          @change="updateParticleCount"
          class="count-slider"
        />
        <span class="slider-label">粒子数量</span>
        
        <el-slider
          v-model="animationSpeed"
          :min="0.1"
          :max="3.0"
          :step="0.1"
          @change="updateAnimationSpeed"
          class="speed-slider"
        />
        <span class="slider-label">动画速度</span>
      </div>
    </div>
    
    <div class="system-content">
      <canvas 
        ref="canvasRef" 
        class="particle-canvas"
        :width="canvasWidth"
        :height="canvasHeight"
      />
      
      <div class="camera-controls">
        <el-button @click="resetCamera" size="small">重置视角</el-button>
        <el-button @click="toggleAutoRotate" size="small">
          {{ autoRotate ? '停止旋转' : '自动旋转' }}
        </el-button>
      </div>
    </div>
    
    <div class="system-info">
      <div class="info-item">
        <span class="label">粒子数量:</span>
        <span class="value">{{ particleCount }}</span>
      </div>
      <div class="info-item">
        <span class="label">FPS:</span>
        <span class="value">{{ fps }}</span>
      </div>
      <div class="info-item">
        <span class="label">渲染时间:</span>
        <span class="value">{{ renderTime }}ms</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as THREE from 'three'

export default {
  name: 'ParticleSystem3D',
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
      default: 600
    }
  },
  setup(props) {
    const canvasRef = ref(null)
    const particleType = ref('spheres')
    const particleCount = ref(1000)
    const animationSpeed = ref(1.0)
    const autoRotate = ref(true)
    
    const canvasWidth = ref(props.width)
    const canvasHeight = ref(props.height)
    
    // 性能监控
    const fps = ref(0)
    const renderTime = ref(0)
    
    // Three.js 相关
    let scene = null
    let camera = null
    let renderer = null
    let particles = null
    let animationId = null
    
    // 音频数据
    const frequencyData = ref(null)
    const timeDomainData = ref(null)
    
    // 性能监控
    let lastTime = 0
    let frameCount = 0
    
    const initializeThreeJS = () => {
      if (!canvasRef.value) return
      
      // 创建场景
      scene = new THREE.Scene()
      scene.background = new THREE.Color(0x000000)
      
      // 创建相机
      camera = new THREE.PerspectiveCamera(
        75,
        canvasWidth.value / canvasHeight.value,
        0.1,
        1000
      )
      camera.position.z = 50
      
      // 创建渲染器
      renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.value,
        antialias: true,
        alpha: true
      })
      renderer.setSize(canvasWidth.value, canvasHeight.value)
      renderer.setPixelRatio(window.devicePixelRatio)
      
      // 创建粒子系统
      createParticleSystem()
      
      // 添加光照
      const ambientLight = new THREE.AmbientLight(0x404040, 0.3)
      scene.add(ambientLight)
      
      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.7)
      directionalLight.position.set(5, 5, 5)
      scene.add(directionalLight)
      
      // 开始渲染循环
      animate()
    }
    
    const createParticleSystem = () => {
      if (particles) {
        scene.remove(particles)
      }
      
      const geometry = new THREE.BufferGeometry()
      const positions = new Float32Array(particleCount.value * 3)
      const colors = new Float32Array(particleCount.value * 3)
      const sizes = new Float32Array(particleCount.value)
      
      for (let i = 0; i < particleCount.value; i++) {
        // 位置
        positions[i * 3] = (Math.random() - 0.5) * 100
        positions[i * 3 + 1] = (Math.random() - 0.5) * 100
        positions[i * 3 + 2] = (Math.random() - 0.5) * 100
        
        // 颜色
        const hue = Math.random()
        const color = new THREE.Color().setHSL(hue, 0.8, 0.6)
        colors[i * 3] = color.r
        colors[i * 3 + 1] = color.g
        colors[i * 3 + 2] = color.b
        
        // 大小
        sizes[i] = Math.random() * 2 + 1
      }
      
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
      geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
      
      let material
      switch (particleType.value) {
        case 'spheres': {
          material = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
          })
          particles = new THREE.Points(geometry, material)
          break
        }
        case 'cubes': {
          const cubeGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5)
          const cubeMaterial = new THREE.MeshLambertMaterial({
            color: 0x00ff88,
            transparent: true,
            opacity: 0.8
          })
          particles = new THREE.InstancedMesh(cubeGeometry, cubeMaterial, particleCount.value)
          break
        }
        case 'lines': {
          material = new THREE.LineBasicMaterial({
            color: 0x00ff88,
            transparent: true,
            opacity: 0.6
          })
          particles = new THREE.LineSegments(geometry, material)
          break
        }
      }
      
      scene.add(particles)
    }
    
    const updateParticles = () => {
      if (!particles || !frequencyData.value) return
      
      const positions = particles.geometry.attributes.position.array
      const colors = particles.geometry.attributes.color.array
      
      // 根据音频数据更新粒子
      const energy = frequencyData.value.reduce((sum, val) => sum + val, 0) / frequencyData.value.length
      const energyScale = energy / 255
      
      for (let i = 0; i < particleCount.value; i++) {
        const i3 = i * 3
        
        // 根据音频能量调整粒子位置
        const audioInfluence = energyScale * 10
        positions[i3 + 1] += Math.sin(Date.now() * 0.001 + i * 0.01) * audioInfluence * animationSpeed.value
        
        // 根据频率数据调整颜色
        const freqIndex = Math.floor((i / particleCount.value) * frequencyData.value.length)
        const freqValue = frequencyData.value[freqIndex] / 255
        const hue = (freqValue + Date.now() * 0.0001) % 1
        const color = new THREE.Color().setHSL(hue, 0.8, 0.6)
        colors[i3] = color.r
        colors[i3 + 1] = color.g
        colors[i3 + 2] = color.b
      }
      
      particles.geometry.attributes.position.needsUpdate = true
      particles.geometry.attributes.color.needsUpdate = true
    }
    
    const animate = () => {
      const currentTime = Date.now()
      const deltaTime = currentTime - lastTime
      
      // 更新FPS
      frameCount++
      if (frameCount % 60 === 0) {
        fps.value = Math.round(1000 / deltaTime)
      }
      
      // 更新粒子
      updateParticles()
      
      // 自动旋转
      if (autoRotate.value) {
        camera.position.x = Math.cos(Date.now() * 0.0005) * 50
        camera.position.z = Math.sin(Date.now() * 0.0005) * 50
        camera.lookAt(0, 0, 0)
      }
      
      // 渲染
      const renderStart = Date.now()
      renderer.render(scene, camera)
      renderTime.value = Date.now() - renderStart
      
      lastTime = currentTime
      animationId = requestAnimationFrame(animate)
    }
    
    const setParticleType = (type) => {
      particleType.value = type
      createParticleSystem()
    }
    
    const updateParticleCount = (count) => {
      particleCount.value = count
      createParticleSystem()
    }
    
    const updateAnimationSpeed = (speed) => {
      animationSpeed.value = speed
    }
    
    const resetCamera = () => {
      camera.position.set(0, 0, 50)
      camera.lookAt(0, 0, 0)
    }
    
    const toggleAutoRotate = () => {
      autoRotate.value = !autoRotate.value
    }
    
    // 监听音频数据变化
    watch(() => props.audioData, (newData) => {
      if (newData) {
        if (newData.frequencyData) {
          frequencyData.value = newData.frequencyData
        }
        if (newData.timeDomainData) {
          timeDomainData.value = newData.timeDomainData
        }
      }
    }, { deep: true })
    
    onMounted(() => {
      initializeThreeJS()
    })
    
    onUnmounted(() => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
      if (renderer) {
        renderer.dispose()
      }
    })
    
    return {
      canvasRef,
      particleType,
      particleCount,
      animationSpeed,
      autoRotate,
      canvasWidth,
      canvasHeight,
      fps,
      renderTime,
      setParticleType,
      updateParticleCount,
      updateAnimationSpeed,
      resetCamera,
      toggleAutoRotate
    }
  }
}
</script>

<style scoped>
.particle-system-3d {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.system-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.system-header h3 {
  margin: 0;
  color: #333;
  font-size: 1.2rem;
}

.controls {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.count-slider,
.speed-slider {
  width: 100px;
}

.slider-label {
  font-size: 0.9rem;
  color: #666;
  white-space: nowrap;
}

.system-content {
  position: relative;
  margin-bottom: 1rem;
}

.particle-canvas {
  width: 100%;
  height: 600px;
  border-radius: 8px;
  background: #000;
  display: block;
}

.camera-controls {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  gap: 0.5rem;
}

.system-info {
  display: flex;
  justify-content: space-around;
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.info-item {
  text-align: center;
}

.info-item .label {
  display: block;
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.25rem;
}

.info-item .value {
  display: block;
  font-size: 1.1rem;
  font-weight: bold;
  color: #333;
}

@media (max-width: 768px) {
  .system-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .controls {
    justify-content: center;
  }
  
  .particle-canvas {
    height: 400px;
  }
  
  .system-info {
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
