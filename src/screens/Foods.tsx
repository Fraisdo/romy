import { useState } from 'preact/hooks'
import { parseNum, partsOf, type Kind } from '../lib/calc'
import { allFoods } from '../lib/data'
import { baseOf, GROUPS, quantity, search, type Food, type Group } from '../lib/foods'
import { GROUP_LOOK, groupOf } from '../lib/icons'
import { titleOf, type Hit } from '../lib/off'
import { back, commit, go, labelSeed, mgOf, offId, query, route, state, uid } from '../lib/store'
import { Bar, CerealNote, FoodTile, GroupTile, Heart, Icon, Parts, Pic } from '../ui'
import { Impact } from './Impact'
import { KindPicker } from './Label'
import { checkHit, Online, showBlocked } from './Online'

const Rows = ({ fs }: { fs: Food[] }) => (
  <>
    {fs.map((f) => {
      const grams = state.value.portions[f.id] ?? f.usual
      return (
        <div key={f.id} class="row">
          <button class="grow plain pick" onClick={() => go('aliment/' + f.id)}>
            <FoodTile f={f} /><span class="grow"><strong>{f.name}</strong><small>{quantity(grams, f.unit, f.id)}</small></span>
            <Parts n={partsOf(f.prot, grams, mgOf(f.kind))} />
          </button>
          <Heart id={f.id} />
        </div>
      )
    })}
  </>
)
const NewFood = () => <div class="dock"><button class="btn" onClick={() => go('aliment/nouveau')}><Icon n="plus" />Nouvel aliment</button></div>
const inGroup = (g: Group) => allFoods(state.value).filter((f) => (g === 'perso' ? !baseOf(f.id) : groupOf(f) === g))

/** Un produit trouvé en ligne s'ouvre dans la fiche d'aliment, déjà remplie. */
const pick = async (found: Hit) => {
  const from = route.value, h = await checkHit(found)
  if (route.value !== from) return
  if (h.aspartame === 'oui') return showBlocked(h)
  labelSeed.value = { name: titleOf(h), prot: h.prot, scanned: h.aspartame === 'non' ? 'non' : 'inconnu', id: offId(h.code), usual: h.serving }
  go('aliment/' + offId(h.code))
}

export const Foods = () => {
  const q = query.value
  const found = q.trim() ? search(allFoods(state.value), q) : []
  return (
    <>
      <header class="bar"><h1>Aliments</h1></header>
      <main class="body">
        <label class="search"><Icon n="search" /><input id="fq" type="search" enterkeyhint="search" placeholder="Chercher un aliment, une marque" aria-label="Chercher un aliment ou une marque" autocomplete="off" value={q}
          onInput={(e) => (query.value = e.currentTarget.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} /></label>
        {q.trim() ? <><Rows fs={found} /><Online q={q} onPick={pick} /></> : (
          <div class="aisles">
            <button class="favs" onClick={() => go('favoris')}><Pic n="red-heart" />Ses favoris</button>
            {(Object.keys(GROUPS) as Group[]).filter((g) => inGroup(g).length).map((g) => (
              <button key={g} onClick={() => go('rayon/' + g)} style={{ background: GROUP_LOOK[g].tint }}><Pic n={GROUP_LOOK[g].icon} />{GROUP_LOOK[g].short}</button>
            ))}
            <button class="new" onClick={() => go('aliment/nouveau')}><Icon n="plus" />Nouveau</button>
          </div>
        )}
        {!q.trim() && <Impact />}
      </main>
    </>
  )
}

export const Aisle = ({ id }: { id: string }) => {
  const g = (id in GROUPS ? id : 'perso') as Group
  const fs = inGroup(g).sort((a, b) => a.name.localeCompare(b.name, 'fr'))
  return (
    <>
      <Bar title={GROUPS[g]} right={<Pic n={GROUP_LOOK[g].icon} />} />
      <main class="body">
        <p class="hint">Touche un aliment pour corriger sa valeur ou sa portion.</p>
        {g === 'pains' && <CerealNote mg={mgOf('cereale')} />}
        <Rows fs={fs} />
      </main>
      <NewFood />
    </>
  )
}

export const FoodForm = ({ id }: { id: string }) => {
  const s = state.value
  const f = allFoods(s).find((x) => x.id === id), base = !!baseOf(id), mine = s.custom.some((x) => x.id === id)
  const seed = !f && labelSeed.value.id === id ? labelSeed.value : undefined
  const str = (n?: number | null) => (n == null ? '' : String(n).replace('.', ','))
  const [name, setName] = useState(f?.name ?? seed?.name ?? '')
  const [prot, setProt] = useState(str(f?.prot ?? seed?.prot))
  const [usual, setUsual] = useState(str(f ? s.portions[id] ?? f.usual : seed?.usual))
  const [kind, setKind] = useState<Kind>(f?.kind ?? 'mixte')
  const [picked, setPicked] = useState<Group | undefined>(f?.group)
  const group = groupOf({ id: f?.id, name, kind, group: picked })
  const p = parseNum(prot), u = parseNum(usual), ok = !!name.trim() && p >= 0 && p <= 100 && u > 0
  const without = () => { const { [id]: _, ...portions } = s.portions; return { portions, custom: s.custom.filter((x) => x.id !== id) } }
  const save = () => {
    const food: Food = { id: f?.id ?? seed?.id ?? uid(), name: name.trim(), prot: p, kind, usual: u, unit: f?.unit ?? 'g', ...(!base && group !== 'perso' && { group }) }
    const w = without()
    commit({ ...s, portions: w.portions, custom: mine ? s.custom.map((x) => (x.id === id ? food : x)) : [food, ...s.custom] }, `${food.name} enregistré`)
    back()
  }
  return (
    <>
      <Bar title={f ? 'Modifier' : 'Nouvel aliment'} right={(f || name) && <FoodTile f={{ id: f?.id, name, kind, group }} />} />
      <main class="body">
        {seed && <p class={seed.scanned === 'non' ? 'info' : 'info warn'}>{seed.scanned === 'non' ? "Open Food Facts ne signale pas d'aspartame. Vérifie quand même la liste d'ingrédients." : "Ingrédients non renseignés pour ce produit. Cherche l'aspartame sur l'emballage avant de l'enregistrer."}</p>}
        <label class="field">Nom<input id="fn" value={name} onInput={(e) => setName(e.currentTarget.value)} /></label>
        <div class="two">
          <label class="field">Protéines pour 100 {f?.unit ?? 'g'}<input id="fp" class="num" inputMode="decimal" value={prot} onInput={(e) => setProt(e.currentTarget.value)} /></label>
          <label class="field">Portion habituelle<input id="fu" class="num" inputMode="decimal" value={usual} onInput={(e) => setUsual(e.currentTarget.value)} /></label>
        </div>
        {!base && (
          <>
            <h2>Rayon</h2>
            <div class="shelf wrap" role="group" aria-label="Rayon">
              {(Object.keys(GROUPS) as Group[]).filter((g) => g !== 'perso').map((g) => <button key={g} type="button" aria-pressed={group === g} onClick={() => setPicked(g)}><GroupTile g={g} big />{GROUP_LOOK[g].short}</button>)}
            </div>
          </>
        )}
        <KindPicker kind={kind} set={setKind} />
        <p class="hint">Les repas déjà notés ne changent pas.</p>
        {mine && <button class="link bad" onClick={() => { commit({ ...s, ...without() }, base ? 'Valeur d\'origine rétablie' : `${name} supprimé`); back() }}>{base ? "Rétablir la valeur d'origine" : 'Supprimer cet aliment'}</button>}
      </main>
      <div class="dock"><button class="btn" disabled={!ok} onClick={save}>Enregistrer</button></div>
    </>
  )
}
