type Extension = { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number }
const stats = (a: number[]) => {
  const sorted = [...a].sort((a, b) => a - b)
  const pct = (q: number) => sorted[Math.ceil(q * a.length) - 1] ?? null
  return { samples: a.length, p95: pct(0.95), p99: pct(0.99) }
}
export class PerformanceMonitor {
  private pending: WebGLQuery[] = []
  private ext: Extension | null
  private frames: number[] = []
  private gpu: number[] = []
  private last = 0
  private open = false
  private active = false
  constructor(
    private gl: WebGL2RenderingContext,
    private count: number,
  ) {
    this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  }
  start = () => {
    this.frames = []
    this.gpu = []
    this.last = 0
    this.active = true
  }
  pause() {
    this.last = 0
  }
  begin(now: number) {
    if (!this.active) return
    if (this.last) this.frames.push(now - this.last)
    this.last = now
    const { gl, ext, pending } = this
    if (!ext) return
    const disjoint = gl.getParameter(ext.GPU_DISJOINT_EXT)
    while (pending.length && (disjoint || gl.getQueryParameter(pending[0], gl.QUERY_RESULT_AVAILABLE))) {
      const q = pending.shift()!
      if (!disjoint) this.gpu.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6)
      gl.deleteQuery(q)
    }
    const q = gl.createQuery()
    if (q) {
      gl.beginQuery(ext.TIME_ELAPSED_EXT, q)
      this.open = true
      pending.push(q)
    }
  }
  end() {
    if (this.open) {
      this.gl.endQuery(this.ext!.TIME_ELAPSED_EXT)
      this.open = false
    }
  }
  report = () => {
    const { gl, frames } = this
    this.active = false
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      renderer: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : null,
      buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
      dpr: gl.drawingBufferWidth / (gl.canvas as HTMLCanvasElement).clientWidth,
      samples: gl.getParameter(gl.SAMPLES),
      sampleBuffers: gl.getParameter(gl.SAMPLE_BUFFERS),
      particles: this.count,
      avgFPS: frames.length ? (1000 * frames.length) / frames.reduce((x, y) => x + y, 0) : null,
      frameMs: stats(frames),
      gpuMs: stats(this.gpu),
    }
  }
  dispose() {
    this.pending.forEach((q) => this.gl.deleteQuery(q))
  }
}
