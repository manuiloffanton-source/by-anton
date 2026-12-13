import { chromium } from 'playwright'
import fs from 'node:fs'
const length = Number(process.argv[2] || 60)
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] })
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
p.on('pageerror', console.error)
p.on('console', (m) => {
  if (['warning', 'error'].includes(m.type())) console.log(m.text())
})
await p.goto('http://127.0.0.1:4187/?profile')
await p.waitForSelector('[data-phase=formed]')
const result = await p.evaluate(async (length) => {
  const surface = document.querySelector('.surface')
  const move = (t) => {
    const x = 1022 + Math.cos(t * 2.85) * 254,
      y = 445 + Math.sin(t * 3.1) * 224
    surface.dispatchEvent(
      new PointerEvent('pointermove', { clientX: x, clientY: y, bubbles: true, pointerType: 'mouse' }),
    )
    scrollTo({ top: 175 * (1 - Math.cos((t * Math.PI) / 3)), behavior: 'instant' })
  }
  const raf = () => new Promise(requestAnimationFrame)
  const t0 = await raf()
  let now = t0
  while (now - t0 < 2000) {
    move((now - t0) / 1000)
    now = await raf()
  }
  const start = now
  window.antonMetrics.start()
  while (now - start < length * 1000) {
    move((now - start) / 1000)
    now = await raf()
  }
  return {
    elapsedMs: now - start,
    css: [surface.clientWidth, surface.clientHeight],
    ...window.antonMetrics.report(),
    ua: navigator.userAgent,
  }
}, length)
result.browser = b.version()
console.log(result)
fs.writeFileSync('bench' + length + '.json', JSON.stringify(result, null, 2))
await b.close()
