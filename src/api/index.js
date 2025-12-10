/**
 * API服务层
 * 统一管理所有API请求
 */
import axios from 'axios'
import { useUserStore } from '@/store'
import localApi from './localApi'

// 创建axios实例
const api = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL || 'http://127.0.0.1:3000/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
})

// 拦截器
api.interceptors.request.use(config => {
  const token = useUserStore().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
}, error => Promise.reject(error))

api.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response?.status === 401) {
      useUserStore().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// 用户认证API
export const authAPI = {
  // 用户登录
  login: (credentials) => api.post('/auth/login', credentials),
  
  // 用户注册
  register: (userData) => api.post('/auth/register', userData),
  
  // 用户登出
  logout: () => api.post('/auth/logout'),
  
  // 刷新token
  refreshToken: () => api.post('/auth/refresh'),
  
  // 获取用户信息
  getUserInfo: () => api.get('/auth/user'),
  
  // 更新用户信息
  updateUserInfo: (userData) => api.put('/auth/user', userData),
  
  // 修改密码
  changePassword: (passwordData) => api.put('/auth/password', passwordData),
  
  // 忘记密码
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  
  // 重置密码
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password })
}

// 音频文件API
export const audioAPI = {
  // 上传音频文件
  upload: (file, onProgress) => {
    const formData = new FormData()
    formData.append('audio', file)
    
    return api.post('/audio/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(progress)
        }
      }
    })
  },
  
  // 获取音频列表
  getList: (params = {}) => api.get('/audio/list', { params }),
  
  // 获取音频详情
  getDetail: (id) => api.get(`/audio/${id}`),
  
  // 更新音频信息
  update: (id, data) => api.put(`/audio/${id}`, data),
  
  // 删除音频
  delete: (id) => api.delete(`/audio/${id}`),
  
  // 获取音频流
  getStream: (id) => api.get(`/audio/${id}/stream`, { responseType: 'blob' }),
  
  // 获取音频分析数据
  getAnalysis: (id) => api.get(`/audio/${id}/analysis`),
  
  // 搜索音频
  search: (query, params = {}) => api.get('/audio/search', { 
    params: { q: query, ...params } 
  }),
  
  // 获取热门音频
  getPopular: (limit = 10) => api.get('/audio/popular', { params: { limit } }),
  
  // 获取推荐音频
  getRecommendations: (userId) => api.get(`/audio/recommendations/${userId}`)
}

// 播放列表API
export const playlistAPI = {
  // 创建播放列表
  create: (data) => api.post('/playlists', data),
  
  // 获取播放列表
  getList: (params = {}) => api.get('/playlists', { params }),
  
  // 获取播放列表详情
  getDetail: (id) => api.get(`/playlists/${id}`),
  
  // 更新播放列表
  update: (id, data) => api.put(`/playlists/${id}`, data),
  
  // 删除播放列表
  delete: (id) => api.delete(`/playlists/${id}`),
  
  // 添加音频到播放列表
  addTrack: (playlistId, trackId) => api.post(`/playlists/${playlistId}/tracks`, { trackId }),
  
  // 从播放列表移除音频
  removeTrack: (playlistId, trackId) => api.delete(`/playlists/${playlistId}/tracks/${trackId}`),
  
  // 重新排序播放列表
  reorder: (playlistId, trackIds) => api.put(`/playlists/${playlistId}/reorder`, { trackIds })
}

// 用户管理API
export const userAPI = {
  // 获取用户列表
  getList: (params = {}) => api.get('/users', { params }),
  
  // 获取用户详情
  getDetail: (id) => api.get(`/users/${id}`),
  
  // 更新用户信息
  update: (id, data) => api.put(`/users/${id}`, data),
  
  // 删除用户
  delete: (id) => api.delete(`/users/${id}`),
  
  // 获取用户统计
  getStats: (id) => api.get(`/users/${id}/stats`),
  
  // 获取用户活动
  getActivity: (id, params = {}) => api.get(`/users/${id}/activity`, { params }),
  
  // 设置用户权限
  setPermissions: (id, permissions) => api.put(`/users/${id}/permissions`, { permissions }),
  
  // 禁用/启用用户
  toggleStatus: (id) => api.put(`/users/${id}/toggle-status`)
}

// 系统管理API
export const systemAPI = {
  // 获取系统状态
  getStatus: () => api.get('/system/status'),
  
  // 获取系统统计
  getStats: () => api.get('/system/stats'),
  
  // 获取系统日志
  getLogs: (params = {}) => api.get('/system/logs', { params }),
  
  // 清理缓存
  clearCache: () => api.post('/system/clear-cache'),
  
  // 备份数据
  backup: () => api.post('/system/backup'),
  
  // 恢复数据
  restore: (backupId) => api.post(`/system/restore/${backupId}`),
  
  // 获取系统配置
  getConfig: () => api.get('/system/config'),
  
  // 更新系统配置
  updateConfig: (config) => api.put('/system/config', config),
  
  // 重启服务
  restart: () => api.post('/system/restart'),
  
  // 获取实时监控数据
  getMonitoring: () => api.get('/system/monitoring')
}

// 数据分析API
export const analyticsAPI = {
  // 获取播放统计
  getPlayStats: (params = {}) => api.get('/analytics/plays', { params }),
  
  // 获取用户统计
  getUserStats: (params = {}) => api.get('/analytics/users', { params }),
  
  // 获取音频统计
  getAudioStats: (params = {}) => api.get('/analytics/audio', { params }),
  
  // 获取系统性能统计
  getPerformanceStats: (params = {}) => api.get('/analytics/performance', { params }),
  
  // 获取实时数据
  getRealTimeData: () => api.get('/analytics/realtime'),
  
  // 导出统计数据
  exportData: (type, params = {}) => api.get(`/analytics/export/${type}`, { 
    params,
    responseType: 'blob'
  }),
  
  // 获取热门内容
  getPopularContent: (type, params = {}) => api.get(`/analytics/popular/${type}`, { params }),
  
  // 获取趋势分析
  getTrends: (params = {}) => api.get('/analytics/trends', { params })
}

// 文件管理API
export const fileAPI = {
  // 上传文件
  upload: (file, onProgress) => {
    const formData = new FormData()
    formData.append('file', file)
    
    return api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(progress)
        }
      }
    })
  },
  
  // 获取文件列表
  getList: (params = {}) => api.get('/files', { params }),
  
  // 获取文件详情
  getDetail: (id) => api.get(`/files/${id}`),
  
  // 删除文件
  delete: (id) => api.delete(`/files/${id}`),
  
  // 下载文件
  download: (id) => api.get(`/files/${id}/download`, { responseType: 'blob' }),
  
  // 获取文件预览
  getPreview: (id) => api.get(`/files/${id}/preview`),
  
  // 批量删除文件
  batchDelete: (ids) => api.delete('/files/batch', { data: { ids } })
}

// 通知API
export const notificationAPI = {
  // 获取通知列表
  getList: (params = {}) => api.get('/notifications', { params }),
  
  // 标记通知为已读
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  
  // 批量标记为已读
  markAllAsRead: () => api.put('/notifications/read-all'),
  
  // 删除通知
  delete: (id) => api.delete(`/notifications/${id}`),
  
  // 获取未读通知数量
  getUnreadCount: () => api.get('/notifications/unread-count'),
  
  // 发送通知
  send: (data) => api.post('/notifications/send', data)
}

// 导出所有API
// 本地模式开关：优先使用本地 API（可通过环境变量关闭）
const USE_LOCAL_API = (process.env.VUE_APP_USE_LOCAL_API || 'true') === 'true'

const merged = USE_LOCAL_API
  ? {
      auth: { ...authAPI, ...localApi.auth },
      audio: { ...audioAPI, ...localApi.audio },
      playlist: { ...playlistAPI, ...localApi.playlist },
      engagement: localApi.engagement,
      user: userAPI,
      system: systemAPI,
      analytics: analyticsAPI,
      file: fileAPI,
      notification: notificationAPI
    }
  : {
      auth: authAPI,
      audio: audioAPI,
      playlist: playlistAPI,
      engagement: undefined,
      user: userAPI,
      system: systemAPI,
      analytics: analyticsAPI,
      file: fileAPI,
      notification: notificationAPI
    }

export default merged

