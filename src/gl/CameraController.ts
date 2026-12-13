import * as T from 'three'
export class CameraController {
  camera = new T.PerspectiveCamera(30, 1, 0.1, 60)
  target = new T.Vector2()
  private smooth = new T.Vector2()
  private origin = new T.Vector2()
  fit = 1
  resize(w: number, h: number, stacked: boolean) {
    const a = w / h
    this.camera.aspect = a
    this.fit = stacked ? Math.min(0.95 * a, 0.53) : Math.min(0.526 * a, 0.89)
    this.origin.set(stacked ? 0.5 : 0.716, stacked ? 0.315 : 0.495)
  }
  update(dt: number, scroll: number, time: number, mesh: T.Points) {
    const c = this.camera
    this.smooth.lerp(this.target, 1 - Math.exp(-4.3 * dt))
    this.target.multiplyScalar(Math.exp(-1.75 * dt))
    const depth = 3.19 / (2 * Math.tan(Math.PI / 12) * this.fit)
    c.position.set(0.42 * this.smooth.x, 0.35 * this.smooth.y, depth)
    c.lookAt(0, 0, 0)
    c.setViewOffset(
      c.aspect,
      1,
      (0.5 - this.origin.x) * (1 - scroll) * c.aspect,
      0.5 - this.origin.y + scroll * 0.24,
      c.aspect,
      1,
    )
    c.updateMatrixWorld()
    mesh.rotation.set(
      0.18 + 0.085 * Math.sin(time * 0.23) + scroll * 0.72,
      -0.23 + 0.14 * Math.sin(time * 0.21) + scroll * 0.9,
      0.52 + Math.sin(time * 0.16) * 0.12 - scroll * 1.3,
    )
    mesh.scale.setScalar(1 + scroll * 0.22)
    mesh.updateMatrixWorld()
  }
}
