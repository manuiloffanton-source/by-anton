import * as T from 'three'
import { CameraController } from './CameraController'
import { chooseFormat, Kernel } from './Pass'
import { ParticleSimulation } from './ParticleSimulation'
import { FluidSimulation } from './FluidSimulation'
import { vertex, fragment } from './shaders/sculpture'
import { PerformanceMonitor } from './PerformanceMonitor'
import { mobile, stacked } from '../responsive'
declare global {
  interface Window {
    antonMetrics?: PerformanceMonitor
  }
}
export function start(
  canvas: HTMLCanvasElement,
  scroll: () => number,
  still: boolean,
  ready: () => void,
  failed: () => void,
  restore: () => void,
) {
  const host = canvas.parentElement!
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, depth: false, stencil: false })
  r.setClearColor(0, 1)
  let broken = false
  r.debug.onShaderError = (gl, program, vs, fs) => {
    broken = true
    console.error(gl.getProgramInfoLog(program), gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs))
  }
  const gpu = new Kernel(r)
  const small = matchMedia(mobile)
  const n = small.matches ? 128 : 512
  const count = n * n
  const coords = new Float32Array(count * 3)
  const camera = new CameraController()
  const metrics = new PerformanceMonitor(r.getContext() as WebGL2RenderingContext, count)
  if (location.search.includes('profile')) window.antonMetrics = metrics
  let type
  try {
    type = chooseFormat(r)
  } catch (error) {
    r.dispose()
    throw error
  }
  const particles = new ParticleSimulation(gpu, type, n, coords)
  const fluid = new FluidSimulation(gpu, type, n === 128 ? 128 : 256)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(coords, 3))
  const uniforms = {
    boost: { value: n === 128 ? 2.45 : 1.04 },
    positions: { value: particles.positions.read.texture },
    normals: { value: particles.normals.texture },
    progress: { value: 0 },
    scroll: { value: 0 },
    clockTime: { value: 0 },
    pointScale: { value: 1 },
  }
  const mat = new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms,
    transparent: true,
    blending: T.AdditiveBlending,
    depthTest: false,
    depthWrite: false,
  })
  const points = new T.Points(geo, mat)
  points.frustumCulled = false
  let frame = 0,
    visible = false,
    destroyed = false,
    lost = false,
    wasReady = false
  let last = 0,
    acc = 0,
    time = still ? 3 : 0,
    lastPointer = 0
  const tick = 1 / 60
  function render(now: number) {
    frame = 0
    if (destroyed || lost || !visible || document.hidden) return
    metrics.begin(now)
    const dt = last ? Math.min(0.066, Math.max(0, (now - last) / 1000)) : tick
    last = now
    acc = Math.min(acc + dt, tick * 3)
    time += dt
    const s = still ? 0 : scroll()
    camera.update(dt, s, time, points)
    while (acc >= tick - 0.00001) {
      fluid.step()
      particles.step(camera.camera, points, fluid, time, tick)
      acc -= tick
    }
    uniforms.clockTime.value = time
    uniforms.progress.value = Math.min(time / 2.5, 1)
    uniforms.scroll.value = s
    uniforms.positions.value = particles.positions.read.texture
    r.setRenderTarget(null)
    r.render(points, camera.camera)
    metrics.end()
    if (broken) {
      failed()
      return
    }
    if (!wasReady) {
      wasReady = true
      ready()
    }
    if (time >= 2.5 && canvas.dataset.phase !== 'formed') canvas.dataset.phase = 'formed'
    if (!still) frame = requestAnimationFrame(render)
  }
  function resume() {
    if (frame || !visible || document.hidden || destroyed || lost) return
    canvas.dataset.running = still ? 'still' : 'true'
    frame = requestAnimationFrame(render)
  }
  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    last = 0
    metrics.pause()
    canvas.dataset.running = 'false'
  }
  function visibility() {
    if (document.hidden || !visible) pause()
    else resume()
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h || lost || destroyed) return
    r.setDrawingBufferSize(w, h, devicePixelRatio)
    camera.resize(w, h, matchMedia(stacked).matches)
    uniforms.pointScale.value =
      devicePixelRatio * Math.max(n === 128 ? 2.3 : 1.07, (camera.fit * h) / (n === 128 ? 132 : 485))
    resume()
  }
  function pointer(e: PointerEvent) {
    if (!visible || still) return
    const rect = host.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width,
      y = 1 - (e.clientY - rect.top) / rect.height
    camera.target.set(2 * x - 1, 2 * y - 1)
    fluid.move(x, y, rect.width / rect.height, e.timeStamp - lastPointer > 130 || !lastPointer)
    lastPointer = e.timeStamp
  }
  function release() {
    mat.dispose()
    geo.dispose()
    particles.dispose()
    fluid.dispose()
    gpu.dispose()
    metrics.dispose()
    r.dispose()
  }
  const lose = (e: Event) => {
    e.preventDefault()
    pause()
    // Release before WebGL restores the context. Old GL names are invalid after restoration.
    release()
    lost = true
    canvas.dataset.phase = 'lost'
  }
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    visibility()
  })
  const ro = new ResizeObserver(resize)
  io.observe(host)
  ro.observe(host)
  document.addEventListener('visibilitychange', visibility)
  host.addEventListener('pointermove', pointer, { passive: true })
  canvas.addEventListener('webglcontextlost', lose)
  canvas.addEventListener('webglcontextrestored', restore)
  window.addEventListener('resize', resize)
  small.addEventListener('change', restore)
  resize()
  return () => {
    destroyed = true
    pause()
    ro.disconnect()
    io.disconnect()
    document.removeEventListener('visibilitychange', visibility)
    host.removeEventListener('pointermove', pointer)
    canvas.removeEventListener('webglcontextlost', lose)
    canvas.removeEventListener('webglcontextrestored', restore)
    window.removeEventListener('resize', resize)
    small.removeEventListener('change', restore)
    delete window.antonMetrics
    if (!lost) release()
  }
}
