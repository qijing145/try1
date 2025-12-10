import { localDb } from './localDb'

// 简易延迟，模拟网络
const delay = (ms = 200) => new Promise(r => setTimeout(r, ms))

export const localAuth = {
  async login({ username, password }) {
    await delay()
    const users = localDb.getUsers()
    const user = users.find(u => u.username === username && u.password === password)
    if (!user) throw new Error('INVALID_CREDENTIALS')
    const token = `local-token-${Date.now()}`
    const userInfo = { id: user.id, username: user.username, email: user.email, avatar: user.avatar || '', permissions: user.permissions || ['user'] }
    localDb.setCurrentUser(userInfo, token)
    return { token, user: userInfo }
  },
  async register({ username, email, password }) {
    await delay()
    const users = localDb.getUsers()
    if (users.find(u => u.username === username)) throw new Error('USERNAME_EXISTS')
    if (users.find(u => u.email === email)) throw new Error('EMAIL_EXISTS')
    const newUser = { id: localDb.nextId('u_'), username, email, password, avatar: '', permissions: ['user'], createdAt: new Date().toISOString() }
    users.push(newUser)
    localDb.saveUsers(users)
    const token = `local-token-${Date.now()}`
    const userInfo = { id: newUser.id, username, email, avatar: '', permissions: ['user'] }
    localDb.setCurrentUser(userInfo, token)
    return { token, user: userInfo }
  },
  async logout() {
    await delay()
    localDb.clearCurrentUser()
    return { ok: true }
  },
  async getUser() {
    await delay()
    return localDb.getCurrentUser()
  }
}

export const localAudio = {
  async list() {
    await delay()
    return localDb.getMusic()
  },
  async detail(id) {
    await delay()
    const list = localDb.getMusic()
    const item = list.find(t => String(t.id) === String(id))
    if (!item) throw new Error('NOT_FOUND')
    return item
  },
  async add(track) {
    await delay()
    const list = localDb.getMusic()
    const newTrack = { ...track, id: localDb.nextId('t_'), uploadTime: new Date().toISOString() }
    list.push(newTrack)
    localDb.saveMusic(list)
    return newTrack
  },
  async remove(id) {
    await delay()
    const list = localDb.getMusic().filter(t => t.id !== id)
    localDb.saveMusic(list)
    return { ok: true }
  },
  async update(id, data) {
    await delay()
    const list = localDb.getMusic()
    const idx = list.findIndex(t => t.id === id)
    if (idx < 0) throw new Error('NOT_FOUND')
    list[idx] = { ...list[idx], ...data }
    localDb.saveMusic(list)
    return list[idx]
  }
}

export const localPlaylist = {
  // 兼容远端 API 命名：getList -> list
  async getList() { return this.list() },
  async list() {
    await delay()
    return localDb.getPlaylists()
  },
  // 兼容远端 API：getDetail(id)
  async getDetail(id) {
    await delay()
    const playlists = localDb.getPlaylists()
    const p = playlists.find(pl => String(pl.id) === String(id))
    if (!p) throw new Error('NOT_FOUND')
    return p
  },
  async create({ name }) {
    await delay()
    const playlists = localDb.getPlaylists()
    const pl = { id: localDb.nextId('pl_'), name, tracks: [] }
    playlists.push(pl)
    localDb.savePlaylists(playlists)
    return pl
  },
  async update(id, data) {
    await delay()
    const playlists = localDb.getPlaylists()
    const idx = playlists.findIndex(p => p.id === id)
    if (idx < 0) throw new Error('NOT_FOUND')
    playlists[idx] = { ...playlists[idx], ...data }
    localDb.savePlaylists(playlists)
    return playlists[idx]
  },
  async remove(id) {
    await delay()
    const playlists = localDb.getPlaylists().filter(p => p.id !== id)
    localDb.savePlaylists(playlists)
    return { ok: true }
  },
  async addTrack(playlistId, track) {
    await delay()
    const playlists = localDb.getPlaylists()
    const p = playlists.find(pl => pl.id === playlistId)
    if (!p) throw new Error('NOT_FOUND')
    p.tracks.push(track)
    localDb.savePlaylists(playlists)
    return p
  },
  async removeTrack(playlistId, trackId) {
    await delay()
    const playlists = localDb.getPlaylists()
    const p = playlists.find(pl => pl.id === playlistId)
    if (!p) throw new Error('NOT_FOUND')
    p.tracks = p.tracks.filter(t => t.id !== trackId)
    localDb.savePlaylists(playlists)
    return p
  }
}

// 喜欢/历史/统计（本地）
export const localEngagement = {
  async toggleFavorite(trackId) {
    await delay()
    const music = localDb.getMusic()
    const idx = music.findIndex(t => t.id === trackId)
    if (idx >= 0) {
      music[idx].isFavorite = !music[idx].isFavorite
      localDb.saveMusic(music)
      return { track: music[idx] }
    }
    throw new Error('NOT_FOUND')
  },
  async addHistory(entry) {
    await delay()
    const list = localDb.getUserActivity()
    list.push({ type: 'play', trackId: entry.trackId, timestamp: Date.now() })
    localDb.saveUserActivity(list)
    return { ok: true }
  },
  async getHistory(limit = 50) {
    await delay()
    const list = localDb.getUserActivity().filter(i => i.type === 'play')
    return list.slice(-limit).reverse()
  },
  async getStats() {
    await delay()
    const music = localDb.getMusic()
    const totalTracks = music.length
    const favorites = music.filter(t => t.isFavorite).length
    const activity = localDb.getUserActivity()
    const totalPlays = activity.filter(i => i.type === 'play').length
    return { totalTracks, favorites, totalPlays }
  }
}

// 互动增强：点赞、评论、分享、播放计数、排行榜、电台
localEngagement.toggleTrackLike = async function(trackId, userId) {
  await delay()
  const uid = userId || localDb.getCurrentUser().userInfo?.id || 'guest'
  const likes = localDb.getTrackLikes()
  const list = new Set(likes[trackId] || [])
  if (list.has(uid)) list.delete(uid); else list.add(uid)
  likes[trackId] = Array.from(list)
  localDb.saveTrackLikes(likes)
  return { trackId, liked: list.has(uid), count: likes[trackId].length }
}

localEngagement.getTrackLikes = async function(trackId) {
  await delay()
  const likes = localDb.getTrackLikes()
  const uid = localDb.getCurrentUser().userInfo?.id || 'guest'
  const list = likes[trackId] || []
  return { count: list.length, likedByMe: list.includes(uid) }
}

localEngagement.addComment = async function({ trackId, content, parentId = null }) {
  await delay()
  const { userInfo } = localDb.getCurrentUser()
  if (!userInfo) throw new Error('NOT_AUTH')
  const comments = localDb.getComments()
  const comment = {
    id: localDb.nextId('c_'),
    trackId,
    parentId,
    userId: userInfo.id,
    username: userInfo.username,
    avatar: userInfo.avatar || '',
    content,
    createdAt: new Date().toISOString()
  }
  comments.push(comment)
  localDb.saveComments(comments)
  return comment
}

localEngagement.getComments = async function(trackId) {
  await delay()
  return localDb.getCommentsByTrack(trackId)
}

localEngagement.deleteComment = async function(commentId) {
  await delay()
  const comments = localDb.getComments().filter(c => c.id !== commentId)
  localDb.saveComments(comments)
  return { ok: true }
}

localEngagement.toggleCommentLike = async function(commentId, userId) {
  await delay()
  const uid = userId || localDb.getCurrentUser().userInfo?.id || 'guest'
  const likes = localDb.getCommentLikes()
  const list = new Set(likes[commentId] || [])
  if (list.has(uid)) list.delete(uid); else list.add(uid)
  likes[commentId] = Array.from(list)
  localDb.saveCommentLikes(likes)
  return { commentId, liked: list.has(uid), count: likes[commentId].length }
}

localEngagement.shareTrack = async function({ trackId, target = 'link' }) {
  await delay()
  const { userInfo } = localDb.getCurrentUser()
  const shares = localDb.getShares()
  const record = {
    id: localDb.nextId('s_'),
    trackId,
    userId: userInfo?.id || 'guest',
    target,
    timestamp: Date.now()
  }
  shares.push(record)
  localDb.saveShares(shares)
  return record
}

localEngagement.incrementPlayCount = async function(trackId) {
  await delay()
  const map = localDb.getPlayCounts()
  map[trackId] = (map[trackId] || 0) + 1
  localDb.savePlayCounts(map)
  return { trackId, plays: map[trackId] }
}

localEngagement.getRankings = async function({ type = 'plays', limit = 20 } = {}) {
  await delay()
  const music = localDb.getMusic()
  const playCounts = localDb.getPlayCounts()
  const trackLikes = localDb.getTrackLikes()
  const scored = music.map(t => {
    const plays = playCounts[t.id] || 0
    const fav = !!t.isFavorite
    const likes = (trackLikes[t.id] || []).length
    let score = plays
    if (type === 'favorites') score = fav ? 1 : 0
    if (type === 'likes') score = likes
    return { track: t, score, plays, likes, fav }
  })
  scored.sort((a,b) => b.score - a.score)
  return scored.slice(0, limit)
}

localEngagement.getRadio = async function({ seedTrackId = null, limit = 20 } = {}) {
  await delay()
  const music = localDb.getMusic()
  let pool = music
  if (seedTrackId) {
    const seed = music.find(t => String(t.id) === String(seedTrackId))
    if (seed && seed.genre) {
      const same = music.filter(t => (t.genre || '').toLowerCase() === seed.genre.toLowerCase())
      pool = same.length ? same : music
    }
  }
  // shuffle
  const arr = [...pool]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr.slice(0, limit)
}

export default {
  auth: localAuth,
  audio: localAudio,
  playlist: localPlaylist,
  engagement: localEngagement
}


