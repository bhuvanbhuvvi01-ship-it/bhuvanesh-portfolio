import { Environment, Lightformer, useTexture } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { projects } from './data'
import { S, clamp, projectAt, smooth } from './scroll'
import { makeShapes, R2 } from './shapes'

const CAM = 10
const PAPER = new THREE.Color('#dadada'), BLACK = new THREE.Color('#000')
const damp = THREE.MathUtils.damp, lerp = THREE.MathUtils.lerp
// Eased copies of the scroll values, so wheel steps never show in the 3D.
const E = { hero: 0, shape: 1, works: 0, worksIn: 0, px: 0, py: 0, push: 0 }

function useLayout() {
  const { width, height } = useThree(s => s.size)
  return useMemo(() => {
    const aspect = width / height, narrow = width <= 820 || aspect <= 1, halfW = Math.tan((17.5 * Math.PI) / 180) * CAM * aspect
    const fig = narrow ? Math.min(0.95, halfW / 1.5) : Math.min(1, aspect / 1.5)
    return { narrow, halfW, fig, figY: narrow ? -1.75 : 3.44 * fig - 3.17 }
  }, [width, height])
}
type Layout = ReturnType<typeof useLayout>

/** Eases the scroll values, flies the camera, and fades the paper to black. */
function Rig({ L }: { L: Layout }) {
  const { scene, camera } = useThree()
  useEffect(() => { scene.background = PAPER.clone() }, [scene])
  useFrame((s, dt) => {
    dt = Math.min(dt, 0.05)
    E.hero = damp(E.hero, S.hero, 7, dt)
    const target = 1 + (L.narrow ? 0 : smooth(0.1, 0.9, S.enterRepos)) + smooth(0.25, 0.95, S.enterTools) + smooth(0.25, 0.95, S.enterContact)
    E.shape = damp(E.shape, target, 5, dt)
    E.works = damp(E.works, projectAt(S.works, projects.length), 6, dt)
    E.worksIn = damp(E.worksIn, smooth(0.35, 1, S.enterWorks) * (1 - smooth(0, 0.6, S.leaveWorks)), 7, dt)
    E.px = damp(E.px, s.pointer.x, 3, dt); E.py = damp(E.py, s.pointer.y, 3, dt)
    const bg = scene.background as THREE.Color | null
    bg?.copy(PAPER).lerp(BLACK, smooth(0.62, 0.92, E.hero))
    // Hero: fly into the back of the jacket until it fills the frame. After that: home position.
    const h = E.hero, flying = h < 0.985, k = h * h * (3 - 2 * h)
    camera.position.set(
      (flying ? 0.22 * (1 - k) : 0.3) * E.px,
      flying ? lerp(0.12 * E.py, L.figY - 1.15 * L.fig, k) : 0.2 * E.py,
      flying ? CAM * Math.pow(0.11, k) : CAM,
    )
    camera.rotation.set(0, 0, 0)
  }, -1)
  return null
}

function Figure({ L }: { L: Layout }) {
  const map = useTexture('/assets/hero-me.webp')
  const ref = useRef<THREE.Mesh>(null!), mat = useRef<THREE.MeshBasicMaterial>(null!)
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
  useFrame(() => {
    ref.current.visible = E.hero < 0.985
    ref.current.rotation.y = E.px * 0.05
    mat.current.color.setScalar(1 - smooth(0.55, 0.9, E.hero))
  })
  return (
    <mesh ref={ref} position={[0, L.figY, 0]} scale={L.fig}>
      <planeGeometry args={[5.14, 6.88]} />
      <meshBasicMaterial ref={mat} map={map} transparent alphaTest={0.4} toneMapped={false} />
    </mesh>
  )
}

/** One swarm of cubes: a ring around the figure, then a wave, a globe, a code tag, and the logo mark. */
function Swarm({ L }: { L: Layout }) {
  const n = L.narrow ? 800 : 1500
  const ref = useRef<THREE.InstancedMesh>(null!), mat = useRef<THREE.MeshStandardMaterial>(null!)
  const shapes = useMemo(() => makeShapes(n), [n])
  const w = useMemo(() => ({ o: new THREE.Object3D(), a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), dark: new THREE.Color('#151515'), light: new THREE.Color('#e4e4e4') }), [])
  const cols = Math.ceil(Math.sqrt(n * 1.6)), rows = Math.ceil(n / cols)

  useFrame(({ clock, viewport, pointer }, dt) => {
    const time = clock.elapsedTime, hero = E.hero, inHero = hero < 0.985, shape = E.shape
    S.pulse = damp(S.pulse, 0, 2.2, dt)
    E.push = damp(E.push, performance.now() - S.moved < 1200 ? 1 : 0, 4, dt)
    const stage = Math.min(3, Math.floor(shape)), mix = shape - stage
    // On phones the globe step is skipped: wave, code tag, mark.
    const order = L.narrow ? ['wave', 'code', 'mark', 'mark'] : ['wave', 'sphere', 'code', 'mark', 'mark']
    const from = order[stage - 1], to = order[Math.min(stage, order.length - 1)]
    const spot = (name: string): [number, number, number] =>
      name === 'sphere' ? [L.halfW * 0.58, 0, Math.min(0.95, L.halfW / 5.3)]
        : name === 'code' ? (L.narrow ? [0, 0.55, L.halfW / 2.5] : [L.halfW * 0.4, 0, Math.min(1, L.halfW / 5)])
          : L.narrow ? [0, 1.05, 0.72] : [L.halfW * 0.52, 0.75, Math.min(1.05, L.halfW / 4.8)]
    const place = (name: string, i: number, out: THREE.Vector3) => {
      if (name === 'wave') {
        const cx = (i % cols) / (cols - 1) - 0.5, r = Math.floor(i / cols)
        const z = -10 + (((r / rows) * 10 + time * 0.3 + E.works * 1.2) % 10), x = cx * 22
        return out.set(x, -3.75 + Math.sin(x * 0.55 + time * 0.6) * 0.22 + Math.cos(z * 0.7 + time * 0.45) * 0.22, z)
      }
      const p = shapes[name as 'sphere' | 'code' | 'mark'], [x, y, k] = spot(name)
      const a = name === 'sphere' ? time * 0.22 + E.px * 0.7 : Math.sin(time * 0.5) * 0.2 + E.px * 0.4 - (L.narrow ? 0 : 0.24), c = Math.cos(a), s = Math.sin(a)
      const px = p[i * 3] * k, py = p[i * 3 + 1] * k, pz = p[i * 3 + 2] * k
      return out.set(x + px * c + pz * s, y + py + E.py * 0.1, pz * c - px * s)
    }
    const hx = pointer.x * viewport.width / 2, hy = pointer.y * viewport.height / 2
    const ringR = L.narrow ? 1.3 : 1.8 * L.fig, burst = 1 + smooth(0.25, 0.95, hero) * 2.2
    const show = inHero ? 1 - smooth(0.75, 0.97, hero) : smooth(0, 0.55, S.enterStatement) * (L.narrow ? 1 - smooth(0, 0.5, S.enterRepos) * (1 - smooth(0.2, 0.7, S.enterTools)) : 1)
    for (let i = 0; i < n; i++) {
      const [u, v] = R2(i), size = 0.6 + v * 0.9
      let scale: number
      if (inHero) {
        const a = u * Math.PI * 2 + time * (0.1 + v * 0.06) + hero * 1.6, r = ringR * (0.86 + v * 0.5) * burst, c = Math.cos(a)
        const lift = Math.sin(i * 12.9898) * 0.11 * (1 + hero * 9)
        w.a.set(c * r, L.figY - 0.45 * L.fig + c * r * 0.34 - Math.sin(a) * r * 0.34 + lift, Math.sin(a) * r) // front arc dips below the name on the jacket
        scale = 0.026 * size
      } else {
        place(from, i, w.a)
        scale = 0.052 * size
        if (mix > 0.001 && to !== from) {
          const f = smooth(u * 0.35, 0.65 + u * 0.35, mix)
          place(to, i, w.b)
          w.a.lerp(w.b, f)
          const swirl = Math.sin(f * Math.PI) // cubes arc between shapes instead of sliding straight
          w.a.x += Math.cos(i) * swirl * 0.7; w.a.y += Math.sin(i * 1.7) * swirl * 0.7; w.a.z += swirl * (v - 0.3) * 2
        }
      }
      // Pointer pushes cubes away; a click sends a kick through all of them.
      const dx = w.a.x - hx, dy = w.a.y - hy, d = Math.hypot(dx, dy) + 1e-4
      const push = E.push * 0.55 * Math.exp(-d * d * 2.4) + S.pulse * 0.55 * Math.exp(-d * 0.45) * (0.4 + v)
      w.o.position.set(w.a.x + (dx / d) * push, w.a.y + (dy / d) * push, w.a.z + push * (v - 0.2))
      w.o.rotation.set(i + time * 0.25 * (v + 0.2), i * 2 + time * 0.2, push * 3)
      w.o.scale.setScalar(scale * show)
      w.o.updateMatrix()
      ref.current.setMatrixAt(i, w.o.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
    mat.current.color.copy(inHero ? w.dark : w.light)
    if (!inHero) mat.current.color.multiplyScalar(lerp(0.45, 1, clamp(shape - 1))) // the wave sits quietly under text
  })
  return (
    <instancedMesh key={n} ref={ref} args={[undefined, undefined, n]} frustumCulled={false}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial ref={mat} metalness={0.55} roughness={0.28} />
    </instancedMesh>
  )
}

const vert = /* glsl */ `
uniform float uBend; varying vec2 vUv;
void main(){ vUv=uv; vec3 p=position; p.z-=uBend*p.x*p.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`
const frag = /* glsl */ `
uniform sampler2D uMap; uniform float uFocus; uniform float uAlpha; varying vec2 vUv;
void main(){
  vec2 half_=vec2(1.6,1.), q=abs((vUv-.5)*2.*half_)-half_+.07;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.07, aa=fwidth(d);
  vec3 c=texture2D(uMap,(vUv-.5)*(1.-.04*uFocus)+.5).rgb;
  c=mix(vec3(dot(c,vec3(.3,.59,.11)))*.35,c,uFocus);
  c=mix(c,vec3(.16+.18*uFocus),smoothstep(-.012-aa,-.012,d));
  gl_FragColor=vec4(c,(1.-smoothstep(-aa,0.,d))*uAlpha);
  #include <colorspace_fragment>
}`

/** Project screens on a spiral. Scrolling turns the spiral; the front screen opens its live site. */
function Screens({ L }: { L: Layout }) {
  const maps = useTexture(projects.map(p => p.image))
  const refs = useRef<(THREE.Mesh | null)[]>([]), hover = useRef(-1)
  const gl = useThree(s => s.gl)
  const mats = useMemo(() => maps.map(t => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    return new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, side: THREE.DoubleSide, uniforms: { uMap: { value: t }, uBend: { value: 0.03 }, uFocus: { value: 0 }, uAlpha: { value: 0 } } })
  }), [maps])
  // Upload textures now rather than on the first scroll into the section.
  useEffect(() => { maps.forEach(t => gl.initTexture(t)) }, [maps, gl])
  useEffect(() => () => { document.body.style.cursor = '' }, [])
  const x0 = L.narrow ? 0 : L.halfW * 0.27, y0 = L.narrow ? 0.95 : 0.05, size = L.narrow ? Math.min(1, L.halfW / 2.05) : Math.min(1.25, L.halfW / 4.1)
  useFrame((_, dt) => {
    refs.current.forEach((m, i) => {
      if (!m) return
      const d = i - E.works, near = clamp(1 - Math.abs(d)), front = Math.abs(d) < 0.35
      m.visible = E.worksIn > 0.01 && Math.abs(d) < 2.6
      if (!m.visible) return
      const a = d * 0.85, R = 3.4 * size, hov = hover.current === i && front ? 1 : 0
      m.position.set(x0 + Math.sin(a) * R * 0.55, y0 - d * 2.15 * size - (1 - E.worksIn) * 2.5, (Math.cos(a) - 1) * R + damp(m.userData.lift ?? 0, hov * 0.35, 8, dt))
      m.userData.lift = damp(m.userData.lift ?? 0, hov * 0.35, 8, dt)
      m.rotation.set(-E.py * 0.1 * near + d * 0.12, -a * 0.75 + E.px * 0.2 * near - (L.narrow ? 0 : 0.16), d * -0.05)
      m.scale.setScalar(size)
      const un = mats[i].uniforms
      un.uFocus.value = smooth(0.25, 0.9, near); un.uAlpha.value = E.worksIn * (L.narrow ? smooth(0.95, 0.45, Math.abs(d)) : smooth(2.5, 1, Math.abs(d))); un.uBend.value = 0.02 + Math.min(1, Math.abs(d)) * 0.07
    })
  })
  const isFront = (i: number) => Math.abs(i - E.works) < 0.35 && E.worksIn > 0.6
  return projects.map((p, i) => (
    <mesh key={p.name} ref={m => { refs.current[i] = m }} material={mats[i]} visible={false}
      onPointerMove={() => { if (isFront(i)) { hover.current = i; document.body.style.cursor = 'pointer' } }}
      onPointerOut={() => { if (hover.current === i) { hover.current = -1; document.body.style.cursor = '' } }}
      onClick={e => {
        if (!isFront(i) || e.delta > 6 || (e.nativeEvent.target as Element).closest?.('a,button')) return
        window.open(p.url, '_blank', 'noopener')
      }}>
      <planeGeometry args={[4, 2.5, 32, 1]} />
    </mesh>
  ))
}

function World({ onReady }: { onReady: () => void }) {
  const L = useLayout()
  useEffect(onReady, [onReady])
  return <><Rig L={L} /><Figure L={L} /><Swarm L={L} /><Screens L={L} /></>
}

export default function Scene({ onReady }: { onReady: () => void }) {
  return (
    <div className="stage" aria-hidden="true">
      <Canvas flat dpr={[1, 1.75]} camera={{ position: [0, 0, CAM], fov: 35, near: 0.05, far: 60 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }} eventSource={document.getElementById('root')!} eventPrefix="client">
        <directionalLight position={[4, 6, 6]} intensity={1.6} />
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={2.2} position={[0, 5, 2]} scale={[10, 3, 1]} rotation-x={Math.PI / 2} />
          <Lightformer intensity={1.4} position={[-6, 1, 3]} scale={[3, 7, 1]} rotation-y={Math.PI / 2} />
          <Lightformer intensity={0.7} position={[6, -1, 3]} scale={[2, 6, 1]} rotation-y={-Math.PI / 2} />
        </Environment>
        <Suspense fallback={null}><World onReady={onReady} /></Suspense>
      </Canvas>
    </div>
  )
}
