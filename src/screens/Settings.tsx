import { useState } from 'preact/hooks'
import { parseNum } from '../lib/calc'
import { emptyState, parseRomyCsv, parseState } from '../lib/data'
import { commit, isDemo, say, setQuota, state, today } from '../lib/store'
import { Bar, CerealNote } from '../ui'
import { download } from './History'

export const Settings = () => {
  const s = state.value
  const [quota, setQ] = useState(String(s.quota))
  const [sure, setSure] = useState(false)
  const q = parseNum(quota), ok = q >= 1 && q <= 500

  const restore = async (input: HTMLInputElement) => {
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    const text = await file.text(), now = state.value
    if (/^\ufeff?Date,Parts/.test(text)) {
      const legacy = parseRomyCsv(text), n = Object.keys(legacy).length
      return n ? commit({ ...now, legacy: { ...now.legacy, ...legacy } }, `${n} jours repris de RomyTool`) : say('Aucune journée lisible dans ce fichier.')
    }
    const b = parseState(text)
    if (!b) return say("Ce fichier n'est pas une sauvegarde lisible. Rien n'a été modifié.")
    const ids = new Set(b.custom.map((f) => f.id))
    commit({
      ...b,
      days: { ...now.days, ...b.days }, legacy: { ...now.legacy, ...b.legacy }, portions: { ...now.portions, ...b.portions },
      custom: [...b.custom, ...now.custom.filter((f) => !ids.has(f.id))], favs: [...new Set([...b.favs, ...now.favs])], welcomed: true,
    }, `${Object.keys(b.days).length} jours restaurés`)
  }
  return (
    <>
      <Bar title="Réglages" />
      <main class="body">
        <form class="inline" onSubmit={(e) => { e.preventDefault(); if (ok) setQuota(q) }}>
          <label class="field">Parts par jour<input id="quota" class="num" inputMode="decimal" value={quota} onInput={(e) => setQ(e.currentTarget.value)} /></label>
          <button class="btn alt" disabled={!ok || q === s.quota}>Enregistrer</button>
        </form>
        <p class="hint">{ok ? `Soit ${Math.round(q * 20)} mg de phénylalanine. ` : ''}Les jours passés gardent leur ancien quota.</p>

        <h2>Traitement à cocher chaque jour</h2>
        <p class="hint">Un simple pense-bête, sans effet sur les parts.</p>
        <div class="chips">{[0, 1, 2, 3, 4].map((n) => <button key={n} aria-pressed={s.treatment === n} onClick={() => commit({ ...s, treatment: n })}>{n || 'Non'}</button>)}</div>

        <h2>Pain, céréales et légumineuses</h2>
        <div class="chips">{([50, 35] as const).map((n) => <button key={n} aria-pressed={s.cereal === n} onClick={() => commit({ ...s, cereal: n })}>× 0,{n}</button>)}</div>
        <CerealNote mg={s.cereal} />

        <h2>Sauvegarde</h2>
        <p class="hint">Tout reste sur ce téléphone. Garde une copie de temps en temps.</p>
        <button class="btn alt" onClick={() => download(`romy-${today.value}.json`, JSON.stringify(s), 'application/json')}>Enregistrer une copie</button>
        <label class="btn alt">Restaurer une copie ou un CSV RomyTool<input id="file" type="file" accept=".json,.csv,application/json,text/csv" onChange={(e) => restore(e.currentTarget)} /></label>

        {!isDemo && <button class="link bad" onClick={() => { if (!sure) return setSure(true); setSure(false); commit(emptyState(), 'Tout est effacé') }}>{sure ? 'Toucher encore pour tout effacer' : 'Tout effacer'}</button>}
      </main>
    </>
  )
}
