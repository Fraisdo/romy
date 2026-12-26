import { useState } from 'preact/hooks'
import { fmt, partsOf } from '../lib/calc'
import { allFoods, frequentFoods, MEAL_GROUPS, MEALS, sumParts } from '../lib/data'
import { baseOf, GROUPS, quantity, search, type Food, type Group } from '../lib/foods'
import { GROUP_LOOK, groupOf, MEAL_ICON } from '../lib/icons'
import { day, draft, go, home, labelSeed, meal, mgOf, putEntry, state, uid } from '../lib/store'
import { Bar, FoodTile, GroupTile, Icon, Parts, Pic } from '../ui'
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
      <button class="grow plain pick" onClick={pick}>
        <FoodTile f={f} /><span class="grow"><strong>{f.name}</strong><small>{quantity(grams, f.unit, f.id)}</small></span><Parts n={parts} />
      </button>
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
  const inGroup = (g: Group) => foods.filter((f) => (g === 'perso' ? !baseOf(f.id) : groupOf(f) === g))
  const has = (g: Group) => inGroup(g).length > 0
  const first = MEAL_GROUPS[meal.value].filter(has)
  const rest = (Object.keys(GROUPS) as Group[]).filter((g) => !first.includes(g) && has(g))
  /** Dans la liste complète, mes aliments sont déjà tout en haut : pas de doublon plus bas. */
  const section = (g: Group) => {
    const fs = inGroup(g).filter((f) => only || g === 'perso' || baseOf(f.id))
    return fs.length > 0 && <section key={g}><h2 class="gh"><Pic n={GROUP_LOOK[g].icon} />{GROUPS[g]}</h2>{fs.map((f) => <FoodRow key={f.id} f={f} />)}</section>
  }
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
              {[...first, ...rest].map((g) => <button key={g} aria-pressed={only === g} onClick={() => setOnly(only === g ? null : g)}><GroupTile g={g} big />{GROUP_LOOK[g].short}</button>)}
            </div>
            {only ? <>{section(only)}<button class="link" onClick={() => setOnly(null)}>Voir tous les rayons</button></> : (
              <>
                {often.length > 0 && <section><h2 class="gh"><Pic n={MEAL_ICON[meal.value]} />Souvent {at}</h2>{often.map((f) => <FoodRow key={f.id} f={f} />)}</section>}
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
