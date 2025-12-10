/**
 * 《绘律》简化版音乐库 - 使用同一音频源
 * 使用方法：F12打开控制台 → 粘贴代码 → 回车 → 刷新页面
 */

const UNIFIED_AUDIO_URL = '/audio/Just Friends.mp3'
const UNIFIED_LYRICS = '[00:00.000]Just Friends - Hayden James/Boy Matthews\n[00:08.126]When it\'s late at night\n[00:11.993]Do you recall that night'

// 音乐数据配置
const musicData = [
  ['Just Friends', 'Hayden James / Boy Matthews', 'Just Friends', 'Electronic', true, 'photo-1511379938547-c1f69419868d'],
  ['Neon Dreams', 'Cyberpunk Orchestra', 'Digital Horizons', 'Electronic', false, 'photo-1470225620780-dba8ba36b745'],
  ['Electric Pulse', 'Vapor Collective', 'Synthwave Dreams', 'Electronic', true, 'photo-1493225457124-a3eb161ffa5f'],
  ['Tokyo Nights', '都市乐队', 'City Lights', 'Pop', true, 'photo-1514525253161-7a46d19cd819'],
  ['Digital Horizon', 'SynthWave Masters', 'Retro Future', 'Electronic', false, 'photo-1487180144351-b8472da7d491'],
  ['Starlight', 'Dream Catchers', 'Midnight Collection', 'Pop', true, 'photo-1415201364774-f6f0bb35f28f'],
  ['Thunder Road', 'Rock Warriors', 'Electric Dreams', 'Rock', false, 'photo-1498038432885-c6f3f1b912ee'],
  ['Summer Breeze', 'Indie Pop Band', 'Sunny Days', 'Pop', false, 'photo-1507838153414-b4b713384a76'],
  ['Moonlight Sonata', 'Classical Ensemble', 'Piano Masterpieces', 'Classical', true, 'photo-1465847899084-d164df4dedc6'],
  ['Coffee Shop Sessions', 'Acoustic Dreamers', 'Unplugged', 'Indie', false, 'photo-1511192336575-5a79af67a629'],
  ['Space Journey', 'Cosmic Sounds', 'Beyond Stars', 'Ambient', false, 'photo-1419242902214-272b3f66ee7a'],
  ['Smooth Jazz Night', 'Jazz Quartet', 'Late Night Sessions', 'Jazz', true, 'photo-1458560871784-56d23406c091'],
  ['City Lights', '城市之声', 'Urban Collection', 'Pop', true, 'photo-1485579149621-3123dd979885'],
  ['Midnight Drive', 'Night Riders', 'After Dark', 'Electronic', false, 'photo-1459749411175-04bf5292ceea'],
  ['Heartbeat', 'Pop Stars', 'Love Songs', 'Pop', false, 'photo-1505142468610-359e7d316be0']
]

// 生成音乐库
const simplifiedMusicLibrary = musicData.map(([title, artist, album, genre, isFavorite, photo], i) => ({
  id: `simple_${String(i + 1).padStart(3, '0')}`,
  title,
  artist,
  album,
  genre,
  isFavorite,
  cover: `https://images.unsplash.com/${photo}?w=400&h=400&fit=crop`,
  url: UNIFIED_AUDIO_URL,
  duration: 230,
  uploadTime: new Date(Date.now() - i * 86400000).toISOString(),
  lrc: UNIFIED_LYRICS
}))

// 保存到本地存储
localStorage.setItem('musicLibrary', JSON.stringify(simplifiedMusicLibrary))

console.log(`✅ 音乐库创建成功！共 ${simplifiedMusicLibrary.length} 首歌曲`)
alert(`✅ 成功创建 ${simplifiedMusicLibrary.length} 首歌曲\n请按 F5 刷新页面！`)