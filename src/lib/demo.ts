import { mgPerG } from './calc'
import { dayKey, emptyState, shiftDay, type Entry, type Meal, type State } from './data'
import { BASE_FOODS, type Food } from './foods'

const EXTRA: Food[] = [
  { id: 'demo-pain', name: 'Pain hypoprotidique (exemple)', prot: 0.6, kind: 'cereale', usual: 40, unit: 'g' },
  { id: 'demo-pates', name: 'Pâtes hypoprotidiques (exemple)', prot: 0.5, kind: 'cereale', usual: 120, unit: 'g' },
]
type Line = [Meal, string, number]
const MENUS: Line[][] = [
  [['matin', 'demo-pain', 40], ['matin', 'banane', 90], ['matin', 'lait', 80], ['midi', 'pomme-terre', 150], ['midi', 'carotte', 80], ['gouter', 'fraise', 120], ['soir', 'demo-pates', 120], ['soir', 'brocoli', 100]],
  [['matin', 'demo-pain', 40], ['matin', 'pomme', 100], ['matin', 'lait', 100], ['midi', 'riz', 70], ['midi', 'tomate', 100], ['gouter', 'yaourt', 60], ['soir', 'pomme-terre', 100], ['soir', 'carotte', 100]],
  [['matin', 'demo-pain', 40], ['matin', 'orange', 120], ['matin', 'lait', 80], ['midi', 'demo-pates', 140], ['midi', 'brocoli', 90], ['gouter', 'banane', 80], ['soir', 'pomme-terre', 170], ['soir', 'tomate', 100]],
]

export const demoState = (): State => {
  const s = emptyState()
  s.custom = EXTRA
  const foods = [...EXTRA, ...BASE_FOODS]
  const make = ([meal, id, grams]: Line, i: number): Entry => {
    const f = foods.find((x) => x.id === id)!
    return { id: `d${i}`, meal, name: f.name, foodId: id, grams, unit: f.unit, prot: f.prot, kind: f.kind, mg: mgPerG(f.kind, 50) }
  }
  const now = dayKey()
  for (let i = 1; i <= 30; i++) {
    const scale = [1.1, 1.05, 1.16, 1, 1.12, 1.06, 1.3][i % 7]
    const lines = MENUS[i % 3].map(([m, id, g]): Line => [m, id, Math.round((g * scale) / 5) * 5])
    s.days[shiftDay(now, -i)] = { quota: 29, doses: 0, entries: lines.map(make) }
  }
  s.days[now] = {
    quota: 29, doses: 0,
    entries: ([['matin', 'demo-pain', 40], ['matin', 'banane', 80], ['midi', 'pomme-terre', 150], ['midi', 'carotte', 80], ['midi', 'yaourt', 60], ['gouter', 'fraise', 120]] as Line[]).map(make),
  }
  return s
}
