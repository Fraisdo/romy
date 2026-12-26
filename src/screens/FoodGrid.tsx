import { fmt, partsOf, plural } from '../lib/calc'
import type { Food } from '../lib/foods'
import { lookOf } from '../lib/icons'
import { day, meal, mgOf, openFood, portionOf } from '../lib/store'
import { Icon, Pic } from '../ui'

/** Une case = une image, un nom, le coût de la portion habituelle. `on` sert au choix des favoris. */
export const FoodCard = ({ f, onClick, on, mark }: { f: Food; onClick: () => void; on?: boolean; mark?: 'check' | 'heart' }) => {
  const look = lookOf(f), parts = partsOf(f.prot, portionOf(f), mgOf(f.kind))
  return (
    <button class={on === false ? 'card off' : 'card'} aria-pressed={on} onClick={onClick} style={{ '--tint': look.tint }}>
      <Pic n={look.icon} /><span class="name">{f.name}</span>
      {on === undefined && <small>{fmt(parts)} {plural(parts, 'part')}</small>}
      {mark && <span class={`mark ${mark}`}><Icon n={mark} /></span>}
    </button>
  )
}
/** Grille d'ajout : une coche signale ce qui est déjà noté pour ce repas. */
export const FoodGrid = ({ fs }: { fs: Food[] }) => {
  const done = new Set(day.value.entries.filter((e) => e.meal === meal.value).map((e) => e.foodId))
  return <div class="grid">{fs.map((f) => <FoodCard key={f.id} f={f} mark={done.has(f.id) ? 'check' : undefined} onClick={() => openFood(f)} />)}</div>
}
