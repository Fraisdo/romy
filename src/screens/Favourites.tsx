import { useState } from 'preact/hooks'
import { allFoods } from '../lib/data'
import type { Food, Group } from '../lib/foods'
import { groupOf } from '../lib/icons'
import { back, commit, go, state } from '../lib/store'
import { FoodCard } from './FoodGrid'

/** Ce qu'on sait déjà qu'elle mange : coché d'avance au premier lancement. */
const KNOWN = ['tartare', 'pain-cereales', 'vermicelle-soja', 'madeleine-bm', 'doowap', 'yaourt-soja']
const STEPS: { title: string; groups: Group[]; ids: string[] }[] = [
  {
    title: 'Le matin et au goûter', groups: ['pains', 'gateaux', 'sucre', 'laitages', 'fromages', 'boissons', 'perso'],
    ids: ['tartare', 'pain-cereales', 'doowap', 'madeleine-bm', 'yaourt-soja', 'pompote', 'pain-lait', 'nutella', 'confiture', 'petit-beurre', 'prince', 'chocapic', 'brioche', 'lait', 'jus-orange'],
  },
  {
    title: 'À midi et le soir', groups: ['legumes', 'feculents', 'viandes'],
    ids: ['vermicelle-soja', 'pates', 'carotte', 'haricot-vert', 'brocoli', 'courgette', 'tomate', 'concombre', 'pomme-terre', 'puree', 'frites', 'riz', 'pates-riz', 'petits-pois', 'epinards'],
  },
  {
    title: 'Côté fruits', groups: ['fruits'],
    ids: ['pomme', 'banane', 'fraise', 'clementine', 'raisin', 'poire', 'compote', 'peche', 'melon', 'pasteque', 'kiwi', 'framboise'],
  },
]

export const Favourites = () => {
  const s = state.value, first = !s.welcomed
  const [picked, setPicked] = useState(new Set(first && !s.favs.length ? KNOWN : s.favs))
  const [step, setStep] = useState(0)
  const { title, groups, ids } = STEPS[step], last = step === STEPS.length - 1
  const foods = allFoods(s)
  // Les favoris choisis ailleurs et les aliments ajoutés à la main apparaissent aussi.
  const extra = foods.filter((f) => !ids.includes(f.id) && groups.includes(groupOf(f)) && (s.favs.includes(f.id) || s.custom.includes(f)))
  const shown = [...ids.map((id) => foods.find((f) => f.id === id)).filter((f): f is Food => !!f), ...extra]
  const toggle = (id: string) => {
    const n = new Set(picked)
    if (!n.delete(id)) n.add(id)
    setPicked(n)
  }
  const save = (favs: string[]) => {
    commit({ ...state.value, favs, welcomed: true })
    if (first) go('', true)
    else back()
  }
  const move = (n: number) => { setStep(n); scrollTo(0, 0) }
  return (
    <>
      <main class="body pickfav">
        <div class="steps" role="img" aria-label={`Étape ${step + 1} sur ${STEPS.length}`}>{STEPS.map((_, i) => <i key={i} class={i <= step ? 'on' : ''} />)}</div>
        <h1>{first ? "Qu'est-ce que Romy mange le plus ?" : 'Ses favoris'}</h1>
        <p class="sub">{title}</p>
        <div class="grid">{shown.map((f) => <FoodCard key={f.id} f={f} on={picked.has(f.id)} mark={picked.has(f.id) ? 'heart' : undefined} onClick={() => toggle(f.id)} />)}</div>
        <p class="hint">{first ? 'Pas besoin d\'être complet : le cœur sur un aliment l\'ajoute aux favoris à tout moment.' : 'Pour un autre aliment, touche le cœur sur sa fiche.'}</p>
        {first && step === 0 && <button class="link" onClick={() => go('reglages')}>J'ai déjà une sauvegarde</button>}
      </main>
      <div class="dock two">
        <button class="btn alt" onClick={() => (step ? move(step - 1) : first ? save([]) : back())}>{step ? 'Retour' : first ? 'Passer' : 'Annuler'}</button>
        <button class="btn" onClick={() => (last ? save([...picked]) : move(step + 1))}>{last ? (first ? "C'est parti" : 'Enregistrer') : 'Continuer'}</button>
      </div>
    </>
  )
}
