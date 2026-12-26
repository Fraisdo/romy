import { useState } from 'preact/hooks'
import { allFoods } from '../lib/data'
import { baseOf, search, type Food, type Group } from '../lib/foods'
import { GROUP_LOOK, groupOf } from '../lib/icons'
import { titleOf, type Hit } from '../lib/off'
import { back, commit, go, offId, state } from '../lib/store'
import { Icon, Pic } from '../ui'
import { FoodCard } from './FoodGrid'
import { Online } from './Online'

/** Ce qu'on sait déjà qu'elle mange : coché d'avance au premier lancement. */
const KNOWN = ['tartare', 'pain-cereales', 'vermicelle-soja', 'madeleine-bm', 'doowap', 'yaourt-soja', 'sirop', 'jus-orange']
const STEPS: { title: string; icon: string; groups: Group[] }[] = [
  { title: 'Pains, goûters et biscuits', icon: 'bread', groups: ['perso', 'pains', 'gateaux'] },
  { title: 'Yaourts et fromages', icon: 'yaourt', groups: ['laitages', 'fromages'] },
  { title: 'Boissons', icon: 'sirop', groups: ['boissons'] },
  { title: 'Pâtisseries et sucreries', icon: 'shortcake', groups: ['patisseries', 'sucre'] },
  { title: 'Fruits et compotes', icon: 'red-apple', groups: ['fruits'] },
  { title: 'Légumes', icon: 'carrot', groups: ['legumes'] },
  { title: 'Pâtes, viandes et plats', icon: 'spaghetti', groups: ['feculents', 'viandes', 'plats'] },
]

/** Un produit trouvé en ligne : compté au coefficient prudent, faute de savoir d'où viennent ses protéines. */
const toFood = (h: Hit): Food => ({ id: offId(h.code), name: titleOf(h), prot: h.prot!, kind: 'mixte', usual: h.serving ?? 30, unit: h.unit })

export const Favourites = () => {
  const s = state.value, first = !s.welcomed
  const [picked, setPicked] = useState(new Set(first && !s.favs.length ? KNOWN : s.favs))
  const [added, setAdded] = useState<Food[]>([])
  const [touched, setTouched] = useState(first && s.favs.length > 0)
  const [step, setStep] = useState(0)
  const [q, setQ] = useState('')
  const { title, groups } = STEPS[step], last = step === STEPS.length - 1
  const foods = [...added.filter((f) => !s.custom.some((c) => c.id === f.id)), ...allFoods(s)]
  const custom = (ids: Set<string>, more: Food[]) => [...more.filter((f) => ids.has(f.id) && !state.value.custom.some((c) => c.id === f.id)), ...state.value.custom]
  const toggle = (id: string, extra?: Food) => {
    const n = new Set(picked), more = extra && !foods.some((f) => f.id === id) ? [extra, ...added] : added
    if (!n.delete(id)) n.add(id)
    setPicked(n); setAdded(more); setTouched(true)
    // Au premier lancement, chaque choix est gardé tout de suite : fermer l'appli en route ne fait rien perdre.
    if (first) commit({ ...state.value, favs: [...n], custom: custom(n, more) })
  }
  const save = (ids: Set<string>) => {
    commit({ ...state.value, favs: [...ids], custom: custom(ids, added), welcomed: true })
    if (first) go('', true)
    else back()
  }
  const move = (n: number) => { setStep(n); setQ(''); scrollTo(0, 0) }
  const card = (f: Food) => <FoodCard key={f.id} f={f} on={picked.has(f.id)} mark={picked.has(f.id) ? 'heart' : undefined} onClick={() => toggle(f.id)} />
  // Ce qu'elle mange déjà et les produits ajoutés passent devant.
  const front = (f: Food) => (KNOWN.includes(f.id) || !baseOf(f.id) ? 0 : 1)
  const found = q.trim() ? search(foods, q) : []
  return (
    <>
      <main class="body pickfav">
        <h1>{first ? "Qu'est-ce que Romy mange ?" : 'Ses favoris'}</h1>
        <p class="sub">{first ? 'Touche ce qui revient souvent.' : 'Touche pour ajouter ou retirer.'} <b>{picked.size} {picked.size > 1 ? 'choisis' : 'choisi'}</b></p>
        <label class="search"><Icon n="search" /><input id="wq" type="search" enterkeyhint="search" placeholder="Chercher un aliment, une marque" aria-label="Chercher un aliment ou une marque" autocomplete="off" value={q}
          onInput={(e) => setQ(e.currentTarget.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} /></label>
        {q.trim() ? (
          <>
            {found.length > 0 && <div class="grid">{found.map(card)}</div>}
            <Online q={q} picked={picked} onPick={(h) => toggle(offId(h.code), toFood(h))} />
            <button class="btn alt" onClick={() => setQ('')}>Revenir à la liste</button>
          </>
        ) : (
          <>
            <nav class="steps" aria-label="Familles d'aliments">
              {STEPS.map((x, i) => <button key={x.title} aria-label={x.title} aria-current={i === step ? 'step' : undefined} onClick={() => move(i)}><Pic n={x.icon} /></button>)}
            </nav>
            {groups.map((g) => {
              const fs = foods.filter((f) => groupOf(f) === g).sort((a, b) => front(a) - front(b))
              return fs.length > 0 && <section key={g}><h2>{groups.length > 1 ? (g === 'perso' ? 'Ajoutés par toi' : GROUP_LOOK[g].short) : title}</h2><div class="grid">{fs.map(card)}</div></section>
            })}
            {first && step === 0 && <button class="link" onClick={() => go('reglages')}>J'ai déjà une sauvegarde</button>}
          </>
        )}
      </main>
      <div class="dock two">
        {first
          ? <button class="btn alt" onClick={() => save(touched ? picked : new Set())}>{touched ? 'Terminer' : 'Passer'}</button>
          : <button class="btn alt" onClick={back}>Annuler</button>}
        {first && !last
          ? <button class="btn" onClick={() => move(step + 1)}>Continuer</button>
          : <button class="btn" onClick={() => save(picked)}>{first ? "C'est parti" : 'Enregistrer'}</button>}
      </div>
    </>
  )
}
