/**
 * 本地数据层（localStorage）
 * 用于在无后端时模拟数据库与简单查询
 */

const STORAGE_KEYS = {
  users: 'users',
  currentUserToken: 'userToken',
  currentUserInfo: 'userInfo',
  musicLibrary: 'musicLibrary',
  playlists: 'playlists',
  notifications: 'notifications',
  userActivity: 'userActivity',
  comments: 'comments',
  shares: 'shares',
  playCounts: 'playCounts',
  trackLikes: 'trackLikes',
  commentLikes: 'commentLikes'
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function nextId(prefix = '') {
  return `${prefix}${Date.now()}-${Math.floor(Math.random() * 1e6)}`
}

export const localDb = {
  keys: STORAGE_KEYS,

  // 用户
  getUsers() {
    return read(STORAGE_KEYS.users, [])
  },
  saveUsers(users) {
    write(STORAGE_KEYS.users, users)
  },
  setCurrentUser(userInfo, token) {
    localStorage.setItem(STORAGE_KEYS.currentUserToken, token)
    localStorage.setItem(STORAGE_KEYS.currentUserInfo, JSON.stringify(userInfo))
  },
  clearCurrentUser() {
    localStorage.removeItem(STORAGE_KEYS.currentUserToken)
    localStorage.removeItem(STORAGE_KEYS.currentUserInfo)
  },
  getCurrentUser() {
    const token = localStorage.getItem(STORAGE_KEYS.currentUserToken)
    const userInfo = read(STORAGE_KEYS.currentUserInfo, null)
    return { token, userInfo }
  },

  // 音乐库
  getMusic() {
    return read(STORAGE_KEYS.musicLibrary, [])
  },
  saveMusic(list) {
    write(STORAGE_KEYS.musicLibrary, list)
  },

  // 播放列表
  getPlaylists() {
    return read(STORAGE_KEYS.playlists, [])
  },
  savePlaylists(playlists) {
    write(STORAGE_KEYS.playlists, playlists)
  },

  // 通知
  getNotifications() {
    return read(STORAGE_KEYS.notifications, [])
  },
  saveNotifications(list) {
    write(STORAGE_KEYS.notifications, list)
  },

  // 活动
  getUserActivity() {
    return read(STORAGE_KEYS.userActivity, [])
  },
  saveUserActivity(list) {
    write(STORAGE_KEYS.userActivity, list)
  },

  // 评论（按 trackId 组织）
  getComments() {
    return read(STORAGE_KEYS.comments, [])
  },
  saveComments(list) {
    write(STORAGE_KEYS.comments, list)
  },
  getCommentsByTrack(trackId) {
    const list = read(STORAGE_KEYS.comments, [])
    return list.filter(c => String(c.trackId) === String(trackId))
  },

  // 分享记录
  getShares() {
    return read(STORAGE_KEYS.shares, [])
  },
  saveShares(list) {
    write(STORAGE_KEYS.shares, list)
  },

  // 播放计数（map: trackId -> count）
  getPlayCounts() {
    return read(STORAGE_KEYS.playCounts, {})
  },
  savePlayCounts(map) {
    write(STORAGE_KEYS.playCounts, map)
  },

  // 点赞（trackId -> [userId]）
  getTrackLikes() {
    return read(STORAGE_KEYS.trackLikes, {})
  },
  saveTrackLikes(map) {
    write(STORAGE_KEYS.trackLikes, map)
  },

  // 评论点赞（commentId -> [userId]）
  getCommentLikes() {
    return read(STORAGE_KEYS.commentLikes, {})
  },
  saveCommentLikes(map) {
    write(STORAGE_KEYS.commentLikes, map)
  },

  nextId
}


