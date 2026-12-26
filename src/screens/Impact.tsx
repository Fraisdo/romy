import { fmt, partsOf, plural } from '../lib/calc'
import { allFoods } from '../lib/data'
import { lookOf } from '../lib/icons'
import { mgOf, state } from '../lib/store'
import { Parts, Pic } from '../ui'

/** Des portions que tout le monde se représente, pas celles de Romy. */
const PORTIONS: [id: string, grams: number, text: string][] = [
  ['poulet', 100, '1 blanc, 100 g'], ['steak', 100, '1 steak, 100 g'], ['oeuf', 100, '2 œufs, 100 g'], ['pates', 200, '1 assiette, 200 g'],
  ['emmental', 30, '1 morceau, 30 g'], ['jambon', 40, '1 tranche, 40 g'], ['lait', 200, '1 verre, 200 ml'],
  ['riz', 150, '1 assiette, 150 g'], ['yaourt', 125, '1 pot, 125 g'], ['pain', 50, '1 morceau, 50 g'], ['eclair', 70, '1 éclair, 70 g'], ['croissant', 50, '1 croissant, 50 g'],
  ['gateau-chocolat', 60, '1 tranche, 60 g'], ['madeleine-bm', 25, '1 madeleine, 25 g'], ['tartare', 20, '1 cuillère, 20 g'],
  ['creme-fraiche', 30, '2 cuillères, 30 g'], ['jus-orange', 150, '1 verre, 150 ml'], ['vermicelle-soja', 150, '1 assiette, 150 g'], ['pomme', 150, '1 pomme, 150 g'], ['sirop', 150, '1 verre, 150 ml'],
]

/** Bas de l'onglet Aliments : le poids de chaque aliment comparé à une journée entière. */
export const Impact = () => {
  const s = state.value, foods = new Map(allFoods(s).map((f) => [f.id, f])), quota = s.quota
  const rows = PORTIONS.map(([id, grams, text]) => {
    const f = foods.get(id)!
    return { f, text, parts: partsOf(f.prot, grams, mgOf(f.kind)) }
  }).sort((a, b) => b.parts - a.parts)
  const top = Math.max(quota * 1.1, rows[0].parts), pc = (n: number) => `${(n / top) * 100}%`
  const bands = [
    { title: 'Mange la moitié de la journée, ou plus', is: (n: number) => n >= quota / 2 },
    { title: 'À doser', is: (n: number) => n < quota / 2 && n >= quota / 10 },
    { title: 'Compte peu', is: (n: number) => n < quota / 10 },
  ]
  return (
    <section>
      <h2>Ce que ça pèse dans sa journée</h2>
      <p class="hint key"><i />Le trait : ses {fmt(quota, quota % 1 ? 1 : 0)} parts du jour. En rouge, ce qui dépasse.</p>
      {bands.map((b) => {
        const here = rows.filter((r) => b.is(r.parts))
        return here.length > 0 && (
          <div key={b.title}>
            <h3 class="band">{b.title}</h3>
            <ul class="impact">
              {here.map(({ f, text, parts }) => (
                <li key={f.id}>
                  <Pic n={lookOf(f).icon} />
                  <div>
                    <strong>{f.name}</strong><small>{text}</small>
                    <div class="track" style={{ '--quota': pc(quota) }} aria-hidden="true">
                      <i class={parts > quota ? 'cut' : ''} style={{ width: pc(Math.min(parts, quota)) }} />
                      {parts > quota && <i class="extra" style={{ width: pc(parts - quota) }} />}
                    </div>
                    {parts > quota * 1.5 && <small class="days">{fmt(parts / quota)} {plural(parts / quota, 'journée')}</small>}
                  </div>
                  <Parts n={parts} />
                </li>
              ))}
            </ul>
          </div>
        )
      })}
      <p class="hint">Pour des portions courantes, pas forcément les siennes.</p>
    </section>
  )
}
