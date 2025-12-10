/**
 * 可视化引擎核心类 - 《绘律》
 * 基于Web Audio API的交互式音乐可视化系统
 * 参考设计：多层丝带波形 + 圆环频谱
 */
import * as THREE from 'three'

export class VisualizationEngine {
  constructor(canvas) {
    this.canvas = canvas
    this.scene = null
    this.camera = null
    this.renderer = null
    this.animationId = null
    this.isInitialized = false
    
    // 可视化对象
    this.ribbonLayers = [] // 多层丝带波形（主视觉）
    this.spectrumCubes = [] // 外圈频谱方块
    this.backgroundRings = [] // 背景同心圆
    this.coverMesh = null
    this.glowRing = null
    
    // 配置参数
    this.config = {
      backgroundColor: 0x1a1d23,
      ribbonCount: 12, // 丝带层数
      ribbonSegments: 256, // 每条丝带的段数
      spectrumCubeCount: 180, // 外圈频谱方块数量
      ringRadius: 5.5, // 主圆环半径
      coverRadius: 2.0, // 封面半径
      animationSpeed: 1.0,
      sensitivity: 1.5,
      smoothness: 0.75,
      colorScheme: 'rainbow',
      stylePreset: 'modern'
    }
    
    // 音频数据
    this.audioData = {
      frequencyData: null,
      timeDomainData: null,
      features: null
    }
    
    // 历史数据（用于平滑）
    this.previousBarHeights = []
    
    // 动画时间
    this.time = 0
  }

  /**
   * 初始化可视化引擎
   */
  initialize() {
    try {
      // 创建场景
      this.scene = new THREE.Scene()
      this.scene.background = new THREE.Color(this.config.backgroundColor)
      
      // 创建相机 - 俯视角度
      this.camera = new THREE.PerspectiveCamera(
        45,
        this.canvas.clientWidth / this.canvas.clientHeight,
        0.1,
        100
      )
      this.camera.position.set(0, 12, 0)
      this.camera.lookAt(0, 0, 0)
      
      // 创建渲染器
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true
      })
      this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight)
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      
      // 创建可视化对象（从底到顶）
      this.createBackgroundRings() // 背景同心圆
      this.createCenterCover() // 中心封面
      this.createMultiLayerRibbons() // 多层丝带波形（主视觉）
      this.createSpectrumCubes() // 外圈频谱方块
      this.createLighting()
      
      // 开始渲染循环
      this.startRenderLoop()
      
      this.isInitialized = true
      console.log('《绘律》可视化引擎初始化成功')
      
      return true
    } catch (error) {
      console.error('可视化引擎初始化失败:', error)
      return false
    }
  }

  /**
   * 背景同心圆网格
   */
  createBackgroundRings() {
    const radii = [2.5, 3.5, 4.5, 5.8, 7.2, 8.8, 10.5]
    radii.forEach(r => {
      const geo = new THREE.RingGeometry(r - 0.008, r + 0.008, 256)
      const mat = new THREE.MeshBasicMaterial({ 
        color: 0x2c3540, 
        transparent: true, 
        opacity: 0.25,
        side: THREE.DoubleSide
      })
      const ring = new THREE.Mesh(geo, mat)
      ring.rotation.x = -Math.PI / 2
      ring.position.y = -0.1
      this.scene.add(ring)
      this.backgroundRings.push(ring)
    })
  }

  /**
   * 中心封面
   */
  createCenterCover() {
    const radius = this.config.coverRadius
    const geo = new THREE.CircleGeometry(radius, 64)
    const mat = new THREE.MeshBasicMaterial({ color: 0x2a2f38, side: THREE.DoubleSide })
    this.coverMesh = new THREE.Mesh(geo, mat)
    this.coverMesh.rotation.x = -Math.PI / 2
    this.coverMesh.position.y = 0
    this.scene.add(this.coverMesh)

    // 外圈淡淡的光晕
    const glowGeo = new THREE.RingGeometry(radius + 0.05, radius + 0.25, 128)
    const glowMat = new THREE.MeshBasicMaterial({ 
      color: 0x4a90e2, 
      transparent: true, 
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
    this.glowRing = new THREE.Mesh(glowGeo, glowMat)
    this.glowRing.rotation.x = -Math.PI / 2
    this.glowRing.position.y = 0.01
    this.scene.add(this.glowRing)
  }

  /**
   * 多层丝带波形 - 主视觉效果
   * 根据音频频谱数据形成起伏的花瓣状波形
   */
  createMultiLayerRibbons() {
    const ribbonCount = this.config.ribbonCount
    const segments = this.config.ribbonSegments
    const baseRadius = this.config.ringRadius

    for (let layer = 0; layer < ribbonCount; layer++) {
      const positions = new Float32Array(segments * 3)
      const radiusOffset = (layer / ribbonCount) * 1.2
      const layerRadius = baseRadius - radiusOffset

      for (let i = 0; i < segments; i++) {
        const angle = (i / segments) * Math.PI * 2
        positions[i * 3] = Math.cos(angle) * layerRadius
        positions[i * 3 + 1] = layer * 0.12 // 垂直分层
        positions[i * 3 + 2] = Math.sin(angle) * layerRadius
      }

      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

      // 颜色渐变：从青绿到橙黄（模拟图片效果）
      const t = layer / ribbonCount
      let hue
      if (t < 0.5) {
        hue = 0.45 + t * 0.1 // 青绿色
      } else {
        hue = 0.12 - (t - 0.5) * 0.08 // 橙黄色
      }
      
      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color().setHSL(hue, 0.85, 0.65),
        transparent: true,
        opacity: 0.9,
        linewidth: 2
      })

      const ribbon = new THREE.LineLoop(geometry, material)
      this.scene.add(ribbon)
      this.ribbonLayers.push(ribbon)
    }
  }

  /**
   * 外圈频谱方块 - 圆环排列的小方块
   */
  createSpectrumCubes() {
    const cubeCount = this.config.spectrumCubeCount
    const outerRadius = 9.5
    const cubeSize = 0.06

    for (let i = 0; i < cubeCount; i++) {
      const angle = (i / cubeCount) * Math.PI * 2
      const geometry = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize)
      
      // 颜色根据位置渐变
      const hue = (i / cubeCount)
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL(hue, 0.7, 0.6),
        transparent: true,
        opacity: 0.8
      })

      const cube = new THREE.Mesh(geometry, material)
      cube.position.set(
        Math.cos(angle) * outerRadius,
        0,
        Math.sin(angle) * outerRadius
      )

      this.scene.add(cube)
      this.spectrumCubes.push(cube)
      this.previousBarHeights.push(cubeSize)
    }
  }

  /**
   * 创建光照
   */
  createLighting() {
    // 柔和环境光
    const ambientLight = new THREE.AmbientLight(0x404040, 0.8)
    this.scene.add(ambientLight)

    // 主方向光
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6)
    directionalLight.position.set(0, 10, 0)
    this.scene.add(directionalLight)
  }

  /** 设置封面图片 */
  setCoverImage(url) {
    if (!url) return
    try {
      const loader = new THREE.TextureLoader()
      loader.load(url, (tex) => {
        tex.anisotropy = 8
        this.coverMesh.material.map = tex
        this.coverMesh.material.color.set(0xffffff)
        this.coverMesh.material.needsUpdate = true
      })
    } catch (e) { /* ignore */ }
  }

  /**
   * 更新音频数据
   */
  updateAudioData(audioData) {
    this.audioData = audioData
    
    if (audioData.frequencyData) {
      this.updateRibbonWaves(audioData.frequencyData)
      this.updateSpectrumCubes(audioData.frequencyData)
    }
  }

  /**
   * 更新丝带波形
   */
  updateRibbonWaves(frequencyData) {
    const segments = this.config.ribbonSegments
    const baseRadius = this.config.ringRadius
    const ribbonCount = this.ribbonLayers.length
    const sensitivity = this.config.sensitivity
    const smoothness = this.config.smoothness

    this.ribbonLayers.forEach((ribbon, layerIdx) => {
      const positions = ribbon.geometry.attributes.position.array
      const radiusOffset = (layerIdx / ribbonCount) * 1.2
      const layerRadius = baseRadius - radiusOffset

      for (let i = 0; i < segments; i++) {
        const angle = (i / segments) * Math.PI * 2
        
        // 从频谱数据采样（不同层采样不同频段）
        const freqIdx = Math.floor((i / segments) * frequencyData.length)
        const freqValue = frequencyData[freqIdx] / 255
        
        // 振幅随层级变化
        const layerMultiplier = 1 - (layerIdx / ribbonCount) * 0.3
        const amplitude = freqValue * sensitivity * 2.5 * layerMultiplier
        
        // 基础半径加上音频振幅
        const radius = layerRadius + amplitude
        
        positions[i * 3] = Math.cos(angle) * radius
        positions[i * 3 + 1] = layerIdx * 0.12 + freqValue * 0.3 * layerMultiplier
        positions[i * 3 + 2] = Math.sin(angle) * radius
      }
      
      ribbon.geometry.attributes.position.needsUpdate = true
    })
  }

  /**
   * 更新频谱方块
   */
  updateSpectrumCubes(frequencyData) {
    const cubeCount = this.spectrumCubes.length
    const dataStep = Math.floor(frequencyData.length / cubeCount)
    const outerRadius = 9.5

    this.spectrumCubes.forEach((cube, index) => {
      const dataIndex = index * dataStep
      const freqValue = frequencyData[dataIndex] / 255
      
      // 平滑处理
      const targetHeight = 0.06 + freqValue * this.config.sensitivity * 0.5
      const prevHeight = this.previousBarHeights[index]
      const alpha = Math.max(0.05, 1 - this.config.smoothness)
      const height = prevHeight + (targetHeight - prevHeight) * alpha
      this.previousBarHeights[index] = height

      // 更新方块高度（Y轴缩放）
      cube.scale.y = height * 15
      cube.position.y = (height * 15) / 2

      // 颜色随频率变化
      const hue = (index / cubeCount + this.time * 0.05) % 1
      cube.material.color.setHSL(hue, 0.8, 0.6)
    })
  }

  /**
   * 开始渲染循环
   */
  startRenderLoop() {
    const animate = () => {
      this.animationId = requestAnimationFrame(animate)
      
      this.time += 0.016 * this.config.animationSpeed
      
      // 缓慢旋转整个场景增加动感
      if (this.ribbonLayers.length > 0) {
        this.ribbonLayers.forEach((ribbon, idx) => {
          ribbon.rotation.y = this.time * 0.05 + idx * 0.01
        })
      }

      // 光晕脉动
      if (this.glowRing) {
        this.glowRing.material.opacity = 0.15 + Math.sin(this.time) * 0.05
      }
      
      this.renderer.render(this.scene, this.camera)
    }
    
    animate()
  }

  /**
   * 停止渲染循环
   */
  stopRenderLoop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }
  }

  /**
   * 调整画布大小
   */
  resize() {
    if (!this.isInitialized) return
    
    const width = this.canvas.clientWidth
    const height = this.canvas.clientHeight
    
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    
    this.renderer.setSize(width, height)
  }

  /**
   * 设置可视化模式
   */
  setVisualizationMode(mode) {
    // 简化：所有元素始终显示（组合模式）
    // 可根据需要扩展不同模式
  }

  /**
   * 设置背景颜色
   */
  setBackgroundColor(color) {
    this.scene.background = new THREE.Color(color)
  }

  /**
   * 设置动画速度
   */
  setAnimationSpeed(speed) {
    this.config.animationSpeed = speed
  }

  setSensitivity(value) {
    this.config.sensitivity = Math.max(0.1, Math.min(3.0, value))
  }

  setSmoothness(value) {
    this.config.smoothness = Math.max(0.0, Math.min(0.99, value))
  }

  setColorScheme(scheme) {
    this.config.colorScheme = scheme
    // 可以根据不同scheme调整丝带颜色
  }

  /**
   * 应用风格预设
   */
  setStylePreset(preset) {
    this.config.stylePreset = preset
    switch (preset) {
      case 'minimal':
        this.config.sensitivity = 1.0
        this.config.smoothness = 0.85
        this.config.animationSpeed = 0.8
        break
      case 'vivid':
        this.config.sensitivity = 2.2
        this.config.smoothness = 0.6
        this.config.animationSpeed = 1.2
        break
      default: // modern
        this.config.sensitivity = 1.5
        this.config.smoothness = 0.75
        this.config.animationSpeed = 1.0
    }
  }

  /**
   * 销毁可视化引擎
   */
  destroy() {
    this.stopRenderLoop()
    
    if (this.renderer) {
      this.renderer.dispose()
    }
    
    if (this.scene) {
      this.scene.clear()
    }
    
    this.isInitialized = false
  }
}
