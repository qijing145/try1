/**
 * 音频处理器核心类
 * 基于Web Audio API实现音频分析和可视化数据提取
 */
export class AudioProcessor {
  constructor() {
    this.audioContext = null
    this.analyser = null
    this.source = null
    this.gainNode = null
    this.isInitialized = false
    this.isPlaying = false
    this.currentAudio = null
    this.mediaElement = null
    this.mediaElementSource = null
    
    // 音频分析数据
    this.frequencyData = null
    this.timeDomainData = null
    this.audioBuffer = null
    
    // 配置参数
    this.config = {
      fftSize: 2048,
      smoothingTimeConstant: 0.8,
      minDecibels: -90,
      maxDecibels: -10,
      sampleRate: 44100
    }
    
    // 回调函数
    this.onDataUpdate = null
    this.onPlayStateChange = null
  }

  /**
   * 初始化音频上下文
   */
  async initialize() {
    try {
      // 创建音频上下文
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
      
      // 创建分析器节点
      this.analyser = this.audioContext.createAnalyser()
      this.analyser.fftSize = this.config.fftSize
      this.analyser.smoothingTimeConstant = this.config.smoothingTimeConstant
      this.analyser.minDecibels = this.config.minDecibels
      this.analyser.maxDecibels = this.config.maxDecibels
      
      // 创建增益节点
      this.gainNode = this.audioContext.createGain()
      
      // 注意：不在这里连接到destination，而是在connectToMediaElement时连接
      // 这样可以避免重复连接和音频输出问题
      
      // 初始化数据数组
      const bufferLength = this.analyser.frequencyBinCount
      this.frequencyData = new Uint8Array(bufferLength)
      this.timeDomainData = new Uint8Array(bufferLength)
      
      this.isInitialized = true
      console.log('音频处理器初始化成功')
      
      return true
    } catch (error) {
      console.error('音频处理器初始化失败:', error)
      return false
    }
  }

  /**
   * 连接到已有的 HTMLMediaElement 进行分析
   * 不接管播放，仅用于可视化数据获取
   */
  async connectToMediaElement(mediaElement) {
    try {
      if (!this.isInitialized) {
        await this.initialize()
      }

      // 检查是否已经连接过这个元素，避免重复连接
      if (this.mediaElement === mediaElement && this.mediaElementSource) {
        console.log('已经连接过此媒体元素')
        return true
      }

      // 断开旧的连接
      if (this.mediaElementSource) {
        try { 
          this.mediaElementSource.disconnect()
        } catch (e) { 
          console.debug('mediaElementSource disconnect failed', e) 
        }
      }

      // 建立新的媒体源
      this.mediaElement = mediaElement
      this.mediaElementSource = this.audioContext.createMediaElementSource(mediaElement)
      
      // 连接路径：mediaElement -> analyser -> gainNode -> destination
      this.mediaElementSource.connect(this.analyser)
      this.analyser.connect(this.gainNode)
      this.gainNode.connect(this.audioContext.destination)

      // 监听播放状态以驱动分析循环
      const onPlay = () => {
        // 恢复AudioContext（浏览器安全策略要求）
        if (this.audioContext.state === 'suspended') {
          this.audioContext.resume()
        }
        this.isPlaying = true
        this.onPlayStateChange && this.onPlayStateChange(true)
        this.startAnalysis()
      }
      const onPause = () => {
        this.isPlaying = false
        this.onPlayStateChange && this.onPlayStateChange(false)
      }
      mediaElement.addEventListener('play', onPlay)
      mediaElement.addEventListener('pause', onPause)

      // 若当前已在播放，立即开始分析
      if (!mediaElement.paused) {
        onPlay()
      }

      console.log('AudioProcessor已连接到媒体元素')
      return true
    } catch (error) {
      console.error('连接媒体元素失败:', error)
      return false
    }
  }

  /**
   * 加载音频文件
   * @param {File|string} audioSource - 音频文件或URL
   */
  async loadAudio(audioSource) {
    try {
      if (!this.isInitialized) {
        await this.initialize()
      }

      let arrayBuffer
      
      if (audioSource instanceof File) {
        // 处理文件上传
        arrayBuffer = await this.fileToArrayBuffer(audioSource)
      } else if (typeof audioSource === 'string') {
        // 处理URL
        const response = await fetch(audioSource)
        arrayBuffer = await response.arrayBuffer()
      } else {
        throw new Error('不支持的音频源类型')
      }

      // 解码音频数据
      this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer)
      
      // 创建音频源
      if (this.source) {
        this.source.disconnect()
      }
      this.source = this.audioContext.createBufferSource()
      this.source.buffer = this.audioBuffer
      this.source.connect(this.analyser)
      
      this.currentAudio = audioSource
      console.log('音频加载成功')
      
      return true
    } catch (error) {
      console.error('音频加载失败:', error)
      return false
    }
  }

  /**
   * 播放音频
   */
  play() {
    if (!this.source || this.isPlaying) return false
    
    try {
      this.source.start(0)
      this.isPlaying = true
      this.onPlayStateChange && this.onPlayStateChange(true)
      this.startAnalysis()
      return true
    } catch (error) {
      console.error('音频播放失败:', error)
      return false
    }
  }

  /**
   * 暂停音频
   */
  pause() {
    if (!this.isPlaying) return false
    
    try {
      this.source.stop()
      this.isPlaying = false
      this.onPlayStateChange && this.onPlayStateChange(false)
      return true
    } catch (error) {
      console.error('音频暂停失败:', error)
      return false
    }
  }

  /**
   * 停止音频
   */
  stop() {
    if (!this.isPlaying) return false
    
    try {
      this.source.stop()
      this.isPlaying = false
      this.onPlayStateChange && this.onPlayStateChange(false)
      
      // 重新创建音频源以便重新播放
      if (this.audioBuffer) {
        this.source = this.audioContext.createBufferSource()
        this.source.buffer = this.audioBuffer
        this.source.connect(this.analyser)
      }
      
      return true
    } catch (error) {
      console.error('音频停止失败:', error)
      return false
    }
  }

  /**
   * 设置音量
   * @param {number} volume - 音量值 (0-1)
   */
  setVolume(volume) {
    if (this.gainNode) {
      this.gainNode.gain.value = Math.max(0, Math.min(1, volume))
    }
  }

  /**
   * 开始音频分析
   */
  startAnalysis() {
    if (!this.isInitialized) return
    
    const analyze = () => {
      if (!this.isPlaying) return
      
      // 获取频域数据
      this.analyser.getByteFrequencyData(this.frequencyData)
      
      // 获取时域数据
      this.analyser.getByteTimeDomainData(this.timeDomainData)
      
      // 计算音频特征
      const audioFeatures = this.calculateAudioFeatures()
      
      // 触发数据更新回调
      if (this.onDataUpdate) {
        this.onDataUpdate({
          frequencyData: this.frequencyData,
          timeDomainData: this.timeDomainData,
          features: audioFeatures
        })
      }
      
      requestAnimationFrame(analyze)
    }
    
    analyze()
  }

  /**
   * 计算音频特征
   */
  calculateAudioFeatures() {
    const features = {
      // 频谱特征
      spectralCentroid: this.calculateSpectralCentroid(),
      spectralRolloff: this.calculateSpectralRolloff(),
      spectralFlux: this.calculateSpectralFlux(),
      
      // 时域特征
      rms: this.calculateRMS(),
      zeroCrossingRate: this.calculateZeroCrossingRate(),
      
      // 节拍检测
      beatStrength: this.calculateBeatStrength(),
      
      // 音调特征
      pitch: this.calculatePitch(),
      
      // 整体特征
      energy: this.calculateEnergy(),
      loudness: this.calculateLoudness()
    }
    
    return features
  }

  /**
   * 计算频谱质心
   */
  calculateSpectralCentroid() {
    let weightedSum = 0
    let magnitudeSum = 0
    
    for (let i = 0; i < this.frequencyData.length; i++) {
      const magnitude = this.frequencyData[i]
      weightedSum += i * magnitude
      magnitudeSum += magnitude
    }
    
    return magnitudeSum > 0 ? weightedSum / magnitudeSum : 0
  }

  /**
   * 计算频谱滚降点
   */
  calculateSpectralRolloff() {
    const totalEnergy = this.frequencyData.reduce((sum, val) => sum + val, 0)
    const threshold = totalEnergy * 0.85
    
    let cumulativeEnergy = 0
    for (let i = 0; i < this.frequencyData.length; i++) {
      cumulativeEnergy += this.frequencyData[i]
      if (cumulativeEnergy >= threshold) {
        return i / this.frequencyData.length
      }
    }
    
    return 1
  }

  /**
   * 计算频谱通量
   */
  calculateSpectralFlux() {
    if (!this.previousFrequencyData) {
      this.previousFrequencyData = new Uint8Array(this.frequencyData.length)
      return 0
    }
    
    let flux = 0
    for (let i = 0; i < this.frequencyData.length; i++) {
      const diff = this.frequencyData[i] - this.previousFrequencyData[i]
      flux += diff > 0 ? diff : 0
    }
    
    this.previousFrequencyData.set(this.frequencyData)
    return flux
  }

  /**
   * 计算RMS (均方根)
   */
  calculateRMS() {
    let sum = 0
    for (let i = 0; i < this.timeDomainData.length; i++) {
      const normalized = (this.timeDomainData[i] - 128) / 128
      sum += normalized * normalized
    }
    return Math.sqrt(sum / this.timeDomainData.length)
  }

  /**
   * 计算过零率
   */
  calculateZeroCrossingRate() {
    let crossings = 0
    for (let i = 1; i < this.timeDomainData.length; i++) {
      if ((this.timeDomainData[i] >= 128) !== (this.timeDomainData[i - 1] >= 128)) {
        crossings++
      }
    }
    return crossings / (this.timeDomainData.length - 1)
  }

  /**
   * 计算节拍强度
   */
  calculateBeatStrength() {
    const bassEnergy = this.getFrequencyBandEnergy(0, 4)
    const midEnergy = this.getFrequencyBandEnergy(4, 12)
    const highEnergy = this.getFrequencyBandEnergy(12, 32)
    
    return {
      bass: bassEnergy,
      mid: midEnergy,
      high: highEnergy,
      total: bassEnergy + midEnergy + highEnergy
    }
  }

  /**
   * 计算音调
   */
  calculatePitch() {
    // 简化的音调检测算法
    const fundamentalFreq = this.findFundamentalFrequency()
    return fundamentalFreq
  }

  /**
   * 计算能量
   */
  calculateEnergy() {
    return this.frequencyData.reduce((sum, val) => sum + val * val, 0) / this.frequencyData.length
  }

  /**
   * 计算响度
   */
  calculateLoudness() {
    return this.frequencyData.reduce((sum, val) => sum + val, 0) / this.frequencyData.length
  }

  /**
   * 获取指定频段的能量
   */
  getFrequencyBandEnergy(startBin, endBin) {
    let energy = 0
    for (let i = startBin; i < Math.min(endBin, this.frequencyData.length); i++) {
      energy += this.frequencyData[i]
    }
    return energy / (endBin - startBin)
  }

  /**
   * 查找基频
   */
  findFundamentalFrequency() {
    // 简化的基频检测
    let maxIndex = 0
    let maxValue = 0
    
    for (let i = 0; i < this.frequencyData.length; i++) {
      if (this.frequencyData[i] > maxValue) {
        maxValue = this.frequencyData[i]
        maxIndex = i
      }
    }
    
    return (maxIndex * this.audioContext.sampleRate) / (2 * this.frequencyData.length)
  }

  /**
   * 文件转ArrayBuffer
   */
  fileToArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => resolve(e.target.result)
      reader.onerror = reject
      reader.readAsArrayBuffer(file)
    })
  }

  /**
   * 销毁音频处理器
   */
  destroy() {
    if (this.source) {
      this.source.disconnect()
    }
    if (this.analyser) {
      this.analyser.disconnect()
    }
    if (this.gainNode) {
      this.gainNode.disconnect()
    }
    if (this.audioContext) {
      this.audioContext.close()
    }
    
    this.isInitialized = false
    this.isPlaying = false
  }
}

