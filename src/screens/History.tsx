import { useState } from 'preact/hooks'
import { fmt } from '../lib/calc'
import { dayTotal, reportCsv, shiftDay, toDate } from '../lib/data'
import { go, say, state, today } from '../lib/store'
import { Icon } from '../ui'
import { dateLabel } from './Today'

const short = (k: string) => toDate(k).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })

export const download = async (name: string, text: string, type: string) => {
  const file = new File([text], name, { type })
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { return await navigator.share({ files: [file] }) } catch (e) { if ((e as Error).name === 'AbortError') return }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  say(`${name} téléchargé`)
}

export const History = () => {
  const [span, setSpan] = useState(14)
  const [end, setEnd] = useState(0)
  const s = state.value
  // Aujourd'hui n'est pas compté : la journée n'est pas finie.
  const last = shiftDay(today.value, -1 - end * span)
  const keys = Array.from({ length: span }, (_, i) => shiftDay(last, i - span + 1))
  const all = keys.map((k) => ({ k, t: dayTotal(s, k) }))
  const seen = all.flatMap(({ k, t }) => (t ? [{ k, ...t }] : []))
  const [sel, setSel] = useState('')
  const cur = seen.find((x) => x.k === sel) ?? seen.at(-1)
  const peak = Math.max(s.quota, ...seen.map((x) => Math.max(x.parts, x.quota))) * 1.15
  const over = (x: { parts: number; quota: number }) => x.parts > x.quota + 0.05
  const open = (k: string) => go('jour/' + k)
  // Les jours sans rien s'affichent aussi, pour pouvoir rattraper un oubli, mais pas avant la première utilisation.
  const since = [...Object.keys(s.days), ...Object.keys(s.legacy)].sort()[0] ?? today.value
  const rows = all.filter(({ k, t }) => t || k > since || k === shiftDay(today.value, -1)).reverse()
  return (
    <>
      <section class="sun">
        <div class="top"><h1>Historique</h1>
          <span class="chips tight">{[14, 30].map((n) => <button key={n} aria-pressed={span === n} onClick={() => { setSpan(n); setEnd(0) }}>{n} jours</button>)}</span>
        </div>
        <div class="stats">
          <p><b>{seen.length ? fmt(seen.reduce((t, x) => t + x.parts, 0) / seen.length) : '–'}</b>parts par jour en moyenne</p>
          <p><b>{seen.length ? `${seen.filter((x) => !over(x)).length} / ${seen.length}` : '–'}</b>jours dans le quota</p>
        </div>
      </section>
      <main class="body">
        {cur ? (
          <>
            <button class="row tap" onClick={() => open(cur.k)}><span class="grow"><strong>{dateLabel(cur.k)}</strong><small>Voir ou corriger la journée</small></span><span class="n">{fmt(cur.parts)} / {cur.quota}</span></button>
            <div class="bars">
              {all.map(({ k, t }) => t
                ? <button key={k} class={(over(t) ? 'o' : '') + (k === cur.k ? ' sel' : '')} aria-label={`${dateLabel(k)} : ${fmt(t.parts)} parts`} onClick={() => setSel(k)} onMouseEnter={() => setSel(k)}><i style={{ height: `${(t.parts / peak) * 100}%` }} /></button>
                : <span key={k} />)}
              <div class="q" style={{ bottom: `${(s.quota / peak) * 100}%` }}><span>quota {s.quota}</span></div>
            </div>
            <div class="ax"><span>{short(keys[0])}</span><span>{short(last)}</span></div>
            {seen.some(over) && <p class="legend"><i />Au-dessus du quota</p>}
          </>
        ) : <p class="info">Rien de noté sur cette période. Les journées apparaissent ici dès le lendemain, sans rien sauvegarder.</p>}
        <div class="pager"><button class="link" onClick={() => setEnd(end + 1)}>Avant</button><button class="link" disabled={!end} onClick={() => setEnd(end - 1)}>Après</button></div>
        <h2>Jour par jour</h2>
        {rows.map(({ k, t }) => (
          <button key={k} class="row tap" onClick={() => open(k)}>
            <span class="grow">{dateLabel(k)}</span>
            {t ? <span class={over(t) ? 'n bad' : 'n'}>{over(t) ? `+ ${fmt(t.parts - t.quota)} de trop` : fmt(t.parts)}</span> : <span class="hint">Rien de noté</span>}
            <Icon n="next" />
          </button>
        ))}
      </main>
      <div class="dock"><button class="btn" disabled={!seen.length} onClick={() => download(`bilan-${keys[0]}-${last}.csv`, reportCsv(s, keys), 'text/csv')}>Partager le bilan</button></div>
    </>
  )
}
