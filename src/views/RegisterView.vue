<template>
  <div class="register-view">
    <div class="register-container">
      <div class="register-card">
        <div class="register-header">
          <div class="logo">
            <el-icon class="logo-icon"><Headset /></el-icon>
            <h1 class="logo-text">绘律</h1>
          </div>
          <p class="register-subtitle">创建您的音乐可视化账户</p>
        </div>
        
        <el-form
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules"
          class="register-form"
          @submit.prevent="handleRegister"
        >
          <el-form-item prop="username">
            <el-input
              v-model="registerForm.username"
              placeholder="用户名"
              size="large"
              :prefix-icon="User"
            />
          </el-form-item>
          
          <el-form-item prop="email">
            <el-input
              v-model="registerForm.email"
              placeholder="邮箱地址"
              size="large"
              :prefix-icon="Message"
            />
          </el-form-item>
          
          <el-form-item prop="password">
            <el-input
              v-model="registerForm.password"
              type="password"
              placeholder="密码"
              size="large"
              :prefix-icon="Lock"
              show-password
            />
          </el-form-item>
          
          <el-form-item prop="confirmPassword">
            <el-input
              v-model="registerForm.confirmPassword"
              type="password"
              placeholder="确认密码"
              size="large"
              :prefix-icon="Lock"
              show-password
            />
          </el-form-item>
          
          <el-form-item prop="agreement">
            <el-checkbox v-model="registerForm.agreement">
              我已阅读并同意
              <el-link type="primary" @click="showTerms = true">《用户协议》</el-link>
              和
              <el-link type="primary" @click="showPrivacy = true">《隐私政策》</el-link>
            </el-checkbox>
          </el-form-item>
          
          <el-form-item>
            <el-button
              type="primary"
              size="large"
              class="register-button"
              :loading="loading"
              @click="handleRegister"
            >
              {{ loading ? '注册中...' : '立即注册' }}
            </el-button>
          </el-form-item>
        </el-form>
        
        <div class="register-footer">
          <p class="login-text">
            已有账号？
            <el-link type="primary" @click="$router.push('/login')">立即登录</el-link>
          </p>
        </div>
      </div>
      
      <div class="register-info">
        <h2>加入绘律社区</h2>
        <p>与全球音乐爱好者一起探索声音的视觉世界</p>
        <div class="benefits">
          <div class="benefit-item">
            <el-icon><Star /></el-icon>
            <div class="benefit-content">
              <h4>免费使用</h4>
              <p>所有基础功能完全免费</p>
            </div>
          </div>
          <div class="benefit-item">
            <el-icon><Upload /></el-icon>
            <div class="benefit-content">
              <h4>云端存储</h4>
              <p>您的音乐和作品安全保存</p>
            </div>
          </div>
          <div class="benefit-item">
            <el-icon><Share /></el-icon>
            <div class="benefit-content">
              <h4>分享作品</h4>
              <p>与朋友分享您的音乐可视化作品</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 用户协议对话框 -->
    <el-dialog
      v-model="showTerms"
      title="用户协议"
      width="600px"
      center
    >
      <div class="terms-content">
        <h3>1. 服务条款</h3>
        <p>欢迎使用绘律音乐可视化系统。通过注册和使用我们的服务，您同意遵守以下条款和条件。</p>
        
        <h3>2. 用户责任</h3>
        <p>用户有责任确保其上传的音频文件不侵犯任何第三方的版权或其他知识产权。</p>
        
        <h3>3. 服务可用性</h3>
        <p>我们努力保持服务的稳定运行，但不保证服务不会中断或完全无错误。</p>
        
        <h3>4. 隐私保护</h3>
        <p>我们重视您的隐私，会按照隐私政策处理您的个人信息。</p>
      </div>
      
      <template #footer>
        <el-button @click="showTerms = false">关闭</el-button>
      </template>
    </el-dialog>
    
    <!-- 隐私政策对话框 -->
    <el-dialog
      v-model="showPrivacy"
      title="隐私政策"
      width="600px"
      center
    >
      <div class="privacy-content">
        <h3>1. 信息收集</h3>
        <p>我们收集您主动提供的信息，如用户名、邮箱地址等。</p>
        
        <h3>2. 信息使用</h3>
        <p>我们使用收集的信息来提供和改进我们的服务。</p>
        
        <h3>3. 信息保护</h3>
        <p>我们采用行业标准的安全措施来保护您的个人信息。</p>
        
        <h3>4. 信息共享</h3>
        <p>我们不会向第三方出售、交易或转让您的个人信息。</p>
      </div>
      
      <template #footer>
        <el-button @click="showPrivacy = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'
import { ElMessage } from 'element-plus'
import {
  Headset, Star, Upload, Share, User, Message, Lock
} from '@element-plus/icons-vue'

export default {
  name: 'RegisterView',
  components: {
    Headset, Star, Upload, Share
  },
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    
    const registerFormRef = ref(null)
    const loading = ref(false)
    const showTerms = ref(false)
    const showPrivacy = ref(false)
    
    const registerForm = reactive({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      agreement: false
    })
    
    const validateConfirmPassword = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请再次输入密码'))
      } else if (value !== registerForm.password) {
        callback(new Error('两次输入密码不一致'))
      } else {
        callback()
      }
    }
    
    const registerRules = {
      username: [
        { required: true, message: '请输入用户名', trigger: 'blur' },
        { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' },
        { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线', trigger: 'blur' }
      ],
      email: [
        { required: true, message: '请输入邮箱地址', trigger: 'blur' },
        { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
      ],
      password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
      ],
      confirmPassword: [
        { required: true, validator: validateConfirmPassword, trigger: 'blur' }
      ],
      agreement: [
        { required: true, message: '请阅读并同意用户协议和隐私政策', trigger: 'change' }
      ]
    }
    
    const handleRegister = async () => {
      if (!registerFormRef.value) return
      
      try {
        const valid = await registerFormRef.value.validate()
        if (!valid) return
        
        loading.value = true
        
        // 检查用户名是否已存在（使用 localStorage）
        const users = JSON.parse(localStorage.getItem('users') || '[]')
        const existingUser = users.find(u => u.username === registerForm.username)
        
        if (existingUser) {
          ElMessage.error('用户名已存在，请更换用户名')
          loading.value = false
          return
        }
        
        // 检查邮箱是否已被注册
        const existingEmail = users.find(u => u.email === registerForm.email)
        
        if (existingEmail) {
          ElMessage.error('该邮箱已被注册，请使用其他邮箱')
          loading.value = false
          return
        }
        
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // 创建新用户
        const newUser = {
          id: Date.now(),
          username: registerForm.username,
          email: registerForm.email,
          password: registerForm.password, // 注意：生产环境中应该加密存储
          avatar: '',
          permissions: ['user'],
          createdAt: new Date().toISOString()
        }
        
        // 保存到 localStorage
        users.push(newUser)
        localStorage.setItem('users', JSON.stringify(users))
        
        console.log('✅ 用户注册成功并保存:', {
          username: newUser.username,
          email: newUser.email,
          savedToLocalStorage: true
        })
        
        // 模拟响应数据
        const mockResponse = {
          token: 'vaporwave-jwt-token-' + Date.now(),
          user: {
            id: newUser.id,
            username: newUser.username,
            email: newUser.email,
            avatar: newUser.avatar,
            permissions: newUser.permissions
          }
        }
        
        // 保存用户信息到 store
        userStore.login(mockResponse.user, mockResponse.token)
        
        ElMessage.success({
          message: `🎉 注册成功！账号 "${newUser.username}" 已保存，您可以随时使用此账号密码登录`,
          duration: 5000,
          showClose: true
        })
        
        // 延迟跳转，让用户看到成功消息
        setTimeout(() => {
          const redirect = router.currentRoute.value.query.redirect
          if (typeof redirect === 'string' && redirect.startsWith('/')) {
            router.push(redirect)
          } else {
            router.push('/')
          }
        }, 500)
        
      } catch (error) {
        console.error('注册失败:', error)
        ElMessage.error('注册失败: ' + (error.message || '请稍后重试'))
      } finally {
        loading.value = false
      }
    }
    
    return {
      registerFormRef,
      loading,
      showTerms,
      showPrivacy,
      registerForm,
      registerRules,
      handleRegister,
      // expose icons for prefix-icon usage
      User,
      Message,
      Lock
    }
  }
}
</script>

<style scoped>
.register-view {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000000;
  padding: 2rem;
  position: relative;
  overflow: hidden;
}

.register-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  max-width: 1000px;
  width: 100%;
  align-items: center;
  position: relative;
  z-index: 1;
}

.register-card { 
  background: #121212; 
  border-radius: 8px; 
  padding: 3rem; 
  border: none;
  position: relative; 
  overflow: hidden;
}

.register-header {
  text-align: center;
  margin-bottom: 2rem;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.logo-icon { 
  font-size: 3rem; 
  color: #1ed760;
}

.logo-text { 
  font-size: 2.5rem; 
  font-weight: 900; 
  color: #ffffff;
  margin: 0; 
  letter-spacing: .08em; 
}

.register-subtitle { 
  color: #b3b3b3; 
  font-size: 1rem; 
  margin: 0; 
  font-weight: 400;
}

.register-form {
  margin-bottom: 2rem;
}

.register-form :deep(.el-form-item__label) { color: var(--text-muted); font-weight: 600; }

.register-form :deep(.el-checkbox__label) {
  color: var(--text-primary);
  font-family: 'Rajdhani', sans-serif;
}

.register-form :deep(.el-link) { color: var(--primary); }

.register-form :deep(.el-link:hover) { color: var(--primary); opacity: .9; }

.register-button { 
  width: 100%; 
  height: 48px; 
  font-size: 1rem; 
  font-weight: 700;
  border-radius: 24px;
  background: #1ed760;
  border: none;
  color: #000000;
  transition: all 0.2s ease;
  letter-spacing: 0.02em;
}

.register-button:hover { 
  transform: scale(1.05); 
  background: #1fdf64;
}

.register-footer {
  text-align: center;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.login-text {
  color: #b3b3b3;
  margin: 0;
  font-size: 0.875rem;
}

.register-info {
  color: white;
  text-align: center;
}

.register-info h2 { 
  font-size: 2.5rem; 
  margin-bottom: 1rem; 
  font-weight: 700; 
  color: #ffffff;
  letter-spacing: -.02em; 
}

.register-info p { 
  font-size: 1.1rem; 
  margin-bottom: 3rem; 
  color: #b3b3b3; 
  font-weight: 400;
}

.benefits {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.benefit-item { 
  display: flex; 
  align-items: flex-start; 
  gap: 1.5rem; 
  padding: 1.25rem; 
  background: #181818; 
  border-radius: 8px; 
  border: none;
  text-align: left; 
  transition: background 0.2s ease;
  cursor: pointer;
  color: #ffffff;
}

.benefit-item:hover { 
  background: #282828;
}

.benefit-item .el-icon { 
  font-size: 1.75rem; 
  color: #1ed760;
  margin-top: 0.25rem; 
  flex-shrink: 0; 
}

.benefit-content h4 { margin: 0 0 0.5rem 0; font-size: 1.1rem; font-weight: 700; color: var(--text-strong); letter-spacing: .02em; }

.benefit-content p {
  margin: 0;
  color: var(--text-primary);
  font-size: 0.95rem;
  line-height: 1.5;
  font-family: 'Rajdhani', sans-serif;
}

.terms-content,
.privacy-content {
  max-height: 400px;
  overflow-y: auto;
  padding: 1rem 0;
}

.terms-content h3,
.privacy-content h3 { color: var(--text-strong); margin: 1.5rem 0 0.5rem 0; font-size: 1.1rem; letter-spacing: .02em; }

.terms-content p,
.privacy-content p {
  color: var(--text-primary);
  line-height: 1.6;
  margin-bottom: 1rem;
  font-family: 'Rajdhani', sans-serif;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .register-container {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  
  .register-card {
    padding: 2rem;
  }
  
  .logo-text {
    font-size: 2rem;
  }
  
  .register-info h2 {
    font-size: 2rem;
  }
  
  .benefits {
    gap: 1rem;
  }
  
  .benefit-item {
    padding: 1rem;
  }
}

@media (max-width: 480px) {
  .register-view {
    padding: 1rem;
  }
  
  .register-card {
    padding: 1.5rem;
  }
  
  .logo {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .logo-text {
    font-size: 1.75rem;
  }
}
</style>
