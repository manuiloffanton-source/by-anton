import { Vector2, RGFormat, RedFormat } from 'three'
import { Pair, target, Kernel, type Format } from './Pass'
import * as s from './shaders/fluid'
export class FluidSimulation {
  velocity: Pair
  density: Pair
  private pressure: Pair
  private aux
  private start = new Vector2()
  private end = new Vector2()
  private force = new Vector2()
  private pending = false
  private life = 0
  private dx: number
  private aspect = 1
  constructor(
    private gpu: Kernel,
    type: Format,
    private n: number,
  ) {
    this.velocity = new Pair(n, type, true, RGFormat)
    this.density = new Pair(n * 2, type, true, RedFormat)
    this.pressure = new Pair(n, type, false, RedFormat)
    this.aux = target(n, type, false, RedFormat)
    this.dx = 1 / n
  }
  move(x: number, y: number, aspect: number, fresh: boolean) {
    if (fresh) {
      this.start.set(x, y)
      this.end.copy(this.start)
      return
    }
    this.aspect = aspect
    this.end.set(x, y)
    this.force
      .subVectors(this.end, this.start)
      .multiplyScalar(this.n * 0.68)
      .clampLength(0, 5)
    this.pending = true
    this.life = 100
  }
  step() {
    if (!this.life) return
    const { velocity: w, density: d, pressure: p, aux, dx, gpu } = this
    if (this.pending) {
      for (const out of [w, d])
        gpu.run(s.splat, out, {
          u: out.read.texture,
          startPos: this.start,
          endPos: this.end,
          force: this.force,
          aspect: this.aspect,
          ink: out === w ? 0 : 1,
        })
      this.start.copy(this.end)
      this.pending = false
    }
    gpu.run(s.curl, aux, { u: w.read.texture, dx })
    gpu.run(s.confine, w, { u: aux.texture, velocity: w.read.texture, dx })
    gpu.run(s.divergence, aux, { u: w.read.texture, dx })
    for (let i = 0; i < 5; i++)
      gpu.run(s.pressure, p, { u: p.read.texture, divTex: aux.texture, dx, decay: i ? 1 : 0.95 })
    gpu.run(s.project, w, { u: p.read.texture, velocity: w.read.texture, dx })
    for (const out of [w, d])
      gpu.run(s.advect, out, {
        u: out.read.texture,
        velocity: w.read.texture,
        dx,
        decay: out === w ? 0.98 : 0.97,
      })
    this.life--
  }
  get influence() {
    return Math.min(1, this.life / 60)
  }
  dispose() {
    this.velocity.dispose()
    this.density.dispose()
    this.pressure.dispose()
    this.aux.dispose()
  }
}
