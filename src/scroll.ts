// Scroll state shared by the page (DOM) and the 3D scene. Written once per frame by measure().
export const S = {
  hero: 0, // 0..1 through the sticky hero
  statement: 0,
  works: 0, // 0..1 through the sticky project section
  enterStatement: 0, enterWorks: 0, leaveWorks: 0, enterRepos: 0, enterTools: 0, enterContact: 0,
  moved: -1e9, // time of the last mouse move; cubes settle back when the mouse rests
  pulse: 0, // click or row hover: sends a kick through the cubes
}
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }

const rect = (id: string) => document.getElementById(id)?.getBoundingClientRect()
export function measure() {
  const vh = innerHeight
  const through = (id: string) => { const r = rect(id); return r ? clamp(-r.top / Math.max(1, r.height - vh)) : 0 }
  const enter = (id: string) => { const r = rect(id); return r ? clamp(1 - r.top / vh) : 0 }
  S.hero = through('home'); S.statement = through('about'); S.works = through('works')
  S.enterStatement = enter('about'); S.enterWorks = enter('works'); S.enterRepos = enter('code')
  S.enterTools = enter('toolkit'); S.enterContact = enter('contact')
  const w = rect('works'); S.leaveWorks = w ? clamp(1 - w.bottom / vh) : 0
}

// Each project holds still for part of its scroll distance, then glides to the next.
export function projectAt(p: number, count: number) {
  const x = p * (count - 1), i = Math.min(count - 2, Math.floor(x))
  return i + smooth(0.22, 0.78, x - i)
}
