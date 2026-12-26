import { useEffect, useState } from 'preact/hooks'
import { fmt, maxGrams, parseNum, partsOf, plural } from '../lib/calc'
import { MEALS, sumParts } from '../lib/data'
import { baseOf } from '../lib/foods'
import { back, day, draft, go, home, meal, putEntry, removeEntry, uid } from '../lib/store'
import { lookOf, MEAL_ICON } from '../lib/icons'
import { Bar, CerealNote, Dots, Heart, Icon, Pic } from '../ui'
import { PastDay } from './Today'

export const Portion = () => {
  const d = draft.value
  const [text, setText] = useState(d ? String(d.grams).replace('.', ',') : '')
  useEffect(() => { if (!d) go('', true) }, [])
  if (!d) return null
  const old = day.value.entries.find((e) => e.id === d.entryId)
  const eaten = sumParts(day.value.entries.filter((e) => e !== old)), quota = day.value.quota
  const grams = parseNum(text), g = Number.isNaN(grams) ? 0 : grams
  const parts = partsOf(d.prot, g, d.mg), left = quota - eaten - parts, over = left < -1e-6
  const max = maxGrams(quota - eaten, d.prot, d.mg)
  const base = baseOf(d.foodId)
  const top = Math.max(100, Math.ceil(Math.min(max === Infinity ? 0 : max * 1.25, 600) / 50) * 50, d.grams)
  const set = (n: number) => setText(String(Math.round(Math.max(0, n) * 100) / 100).replace('.', ','))
  const save = () => {
    const { entryId, ...rest } = d
    putEntry({ ...rest, id: entryId ?? uid(), meal: meal.value, grams: g }, `${d.name} : ${fmt(parts)} ${old ? 'modifié' : 'ajouté'}`)
    if (old) home()
    else back()
  }
  return (
    <>
      <section class={over ? 'sun over' : 'sun'}>
        <Bar title={d.name} right={<>{d.foodId && <Heart id={d.foodId} />}{old && <button class="ic" aria-label="Supprimer" onClick={() => { removeEntry(old); home() }}><Icon n="trash" /></button>}</>} />
        <div class="hero"><p class="big mid" aria-live="polite">{fmt(parts)}</p><Pic n={lookOf({ ...d, id: d.foodId }).icon} /></div>
        <p class="sub">{plural(parts, 'part')}, {over ? `soit ${fmt(-left)} de trop` : `il en resterait ${fmt(left)}`}</p>
        <Dots quota={quota} eaten={eaten} add={parts} />
      </section>
      <main class="body">
        <PastDay />
        {base?.piece && (
          <>
            <h2>Combien ? 1 {base.piece} =  {base.usual.toLocaleString('fr-FR')} {d.unit}</h2>
            <div class="chips" role="group" aria-label={`Nombre : ${base.piece}`}>
              {[0.5, 1, 1.5, 2, 3].map((n) => <button key={n} aria-pressed={Math.abs(g - n * base.usual) < 0.01} onClick={() => set(n * base.usual)}>{n === 0.5 ? '½' : n === 1.5 ? '1 ½' : n}</button>)}
            </div>
          </>
        )}
        <div class="step">
          <button class="round lg" aria-label="Moins 5" onClick={() => set(g - 5)}><Icon n="minus" /></button>
          <label class="g"><input id="grams" inputMode="decimal" aria-label={`Poids en ${d.unit}`} value={text} style={{ width: `${Math.max(2, text.length) + 0.3}ch` }}
            onFocus={(e) => e.currentTarget.select()} onInput={(e) => setText(e.currentTarget.value)} />{d.unit}</label>
          <button class="round lg" aria-label="Plus 5" onClick={() => set(g + 5)}><Icon n="plus" /></button>
        </div>
        <input type="range" id="slide" min="0" max={top} step="5" value={Math.min(g, top)} aria-label="Portion" onInput={(e) => setText(e.currentTarget.value)} />
        <div class="max">
          <span>Maximum possible<b>{max === Infinity ? 'aucune protéine' : max > 2000 ? `plus de 2 ${d.unit === 'ml' ? 'litres' : 'kg'}` : `${max} ${d.unit}`}</b></span>
          {max <= 2000 && max > 0 && <button onClick={() => set(max)}>Mettre le max</button>}
        </div>
        {base?.tip && <p class="info">{base.tip}</p>}
        {d.foodId?.startsWith('off-') && <p class="info">Produit repris d'Open Food Facts. Compare les protéines avec l'emballage et vérifie qu'il n'y a pas d'aspartame.</p>}
        {old && (
          <>
        <h2>Repas</h2>
        <div class="chips tall" role="group" aria-label="Repas">
          {MEALS.map((m) => <button key={m.id} aria-pressed={meal.value === m.id} onClick={() => (meal.value = m.id)}><Pic n={MEAL_ICON[m.id]} />{m.short}</button>)}
        </div>
          </>
        )}
        {d.kind === 'cereale' && <CerealNote mg={d.mg} />}
      </main>
      <div class="dock">
        <button class={over ? 'btn red' : 'btn'} disabled={!(g > 0)} onClick={save}>{over ? 'Noter quand même' : old ? 'Enregistrer' : 'Ajouter'}</button>
      </div>
    </>
  )
}
