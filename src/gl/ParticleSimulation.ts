import * as T from 'three'
import { Pair, target, Kernel, type Format } from './Pass'
import { bake, simulation } from './shaders/sculpture'
import type { FluidSimulation } from './FluidSimulation'
export class ParticleSimulation {
  original
  normals
  positions: Pair
  private span = new T.Vector2()
  private clip = new T.Matrix4()
  private inverse = new T.Matrix3()
  constructor(
    private gpu: Kernel,
    type: Format,
    n: number,
    coords: Float32Array,
  ) {
    const data = new Float32Array(n * n * 4)
    let seed = 217257
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    for (let i = 0; i < n * n; i++) {
      // Group neighboring samples of the same sweep patch per GPU tile.
      const cols = 64,
        rows = 16,
        patch = (i >> 4) % 1024
      const a = (Math.floor(patch / rows) + random()) / cols,
        b = ((patch % rows) + random()) / rows,
        j = random()
      const strand = (Math.floor(b * 152) + 0.064 * j + 0.87 * random() ** 6) / 152
      data.set([a, strand, random(), random()], i * 4)
      coords.set([((i % n) + 0.5) / n, (Math.floor(i / n) + 0.5) / n, strand], i * 3)
    }
    const tex = new T.DataTexture(data, n, n, T.RGBAFormat, T.FloatType)
    tex.needsUpdate = true
    this.original = target(n, type)
    this.normals = target(n, type)
    this.positions = new Pair(n, type)
    for (const out of [this.original, this.normals, this.positions.read])
      gpu.run(bake, out, { seed: tex, normalPass: out === this.normals ? 1 : 0 })
    tex.dispose()
  }
  step(cam: T.Camera, mesh: T.Points, fluid: FluidSimulation, time: number, dt: number) {
    const mv = mesh.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, mesh.matrixWorld)
    this.clip.multiplyMatrices(cam.projectionMatrix, mv)
    this.inverse.setFromMatrix4(mv).invert()
    this.span.set(cam.projectionMatrix.elements[5] / cam.projectionMatrix.elements[0], 1)
    this.gpu.run(simulation, this.positions, {
      original: this.original.texture,
      normals: this.normals.texture,
      previous: this.positions.read.texture,
      velocity: fluid.velocity.read.texture,
      density: fluid.density.read.texture,
      activity: fluid.influence,
      time,
      dt,
      clip: this.clip,
      toLocal: this.inverse,
      span: this.span,
    })
  }
  dispose() {
    this.original.dispose()
    this.positions.dispose()
    this.normals.dispose()
  }
}
