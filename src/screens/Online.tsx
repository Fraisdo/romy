import { useEffect, useState } from 'preact/hooks'
import type { ComponentChildren } from 'preact'
import { fmt } from '../lib/calc'
import { words } from '../lib/foods'
import { lookOf } from '../lib/icons'
import { lookup, searchOnline, titleOf, type Hit } from '../lib/off'
import { back, go, labelSeed, offId } from '../lib/store'
import { Bar, Icon, Pic } from '../ui'
import { Stop } from './Label'

const cache = new Map<string, Hit[]>()
type Result = { key: string; hits?: Hit[]; failed?: boolean }

/** Attend une pause dans la frappe : Open Food Facts est un service bénévole, inutile de l'appeler à chaque lettre. */
const useOnline = (q: string) => {
  const key = words(q).join(' ')
  const [result, setResult] = useState<Result>({ key: '' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (key.length < 3 || cache.has(key)) return
    const c = new AbortController()
    let gone = false, late = 0
    const wait = window.setTimeout(async () => {
      late = window.setTimeout(() => c.abort(), 10000)
      try {
        const hits = await searchOnline(key, c.signal)
        cache.set(key, hits)
        if (!gone) setResult({ key, hits })
      } catch {
        if (!gone) setResult({ key, failed: true })
      } finally {
        clearTimeout(late)
      }
    }, 600)
    return () => { gone = true; clearTimeout(wait); clearTimeout(late); c.abort() }
  }, [key, attempt])
  const known = cache.get(key), r: Result = known ? { key, hits: known } : result.key === key ? result : { key }
  return { ...r, retry: () => { setResult({ key: '' }); setAttempt((n) => n + 1) } }
}

export const usable = (h: Hit) => h.aspartame === 'non' && h.prot != null

const Photo = ({ h }: { h: Hit }) => {
  const [broken, setBroken] = useState(false)
  return (
    <span class="photo">
      <Pic n={lookOf({ name: titleOf(h), kind: 'mixte' }).icon} />
      {h.photo && !broken && <img src={h.photo} alt="" loading="lazy" referrerpolicy="no-referrer" onError={() => setBroken(true)} />}
    </span>
  )
}

/**
 * Les produits du commerce qui portent ce nom. En rouge : aspartame.
 * Avec `picked`, la liste sert à choisir des favoris : seules les fiches complètes se cochent.
 */
export const Online = ({ q, onPick, picked }: { q: string; onPick: (h: Hit) => unknown; picked?: Set<string> }) => {
  const { key, hits, failed, retry } = useOnline(q)
  const [all, setAll] = useState('')
  const [busy, setBusy] = useState('')
  if (key.length < 3) return null
  const pick = async (h: Hit) => { setBusy(h.code); await onPick(h); setBusy('') }
  const line = (h: Hit) =>
    h.aspartame === 'oui' ? "Contient de l'aspartame" : h.aspartame === 'inconnu' ? "Ingrédients inconnus, regarde l'emballage"
      : h.prot == null ? 'Protéines non renseignées' : `${fmt(h.prot)} g de protéines pour 100 ${h.unit}`
  const shell = (body: ComponentChildren) => <section class="online" aria-busy={!hits && !failed}><h2>Produits du commerce</h2>{body}</section>
  if (failed) return shell(<p class="info warn" role="status">Pas de réponse d'Open Food Facts. Vérifie la connexion. <button class="link" onClick={retry}>Réessayer</button></p>)
  if (!hits) return shell(<><p class="hint" role="status">Recherche…</p>{[0, 1, 2].map((i) => <div key={i} class="hit ghost" />)}</>)
  if (!hits.length) return shell(<p class="info" role="status">Aucun produit à ce nom sur Open Food Facts.</p>)
  return shell(
    <>
      {(all === key ? hits : hits.slice(0, 6)).map((h) => {
        const red = h.aspartame === 'oui', on = picked?.has(offId(h.code)), dead = !!picked && !usable(h)
        return (
          <button key={h.code} class={red ? 'hit red' : 'hit'} aria-pressed={picked && !dead ? on : undefined} aria-disabled={dead || undefined}
            disabled={busy === h.code} onClick={() => !dead && pick(h)}>
            <Photo h={h} />
            <span class="grow"><strong>{titleOf(h)}</strong><small class={h.aspartame === 'inconnu' ? 'bad' : ''}>{line(h)}</small></span>
            {red ? <Icon n="stop" /> : dead ? null : <Icon n={on ? 'check' : busy === h.code ? 'day' : 'plus'} />}
          </button>
        )
      })}
      {all !== key && hits.length > 6 && <button class="link" onClick={() => setAll(key)}>Voir les {hits.length - 6} autres</button>}
      <p class="hint">Fiches Open Food Facts, remplies par des bénévoles.</p>
    </>,
  )
}

/** Relit la fiche à jour avant d'aller plus loin. Sans réponse, garde ce que la recherche a donné. */
export const checkHit = async (h: Hit): Promise<Hit> => {
  if (h.aspartame === 'oui') return h
  const p = await lookup(h.code).catch(() => null)
  return p ? { ...h, prot: p.prot ?? h.prot, aspartame: p.aspartame === 'inconnu' ? h.aspartame : p.aspartame } : h
}

export const showBlocked = (h: Hit) => { labelSeed.value = { name: titleOf(h), prot: null }; go('bloque') }

export const Blocked = () => {
  const { name } = labelSeed.value
  useEffect(() => { if (!name) go('', true) }, [])
  if (!name) return null
  return (
    <>
      <Bar title={name} />
      <Stop />
      <main class="body"><p class="info">Repéré dans la fiche Open Food Facts de ce produit.</p></main>
      <div class="dock"><button class="btn alt" onClick={back}>Chercher autre chose</button></div>
    </>
  )
}
