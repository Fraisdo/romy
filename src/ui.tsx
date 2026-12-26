import type { ComponentChildren } from 'preact'
import sprite from './assets/food.svg?url'
import { groupOf, GROUP_LOOK, lookOf } from './lib/icons'
import { fmt, plural, type Kind } from './lib/calc'
import type { Group } from './lib/foods'
import { back, state, toggleFav } from './lib/store'

const PATHS = {
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 13l4 4 10-11', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7',
  search: 'M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM20 20l-4.8-4.8',
  scan: 'M4 8V5h3M20 8V5h-3M4 16v3h3M20 16v3h-3M8 9v6M12 9v6M16 9v6',
  label: 'M7 3h10a2 2 0 0 1 2 2v16H5V5a2 2 0 0 1 2-2zM9 8h6M9 12h6M9 16h3',
  day: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM12 8v4l3 2', chart: 'M5 20V10M12 20V4M19 20v-7', list: 'M4 6h16M4 12h16M4 18h10',
  gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M18 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM10 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
  stop: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 8v5M12 16.5v.1', info: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM12 11.5V16M12 8v.1',
  heart: 'M12 20C6 15.500 3.500 12.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3.500-2.500 6.500-8.500 11z',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', open: 'M6 9l6 6 6-6',
}
export const Icon = ({ n }: { n: keyof typeof PATHS }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[n]} /></svg>
)

/** Image en couleur. Décorative : le nom est toujours écrit à côté ou donné aux lecteurs d'écran. */
export const Pic = ({ n }: { n: string }) => <svg class="pic" viewBox="0 0 32 32" aria-hidden="true"><use href={`${sprite}#${n}`} /></svg>
export const Tile = ({ n, tint, big }: { n: string; tint?: string; big?: boolean }) => (
  <span class={big ? 'tile lg' : 'tile'} style={{ background: tint ?? 'var(--soft)' }}><Pic n={n} /></span>
)
/** Un aliment noté ne connaît que son id : son rayon se retrouve dans mes aliments. */
export const FoodTile = ({ f, big }: { f: { id?: string; name: string; kind: Kind; group?: Group }; big?: boolean }) => {
  const look = lookOf({ ...f, group: f.group ?? state.value.custom.find((c) => c.id === f.id)?.group })
  return <Tile n={look.icon} tint={look.tint} big={big} />
}
export const GroupTile = ({ g, big }: { g: Group; big?: boolean }) => <Tile n={GROUP_LOOK[g].icon} tint={GROUP_LOOK[g].tint} big={big} />
export { groupOf }
export const Parts = ({ n }: { n: number }) => <span class="parts"><b>{fmt(n)}</b>{plural(n, 'part')}</span>

export const Heart = ({ id }: { id: string }) => {
  const on = state.value.favs.includes(id)
  return <button class={on ? 'ic heart on' : 'ic heart'} aria-pressed={on} aria-label="Favori" onClick={() => toggleFav(id)}><Icon n="heart" /></button>
}

export const Bar = ({ title, right }: { title: string; right?: ComponentChildren }) => (
  <header class="bar">
    <button class="ic" aria-label="Retour" onClick={back}><Icon n="back" /></button>
    <h1>{title}</h1>
    {right}
  </header>
)

/** Un rond = une part. `add` montre en bleu la portion envisagée, `over` en rouge ce qui dépasse. */
export const Dots = ({ quota, eaten, add = 0 }: { quota: number; eaten: number; add?: number }) => {
  const total = eaten + add
  const n = Math.max(Math.ceil(quota), Math.min(Math.ceil(total - 1e-9), Math.ceil(quota) + 20))
  const cut = (v: number, i: number) => Math.min(1, Math.max(0, v - i)) * 100
  return (
    <div class="dots" style={{ '--cols': Math.max(20, n > 40 ? Math.ceil(n / Math.ceil(n / 40)) : n) }} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const a = cut(eaten, i), b = cut(total, i)
        const over = i >= quota
        const [x, y] = over ? ['var(--red)', 'var(--red)'] : ['var(--ink)', 'var(--blue)']
        return <i key={i} style={{ background: `linear-gradient(90deg, ${x} ${a}%, ${y} ${a}% ${b}%, #fff ${b}%)` }} />
      })}
    </div>
  )
}

/** La vignette qui explique le × 0,50 des céréales. */
export const CerealNote = ({ mg }: { mg: number }) => (
  <details class="note">
    <summary><Icon n="info" />Pourquoi × {mg === 50 ? '0,50' : '0,35'} pour le pain et les céréales ?</summary>
    <p>
      À quantité de protéines égale, le pain, les pâtes ou le riz apportent plus de phénylalanine que les fruits et légumes :
      environ 50 mg par gramme de protéines, contre 30 à 40 mg.
    </p>
    <p>
      {mg === 50
        ? "L'appli les compte donc à × 0,50, alors que le post-it dit × 0,35 pour tout ce qui est végétal. Les légumineuses suivent la même règle, par prudence."
        : 'Ils sont comptés ici à × 0,35, comme sur le post-it.'}
    </p>
    <p>À confirmer avec la diététicienne. Ça se change dans les <a href="#/reglages">réglages</a>.</p>
  </details>
)
