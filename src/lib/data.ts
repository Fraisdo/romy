import { partsOf, type Kind } from './calc'
import { BASE_FOODS, type Food, type Group } from './foods'
import { groupOf } from './icons'

export type Meal = 'matin' | 'midi' | 'gouter' | 'soir'
export const MEALS: { id: Meal; label: string; short: string; at: string }[] = [
  { id: 'matin', label: 'Petit-déjeuner', short: 'Matin', at: 'au petit-déjeuner' },
  { id: 'midi', label: 'Déjeuner', short: 'Midi', at: 'au déjeuner' },
  { id: 'gouter', label: 'Goûter', short: 'Goûter', at: 'au goûter' },
  { id: 'soir', label: 'Dîner', short: 'Soir', at: 'au dîner' },
]

/** Rayons proposés d'office à chaque repas, dans l'ordre. Les autres restent accessibles en dessous. */
export const MEAL_GROUPS: Record<Meal, Group[]> = {
  matin: ['perso', 'pains', 'gateaux', 'patisseries', 'sucre', 'laitages', 'fromages', 'fruits', 'boissons'],
  midi: ['perso', 'legumes', 'feculents', 'fromages', 'laitages', 'fruits', 'boissons', 'viandes', 'plats'],
  gouter: ['perso', 'gateaux', 'patisseries', 'fruits', 'laitages', 'sucre', 'fromages', 'boissons'],
  soir: ['perso', 'legumes', 'feculents', 'fromages', 'laitages', 'fruits', 'boissons', 'viandes', 'plats'],
}

/** Une ligne garde sa teneur et son coefficient : changer un réglage ne réécrit jamais le passé. */
export interface Entry {
  id: string
  meal: Meal
  name: string
  foodId?: string
  grams: number
  unit: 'g' | 'ml'
  prot: number
  kind: Kind
  mg: number
}
export interface Day { quota: number; entries: Entry[]; doses: number }
export interface State {
  v: 1
  quota: number
  treatment: number
  cereal: 35 | 50
  days: Record<string, Day>
  /** Totaux repris de RomyTool, sans détail des aliments. */
  legacy: Record<string, { parts: number; quota: number }>
  /** Aliments ajoutés, ou versions corrigées des aliments de base (même id). */
  custom: Food[]
  portions: Record<string, number>
  favs: string[]
  /** Le choix des favoris a été fait ou passé. */
  welcomed: boolean
}

export const emptyState = (): State => ({
  v: 1, quota: 29, treatment: 0, cereal: 50, days: {}, legacy: {}, custom: [], portions: {}, favs: [], welcomed: false,
})

/** Date locale, jamais toISOString : entre minuit et 2 h, l'UTC est encore la veille. */
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const toDate = (key: string) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const shiftDay = (key: string, n: number) => {
  const d = toDate(key)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}
export const isKey = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && dayKey(toDate(s)) === s

export const mealAt = (d = new Date()): Meal => {
  const h = d.getHours() + d.getMinutes() / 60
  return h < 10.5 ? 'matin' : h < 15 ? 'midi' : h < 18 ? 'gouter' : 'soir'
}

export const entryParts = (e: Entry) => partsOf(e.prot, e.grams, e.mg)
export const sumParts = (es: Entry[]) => es.reduce((t, e) => t + entryParts(e), 0)

export const dayOf = (s: State, key: string): Day => s.days[key] ?? { quota: s.quota, entries: [], doses: 0 }

/** Total d'une journée, ou null si rien n'a été noté ce jour-là. */
export const dayTotal = (s: State, key: string): { parts: number; quota: number } | null => {
  const d = s.days[key]
  if (d?.entries.length) return { parts: sumParts(d.entries), quota: d.quota }
  return s.legacy[key] ?? null
}

export const allFoods = (s: State): Food[] => {
  const over = new Map(s.custom.map((f) => [f.id, f]))
  return [...s.custom.filter((f) => !BASE_FOODS.some((b) => b.id === f.id)), ...BASE_FOODS.map((b) => over.get(b.id) ?? b)]
}

/** Favoris du repas (les plus notés à ce repas d'abord), puis les autres favoris. */
export const favouritesFor = (s: State, meal: Meal): { now: Food[]; other: Food[] } => {
  const n = new Map<string, number>()
  for (const d of Object.values(s.days))
    for (const e of d.entries) if (e.foodId && e.meal === meal) n.set(e.foodId, (n.get(e.foodId) ?? 0) + 1)
  const favs = allFoods(s).filter((f) => s.favs.includes(f.id)), groups = MEAL_GROUPS[meal]
  const count = (f: Food) => n.get(f.id) ?? 0, rank = (f: Food) => (groups.indexOf(groupOf(f)) + 1 || 99)
  const fits = (f: Food) => count(f) > 0 || groups.includes(groupOf(f))
  const sort = (fs: Food[]) => fs.sort((a, b) => count(b) - count(a) || rank(a) - rank(b) || a.name.localeCompare(b.name, 'fr'))
  return { now: sort(favs.filter(fits)), other: sort(favs.filter((f) => !fits(f))) }
}

/** Derniers repas différents pris au même moment, du plus récent au plus ancien. */
export const recentMeals = (s: State, before: string, meal: Meal, limit = 2) => {
  const out: { key: string; entries: Entry[] }[] = [], seen = new Set<string>()
  for (let i = 1; i <= 14 && out.length < limit; i++) {
    const key = shiftDay(before, -i), entries = (s.days[key]?.entries ?? []).filter((e) => e.meal === meal)
    const sig = entries.map((e) => e.foodId ?? e.name).sort().join('|')
    if (entries.length && !seen.has(sig)) { seen.add(sig); out.push({ key, entries }) }
  }
  return out
}

/** Lit l'export CSV de RomyTool : Date,Parts Consommées,Quota */
export const parseRomyCsv = (text: string): State['legacy'] => {
  const out: State['legacy'] = {}
  for (const line of text.split(/\r?\n/).slice(1)) {
    const [date = '', parts, quota] = line.split(',').map((x) => x.trim())
    const p = Number(parts), q = Number(quota)
    if (isKey(date) && parts && quota && p >= 0 && q > 0) out[date] = { parts: p, quota: q }
  }
  return out
}

const num = (x: unknown, min: number, max: number): x is number =>
  typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max
const KIND = ['vegetal', 'cereale', 'animal', 'mixte']
const okEntry = (e: any): e is Entry =>
  !!e && typeof e.id === 'string' && typeof e.name === 'string' && MEALS.some((m) => m.id === e.meal) &&
  num(e.grams, 0, 1e5) && num(e.prot, 0, 100) && num(e.mg, 1, 100) && KIND.includes(e.kind)
const okFood = (f: any): f is Food =>
  !!f && typeof f.id === 'string' && typeof f.name === 'string' && num(f.prot, 0, 100) && num(f.usual, 0, 1e5) && KIND.includes(f.kind)

/** Lit une sauvegarde. Renvoie null si ce n'en est pas une, plutôt que d'accepter des données abîmées. */
export const parseState = (text: string): State | null => {
  let r: any
  try { r = JSON.parse(text) } catch { return null }
  if (!r || r.v !== 1 || !num(r.quota, 1, 500) || typeof r.days !== 'object' || !r.days) return null
  const s = emptyState()
  s.quota = r.quota
  if (num(r.treatment, 0, 10)) s.treatment = r.treatment
  s.cereal = r.cereal === 35 ? 35 : 50
  for (const [k, d] of Object.entries<any>(r.days)) {
    if (!isKey(k) || !Array.isArray(d?.entries) || !d.entries.every(okEntry)) return null
    s.days[k] = { quota: num(d.quota, 1, 500) ? d.quota : s.quota, doses: num(d.doses, 0, 10) ? d.doses : 0, entries: d.entries }
  }
  for (const [k, d] of Object.entries<any>(r.legacy ?? {}))
    if (isKey(k) && num(d?.parts, 0, 1e4) && num(d?.quota, 1, 500)) s.legacy[k] = { parts: d.parts, quota: d.quota }
  if (Array.isArray(r.custom)) s.custom = r.custom.filter(okFood)
  for (const [k, g] of Object.entries(r.portions ?? {})) if (num(g, 0, 1e5)) s.portions[k] = g
  if (Array.isArray(r.favs)) s.favs = r.favs.filter((x: unknown) => typeof x === 'string')
  s.welcomed = r.welcomed === true
  return s
}

/**
 * Ajoute une copie aux données du téléphone. Sert aussi à s'échanger les repas entre parents : une journée notée
 * des deux côtés garde les lignes de chacun, et réimporter la même copie ne crée pas de doublon.
 */
export const mergeStates = (now: State, copy: State): State => {
  const days = { ...now.days }, ids = new Set(copy.custom.map((f) => f.id))
  for (const [k, d] of Object.entries(copy.days)) {
    const mine = days[k], theirs = new Map(d.entries.map((e) => [e.id, e])), known = new Set(mine?.entries.map((e) => e.id))
    days[k] = !mine ? d : {
      quota: d.quota, doses: Math.max(mine.doses, d.doses),
      entries: [...mine.entries.map((e) => theirs.get(e.id) ?? e), ...d.entries.filter((e) => !known.has(e.id))],
    }
  }
  return {
    ...copy, days, legacy: { ...now.legacy, ...copy.legacy }, portions: { ...now.portions, ...copy.portions },
    custom: [...copy.custom, ...now.custom.filter((f) => !ids.has(f.id))], favs: [...new Set([...copy.favs, ...now.favs])], welcomed: true,
  }
}

const cell = (x: string) => {
  const safe = /^[=+\-@\t]/.test(x) ? "'" + x : x
  return /[;"\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}
const dec = (n: number) => (Math.round(n * 100) / 100).toString().replace('.', ',')

/** Bilan lisible dans Excel en français (point-virgule, virgule décimale). */
export const reportCsv = (s: State, keys: string[]) => {
  const rows = ['Date;Repas;Aliment;Quantité;Parts;Total du jour;Quota']
  for (const k of keys) {
    const t = dayTotal(s, k)
    if (!t) continue
    const es = s.days[k]?.entries ?? []
    if (!es.length) rows.push(`${k};;(total importé);;;${dec(t.parts)};${t.quota}`)
    for (const m of MEALS)
      for (const e of es.filter((x) => x.meal === m.id))
        rows.push([k, m.label, cell(e.name), `${dec(e.grams)} ${e.unit}`, dec(entryParts(e)), dec(t.parts), t.quota].join(';'))
  }
  return '\ufeff' + rows.join('\r\n')
}
