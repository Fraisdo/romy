import { describe, expect, it } from 'vitest'
import { fmt, maxGrams, mgPerG, parseNum, partsOf } from './calc'
import { MEAL_GROUPS, MEALS, mergeStates, allFoods, dayKey, dayTotal, emptyState, favouritesFor, parseRomyCsv, parseState, recentMeals, reportCsv, shiftDay, sumParts, type Entry } from './data'
import { matches, search, quantity, GROUPS, BASE_FOODS } from './foods'
import svg from '../assets/food.svg?raw'
import { groupOf, ICON_NAMES, lookOf } from './icons'
import { readHits, readProduct, titleOf, validBarcode } from './off'

const entry = (o: Partial<Entry> = {}): Entry => ({
  id: 'a', meal: 'midi', name: 'Pomme', foodId: 'pomme', grams: 50, unit: 'g', prot: 0.3, kind: 'vegetal', mg: 35, ...o,
})

describe('calcul des parts', () => {
  it('suit les formules du post-it', () => {
    expect(partsOf(2, 150, mgPerG('vegetal', 50))).toBeCloseTo(5.25)
    expect(partsOf(1, 100, mgPerG('vegetal', 50))).toBeCloseTo(1.75)
    expect(partsOf(1, 100, mgPerG('animal', 50))).toBeCloseTo(2.5)
    expect(partsOf(1, 100, mgPerG('mixte', 35))).toBeCloseTo(2.5)
  })
  it('compte le pain à 50 ou 35 mg selon le réglage', () => {
    expect(partsOf(9, 100, mgPerG('cereale', 50))).toBeCloseTo(22.5)
    expect(partsOf(9, 100, mgPerG('cereale', 35))).toBeCloseTo(15.75)
  })
  it("n'accumule pas d'arrondis (bug de RomyTool : 10 × 50 g de pomme = 0)", () => {
    expect(sumParts(Array.from({ length: 10 }, () => entry()))).toBeCloseTo(2.625)
  })
  it('donne un maximum qui ne dépasse jamais le reste', () => {
    for (const f of BASE_FOODS.filter((x) => x.prot > 0))
      for (const left of [0.3, 5.25, 13.73, 29]) {
        const mg = mgPerG(f.kind, 50), g = maxGrams(left, f.prot, mg)
        expect(partsOf(f.prot, g, mg)).toBeLessThanOrEqual(left + 1e-6)
        expect(partsOf(f.prot, g + 1, mg)).toBeGreaterThan(left)
      }
    expect(maxGrams(5.25, 2, 35)).toBe(150)
    expect(maxGrams(-1, 2, 35)).toBe(0)
    expect(maxGrams(5, 0, 35)).toBe(Infinity)
  })
  it('lit la virgule et refuse le reste', () => {
    expect(parseNum('2,5')).toBe(2.5)
    expect(parseNum(' 2.5 ')).toBe(2.5)
    for (const x of ['', '-1', '1,2,3', '12g', '.']) expect(parseNum(x)).toBeNaN()
    expect(fmt(-0.01)).toBe('0,0')
  })
})

describe('journées', () => {
  it('utilise la date locale juste après minuit', () => {
    expect(dayKey(new Date(2026, 11, 26, 0, 30))).toBe('2026-12-26')
    expect(shiftDay('2026-03-01', -1)).toBe('2026-02-28')
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01')
  })
  it('garde le quota du jour et préfère le détail au total importé', () => {
    const s = emptyState()
    s.legacy['2026-01-02'] = { parts: 20, quota: 27 }
    expect(dayTotal(s, '2026-01-02')).toEqual({ parts: 20, quota: 27 })
    s.days['2026-01-02'] = { quota: 25, doses: 0, entries: [entry({ grams: 100, prot: 2 })] }
    s.quota = 29
    expect(dayTotal(s, '2026-01-02')!.quota).toBe(25)
    expect(dayTotal(s, '2026-01-02')!.parts).toBeCloseTo(3.5)
    expect(dayTotal(s, '2026-01-03')).toBeNull()
  })
  it('met en avant les favoris du repas, les plus notés en premier', () => {
    const s = emptyState()
    s.favs = ['tartare', 'pomme', 'riz', 'doowap']
    s.days['2026-01-02'] = { quota: 29, doses: 0, entries: [entry(), entry({ foodId: 'riz' }), entry({ foodId: 'riz' }), entry({ foodId: 'lait' })] }
    const { now, other } = favouritesFor(s, 'midi')
    expect(now.map((f) => f.id)).toEqual(['riz', 'pomme', 'tartare'])
    expect(other.map((f) => f.id)).toEqual(['doowap'])
  })
  it('propose les derniers repas différents, sans doublon ni jour vide', () => {
    const s = emptyState(), d = (...ids: string[]) => ({ quota: 29, doses: 0, entries: ids.map((foodId) => entry({ foodId })) })
    s.days = { '2026-01-02': d('riz'), '2026-01-03': d('pomme', 'riz'), '2026-01-04': d('riz', 'pomme'), '2026-01-06': d('lait') }
    expect(recentMeals(s, '2026-01-06', 'midi').map((m) => m.key)).toEqual(['2026-01-04', '2026-01-02'])
    expect(recentMeals(s, '2026-01-06', 'soir')).toEqual([])
  })
  it("remplace un aliment de base corrigé sans le dupliquer", () => {
    const s = emptyState()
    s.custom = [{ ...BASE_FOODS.find((f) => f.id === 'pomme')!, prot: 0.4 }]
    expect(allFoods(s).filter((f) => f.id === 'pomme').map((f) => f.prot)).toEqual([0.4])
  })
})

describe('import et export', () => {
  it('reprend le CSV de RomyTool et ignore les lignes abîmées', () => {
    expect(parseRomyCsv('Date,Parts Consommées,Quota\n2026-01-02,27,29\r\n2026-13-40,1,29\nx,,\n2026-01-03,,29\n')).toEqual({
      '2026-01-02': { parts: 27, quota: 29 },
    })
  })
  it('relit sa propre sauvegarde et refuse un fichier abîmé', () => {
    const s = emptyState()
    s.days['2026-01-02'] = { quota: 29, doses: 2, entries: [entry()] }
    expect(parseState(JSON.stringify(s))).toEqual(s)
    expect(parseState('{}')).toBeNull()
    expect(parseState('nope')).toBeNull()
    expect(parseState(JSON.stringify({ ...s, days: { '2026-01-02': { entries: [{ ...entry(), prot: 'x' }] } } }))).toBeNull()
  })
  it("réunit les repas de deux téléphones sans perte ni doublon", () => {
    const k = '2026-01-02', day = (...ids: string[]) => ({ quota: 29, doses: 0, entries: ids.map((id) => entry({ id })) })
    const mine = { ...emptyState(), favs: ['riz'], days: { [k]: day('a', 'b') } }
    const theirs = { ...emptyState(), favs: ['pomme'], days: { [k]: day('b', 'c'), '2026-01-03': day('d') } }
    const once = mergeStates(mine, theirs), got = (s: typeof once) => s.days[k].entries.map((e) => e.id)
    expect(got(once)).toEqual(['a', 'b', 'c'])
    expect(got(mergeStates(once, theirs))).toEqual(['a', 'b', 'c'])
    expect(once.days['2026-01-03'].entries).toHaveLength(1)
    expect(once.favs.sort()).toEqual(['pomme', 'riz'])
  })
  it('neutralise les formules dans le bilan', () => {
    const s = emptyState()
    s.days['2026-01-02'] = { quota: 29, doses: 0, entries: [entry({ name: '=1;2' })] }
    expect(reportCsv(s, ['2026-01-02'])).toContain(`"'=1;2"`)
  })
})

describe('aspartame', () => {
  it('bloque E951, E962 et la mention en toutes lettres', () => {
    for (const p of [
      { additives_tags: ['en:e950', 'en:e951'] },
      { additives_tags: ['en:e962'] },
      { ingredients_text_fr: 'eau, édulcorants (Aspartame)' },
      { ingredients_text: 'sweetener: E 951' },
      { ingredients_text_fr: 'Contient une source de phénylalanine' },
      { ingredients_text: 'Enthält eine Phenylalaninquelle' },
      { ingredients_tags: ['fr:aspartaam'] },
      { ingredients_text: 'édesítőszer (aszpartám)' },
      { additives: ['en:e950', 'en:e951'] },
    ]) expect(readProduct(p).aspartame).toBe('oui')
  })
  it('ne confond pas « rien trouvé » et « pas renseigné »', () => {
    expect(readProduct({ additives_tags: ['en:e322'] }).aspartame).toBe('non')
    expect(readProduct({ additives_tags: [], ingredients_text: '' }).aspartame).toBe('inconnu')
  })
  it('distingue 0 g de protéines et valeur absente', () => {
    expect(readProduct({ nutriments: { proteins_100g: 0 } }).prot).toBe(0)
    expect(readProduct({ nutriments: {} }).prot).toBeNull()
  })
  it('réunit les fiches en double et garde celle qui sait', () => {
    const p = (code: string, product_name: string, more = {}) => ({ code, product_name, brands: ['xx:coca-cola'], countries: ['en:france'], ...more })
    const hits = readHits([
      p('1', 'Coca zero', { unique_scans_n: 50 }),
      p('2', 'Coca-Cola Zéro', { additives: ['en:e951'], unique_scans_n: 5, nutriments: { proteins_100g: 0 } }),
      p('3', 'Coca Cola zero', { ingredients_text: 'eau' }),
      p('4', 'Coca vanille'),
      p('5', ''),
    ])
    expect(hits.map((h) => [h.code, h.aspartame])).toEqual([['2', 'oui'], ['3', 'non'], ['4', 'inconnu']])
    expect(hits.map(titleOf)[0]).toBe('Coca-Cola Zéro')
    expect(titleOf(readProduct({ product_name: 'Prince', brands: 'lu,mondelez' }))).toBe('Prince, Lu')
  })
  it('vérifie la clé du code-barres', () => {
    expect(validBarcode('5449000131805')).toBe(true)
    expect(validBarcode('3017620422003')).toBe(true)
    expect(validBarcode('5449000131806')).toBe(false)
    expect(validBarcode('123')).toBe(false)
  })
})

it('cherche sans accents', () => {
  expect(BASE_FOODS.filter((f) => matches(f, 'epi')).map((f) => f.id)).toEqual(['epinards'])
  expect(BASE_FOODS.filter((f) => matches(f, 'boeuf')).map((f) => f.id)).toEqual(['boeuf', 'steak'])
})

describe('catalogue', () => {
  const ids = (q: string) => search([...BASE_FOODS], q).map((f) => f.id)
  it('a des identifiants uniques et des valeurs plausibles', () => {
    expect(new Set(BASE_FOODS.map((f) => f.id)).size).toBe(BASE_FOODS.length)
    for (const f of BASE_FOODS) expect(f.prot >= 0 && f.prot <= 30 && f.usual > 0, f.name).toBe(true)
  })
  it('trouve les produits comme on les écrit', () => {
    expect(ids('douap')).toEqual(['doowap'])
    expect(ids('madeleine')[0]).toBe('madeleine-bm')
    expect(ids('tartare').sort()).toEqual(['tartare', 'tartare-portion'])
    expect(ids('yaourt soja')).toHaveLength(3)
    expect(ids('nouilles chinoises')).toContain('vermicelle-soja')
    expect(ids('pom potes')).toEqual(['pompote'])
    expect(ids('pâtes au riz')).toContain('pates-riz')
  })
  it('compte des unités quand le poids tombe juste', () => {
    expect(quantity(25, 'g', 'madeleine-bm')).toBe('1 madeleine (25 g)')
    expect(quantity(50, 'g', 'madeleine-bm')).toBe('2 madeleines (50 g)')
    expect(quantity(37, 'g', 'madeleine-bm')).toBe('37 g')
    expect(quantity(120, 'g', 'pomme-terre')).toBe('120 g')
  })
  it('propose à chaque repas des rayons qui existent, le fromage partout', () => {
    for (const m of MEALS) {
      expect(MEAL_GROUPS[m.id]).toContain('fromages')
      for (const g of MEAL_GROUPS[m.id]) expect(GROUPS[g]).toBeTruthy()
    }
    expect(groupOf({ id: 'x', name: 'x', kind: 'mixte' })).toBe('perso')
  })
})

describe('images', () => {
  it('existent toutes dans le fichier', () => {
    for (const n of ICON_NAMES) expect(svg.includes(`id="${n}"`), n).toBe(true)
    for (const f of BASE_FOODS) expect(svg.includes(`id="${lookOf(f).icon}"`), f.id).toBe(true)
  })
  it("devine le rayon d'un produit ajouté à la main, sauf choix contraire", () => {
    const f = (name: string, group?: string) => ({ name, kind: 'mixte' as const, group })
    expect(groupOf(f('Biscuits Granola'))).toBe('gateaux')
    expect(lookOf(f('Yaourt coco')).icon).toBe('yaourt')
    expect(groupOf(f('Truc inconnu'))).toBe('perso')
    expect(groupOf(f('Biscuits apéro', 'feculents'))).toBe('feculents')
    expect(groupOf(f('Truc', 'nimporte'))).toBe('perso')
  })
})
