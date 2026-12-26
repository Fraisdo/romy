import { useEffect, useRef, useState } from 'preact/hooks'
import { allFoods } from '../lib/data'
import { lookup, titleOf, validBarcode } from '../lib/off'
import { go, offId, openFood, state } from '../lib/store'
import { Bar, Icon } from '../ui'
import { toLabel } from './Add'
import { Stop } from './Label'

export const Scan = () => {
  const video = useRef<HTMLVideoElement>(null)
  const stop = useRef<(() => void) | null>(null)
  const alive = useRef(true)
  const [cam, setCam] = useState(false)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [blocked, setBlocked] = useState('')

  const off = () => { stop.current?.(); stop.current = null; setCam(false) }
  useEffect(() => () => { alive.current = false; stop.current?.() }, [])

  const search = async (c: string) => {
    off()
    setMsg('')
    if (!validBarcode(c)) return setMsg('Ce code-barres est incomplet ou mal tapé.')
    setBusy(true)
    try {
      const p = await lookup(c)
      if (!alive.current) return
      if (!p) setMsg("Produit inconnu d'Open Food Facts. Saisis son étiquette.")
      else if (p.aspartame === 'oui') setBlocked(titleOf(p))
      else {
        const mine = allFoods(state.value).find((f) => f.id === offId(c))
        if (mine) return openFood(mine, true)
        toLabel({ name: titleOf(p), prot: p.prot, scanned: p.aspartame, id: offId(c) })
        go('etiquette', true)
      }
    } catch {
      if (alive.current) setMsg("Pas de réponse d'Open Food Facts. Vérifie la connexion ou saisis l'étiquette.")
    } finally {
      if (alive.current) setBusy(false)
    }
  }
  const start = async () => {
    setMsg('')
    setCam(true)
    try {
      const { BrowserMultiFormatOneDReader } = await import('@zxing/browser')
      if (!alive.current || !video.current) return
      const c = await new BrowserMultiFormatOneDReader().decodeFromConstraints(
        { video: { facingMode: 'environment' } }, video.current,
        (r, _e, ctl) => { if (r && validBarcode(r.getText())) { ctl.stop(); setCode(r.getText()); search(r.getText()) } },
      )
      if (alive.current) stop.current = () => c.stop()
      else c.stop()
    } catch {
      setCam(false)
      setMsg("Pas d'accès à l'appareil photo. Autorise-le ou tape le code.")
    }
  }

  if (blocked)
    return (
      <>
        <Bar title="Scanner" />
        <Stop />
        <main class="body"><p class="info"><b>{blocked}</b><br />Repéré dans la fiche Open Food Facts.</p></main>
        <div class="dock"><button class="btn alt" onClick={() => { setBlocked(''); setCode('') }}>Scanner autre chose</button></div>
      </>
    )
  return (
    <>
      <Bar title="Scanner" />
      <main class="body">
        {cam ? <video ref={video} class="cam" muted playsInline /> : <button class="cam" onClick={start}><Icon n="scan" />Ouvrir l'appareil photo</button>}
        <form onSubmit={(e) => { e.preventDefault(); search(code.replace(/\s/g, '')) }}>
          <label class="field">Ou tape le code-barres<input id="code" class="num" inputMode="numeric" value={code} onInput={(e) => setCode(e.currentTarget.value)} /></label>
          <button class="btn alt" disabled={busy || !code.trim()}>{busy ? 'Recherche…' : 'Chercher'}</button>
        </form>
        {msg && <p class="info warn" role="status">{msg}</p>}
        <button class="link" onClick={() => { toLabel(); go('etiquette', true) }}><Icon n="label" />Saisir l'étiquette à la main</button>
      </main>
    </>
  )
}
