import { useState } from 'preact/hooks'
import { fmt, KINDS, parseNum, partsOf, PART_MG, plural, type Kind } from '../lib/calc'
import { sumParts } from '../lib/data'
import { back, commit, day, labelSeed, meal, mgOf, putEntry, state, uid } from '../lib/store'
import { KIND_ICON } from '../lib/icons'
import { Bar, CerealNote, Icon, Pic } from '../ui'
import { PastDay } from './Today'

export const Stop = ({ children }: { children?: preact.ComponentChildren }) => (
  <div class="stop" role="alert">
    <Icon n="stop" /><h2>Contient de l'aspartame</h2>
    <p>Source directe de phénylalanine, même si l'étiquette affiche 0 g de protéines. Ajout bloqué.</p>{children}
  </div>
)
export const KindPicker = ({ kind, set }: { kind: Kind; set: (k: Kind) => void }) => (
  <>
    <h2 id="kl">Type de protéines</h2>
    <div class="seg" role="group" aria-labelledby="kl">
      {KINDS.map((k) => <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => set(k.id)}><Pic n={KIND_ICON[k.id]} />{k.label}<span>× {fmt(mgOf(k.id) / 100, 2)}</span></button>)}
    </div>
    {kind === 'cereale' && <CerealNote mg={mgOf('cereale')} />}
  </>
)

export const Label = () => {
  const seed = labelSeed.value
  const [name, setName] = useState(seed.name)
  const [prot, setProt] = useState(seed.prot == null ? '' : String(seed.prot).replace('.', ','))
  const [w, setW] = useState('')
  const [kind, setKind] = useState<Kind>('mixte')
  const [asp, setAsp] = useState(false)
  const [keep, setKeep] = useState(true)
  const p = parseNum(prot), g = parseNum(w), badProt = p > 100
  const ok = p >= 0 && !badProt && g > 0
  const parts = ok ? partsOf(p, g, mgOf(kind)) : 0
  const left = day.value.quota - sumParts(day.value.entries) - parts
  const save = () => {
    const title = name.trim() || 'Produit', id = seed.id ?? uid(), saved = keep && !!name.trim(), s = state.value
    if (saved) commit({ ...s, custom: [...s.custom.filter((f) => f.id !== id), { id, name: title, prot: p, kind, usual: g, unit: 'g' }], favs: [...s.favs.filter((f) => f !== id), id] })
    putEntry({ id: uid(), meal: meal.value, name: title, foodId: saved ? id : undefined, grams: g, unit: 'g', prot: p, kind, mg: mgOf(kind) }, `${title} : ${fmt(parts)} ajouté`)
    back()
  }
  return (
    <>
      <Bar title="Étiquette" />
      <main class="body">
        <PastDay />
        {seed.scanned === 'non' && <p class="info">Open Food Facts ne signale pas d'aspartame. La fiche est remplie par des bénévoles : vérifie quand même la liste d'ingrédients.</p>}
        {seed.scanned === 'inconnu' && <p class="info warn">Ingrédients non renseignés pour ce produit. Cherche l'aspartame sur l'emballage avant de continuer.</p>}
        <label class="field">Nom du produit<input id="name" value={name} onInput={(e) => setName(e.currentTarget.value)} /></label>
        <div class="two">
          <label class="field">Protéines pour 100 g<input id="prot" class="num" inputMode="decimal" value={prot} onInput={(e) => setProt(e.currentTarget.value)} /></label>
          <label class="field">Poids pesé (g)<input id="weight" class="num" inputMode="decimal" value={w} onInput={(e) => setW(e.currentTarget.value)} /></label>
        </div>
        {badProt && <p class="info warn">Impossible : plus de 100 g de protéines pour 100 g.</p>}
        <label class="tick"><input type="checkbox" id="asp" checked={asp} onChange={(e) => setAsp(e.currentTarget.checked)} /><span>Contient de l'aspartame<small>E951, E962 ou « source de phénylalanine »</small></span></label>
        {asp ? <Stop /> : (
          <>
            <KindPicker kind={kind} set={setKind} />
            <div class="result" aria-live="polite">
              <p class="big sm">{ok ? fmt(parts, 2) : '–'}</p>
              <p class="sub">{ok ? <>{plural(parts, 'part')}, soit {Math.round(parts * PART_MG)} mg de phénylalanine<br />{left < -1e-6 ? <b class="bad">{fmt(-left)} de trop sur la journée</b> : `Il en resterait ${fmt(left)}`}</> : 'Remplis les protéines et le poids'}</p>
            </div>
            <label class="tick"><input type="checkbox" id="keep" checked={keep} onChange={(e) => setKeep(e.currentTarget.checked)} /><span>Garder dans ses favoris<small>Il faut un nom</small></span></label>
          </>
        )}
      </main>
      {!asp && <div class="dock"><button class={ok && left < -1e-6 ? 'btn red' : 'btn'} disabled={!ok} onClick={save}>{ok && left < -1e-6 ? 'Noter quand même' : 'Ajouter'}</button></div>}
    </>
  )
}
