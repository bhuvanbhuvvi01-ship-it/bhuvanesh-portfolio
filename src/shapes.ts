// Target positions for the cube swarm. Every shape gives a home to cube i.
export const R2 = (i: number): [number, number] => [(0.5 + i * 0.7548776662466927) % 1, (0.5 + i * 0.5698402909980532) % 1]

type V2 = [number, number]
function strokes(n: number, segs: [V2, V2][], width: number, depth: number, scale: number) {
  const len = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])), total = len.reduce((a, b) => a + b, 0)
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const [u, v] = R2(i); let d = u * total, k = 0
    while (k < segs.length - 1 && d > len[k]) d -= len[k++]
    const [a, b] = segs[k], t = d / len[k], nx = -(b[1] - a[1]) / len[k], ny = (b[0] - a[0]) / len[k], w = (v - 0.5) * width
    out.set([(a[0] + (b[0] - a[0]) * t + nx * w) * scale, (a[1] + (b[1] - a[1]) * t + ny * w) * scale, (((i * 0.618034) % 1) - 0.5) * depth], i * 3)
  }
  return out
}
function triangles(n: number, tris: [V2, V2, V2][], depth: number, scale: number, cx: number, cy: number) {
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    let [u, v] = R2(i); if (u + v > 1) { u = 1 - u; v = 1 - v }
    const [a, b, c] = tris[i % tris.length]
    const x = a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v
    out.set([(x - cx) * scale, (cy - y) * scale, (((i * 0.618034) % 1) - 0.5) * depth], i * 3)
  }
  return out
}
function sphere(n: number, r: number) {
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), a = i * 2.399963
    out.set([Math.cos(a) * q * r, y * r, Math.sin(a) * q * r], i * 3)
  }
  return out
}
export const makeShapes = (n: number) => ({
  sphere: sphere(n, 1.45),
  code: strokes(n, [[[-1.15, 0.8], [-2.05, 0]], [[-2.05, 0], [-1.15, -0.8]], [[0.42, 1.15], [-0.42, -1.15]], [[1.15, 0.8], [2.05, 0]], [[2.05, 0], [1.15, -0.8]]], 0.3, 0.42, 1),
  // the same two-part mark used on the name plate
  mark: triangles(n, [[[14, 0], [14, 26], [0, 26]], [[17, 0], [30, 26], [17, 26]]], 0.5, 0.115, 15, 14),
})
