import { computed, signal } from '@preact/signals'
import { mgPerG, type Kind } from './calc'
import { allFoods, dayKey, dayOf, emptyState, isKey, mealAt, parseState, type Day, type Entry, type Meal, type State } from './data'
import { demoState } from './demo'
import type { Food } from './foods'

/** ?demo utilise un stockage à part : les exemples ne touchent jamais aux vraies données. */
export const isDemo = new URLSearchParams(location.search).has('demo')
const KEY = isDemo ? 'romy-demo-3' : 'romy'

const load = (): State => {
  try {
    const raw = localStorage.getItem(KEY)
    const s = raw ? parseState(raw) : null
    if (raw && !s) localStorage.setItem(KEY + '-illisible', raw)
    if (isDemo && !s?.days[dayKey()]) return demoState()
    return s ?? emptyState()
  } catch {
    return isDemo ? demoState() : emptyState()
  }
}

export const state = signal<State>(load())
export const today = signal(dayKey())
export const date = signal(today.value)
export const meal = signal<Meal>(mealAt())
export const day = computed(() => dayOf(state.value, date.value))
export const toast = signal<{ text: string; undo?: () => void } | null>(null)

let timer = 0
export const say = (text: string, undo?: () => void) => {
  clearTimeout(timer)
  toast.value = { text, undo }
  timer = window.setTimeout(() => (toast.value = null), 6000)
}

const save = (s: State) => {
  state.value = s
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
    return true
  } catch {
    return false
  }
}

/** Texte cherché, gardé quand on ouvre un résultat puis qu'on revient. */
export const query = signal('')

/** Toute modification passe ici. Avec un texte, elle s'annonce et peut être annulée. */
export const commit = (next: State, text?: string) => {
  const prev = state.value
  toast.value = null
  if (!save(next)) return say("Impossible d'enregistrer sur ce téléphone. Libère de la place ou quitte la navigation privée.")
  if (text)
    say(text, () => {
      toast.value = null
      save(prev)
    })
}

const setDay = (patch: Partial<Day>, text?: string) =>
  commit({ ...state.value, days: { ...state.value.days, [date.value]: { ...day.value, ...patch } } }, text)

export const mgOf = (kind: Kind) => mgPerG(kind, state.value.cereal)

export const putEntry = (e: Entry, text: string) => {
  const list = day.value.entries
  const known = list.some((x) => x.id === e.id)
  const entries = known ? list.map((x) => (x.id === e.id ? e : x)) : [...list, e]
  const s = state.value
  query.value = ''
  commit(
    {
      ...s,
      days: { ...s.days, [date.value]: { ...day.value, entries } },
      portions: e.foodId ? { ...s.portions, [e.foodId]: e.grams } : s.portions,
    },
    text,
  )
  navigator.storage?.persist?.()
}
export const removeEntry = (e: Entry) =>
  setDay({ entries: day.value.entries.filter((x) => x.id !== e.id) }, `${e.name} supprimé`)
export const setDoses = (doses: number) => setDay({ doses })
export const setQuota = (quota: number) => {
  const s = state.value, k = today.value
  commit({ ...s, quota, days: s.days[k] ? { ...s.days, [k]: { ...s.days[k], quota } } : s.days }, `Quota : ${quota} parts par jour`)
}
export const resetDemo = () => commit(demoState(), 'Démo remise à zéro')

/** Passe au nouveau jour même si l'appli est restée ouverte toute la nuit. */
const tick = () => {
  const now = dayKey()
  if (now === today.value) return
  if (date.value === today.value) date.value = now
  today.value = now
}
setInterval(tick, 30000)
document.addEventListener('visibilitychange', tick)
addEventListener('storage', (e) => {
  if (e.key === KEY) state.value = load()
})

/** Route = partie après #. Chaque écran est une étape de l'historique : le bouton retour du téléphone marche partout. */
const hash = () => location.hash.slice(2)
export const route = signal(hash())
/** Jour passé ouvert par l'adresse #/jour/AAAA-MM-JJ, sinon undefined (aujourd'hui). */
const pastDay = (r: string) => {
  const k = r.startsWith('jour/') ? r.slice(5) : ''
  return isKey(k) && k < today.value ? k : undefined
}
const isDayView = (r: string) => !r || r.startsWith('jour/')
/** d = profondeur, h = profondeur de la dernière page de journée, day = jour passé en cours (absent pour aujourd'hui). */
interface Pos { d: number; h?: number; day?: string }
const pos = (): Pos => history.state ?? { d: 0, h: isDayView(hash()) ? 0 : undefined, day: pastDay(hash()) }
/** Dernier écran avec une recherche : son texte ne suit pas dans l'autre. */
let searching = ''
const sync = () => {
  route.value = hash()
  date.value = pos().day ?? today.value
  const at = route.value
  if (isDayView(at) || (['ajouter', 'aliments'].includes(at) && at !== searching)) query.value = ''
  if (['ajouter', 'aliments'].includes(at)) searching = at
  scrollTo(0, 0)
}
sync()
addEventListener('popstate', sync)
export const go = (r: string, replace = false) => {
  const p = pos(), d = replace ? p.d : p.d + 1
  const next: Pos = isDayView(r) ? { d, h: d, day: pastDay(r) } : { d, h: p.h, day: p.day }
  history[replace ? 'replaceState' : 'pushState'](next, '', '#/' + r)
  sync()
}
export const back = () => (pos().d > 0 ? history.back() : go('', true))
/** Revient à la journée affichée sans laisser le formulaire derrière, pour ne pas ajouter deux fois. */
export const home = () => {
  const { d, h } = pos()
  if (h === undefined) go('', true)
  else if (d > h) history.go(h - d)
}
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

/** Aliment en cours de saisie, partagé entre les écrans d'ajout. */
export interface Draft {
  name: string
  prot: number
  kind: Kind
  mg: number
  unit: 'g' | 'ml'
  grams: number
  foodId?: string
  entryId?: string
}
export const draft = signal<Draft | null>(null)
export const portionOf = (f: Food) => state.value.portions[f.id] ?? f.usual
export const openFood = (f: Food, replace = false) => {
  draft.value = { name: f.name, prot: f.prot, kind: f.kind, mg: mgOf(f.kind), unit: f.unit, grams: portionOf(f), foodId: f.id }
  go('portion', replace)
}
export const toggleFav = (id: string) => {
  const s = state.value, on = s.favs.includes(id)
  commit({ ...s, favs: on ? s.favs.filter((x) => x !== id) : [...s.favs, id] }, on ? 'Retiré des favoris' : 'Ajouté aux favoris')
}
/** Recopie un repas avec les valeurs actuelles des aliments, au cas où elles ont été corrigées depuis. */
export const copyMeal = (entries: Entry[]) => {
  const foods = allFoods(state.value)
  const copies = entries.map((e): Entry => {
    const f = foods.find((x) => x.id === e.foodId)
    return { ...e, ...(f && { name: f.name, prot: f.prot, kind: f.kind, mg: mgOf(f.kind) }), id: uid(), meal: meal.value }
  })
  setDay({ entries: [...day.value.entries, ...copies] }, 'Repas repris')
}
/** Ce que le scan ou la recherche transmet à l'écran Étiquette. */
export const labelSeed = signal<{ name: string; prot: number | null; scanned?: 'non' | 'inconnu'; id?: string; usual?: number }>({ name: '', prot: null })
/** Id d'un aliment venu d'Open Food Facts : le même produit n'est jamais gardé deux fois. */
export const offId = (code: string) => 'off-' + code
