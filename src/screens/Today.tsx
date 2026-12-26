import { fmt, plural } from '../lib/calc'
import { entryParts, mealAt, MEALS, sumParts, toDate, type Entry, type Meal } from '../lib/data'
import { quantity } from '../lib/foods'
import { date, day, draft, go, meal, setDoses, state, today } from '../lib/store'
import { lookOf, MEAL_ICON } from '../lib/icons'
import { Bar, Dots, FoodTile, Icon, Parts, Pic, Tile } from '../ui'

export const dateLabel = (k: string) => {
  const s = toDate(k).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  return s[0].toUpperCase() + s.slice(1)
}
/** Rappelle la date quand on complète une journée passée. */
export const PastDay = () => (date.value === today.value ? null : <p class="info">Pour la journée du {dateLabel(date.value).toLowerCase()}</p>)
const add = (m: Meal) => { meal.value = m; go('ajouter') }
const edit = (e: Entry) => {
  meal.value = e.meal
  draft.value = { ...e, entryId: e.id }
  go('portion')
}

export const Today = () => {
  const d = day.value, k = date.value, isToday = k === today.value
  const eaten = sumParts(d.entries), left = d.quota - eaten, over = left < -0.05
  const target = state.value.treatment
  const legacy = !d.entries.length && state.value.legacy[k]
  return (
    <>
      <section class={over ? 'sun over' : 'sun'}>
        {isToday ? (
          <div class="top">
            <h1>{dateLabel(k)}</h1>
            <button class="ic end" aria-label="Réglages" onClick={() => go('reglages')}><Icon n="gear" /></button>
          </div>
        ) : <Bar title={dateLabel(k)} />}
        <div class="count"><p class="big">{fmt(isToday ? Math.abs(left) : eaten)}</p>
        <p class="sub">
          {!isToday ? `${plural(eaten, 'part')} sur ${d.quota}${over ? `, soit ${fmt(-left)} de trop` : ''}`
            : over ? `${plural(left, 'part')} de trop, quota ${d.quota}`
            : `${plural(left, 'part')} ${left < 2 ? 'restante' : 'restantes'} sur ${d.quota}`}
        </p></div>
        <Dots quota={d.quota} eaten={eaten} />
      </section>
      <main class="body">
        {legacy && <p class="info">Total importé de RomyTool : {fmt(legacy.parts)} parts sur {legacy.quota}. Ajouter un aliment remplace ce total.</p>}
        {MEALS.map((m) => {
          const es = d.entries.filter((e) => e.meal === m.id)
          if (!es.length)
            return (
              <button key={m.id} class="row tap" onClick={() => add(m.id)}>
                <Tile n={MEAL_ICON[m.id]} /><span class="grow"><strong>{m.label}</strong><small>Rien de noté</small></span>
                <span class="round"><Icon n="plus" /></span>
              </button>
            )
          return (
            <details key={m.id} class="meal">
              <summary class="row">
                <Tile n={MEAL_ICON[m.id]} />
                <span class="grow"><strong>{m.label}</strong>
                  <span class="strip" role="img" aria-label={es.map((e) => e.name).join(', ')}>
                    {es.slice(0, 6).map((e) => <Pic key={e.id} n={lookOf({ ...e, id: e.foodId }).icon} />)}{es.length > 6 && <small>+{es.length - 6}</small>}
                  </span>
                </span>
                <Parts n={sumParts(es)} /><Icon n="open" />
              </summary>
              <div class="lines">
                {es.map((e) => (
                  <button key={e.id} class="line" onClick={() => edit(e)}>
                    <FoodTile f={{ ...e, id: e.foodId }} />
                    <span class="grow">{e.name}<small>{quantity(e.grams, e.unit, e.foodId)}</small></span>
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
            <span class="grow"><strong>Traitement</strong><small>{d.doses} {plural(d.doses, 'prise')} sur {target}</small></span>
            <span class="pips">
              {Array.from({ length: target }, (_, i) => (
                <button key={i} class={i < d.doses ? 'on' : ''} aria-pressed={i < d.doses} aria-label={`Prise ${i + 1}`}
                  onClick={() => setDoses(i < d.doses ? i : i + 1)}><i>{i < d.doses && <Icon n="check" />}</i></button>
              ))}
            </span>
          </div>
        )}
      </main>
      <div class="dock"><button class="btn" onClick={() => add(isToday ? mealAt() : 'matin')}><Icon n="plus" />{isToday ? 'Ajouter un aliment' : 'Ajouter un oubli'}</button></div>
    </>
  )
}
