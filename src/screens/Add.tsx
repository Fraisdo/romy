import { useState } from 'preact/hooks'
import { fmt, partsOf, plural } from '../lib/calc'
import { allFoods, frequentFoods, MEAL_GROUPS, MEALS, sumParts } from '../lib/data'
import { groupOf, GROUPS, quantity, search, type Food, type Group } from '../lib/foods'
import { day, draft, go, home, labelSeed, meal, mgOf, putEntry, state, uid } from '../lib/store'
import { Bar, Icon } from '../ui'
import { PastDay } from './Today'

const portionOf = (f: Food) => state.value.portions[f.id] ?? f.usual
export const toLabel = (name: string, prot: number | null = null, scanned?: 'non' | 'inconnu') => {
  labelSeed.value = { name, prot, scanned }
}

const FoodRow = ({ f }: { f: Food }) => {
  const grams = portionOf(f), mg = mgOf(f.kind), parts = partsOf(f.prot, grams, mg)
  const pick = () => {
    draft.value = { name: f.name, prot: f.prot, kind: f.kind, mg, unit: f.unit, grams, foodId: f.id }
    go('portion')
  }
  const quick = () => {
    if (sumParts(day.value.entries) + parts > day.value.quota + 1e-9) return pick()
    putEntry({ id: uid(), meal: meal.value, name: f.name, foodId: f.id, grams, unit: f.unit, prot: f.prot, kind: f.kind, mg }, `${f.name} : ${fmt(parts)} ajouté`)
    home()
  }
  return (
    <div class="row">
      <button class="grow plain" onClick={pick}><strong>{f.name}</strong><small>{quantity(grams, f.unit, f.id)}, {fmt(parts)} {plural(parts, 'part')}</small></button>
      <button class="round" aria-label={`Ajouter ${quantity(grams, f.unit, f.id)} : ${f.name}`} onClick={quick}><Icon n="plus" /></button>
    </div>
  )
}

export const Add = () => {
  const [q, setQ] = useState('')
  const [only, setOnly] = useState<Group | null>(null)
  const foods = allFoods(state.value).sort((a, b) => a.name.localeCompare(b.name, 'fr'))
  const at = MEALS.find((m) => m.id === meal.value)!.at
  const often = frequentFoods(state.value, meal.value)
  const found = q.trim() ? search(foods, q) : []
  const inGroup = (g: Group) => foods.filter((f) => groupOf(f) === g)
  const has = (g: Group) => inGroup(g).length > 0
  const first = MEAL_GROUPS[meal.value].filter(has)
  const rest = (Object.keys(GROUPS) as Group[]).filter((g) => !first.includes(g) && has(g))
  const section = (g: Group) => <section key={g}><h2>{GROUPS[g]}</h2>{inGroup(g).map((f) => <FoodRow key={f.id} f={f} />)}</section>
  return (
    <>
      <Bar title={`Ajouter ${at}`} />
      <main class="body">
        <PastDay />
        <label class="search"><Icon n="search" /><input id="q" type="search" placeholder="Chercher un aliment" aria-label="Chercher un aliment" autocomplete="off" value={q} onInput={(e) => setQ(e.currentTarget.value)} /></label>
        {q.trim() ? (
          <>
            {found.map((f) => <FoodRow key={f.id} f={f} />)}
            {!found.length && <p class="info">« {q.trim()} » n'est pas dans la liste.</p>}
            <button class="btn alt" onClick={() => { toLabel(q.trim()); go('etiquette') }}><Icon n="label" />Saisir son étiquette</button>
          </>
        ) : (
          <>
            <div class="ways">
              <button onClick={() => go('scan')}><Icon n="scan" />Scanner</button>
              <button onClick={() => { toLabel(''); go('etiquette') }}><Icon n="label" />Étiquette</button>
            </div>
            <div class="shelf" role="group" aria-label="Rayons">
              <button aria-pressed={!only} onClick={() => setOnly(null)}>Tout</button>
              {[...first, ...rest].map((g) => <button key={g} aria-pressed={only === g} onClick={() => setOnly(only === g ? null : g)}>{GROUPS[g]}</button>)}
            </div>
            {only ? section(only) : (
              <>
                {often.length > 0 && <section><h2>Souvent {at}</h2>{often.map((f) => <FoodRow key={f.id} f={f} />)}</section>}
                {first.map(section)}
                <details class="others"><summary>Autres rayons<Icon n="open" /></summary>{rest.map(section)}</details>
              </>
            )}
          </>
        )}
      </main>
    </>
  )
}
