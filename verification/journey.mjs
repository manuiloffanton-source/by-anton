import { chromium } from 'playwright'
const launch = () => chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] })
import fs from 'node:fs'
const b = await launch()
const results = { browser: b.version() }
for (const mobile of [false, true]) {
  const name = mobile ? 'mobile' : 'desktop'
  const p = await b.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: mobile ? 3 : 2,
    isMobile: mobile,
    hasTouch: mobile,
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  await p.goto('http://127.0.0.1:4187/')
  await p.waitForSelector('canvas[data-phase=formed]')
  const result = await p.evaluate(async () => {
    const get = (s) => document.querySelector(s).getBoundingClientRect().top
    const stops = [
      0,
      get('#showreel') - 40,
      get('#about'),
      get('#work'),
      get('#services'),
      document.documentElement.scrollHeight - innerHeight,
    ]
    const phases = ['transition', 'reel', 'about', 'work', 'servicesContact']
    const ms = [3400, 3150, 3100, 14200, 5400]
    const frame = () => new Promise(requestAnimationFrame)
    const samples = [],
      all = []
    const videos = [...document.querySelectorAll('video')]
    const played = new Set()
    const play = () => videos.filter((v) => !v.paused && !v.ended)
    videos.forEach((v) => v.addEventListener('playing', () => played.add(v.dataset.url)))
    const canvas = document.querySelector('canvas.surface')
    const buffer = [canvas.width, canvas.height]
    let last = await frame(),
      peakVideo = 0
    for (let i = 0; i < ms.length; i++) {
      const start = last,
        dt = []
      while (last - start < ms[i]) {
        let f = (last - start) / ms[i]
        scrollTo({ top: stops[i] + (stops[i + 1] - stops[i]) * f, behavior: 'instant' })
        peakVideo = Math.max(
          peakVideo,
          [...document.querySelectorAll('video')].filter((v) => !v.paused).length,
        )
        const next = await frame()
        dt.push(next - last)
        last = next
      }
      all.push(...dt)
      dt.sort((a, b) => a - b)
      samples.push({
        section: phases[i],
        fps: (dt.length * 1000) / (last - start),
        p95: dt[Math.ceil(dt.length * 0.95) - 1],
        p99: dt[Math.ceil(dt.length * 0.99) - 1],
        intervals: dt.length,
        duration: last - start,
      })
    }
    scrollTo({ top: stops.at(-1), behavior: 'instant' })
    await frame()
    all.sort((a, b) => a - b)
    return {
      viewport: [innerWidth, innerHeight],
      buffer,
      dpr: devicePixelRatio,
      played: [...played],
      playingAtEnd: play().length,
      overflow: document.documentElement.scrollWidth - innerWidth,
      footerVisible: document.querySelector('footer').getBoundingClientRect().top < innerHeight,
      frameMs: { p95: all[Math.ceil(0.95 * all.length) - 1], p99: all[Math.ceil(0.99 * all.length) - 1] },
      avgFPS:
        (samples.reduce((n, x) => n + x.intervals, 0) * 1000) / samples.reduce((n, x) => n + x.duration, 0),
      samples,
      peakVideo,
    }
  })
  results[name] = { ...result, errors }
  console.log(name, results[name])
  await p.close()
}
fs.writeFileSync('journey.json', JSON.stringify(results, null, 2))
await b.close()
