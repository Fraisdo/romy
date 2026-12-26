import { useState } from 'preact/hooks'
import { fmt, KINDS, parseNum, partsOf, type Kind } from '../lib/calc'
import { allFoods } from '../lib/data'
import { BASE_FOODS, matches, type Food } from '../lib/foods'
import { back, commit, go, mgOf, state, uid } from '../lib/store'
import { Bar, CerealNote, Icon } from '../ui'
import { KindPicker } from './Label'

export const Foods = () => {
  const [q, setQ] = useState('')
  const foods = allFoods(state.value).filter((f) => matches(f, q.trim()))
  const mine = new Set(state.value.custom.map((f) => f.id))
  const list = (fs: Food[]) => fs.map((f) => (
    <button key={f.id} class="row tap" onClick={() => go('aliment/' + f.id)}>
      <span class="grow">{f.name}<small>{f.prot.toLocaleString('fr-FR')} g de protéines pour 100 {f.unit}</small></span>
      <span class="n">{fmt(partsOf(f.prot, 100, mgOf(f.kind)))}</span>
    </button>
  ))
  const own = foods.filter((f) => mine.has(f.id))
  return (
    <>
      <header class="bar"><h1>Aliments</h1></header>
      <main class="body">
        <label class="search"><Icon n="search" /><input id="fq" type="search" placeholder="Chercher" aria-label="Chercher un aliment" value={q} onInput={(e) => setQ(e.currentTarget.value)} /></label>
        <p class="hint">Parts pour 100 g. Touche un aliment pour corriger sa valeur.</p>
        {own.length > 0 && <><h2>Mes aliments</h2>{list(own)}</>}
        {KINDS.map((k) => {
          const fs = foods.filter((f) => f.kind === k.id && !mine.has(f.id))
          return fs.length > 0 && <section key={k.id}><h2>{k.label}</h2>{k.id === 'cereale' && <CerealNote mg={mgOf('cereale')} />}{list(fs)}</section>
        })}
        {!foods.length && <p class="info">Aucun aliment à ce nom.</p>}
      </main>
      <div class="dock"><button class="btn" onClick={() => go('aliment/nouveau')}><Icon n="plus" />Nouvel aliment</button></div>
    </>
  )
}

export const FoodForm = ({ id }: { id: string }) => {
  const s = state.value
  const f = allFoods(s).find((x) => x.id === id), base = BASE_FOODS.some((x) => x.id === id), mine = s.custom.some((x) => x.id === id)
  const str = (n?: number) => (n == null ? '' : String(n).replace('.', ','))
  const [name, setName] = useState(f?.name ?? '')
  const [prot, setProt] = useState(str(f?.prot))
  const [usual, setUsual] = useState(str(f ? s.portions[id] ?? f.usual : undefined))
  const [kind, setKind] = useState<Kind>(f?.kind ?? 'mixte')
  const p = parseNum(prot), u = parseNum(usual), ok = !!name.trim() && p >= 0 && p <= 100 && u > 0
  const without = () => { const { [id]: _, ...portions } = s.portions; return { portions, custom: s.custom.filter((x) => x.id !== id) } }
  const save = () => {
    const food: Food = { id: f?.id ?? uid(), name: name.trim(), prot: p, kind, usual: u, unit: f?.unit ?? 'g' }
    const w = without()
    commit({ ...s, portions: w.portions, custom: mine ? s.custom.map((x) => (x.id === id ? food : x)) : [food, ...s.custom] }, `${food.name} enregistré`)
    back()
  }
  return (
    <>
      <Bar title={f ? 'Modifier' : 'Nouvel aliment'} />
      <main class="body">
        <label class="field">Nom<input id="fn" value={name} onInput={(e) => setName(e.currentTarget.value)} /></label>
        <div class="two">
          <label class="field">Protéines pour 100 {f?.unit ?? 'g'}<input id="fp" class="num" inputMode="decimal" value={prot} onInput={(e) => setProt(e.currentTarget.value)} /></label>
          <label class="field">Portion habituelle<input id="fu" class="num" inputMode="decimal" value={usual} onInput={(e) => setUsual(e.currentTarget.value)} /></label>
        </div>
        <KindPicker kind={kind} set={setKind} />
        <p class="hint">Les repas déjà notés ne changent pas.</p>
        {mine && <button class="link bad" onClick={() => { commit({ ...s, ...without() }, base ? 'Valeur d\'origine rétablie' : `${name} supprimé`); back() }}>{base ? "Rétablir la valeur d'origine" : 'Supprimer cet aliment'}</button>}
      </main>
      <div class="dock"><button class="btn" disabled={!ok} onClick={save}>Enregistrer</button></div>
    </>
  )
}
