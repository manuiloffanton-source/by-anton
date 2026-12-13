import * as T from 'three'
export type Format = typeof T.HalfFloatType | typeof T.FloatType
export function target(size: number, type: Format, smooth = false, format: T.PixelFormat = T.RGBAFormat) {
  const filter = smooth ? T.LinearFilter : T.NearestFilter
  return new T.WebGLRenderTarget(size, size, {
    type,
    format,
    minFilter: filter,
    magFilter: filter,
    depthBuffer: false,
    generateMipmaps: false,
  })
}
export function chooseFormat(r: T.WebGLRenderer) {
  const gl = r.getContext()
  for (const type of [T.HalfFloatType, T.FloatType] as const) {
    if (
      !gl.getExtension('EXT_color_buffer_float') &&
      !(type === T.HalfFloatType && gl.getExtension('EXT_color_buffer_half_float'))
    )
      continue
    if (type === T.FloatType && !gl.getExtension('OES_texture_float_linear')) continue
    const valid = [T.RGBAFormat, T.RGFormat, T.RedFormat].every((format) => {
      const probe = target(4, type, true, format)
      r.setRenderTarget(probe)
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
      r.setRenderTarget(null)
      probe.dispose()
      return ok
    })
    if (valid) return type
  }
  throw Error('Float framebuffer unavailable')
}
export class Pair {
  read: T.WebGLRenderTarget
  write: T.WebGLRenderTarget
  constructor(n: number, type: Format, smooth = false, format: T.PixelFormat = T.RGBAFormat) {
    this.read = target(n, type, smooth, format)
    this.write = target(n, type, smooth, format)
  }
  swap() {
    const tmp = this.read
    this.read = this.write
    this.write = tmp
  }
  dispose() {
    this.read.dispose()
    this.write.dispose()
  }
}
export class Kernel {
  private camera = new T.Camera()
  private quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial())
  private programs = new Map<string, T.ShaderMaterial>()
  constructor(private renderer: T.WebGLRenderer) {
    this.quad.frustumCulled = false
    this.quad.material.dispose()
  }
  material(code: string) {
    let m = this.programs.get(code)
    if (!m) {
      m = new T.ShaderMaterial({
        vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: 'varying vec2 v;\n' + code,
        depthTest: false,
        depthWrite: false,
      })
      this.programs.set(code, m)
    }
    return m
  }
  run(code: string, out: T.WebGLRenderTarget | Pair, args: Record<string, unknown>) {
    const mat = this.material(code)
    for (const k in args) {
      ;(mat.uniforms[k] ??= { value: null }).value = args[k]
    }
    mat.uniformsNeedUpdate = true
    this.quad.material = mat
    this.renderer.setRenderTarget(out instanceof Pair ? out.write : out)
    this.renderer.render(this.quad, this.camera)
    if (out instanceof Pair) out.swap()
  }
  dispose() {
    this.quad.geometry.dispose()
    this.programs.forEach((m) => m.dispose())
  }
}
