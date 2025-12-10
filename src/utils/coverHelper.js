/**
 * 封面图片分配工具
 * 从 fengmian 图片中循环或随机分配封面
 */

// 封面图片列表
const COVER_IMAGES = [
  require('@/assets/images/fengmian1.png'),
  require('@/assets/images/fengmian2.jpg'),
  require('@/assets/images/fengmian3.jpg'),
  require('@/assets/images/fengmian4.jpg'),
  require('@/assets/images/fengmian5.png'),
  require('@/assets/images/fengmian6.jpg'),
  require('@/assets/images/fengmian7.jpg')
]

let coverIndex = 0

/**
 * 获取下一个封面图片（循环方式）
 * @returns {string} 封面图片路径
 */
export function getNextCover() {
  const cover = COVER_IMAGES[coverIndex]
  coverIndex = (coverIndex + 1) % COVER_IMAGES.length
  return cover
}

/**
 * 根据ID获取封面图片（确保相同ID总是返回相同封面）
 * @param {string|number} id - 音乐ID
 * @returns {string} 封面图片路径
 */
export function getCoverById(id) {
  if (!id) return getNextCover()
  const index = Math.abs(String(id).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % COVER_IMAGES.length
  return COVER_IMAGES[index]
}

/**
 * 随机获取封面图片
 * @returns {string} 封面图片路径
 */
export function getRandomCover() {
  const index = Math.floor(Math.random() * COVER_IMAGES.length)
  return COVER_IMAGES[index]
}

/**
 * 为音乐列表分配封面
 * @param {Array} tracks - 音乐列表
 * @returns {Array} 分配了封面的音乐列表
 */
export function assignCoversToTracks(tracks) {
  if (!Array.isArray(tracks)) return tracks
  return tracks.map(track => {
    if (!track.cover || track.cover.startsWith('http') || track.cover.startsWith('data:')) {
      // 如果已经有外部URL或base64封面，保持原样；否则分配新封面
      return {
        ...track,
        cover: getCoverById(track.id)
      }
    }
    return track
  })
}

/**
 * 为单个音乐分配封面
 * @param {Object} track - 音乐对象
 * @returns {Object} 分配了封面的音乐对象
 */
export function assignCoverToTrack(track) {
  if (!track) return track
  if (!track.cover || track.cover.startsWith('http') || track.cover.startsWith('data:')) {
    return {
      ...track,
      cover: getCoverById(track.id)
    }
  }
  return track
}

