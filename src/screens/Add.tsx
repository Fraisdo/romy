import { useState } from 'preact/hooks'
import { fmt, partsOf } from '../lib/calc'
import { allFoods, frequentFoods, MEALS, sumParts } from '../lib/data'
import { matches, type Food } from '../lib/foods'
import { day, draft, go, home, labelSeed, meal, mgOf, putEntry, state, uid } from '../lib/store'
import { Bar, Icon } from '../ui'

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
      <button class="grow plain" onClick={pick}><strong>{f.name}</strong><small>{grams} {f.unit}, {fmt(parts)} parts</small></button>
      <button class="round" aria-label={`Ajouter ${grams} ${f.unit} : ${f.name}`} onClick={quick}><Icon n="plus" /></button>
    </div>
  )
}

export const Add = () => {
  const [q, setQ] = useState('')
  const foods = allFoods(state.value), at = MEALS.find((m) => m.id === meal.value)!.at
  const often = frequentFoods(state.value, meal.value)
  const found = q.trim() ? foods.filter((f) => matches(f, q.trim())) : []
  return (
    <>
      <Bar title={`Ajouter ${at}`} />
      <main class="body">
        <label class="search"><Icon n="search" /><input id="q" type="search" placeholder="Chercher un aliment" aria-label="Chercher un aliment" autocomplete="off" value={q} onInput={(e) => setQ(e.currentTarget.value)} /></label>
        {q.trim() ? (
          <>
            {found.map((f) => <FoodRow key={f.id} f={f} />)}
            {!found.length && <p class="info">« {q.trim()} » n'est pas dans la liste.</p>}
            <button class="btn alt" onClick={() => { toLabel(q.trim()); go('etiquette') }}><Icon n="label" />Saisir son étiquette</button>
          </>
        ) : (
          <>
            <div class="ways">
              <button onClick={() => go('scan')}><Icon n="scan" />Scanner</button>
              <button onClick={() => { toLabel(''); go('etiquette') }}><Icon n="label" />Étiquette</button>
            </div>
            {often.length > 0 && <><h2>Souvent {at}</h2>{often.map((f) => <FoodRow key={f.id} f={f} />)}</>}
            <h2>Tous les aliments</h2>
            {foods.filter((f) => !often.includes(f)).map((f) => <FoodRow key={f.id} f={f} />)}
          </>
        )}
      </main>
    </>
  )
}
