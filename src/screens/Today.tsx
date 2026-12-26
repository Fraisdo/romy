import { fmt, plural } from '../lib/calc'
import { entryParts, mealAt, MEALS, shiftDay, sumParts, toDate, type Entry, type Meal } from '../lib/data'
import { date, day, draft, go, meal, setDoses, state, today } from '../lib/store'
import { Dots, Icon } from '../ui'

export const dateLabel = (k: string) => {
  const s = toDate(k).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  return s[0].toUpperCase() + s.slice(1)
}
const add = (m: Meal) => { meal.value = m; go('ajouter') }
const edit = (e: Entry) => {
  meal.value = e.meal
  draft.value = { ...e, entryId: e.id }
  go('portion')
}

export const Today = () => {
  const d = day.value, k = date.value, isToday = k === today.value
  const eaten = sumParts(d.entries), left = d.quota - eaten, over = left < -0.05
  const target = Math.max(state.value.dosesTarget, d.doses)
  const legacy = !d.entries.length && state.value.legacy[k]
  return (
    <>
      <section class={over ? 'sun over' : 'sun'}>
        <div class="top">
          <button class="ic" aria-label="Jour précédent" onClick={() => (date.value = shiftDay(k, -1))}><Icon n="back" /></button>
          <h1>{dateLabel(k)}</h1>
          <button class="ic" aria-label="Jour suivant" disabled={isToday} onClick={() => (date.value = shiftDay(k, 1))}><Icon n="next" /></button>
          <button class="ic end" aria-label="Réglages" onClick={() => go('reglages')}><Icon n="gear" /></button>
        </div>
        <p class="big">{fmt(Math.abs(left))}</p>
        <p class="sub">{over ? `${plural(left, 'part')} de trop, quota ${d.quota}` : `${plural(left, 'part')} ${left < 2 ? 'restante' : 'restantes'} sur ${d.quota}`}</p>
        <Dots quota={d.quota} eaten={eaten} />
      </section>
      <main class="body">
        {!isToday && <button class="link" onClick={() => (date.value = today.value)}>Revenir à aujourd'hui</button>}
        {legacy && <p class="info">Total importé de RomyTool : {fmt(legacy.parts)} parts sur {legacy.quota}. Ajouter un aliment remplace ce total.</p>}
        {MEALS.map((m) => {
          const es = d.entries.filter((e) => e.meal === m.id)
          if (!es.length)
            return (
              <button key={m.id} class="row tap" onClick={() => add(m.id)}>
                <span class="grow"><strong>{m.label}</strong><small>Rien de noté</small></span>
                <span class="round"><Icon n="plus" /></span>
              </button>
            )
          return (
            <details key={m.id} class="meal">
              <summary class="row">
                <span class="grow"><strong>{m.label}</strong><small>{es.map((e) => e.name).join(', ')}</small></span>
                <span class="n">{fmt(sumParts(es))}</span><Icon n="open" />
              </summary>
              <div class="lines">
                {es.map((e) => (
                  <button key={e.id} class="line" onClick={() => edit(e)}>
                    <span class="grow">{e.name}<small>{e.grams.toLocaleString('fr-FR')} {e.unit}</small></span>
                    <span class="n">{fmt(entryParts(e))}</span><Icon n="next" />
                  </button>
                ))}
                <button class="link" onClick={() => add(m.id)}><Icon n="plus" />Ajouter {m.at}</button>
              </div>
            </details>
          )
        })}
        {target > 0 && (
          <div class="row">
            <span class="grow"><strong>Substitut</strong><small>{d.doses} {plural(d.doses, 'prise')} sur {state.value.dosesTarget}</small></span>
            <span class="pips">
              {Array.from({ length: target }, (_, i) => (
                <button key={i} class={i < d.doses ? 'on' : ''} aria-pressed={i < d.doses} aria-label={`Prise ${i + 1}`}
                  onClick={() => setDoses(i < d.doses ? i : i + 1)}><i>{i < d.doses && <Icon n="check" />}</i></button>
              ))}
            </span>
          </div>
        )}
      </main>
      <div class="dock"><button class="btn" onClick={() => add(isToday ? mealAt() : 'matin')}><Icon n="plus" />Ajouter un aliment</button></div>
    </>
  )
}
