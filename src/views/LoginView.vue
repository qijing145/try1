<template>
  <div class="login-view">
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <div class="logo">
            <el-icon class="logo-icon"><Headset /></el-icon>
            <h1 class="logo-text">绘律</h1>
          </div>
          <p class="login-subtitle">音乐可视化系统</p>
        </div>
        
        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
          @submit.prevent="handleLogin"
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="用户名"
              size="large"
              :prefix-icon="User"
            />
          </el-form-item>
          
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="密码"
              size="large"
              :prefix-icon="Lock"
              show-password
            />
          </el-form-item>
          
          <el-form-item>
            <div class="form-options">
              <el-checkbox v-model="rememberMe">记住我</el-checkbox>
              <el-link type="primary" @click="showForgotPassword = true">忘记密码？</el-link>
            </div>
          </el-form-item>
          
          <el-form-item>
            <el-button
              type="primary"
              size="large"
              class="login-button"
              :loading="loading"
              @click="handleLogin"
            >
              {{ loading ? '登录中...' : '登录' }}
            </el-button>
          </el-form-item>
        </el-form>
        
        <div class="login-footer">
          <p class="register-text">
            还没有账号？
            <el-link type="primary" @click="$router.push('/register')">立即注册</el-link>
          </p>
        </div>
      </div>
      
      <div class="login-info">
        <h2>欢迎来到绘律</h2>
        <p>体验音乐与视觉的完美融合</p>
        <div class="features">
          <div class="feature-item">
            <el-icon><DataAnalysis /></el-icon>
            <span>实时音频分析</span>
          </div>
          <div class="feature-item">
            <el-icon><Brush /></el-icon>
            <span>多种可视化模式</span>
          </div>
          <div class="feature-item">
            <el-icon><Upload /></el-icon>
            <span>支持多种音频格式</span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 忘记密码对话框 -->
    <el-dialog
      v-model="showForgotPassword"
      title="忘记密码"
      width="400px"
      center
    >
      <el-form :model="forgotForm" :rules="forgotRules" ref="forgotFormRef">
        <el-form-item prop="email">
          <el-input
            v-model="forgotForm.email"
            placeholder="请输入邮箱地址"
            :prefix-icon="Message"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showForgotPassword = false">取消</el-button>
        <el-button type="primary" @click="handleForgotPassword">发送重置邮件</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'
import { authAPI } from '@/api'
import { ElMessage } from 'element-plus'
import {
  Headset, DataAnalysis, Brush, Upload, User, Lock, Message
} from '@element-plus/icons-vue'

export default {
  name: 'LoginView',
  components: {
    Headset, DataAnalysis, Brush, Upload
  },
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    
    const loginFormRef = ref(null)
    const forgotFormRef = ref(null)
    const loading = ref(false)
    const rememberMe = ref(false)
    const showForgotPassword = ref(false)
    
    const loginForm = reactive({
      username: '',
      password: ''
    })
    
    const forgotForm = reactive({
      email: ''
    })
    
    const loginRules = {
      username: [
        { required: true, message: '请输入用户名', trigger: 'blur' },
        { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
      ],
      password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
      ]
    }
    
    const forgotRules = {
      email: [
        { required: true, message: '请输入邮箱地址', trigger: 'blur' },
        { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
      ]
    }
    
    const handleLogin = async () => {
      if (!loginFormRef.value) return
      
      try {
        const valid = await loginFormRef.value.validate()
        if (!valid) return
        
        loading.value = true
        
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 800))
        
        // 从 localStorage 获取用户列表
        const users = JSON.parse(localStorage.getItem('users') || '[]')
        
        console.log('🔍 登录尝试:', {
          inputUsername: loginForm.username,
          totalUsers: users.length,
          registeredUsers: users.map(u => u.username)
        })
        
        // 验证用户名和密码
        const user = users.find(u => 
          u.username === loginForm.username && 
          u.password === loginForm.password
        )
        
        if (!user) {
          const userExists = users.find(u => u.username === loginForm.username)
          if (userExists) {
            ElMessage.error('密码错误，请检查后重试')
          } else {
            ElMessage.error(`用户名 "${loginForm.username}" 不存在，请先注册`)
          }
          loading.value = false
          return
        }
        
        // 模拟响应数据
        const mockResponse = {
          token: 'vaporwave-jwt-token-' + Date.now(),
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            avatar: user.avatar || '',
            permissions: user.permissions || ['user']
          }
        }
        
        // 保存用户信息到 store
        userStore.login(mockResponse.user, mockResponse.token)
        
        // 记住我功能
        if (rememberMe.value) {
          localStorage.setItem('rememberMe', 'true')
          localStorage.setItem('rememberedUser', loginForm.username)
        }
        
        ElMessage.success('🌊 登录成功！欢迎回到绘律')
        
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
        console.error('登录失败:', error)
        ElMessage.error('登录失败: ' + (error.message || '请稍后重试'))
      } finally {
        loading.value = false
      }
    }
    
    const isLocalMode = (() => (process.env.VUE_APP_USE_LOCAL_API || 'true') === 'true')()

    const handleForgotPassword = async () => {
      if (!forgotFormRef.value) return
      
      try {
        const valid = await forgotFormRef.value.validate()
        if (!valid) return
        
        if (isLocalMode) {
          // 本地模式：不调后端，直接提示成功
          await new Promise(r => setTimeout(r, 400))
          ElMessage.success('本地模式：已模拟发送重置邮件')
        } else {
          // 联网模式：调用后端
          await authAPI.forgotPassword(forgotForm.email)
          ElMessage.success('重置邮件已发送，请查收邮箱')
        }
        showForgotPassword.value = false
        forgotForm.email = ''
        
      } catch (error) {
        console.error('发送重置邮件失败:', error)
        ElMessage.error('发送失败，请稍后重试')
      }
    }
    
    return {
      loginFormRef,
      forgotFormRef,
      loading,
      rememberMe,
      showForgotPassword,
      loginForm,
      forgotForm,
      loginRules,
      forgotRules,
      handleLogin,
      handleForgotPassword,
      User,
      Lock,
      Message
    }
  }
}
</script>

<style scoped>
.login-view {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000000;
  padding: 2rem;
  position: relative;
  overflow: hidden;
}

.login-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  max-width: 1000px;
  width: 100%;
  align-items: center;
  position: relative;
  z-index: 1;
}

.login-card { 
  background: #121212; 
  border-radius: 8px; 
  padding: 3rem; 
  border: none;
  position: relative; 
  overflow: hidden;
}

.login-header {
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

.login-subtitle { 
  color: #b3b3b3; 
  font-size: 1rem; 
  margin: 0; 
  font-weight: 400;
}

.login-form {
  margin-bottom: 2rem;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.login-button { 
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

.login-button:hover { 
  transform: scale(1.05); 
  background: #1fdf64;
}

.login-footer {
  text-align: center;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.register-text {
  color: #b3b3b3;
  margin: 0;
  font-size: 0.875rem;
}

.login-info {
  color: white;
  text-align: center;
}

.login-info h2 { 
  font-size: 2.5rem; 
  margin-bottom: 1rem; 
  font-weight: 700; 
  color: #ffffff;
  letter-spacing: -.02em; 
}

.login-info p { 
  font-size: 1.1rem; 
  margin-bottom: 3rem; 
  color: #b3b3b3; 
  font-weight: 400;
}

.features {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.feature-item { 
  display: flex; 
  align-items: center; 
  gap: 1.5rem; 
  font-size: 1rem; 
  padding: 1.25rem; 
  background: #181818; 
  border-radius: 8px; 
  border: none;
  transition: background 0.2s ease;
  cursor: pointer;
  color: #ffffff;
}

.feature-item:hover { 
  background: #282828;
}

.feature-item .el-icon { 
  font-size: 1.75rem; 
  color: #1ed760;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  
  .login-card {
    padding: 2rem;
  }
  
  .logo-text {
    font-size: 2rem;
  }
  
  .login-info h2 {
    font-size: 2rem;
  }
  
  .features {
    gap: 1rem;
  }
  
  .feature-item {
    font-size: 1rem;
    padding: 0.75rem;
  }
}

@media (max-width: 480px) {
  .login-view {
    padding: 1rem;
  }
  
  .login-card {
    padding: 1.5rem;
  }
  
  .logo {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .logo-text {
    font-size: 1.75rem;
  }
  
  .form-options {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
}
</style>
