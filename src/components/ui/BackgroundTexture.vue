<template>
  <div class="background-texture">
    <!-- 噪点纹理层 -->
    <div class="noise-texture"></div>
    
    <!-- 对角线纹理层 -->
    <div class="diagonal-stripes"></div>
    
    <!-- 圆点纹理层 -->
    <div class="dot-pattern"></div>
    
    <!-- 灰色渐变层 -->
    <div class="gradient-overlay"></div>
    
    <!-- 动态渐变光晕 -->
    <div class="glow-orb glow-orb-1"></div>
    <div class="glow-orb glow-orb-2"></div>
    <div class="glow-orb glow-orb-3"></div>
    
    <!-- 扫描线效果 -->
    <div class="scan-line" v-if="enableScanLine"></div>
    
    <!-- 网格层 -->
    <div class="grid-overlay" v-if="enableGrid"></div>
    
    <!-- 粒子背景 -->
    <canvas ref="particleCanvas" class="particle-canvas" v-if="enableParticles"></canvas>
    
    <!-- 六边形网格 -->
    <div class="hexagon-pattern" v-if="enableHexagon"></div>
    
    <!-- 水波纹效果 -->
    <div class="ripple-effect"></div>
    
    <!-- 光束效果 -->
    <div class="light-rays"></div>
    
    <!-- 深度层 -->
    <div class="depth-layer"></div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'

export default {
  name: 'BackgroundTexture',
  props: {
    enableScanLine: {
      type: Boolean,
      default: false
    },
    enableGrid: {
      type: Boolean,
      default: true
    },
    enableParticles: {
      type: Boolean,
      default: true
    },
    enableHexagon: {
      type: Boolean,
      default: true
    }
  },
  setup(props) {
    const particleCanvas = ref(null)
    let animationFrameId = null
    let particles = []

    class Particle {
      constructor(canvas) {
        this.canvas = canvas
        this.reset()
      }

      reset() {
        this.x = Math.random() * this.canvas.width
        this.y = Math.random() * this.canvas.height
        this.vx = (Math.random() - 0.5) * 0.5
        this.vy = (Math.random() - 0.5) * 0.5
        this.size = Math.random() * 2 + 0.5
        this.opacity = Math.random() * 0.5 + 0.2
        this.hue = Math.random() * 60 + 200 // 蓝紫色调
      }

      update() {
        this.x += this.vx
        this.y += this.vy

        if (this.x < 0 || this.x > this.canvas.width) this.vx *= -1
        if (this.y < 0 || this.y > this.canvas.height) this.vy *= -1

        // 边界检查
        this.x = Math.max(0, Math.min(this.canvas.width, this.x))
        this.y = Math.max(0, Math.min(this.canvas.height, this.y))
      }

      draw(ctx) {
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${this.hue}, 80%, 60%, ${this.opacity})`
        ctx.fill()
        
        // 轻微的辉光效果
        const gradient = ctx.createRadialGradient(
          this.x, this.y, 0,
          this.x, this.y, this.size * 3
        )
        gradient.addColorStop(0, `hsla(${this.hue}, 80%, 60%, ${this.opacity * 0.5})`)
        gradient.addColorStop(1, 'transparent')
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const initParticles = () => {
      if (!particleCanvas.value || !props.enableParticles) return

      const canvas = particleCanvas.value
      const ctx = canvas.getContext('2d')
      
      // 设置画布大小
      const resizeCanvas = () => {
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
      }
      
      resizeCanvas()
      window.addEventListener('resize', resizeCanvas)

      // 创建粒子
      const particleCount = Math.min(50, Math.floor((canvas.width * canvas.height) / 20000))
      particles = Array.from({ length: particleCount }, () => new Particle(canvas))

      // 动画循环
      const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        
        particles.forEach(particle => {
          particle.update()
          particle.draw(ctx)
        })

        // 绘制连接线
        particles.forEach((p1, i) => {
          particles.slice(i + 1).forEach(p2 => {
            const dx = p1.x - p2.x
            const dy = p1.y - p2.y
            const distance = Math.sqrt(dx * dx + dy * dy)
            
            if (distance < 120) {
              ctx.beginPath()
              ctx.moveTo(p1.x, p1.y)
              ctx.lineTo(p2.x, p2.y)
              const opacity = (1 - distance / 120) * 0.15
              ctx.strokeStyle = `rgba(74, 158, 255, ${opacity})`
              ctx.lineWidth = 1
              ctx.stroke()
            }
          })
        })

        animationFrameId = requestAnimationFrame(animate)
      }

      animate()

      return () => {
        window.removeEventListener('resize', resizeCanvas)
        if (animationFrameId) cancelAnimationFrame(animationFrameId)
      }
    }

    onMounted(() => {
      if (props.enableParticles) {
        const cleanup = initParticles()
        onUnmounted(() => {
          if (cleanup) cleanup()
        })
      }
    })

    return {
      particleCanvas
    }
  }
}
</script>

<style scoped>
.background-texture {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

/* 噪点纹理层 - 模拟胶片颗粒感 */
.noise-texture {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
  opacity: 0.05;
  mix-blend-mode: overlay;
  animation: noise-shift 8s steps(10) infinite;
}

@keyframes noise-shift {
  0%, 100% { transform: translate(0, 0); }
  10% { transform: translate(-5%, -5%); }
  20% { transform: translate(-10%, 5%); }
  30% { transform: translate(5%, -10%); }
  40% { transform: translate(-5%, 10%); }
  50% { transform: translate(10%, -5%); }
  60% { transform: translate(-10%, -10%); }
  70% { transform: translate(10%, 10%); }
  80% { transform: translate(5%, 5%); }
  90% { transform: translate(-10%, 5%); }
}

/* 对角线条纹理 */
.diagonal-stripes {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: repeating-linear-gradient(
    45deg,
    transparent,
    transparent 20px,
    rgba(128, 128, 128, 0.015) 20px,
    rgba(128, 128, 128, 0.015) 40px
  ),
  repeating-linear-gradient(
    -45deg,
    transparent,
    transparent 20px,
    rgba(96, 96, 96, 0.01) 20px,
    rgba(96, 96, 96, 0.01) 40px
  );
  opacity: 0.5;
  animation: stripe-move 30s linear infinite;
}

@keyframes stripe-move {
  0% { background-position: 0 0, 0 0; }
  100% { background-position: 40px 40px, -40px -40px; }
}

/* 圆点纹理层 */
.dot-pattern {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    radial-gradient(circle at center, rgba(160, 160, 160, 0.08) 1px, transparent 1px),
    radial-gradient(circle at center, rgba(120, 120, 120, 0.05) 1px, transparent 1px);
  background-size: 30px 30px, 15px 15px;
  background-position: 0 0, 7.5px 7.5px;
  opacity: 0.4;
  animation: dot-drift 40s ease-in-out infinite;
}

@keyframes dot-drift {
  0%, 100% { 
    background-position: 0 0, 7.5px 7.5px;
    opacity: 0.4;
  }
  50% { 
    background-position: 15px 15px, 22.5px 22.5px;
    opacity: 0.3;
  }
}

/* 灰色渐变层 - 多层次景深 */
.gradient-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: 
    radial-gradient(ellipse at 10% 20%, rgba(80, 80, 80, 0.15) 0%, transparent 40%),
    radial-gradient(ellipse at 90% 80%, rgba(100, 100, 100, 0.12) 0%, transparent 40%),
    radial-gradient(ellipse at 50% 50%, rgba(60, 60, 60, 0.08) 0%, transparent 50%),
    linear-gradient(135deg, rgba(140, 140, 140, 0.05) 0%, transparent 50%, rgba(90, 90, 90, 0.05) 100%);
  opacity: 0.6;
  animation: gradient-pulse 25s ease-in-out infinite;
}

@keyframes gradient-pulse {
  0%, 100% { 
    opacity: 0.6;
    transform: scale(1);
  }
  50% { 
    opacity: 0.8;
    transform: scale(1.05);
  }
}

/* 动态渐变光晕 */
.glow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.15;
  pointer-events: none;
}

.glow-orb-1 {
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(74, 158, 255, 0.8) 0%, transparent 70%);
  top: -10%;
  left: -10%;
  animation: float-1 20s ease-in-out infinite;
}

.glow-orb-2 {
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(185, 103, 255, 0.8) 0%, transparent 70%);
  top: 50%;
  right: -10%;
  animation: float-2 25s ease-in-out infinite;
}

.glow-orb-3 {
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, rgba(30, 215, 96, 0.6) 0%, transparent 70%);
  bottom: -20%;
  left: 40%;
  animation: float-3 30s ease-in-out infinite;
}

@keyframes float-1 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(30px, -50px) scale(1.1);
  }
  66% {
    transform: translate(-20px, 30px) scale(0.9);
  }
}

@keyframes float-2 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(-40px, 40px) scale(1.15);
  }
  66% {
    transform: translate(20px, -30px) scale(0.95);
  }
}

@keyframes float-3 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(50px, 20px) scale(0.9);
  }
  66% {
    transform: translate(-30px, -40px) scale(1.1);
  }
}

/* 扫描线效果 */
.scan-line {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, 
    transparent 0%, 
    rgba(74, 158, 255, 0.5) 50%, 
    transparent 100%);
  box-shadow: 0 0 10px rgba(74, 158, 255, 0.8);
  animation: scan 8s linear infinite;
}

@keyframes scan {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(100vh);
  }
}

/* 网格层 */
.grid-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(rgba(74, 158, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(74, 158, 255, 0.03) 1px, transparent 1px),
    linear-gradient(rgba(185, 103, 255, 0.02) 1px, transparent 1px),
    linear-gradient(90deg, rgba(185, 103, 255, 0.02) 1px, transparent 1px);
  background-size: 
    50px 50px,
    50px 50px,
    10px 10px,
    10px 10px;
  background-position: 
    0 0,
    0 0,
    0 0,
    0 0;
  opacity: 0.6;
  animation: grid-move 40s linear infinite;
}

@keyframes grid-move {
  0% {
    background-position: 0 0, 0 0, 0 0, 0 0;
  }
  100% {
    background-position: 50px 50px, 50px 50px, 10px 10px, 10px 10px;
  }
}

/* 粒子画布 */
.particle-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

/* 性能优化 - 减少低端设备的视觉效果 */
@media (prefers-reduced-motion: reduce) {
  .glow-orb,
  .scan-line,
  .grid-overlay {
    animation: none !important;
  }
  
  .particle-canvas {
    display: none;
  }
}

@media (max-width: 768px) {
  .glow-orb {
    filter: blur(60px);
    opacity: 0.1;
  }
  
  .glow-orb-1,
  .glow-orb-2,
  .glow-orb-3 {
    width: 300px;
    height: 300px;
  }
  
  .particle-canvas {
    display: none;
  }
}

/* 六边形网格纹理 */
.hexagon-pattern {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(30deg, transparent 48%, rgba(74, 158, 255, 0.04) 49%, rgba(74, 158, 255, 0.04) 51%, transparent 52%),
    linear-gradient(90deg, transparent 48%, rgba(74, 158, 255, 0.04) 49%, rgba(74, 158, 255, 0.04) 51%, transparent 52%),
    linear-gradient(150deg, transparent 48%, rgba(74, 158, 255, 0.04) 49%, rgba(74, 158, 255, 0.04) 51%, transparent 52%);
  background-size: 60px 104px;
  background-position: 0 0, 0 0, 0 0;
  opacity: 0.7;
  animation: hexagon-drift 60s linear infinite;
}

@keyframes hexagon-drift {
  0% {
    background-position: 0 0, 0 0, 0 0;
  }
  100% {
    background-position: 60px 104px, 60px 104px, 60px 104px;
  }
}

/* 水波纹效果 */
.ripple-effect {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  height: 100%;
  transform: translate(-50%, -50%);
  background: 
    radial-gradient(circle at 30% 40%, transparent 0%, transparent 30%, rgba(74, 158, 255, 0.02) 31%, transparent 32%),
    radial-gradient(circle at 70% 60%, transparent 0%, transparent 40%, rgba(185, 103, 255, 0.02) 41%, transparent 42%),
    radial-gradient(circle at 50% 70%, transparent 0%, transparent 35%, rgba(30, 215, 96, 0.015) 36%, transparent 37%);
  background-size: 100% 100%;
  opacity: 0.8;
  animation: ripple-expand 20s ease-in-out infinite;
}

@keyframes ripple-expand {
  0%, 100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.8;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.5);
    opacity: 0.4;
  }
}

/* 光束效果 */
.light-rays {
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: 
    conic-gradient(
      from 0deg at 50% 50%,
      transparent 0deg,
      rgba(74, 158, 255, 0.03) 30deg,
      transparent 60deg,
      transparent 120deg,
      rgba(185, 103, 255, 0.03) 150deg,
      transparent 180deg,
      transparent 240deg,
      rgba(30, 215, 96, 0.02) 270deg,
      transparent 300deg,
      transparent 360deg
    );
  opacity: 0.6;
  animation: ray-rotation 120s linear infinite;
}

@keyframes ray-rotation {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* 深度层 - 增强3D感 */
.depth-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: 
    radial-gradient(ellipse at 20% 30%, rgba(0, 0, 0, 0.15) 0%, transparent 30%),
    radial-gradient(ellipse at 80% 70%, rgba(0, 0, 0, 0.12) 0%, transparent 30%),
    radial-gradient(ellipse at 50% 100%, rgba(0, 0, 0, 0.2) 0%, transparent 40%),
    radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.03) 0%, transparent 30%);
  mix-blend-mode: multiply;
  opacity: 0.5;
  animation: depth-pulse 35s ease-in-out infinite;
}

@keyframes depth-pulse {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 0.7;
  }
}

/* 增强对角线效果 */
.diagonal-stripes {
  background-image: repeating-linear-gradient(
    45deg,
    transparent,
    transparent 20px,
    rgba(74, 158, 255, 0.02) 20px,
    rgba(74, 158, 255, 0.02) 40px
  ),
  repeating-linear-gradient(
    -45deg,
    transparent,
    transparent 20px,
    rgba(185, 103, 255, 0.015) 20px,
    rgba(185, 103, 255, 0.015) 40px
  ),
  repeating-linear-gradient(
    135deg,
    transparent,
    transparent 15px,
    rgba(30, 215, 96, 0.01) 15px,
    rgba(30, 215, 96, 0.01) 30px
  );
  opacity: 0.7;
}

/* 增强圆点纹理 */
.dot-pattern {
  background-image: 
    radial-gradient(circle at center, rgba(74, 158, 255, 0.12) 1px, transparent 1px),
    radial-gradient(circle at center, rgba(185, 103, 255, 0.08) 1px, transparent 1px),
    radial-gradient(circle at center, rgba(30, 215, 96, 0.06) 1px, transparent 1px);
  background-size: 40px 40px, 20px 20px, 10px 10px;
  background-position: 0 0, 10px 10px, 5px 5px;
  opacity: 0.5;
}

/* 移动端优化 */
@media (max-width: 768px) {
  .hexagon-pattern,
  .light-rays,
  .ripple-effect {
    display: none;
  }
  
  .depth-layer {
    opacity: 0.3;
  }
  
  .noise-texture {
    opacity: 0.02;
  }
}
</style>

