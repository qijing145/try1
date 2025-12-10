// 简单 LRC 解析器，支持 [mm:ss.xx] 时间标签和可选的逐词 <mm:ss.xx>word 标记
export function parseLRC(lrcText) {
  if (!lrcText) return []
  const lines = lrcText.split(/\r?\n/)
  const result = []
  const timeTag = /\[(\d{1,2}):(\d{1,2})(?:\.(\d{1,2}))?\]/g
  for (const raw of lines) {
    if (!raw.trim()) continue
    let match
    const content = raw.replace(timeTag, '').trim()
    timeTag.lastIndex = 0
    while ((match = timeTag.exec(raw)) !== null) {
      const m = parseInt(match[1], 10)
      const s = parseInt(match[2], 10)
      const cs = match[3] ? parseInt(match[3], 10) : 0
      const time = m * 60 + s + cs / 100
      result.push({ time, text: content })
    }
  }
  result.sort((a, b) => a.time - b.time)
  return result
}

// 增强解析：提取逐词时间，返回 { lines: [{time, text, words:[{t, w}]}] }
export function parseEnhancedLRC(lrcText) {
  const base = parseLRC(lrcText)
  const wordTag = /<(?:(\d{1,2}):(\d{1,2})(?:\.(\d{1,2}))?)>([^<\s][^<]*)/g
  const linesByTime = new Map(base.map(l => [l.time, { time: l.time, text: l.text, words: [] }]))
  const lines = lrcText.split(/\r?\n/)
  for (const raw of lines) {
    // 找到行的最早时间
    const times = [...raw.matchAll(/\[(\d{1,2}):(\d{1,2})(?:\.(\d{1,2}))?\]/g)].map(m => (parseInt(m[1])*60 + parseInt(m[2]) + (m[3]?parseInt(m[3]):0)/100))
    if (times.length === 0) continue
    const lineTime = Math.min(...times)
    let match
    wordTag.lastIndex = 0
    while ((match = wordTag.exec(raw)) !== null) {
      const m = parseInt(match[1], 10)
      const s = parseInt(match[2], 10)
      const cs = match[3] ? parseInt(match[3], 10) : 0
      const t = m * 60 + s + cs / 100
      const w = match[4]
      const line = linesByTime.get(lineTime)
      if (line) line.words.push({ t, w })
    }
  }
  return Array.from(linesByTime.values()).sort((a, b) => a.time - b.time)
}

export function findActiveLineIndex(parsedLines, currentTime) {
  if (!parsedLines || parsedLines.length === 0) return -1
  let idx = parsedLines.findIndex(l => currentTime < l.time)
  if (idx === -1) return parsedLines.length - 1
  return Math.max(0, idx - 1)
}

export function findActiveWordIndex(words, currentTime) {
  if (!Array.isArray(words) || words.length === 0) return -1
  let idx = words.findIndex(w => currentTime < w.t)
  if (idx === -1) return words.length - 1
  return Math.max(0, idx - 1)
}


