import { fmt, plural } from '../lib/calc'
import { allFoods, favouritesFor, MEAL_GROUPS, MEALS, recentMeals, shiftDay, sumParts, toDate } from '../lib/data'
import { baseOf, GROUPS, search, type Food, type Group } from '../lib/foods'
import { GROUP_LOOK, groupOf, lookOf } from '../lib/icons'
import { titleOf, type Hit } from '../lib/off'
import { copyMeal, date, day, go, home, labelSeed, meal, offId, openFood, query, route, state, today } from '../lib/store'
import { Bar, Icon, Parts, Pic } from '../ui'
import { FoodCard, FoodGrid } from './FoodGrid'
import { checkHit, Online, showBlocked } from './Online'
import { PastDay } from './Today'

export const toLabel = (seed: Partial<typeof labelSeed.value> = {}) => { labelSeed.value = { name: '', prot: null, ...seed } }

/** Un produit trouvé en ligne : bloqué, déjà connu, ou à compléter sur l'écran Étiquette. */
const pick = async (found: Hit) => {
  const from = route.value, mine = allFoods(state.value).find((f) => f.id === offId(found.code))
  const h = await checkHit(found)
  if (route.value !== from) return
  if (h.aspartame === 'oui') showBlocked(h)
  else if (mine) openFood(mine)
  else { toLabel({ name: titleOf(h), prot: h.prot, scanned: h.aspartame, id: offId(h.code) }); go('etiquette') }
}

/** Reprend un repas entier : elle mange souvent la même chose. */
const Again = () => {
  const left = day.value.quota - sumParts(day.value.entries)
  const recent = recentMeals(state.value, date.value, meal.value)
  if (!recent.length || day.value.entries.some((e) => e.meal === meal.value)) return null
  return (
    <>
      <h2>Comme la dernière fois ?</h2>
      {recent.map(({ key, entries }) => {
        const parts = sumParts(entries), over = parts > left + 1e-6
        const eve = date.value === today.value ? 'Hier' : 'La veille'
        const when = key === shiftDay(date.value, -1) ? eve : toDate(key).toLocaleDateString('fr-FR', { weekday: 'long' })
        return (
          <button key={key} class="again" aria-label={`Reprendre : ${entries.map((e) => e.name).join(', ')}`} onClick={() => { copyMeal(entries); home() }}>
            <span class="grow"><small>{when}{over && <b class="bad"> · {fmt(parts - left)} de trop</b>}</small>
              <span class="strip">{entries.slice(0, 7).map((e) => <Pic key={e.id} n={lookOf({ ...e, id: e.foodId }).icon} />)}</span></span>
            <Parts n={parts} /><span class="round"><Icon n="plus" /></span>
          </button>
        )
      })}
    </>
  )
}

/** Bas d'écran : ce qui est déjà noté pour ce repas, et la sortie. */
const Done = () => {
  const es = day.value.entries.filter((e) => e.meal === meal.value)
  if (!es.length) return null
  const left = day.value.quota - sumParts(day.value.entries)
  return (
    <div class="dock">
      <button class="btn done" onClick={home}>
        <span class="strip">{es.slice(-5).map((e) => <Pic key={e.id} n={lookOf({ ...e, id: e.foodId }).icon} />)}</span>
        <span>Terminé<small>{left < -0.05 ? `${fmt(-left)} de trop` : `reste ${fmt(left)} ${plural(left, 'part')}`}</small></span>
      </button>
    </div>
  )
}

export const Add = ({ group }: { group?: string }) => {
  const q = query.value
  const foods = allFoods(state.value), at = MEALS.find((m) => m.id === meal.value)!.at
  if (group && group in GROUPS) {
    const g = group as Group
    const inside = (f: Food) => (g === 'perso' ? !baseOf(f.id) : groupOf(f) === g)
    return (
      <>
        <Bar title={GROUPS[g]} right={<Pic n={GROUP_LOOK[g].icon} />} />
        <main class="body"><PastDay /><FoodGrid fs={foods.filter(inside).sort((a, b) => a.name.localeCompare(b.name, 'fr'))} /></main>
        <Done />
      </>
    )
  }
  const found = q.trim() ? search(foods, q) : [], { now, other } = favouritesFor(state.value, meal.value)
  const first = MEAL_GROUPS[meal.value], groups = [...first, ...(Object.keys(GROUPS) as Group[]).filter((g) => !first.includes(g))]
    .filter((g) => (g === 'perso' ? foods.some((f) => !baseOf(f.id)) : true))
  return (
    <>
      <Bar title={`Ajouter ${at}`} />
      <main class="body">
        <PastDay />
        <div class="find">
          <label class="search"><Icon n="search" /><input id="q" type="search" enterkeyhint="search" placeholder="Aliment, marque" aria-label="Chercher un aliment ou une marque" autocomplete="off" value={q}
            onInput={(e) => (query.value = e.currentTarget.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} /></label>
          <button class="scan" onClick={() => go('scan')}><Icon n="scan" />Scanner</button>
        </div>
        {q.trim() ? (
          <>
            {found.length > 0 && <FoodGrid fs={found.slice(0, 12)} />}
            <Online q={q} onPick={pick} />
            <button class="btn alt" onClick={() => { toLabel({ name: q.trim() }); go('etiquette') }}><Icon n="label" />Lire son étiquette</button>
          </>
        ) : (
          <>
            <Again />
            <div class="head"><h2>Ses favoris</h2><button class="link" onClick={() => go('favoris')}>Modifier</button></div>
            {now.length ? <FoodGrid fs={now} /> : <p class="info">Aucun favori pour ce repas. Touche « Modifier » pour en choisir.</p>}
            {other.length > 0 && <details class="others"><summary>Ses autres favoris<Icon n="open" /></summary><div class="grid">{other.map((f) => <FoodCard key={f.id} f={f} onClick={() => openFood(f)} />)}</div></details>}
            <h2>Autre chose</h2>
            <div class="shelf wrap" role="group" aria-label="Rayons">
              {groups.map((g) => <button key={g} onClick={() => go('ajouter/' + g)}><span class="tile lg" style={{ background: GROUP_LOOK[g].tint }}><Pic n={GROUP_LOOK[g].icon} /></span>{GROUP_LOOK[g].short}</button>)}
            </div>
            <button class="btn alt" onClick={() => { toLabel(); go('etiquette') }}><Icon n="label" />Lire une étiquette</button>
          </>
        )}
      </main>
      <Done />
    </>
  )
}
