import { mgPerG } from './calc'
import { dayKey, emptyState, shiftDay, type Entry, type Meal, type State } from './data'
import { BASE_FOODS, baseOf } from './foods'

type Line = [Meal, string, number]
const MENUS: Line[][] = [
  [['matin', 'pain', 15], ['matin', 'tartare', 20], ['matin', 'compote', 100], ['midi', 'pomme-terre', 150], ['midi', 'carotte', 80], ['gouter', 'madeleine-bm', 25], ['gouter', 'pomme', 100], ['soir', 'vermicelle-soja', 150], ['soir', 'courgette', 100], ['soir', 'tartare', 15]],
  [['matin', 'doowap', 40], ['matin', 'jus-orange', 150], ['midi', 'vermicelle-soja', 150], ['midi', 'tomate', 100], ['midi', 'tartare', 20], ['gouter', 'pompote', 90], ['gouter', 'fraise', 100], ['soir', 'pomme-terre', 100], ['soir', 'carotte', 100], ['soir', 'tartare', 15]],
  [['matin', 'pain-cereales', 15], ['matin', 'tartare', 20], ['matin', 'banane', 60], ['midi', 'riz', 50], ['midi', 'haricot-vert', 70], ['gouter', 'yaourt-soja', 50], ['gouter', 'madeleine-bm', 25], ['soir', 'vermicelle-soja', 150], ['soir', 'tomate', 80]],
]

export const demoState = (): State => {
  const s = emptyState()
  const foods = BASE_FOODS
  const make = ([meal, id, grams]: Line, i: number): Entry => {
    const f = foods.find((x) => x.id === id)!
    return { id: `d${i}`, meal, name: f.name, foodId: id, grams, unit: f.unit, prot: f.prot, kind: f.kind, mg: mgPerG(f.kind, 50) }
  }
  s.welcomed = true
  s.favs = ['tartare', 'pain-cereales', 'vermicelle-soja', 'madeleine-bm', 'doowap', 'yaourt-soja', 'pompote', 'pomme', 'banane', 'fraise', 'carotte', 'haricot-vert', 'courgette', 'tomate', 'pomme-terre']
  const now = dayKey()
  for (let i = 1; i <= 30; i++) {
    const scale = [1.1, 1.05, 1.16, 1, 1.12, 1.06, 1.3][i % 7]
    const lines = MENUS[i % 3].map(([m, id, g]): Line => [m, id, baseOf(id)?.piece ? g : Math.round((g * scale) / 5) * 5])
    s.days[shiftDay(now, -i)] = { quota: 29, doses: 0, entries: lines.map(make) }
  }
  s.days[now] = {
    quota: 29, doses: 0,
    entries: ([['matin', 'pain-cereales', 15], ['matin', 'tartare', 20], ['midi', 'pomme-terre', 120], ['midi', 'carotte', 80], ['gouter', 'madeleine-bm', 25]] as Line[]).map(make),
  }
  return s
}
