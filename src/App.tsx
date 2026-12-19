import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { EMAIL, GITHUB, INSTAGRAM, LINKEDIN, projects, repos, tools } from './data'
import { S, clamp, measure, projectAt, smooth } from './scroll'

const Scene = lazy(() => import('./Scene'))
const ext = { target: '_blank', rel: 'noopener' }

// People who ask for less motion, or have no WebGL, get the same content as a plain page.
function canRun3D() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}
class Guard extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

const Arrow = () => <svg className="ar" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 9.5l7-7M4 2.5h5.5V8" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
const Mark = () => <svg viewBox="0 0 30 26" aria-hidden="true"><path d="M14 0v26H0zM17 0l13 26H17z" fill="currentColor" /></svg>

const sections = [['home', 'Home'], ['about', 'About'], ['works', 'Works'], ['contact', 'Contact']] as const

function Nav({ current }: { current: string }) {
  const nav = useRef<HTMLElement>(null), pill = useRef<HTMLElement>(null), [hover, setHover] = useState<string | null>(null)
  const on = hover ?? current
  useEffect(() => {
    const move = () => {
      const a = nav.current?.querySelector<HTMLElement>(`[href="#${on}"]`)
      if (a && pill.current) { pill.current.style.width = a.offsetWidth + 'px'; pill.current.style.transform = `translateX(${a.offsetLeft}px)` }
    }
    move(); document.fonts.ready.then(move); addEventListener('resize', move)
    return () => removeEventListener('resize', move)
  }, [on])
  return (
    <nav ref={nav} className="nav" aria-label="Main" onPointerLeave={() => setHover(null)} onBlur={() => setHover(null)}>
      <i className="pill" ref={pill} />
      {sections.map(([id, label]) => <a key={id} href={`#${id}`} className={on === id ? 'on' : ''} aria-current={current === id ? 'true' : undefined} onPointerEnter={e => e.pointerType === 'mouse' && setHover(id)} onFocus={() => setHover(id)}>{label}</a>)}
    </nav>
  )
}

function Count({ to }: { to: number }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect(); const t0 = performance.now()
      const tick = (t: number) => { const p = clamp((t - t0) / 1400); el.textContent = String(Math.round(to * (1 - (1 - p) ** 3))); if (p < 1) raf = requestAnimationFrame(tick) }
      raf = requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to])
  return <strong ref={ref}>{to}</strong>
}

function CopyEmail() {
  const [label, setLabel] = useState('Copy email')
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setLabel('Copied') } catch { setLabel('Press and hold the address to copy') }
    setTimeout(() => setLabel('Copy email'), 2500)
  }
  return <button className="btn white" onClick={copy} aria-live="polite">{label}</button>
}

const statement = ['I believe good software should', 'not only work well. It should feel', 'intuitive, thoughtful and memorable,', 'and solve practical problems for', 'the people who use it.']

export default function App() {
  const [three, setThree] = useState(canRun3D), [ready, setReady] = useState(false)
  const [current, setCurrent] = useState('home'), [active, setActive] = useState(0)
  const heroUi = useRef<HTMLDivElement>(null), st = useRef<HTMLHeadingElement>(null)
  const onReady = useCallback(() => setReady(true), [])
  const onFail = useCallback(() => setThree(false), [])

  useEffect(() => {
    let raf = 0
    const words = [...st.current!.querySelectorAll<HTMLElement>('.w')]
    const frame = () => {
      raf = requestAnimationFrame(frame)
      measure()
      const probe = innerHeight * 0.45
      let id = 'home'
      for (const [s] of sections) if ((document.getElementById(s)?.getBoundingClientRect().top ?? 1e9) <= probe) id = s
      setCurrent(id)
      if (!three) return
      setActive(Math.round(projectAt(S.works, projects.length)))
      const ui = heroUi.current!, out = smooth(0.04, 0.34, S.hero)
      ui.style.setProperty('--out', String(out))
      ui.style.visibility = out >= 1 ? 'hidden' : 'visible'
      const p = (S.enterStatement * 0.25 + S.statement * 0.95) * (words.length + 3) - 3
      words.forEach((w, i) => { const c = Math.round(95 + 149 * clamp((p - i) / 3)); w.style.color = `rgb(${c},${c},${c})` })
    }
    frame()
    const kick = (e: PointerEvent) => { if (!(e.target as Element).closest('a,button')) S.pulse = 1 }
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') S.moved = performance.now() }
    addEventListener('pointerdown', kick); addEventListener('pointermove', move)
    return () => { cancelAnimationFrame(raf); removeEventListener('pointerdown', kick); removeEventListener('pointermove', move) }
  }, [three])

  const goTo = (i: number) => {
    const el = document.getElementById('works')!
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + (i / (projects.length - 1)) * (el.offsetHeight - innerHeight), behavior: 'smooth' })
  }

  return (
    <div className={three ? `three${ready ? ' ready' : ''}` : 'flat'}>
      {three && <Guard onFail={onFail}><Suspense fallback={null}><Scene onReady={onReady} /></Suspense></Guard>}
      <Nav current={current} />

      <header className="hero" id="home">
        <div className="hold" ref={heroUi}>
          {!three && <img className="still" src="/assets/hero-me.webp" alt="Bhuvanesh seen from behind in a dark jacket" width="1812" height="2427" />}
          <p className="date l">Hyderabad, India<br />B.Tech, class of 2029</p>
          <a className="btn call l" href="#contact" aria-label="Contact me"><span>Contact Me</span> <Arrow /></a>
          <div className="left">
            <h1><span className="m"><span>SOFTWARE</span></span><span className="m"><span>DEVELOPER</span></span><sup className="l">(’26)</sup></h1>
            <p className="tag l"><i />(ABOUT)</p>
            <p className="intro l">I’m Bhuvanesh. I build web apps, AI tools and developer platforms that solve real problems.</p>
            <a className="btn l" href="#works">View My Work <Arrow /></a>
          </div>
          <div className="stats l">
            <div className="sd"><Count to={repos.length + projects.filter(p => p.repo).length} /><small>Public repositories</small>
              <div className="marks">{['Python', 'TypeScript', 'Next.js', 'FastAPI', 'Postgres', 'Redis'].map(t => <span key={t}>{t}</span>)}</div>
              <a className="bar" href={GITHUB} {...ext}>See GitHub <Arrow /></a></div>
            <a className="sp" href="#works"><em>Deployed · 2026</em><div><Count to={projects.length} /><small>Projects live<br />on the web</small></div></a>
          </div>
          <div className="right">
            <p className="growth l"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" /><path d="M6 10.3l2.7 2.7L14 7.5" fill="none" stroke="#fff" strokeWidth="1.6" /></svg>Full-stack &amp; AI</p>
            <p className="avail l">Let’s build<br /><i />together</p>
            <a className="out l" href={projects[0].url} {...ext}><span>Out Now<br />{projects[0].name}<br /><em>[2026]</em></span><span className="q"><img src={projects[0].image} alt="" width="1440" height="900" /><b><Arrow /></b></span></a>
          </div>
          <p className="cue l">SCROLL DOWN <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2v8M2.8 6.8L6 10l3.2-3.2" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg></p>
        </div>
      </header>

      <main>
        <section className="state" id="about"><div className="hold">
          <h2 ref={st}>{statement.map(l => <span className="ln" key={l}>{l.split(' ').map((w, i) => <span key={i}><span className="w">{w}</span> </span>)}</span>)}</h2>
          <p>Web, AI and developer tools, from<br />first schema to live link. <i>Built to be used.</i></p>
        </div></section>

        <section className="works" id="works" style={three ? { height: `${projects.length * 95 + 60}svh` } : undefined}><div className="hold">
          <h2 className="eyebrow">Live projects</h2>
          <div className="caps">{projects.map((p, i) => (
            <article key={p.name} className={i === active ? 'cap on' : 'cap'}>
              <img src={p.image} alt={`${p.name} home screen`} width="1440" height="900" loading="lazy" />
              <h3>{p.name}</h3><p>{p.text}</p><small>{p.tags}</small>
              <div><a className="btn white" href={p.url} {...ext}>Live site <Arrow /></a>{p.repo && <a className="src" href={`${GITHUB}/${p.repo}`} {...ext}>Source</a>}</div>
            </article>))}</div>
          {three && <ol className="index" aria-label="Choose a project">{projects.map((p, i) => <li key={p.name}><button onClick={() => goTo(i)} aria-current={i === active ? 'true' : undefined}><span>{p.name}</span></button></li>)}</ol>}
        </div></section>

        <section className="code" id="code">
          <h2>More on GitHub</h2>
          <ul>{repos.map(([n, d, l, r]) => <li key={r}><a href={`${GITHUB}/${r}`} {...ext} onPointerEnter={e => { if (e.pointerType === 'mouse') S.pulse = Math.max(S.pulse, 0.45) }}><b>{n}</b><span>{d}</span><i>{l}</i><Arrow /></a></li>)}</ul>
        </section>

        <section className="toolkit" id="toolkit">
          <div className="intro2"><h2>Built with<br />a practical,<br />modern<br />toolkit</h2><p>I work across the stack: interfaces, APIs, databases and the AI features that connect them.</p></div>
          <div className="cards">
            <div className="c c1"><ul>{tools.map(([s, n]) => <li key={n}><b aria-hidden="true">{s}</b>{n}</li>)}</ul><div><Count to={tools.length} /><small>Languages, frameworks and tools</small></div></div>
            <div className="c c2"><div><strong>2029</strong><small>B.Tech graduation</small></div><Mark /><p>Studying for a B.Tech at<br />Malla Reddy University.</p></div>
            <div className="c c3"><img src="/assets/me.jpg" alt="Portrait of Bhuvanesh" width="600" height="800" loading="lazy" /></div>
          </div>
        </section>
      </main>

      <footer id="contact">
        <p>Have something to build?</p>
        <a className="mail" href={`mailto:${EMAIL}`}>bhuvaneshobugani<wbr />@gmail.com</a>
        <div className="reach"><CopyEmail /><a className="btn ghost" href={`https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`} {...ext}>Write in Gmail <Arrow /></a></div>
        <div><span>© 2026 Obugani Bhuvanesh</span><nav aria-label="Social"><a href={GITHUB} {...ext}>GitHub <Arrow /></a><a href={LINKEDIN} {...ext}>LinkedIn <Arrow /></a><a href={INSTAGRAM} {...ext}>Instagram <Arrow /></a></nav></div>
      </footer>
    </div>
  )
}
