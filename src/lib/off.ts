import { words } from './foods'

/** Open Food Facts : seul le code-barres scanné ou le texte cherché est envoyé. */
export interface Product {
  name: string
  brand: string
  prot: number | null
  /** 'inconnu' quand la fiche n'a ni ingrédients ni additifs : l'absence d'alerte ne prouve alors rien. */
  aspartame: 'oui' | 'non' | 'inconnu'
}
/** Un résultat de recherche. */
export interface Hit extends Product {
  code: string
  photo?: string
  /** Poids d'une portion d'après l'emballage, s'il est plausible. */
  serving?: number
  unit: 'g' | 'ml'
}

export const validBarcode = (code: string) => {
  if (!/^(\d{8}|\d{12,14})$/.test(code)) return false
  const d = [...code].map(Number)
  const check = d.pop()!
  const sum = d.reverse().reduce((t, x, i) => t + x * (i % 2 ? 1 : 3), 0)
  return (10 - (sum % 10)) % 10 === check
}

/** E951 = aspartame, E962 = sel d'aspartame-acésulfame. Les fiches sont dans toutes les langues : aspartaam, aszpartám, аспартам… */
const TEXT = /as[zs]?parta+m|аспарта+м|ασπαρταμ|\be\s?-?\s?(951|962)(?!\d)|\b(sources?|quelle|fuente|fonte|bron|contains?|contient|contiene|enthalt|bevat)\b[^.;,()]{0,25}ph?en[iy]lalanin/i
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const warns = (s: string) => TEXT.test(plain(s))

const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((t) => typeof t === 'string') : [])

/** L'API par code-barres dit additives_tags et brands en texte, la recherche dit additives et brands en liste « xx:marque ». */
export const readProduct = (p: any): Product => {
  const tags = [...strings(p.additives_tags), ...strings(p.additives), ...strings(p.ingredients_tags)]
  const texts = Object.entries(p)
    .filter(([k, v]) => k.startsWith('ingredients_text') && typeof v === 'string' && v.trim())
    .map(([, v]) => v as string)
  const found = tags.some((t) => /:e(951|962)(?!\d)/i.test(t) || warns(t)) || texts.some(warns)
  const raw = p.nutriments?.proteins_100g
  const prot = raw === '' || raw == null ? NaN : Number(raw)
  const brand = String((Array.isArray(p.brands) ? p.brands[0] : p.brands) ?? '').split(',')[0].replace(/^[a-z]{2}:/, '').trim()
  return {
    name: String(p.product_name_fr || p.product_name || '').trim(),
    brand: brand.charAt(0).toUpperCase() + brand.slice(1),
    prot: prot >= 0 && prot <= 100 ? Math.round(prot * 100) / 100 : null,
    aspartame: found ? 'oui' : tags.length || texts.length ? 'non' : 'inconnu',
  }
}

/** Mots sans leur s final : « Petits filous » et « Petit filou » sont le même produit. */
const stems = (s: string) => words(s).map((w) => w.replace(/s$/, ''))

/** « Prince, Lu », sans répéter une marque déjà dans le nom. */
export const titleOf = ({ name, brand }: Product) => {
  const n = stems(name)
  return [name, stems(brand).every((w) => n.includes(w)) ? '' : brand].filter(Boolean).join(', ') || 'Produit sans nom'
}

const FIELDS = 'product_name,product_name_fr,brands,nutriments,additives_tags,ingredients_tags,ingredients_text,ingredients_text_fr,ingredients_text_en'

export const lookup = async (code: string): Promise<Product | null> => {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}?fields=${FIELDS}`, {
    signal: AbortSignal.timeout(10000),
  })
  if (r.status === 404) return null
  if (!r.ok) throw new Error(String(r.status))
  const j = await r.json()
  return j.status === 1 && j.product ? readProduct(j.product) : null
}

/**
 * Le même produit a souvent dix fiches, dont beaucoup vides. On garde la meilleure par nom, sauf si deux fiches
 * se contredisent sur l'aspartame : les deux restent alors visibles.
 */
export const readHits = (list: any[]): Hit[] => {
  const groups = new Map<string, { hit: Hit; scans: number; france: boolean }[]>()
  for (const p of list) {
    const product = readProduct(p), code = String(p.code ?? '')
    if (!product.name || !/^\d+$/.test(code)) continue
    const serving = Number(p.serving_quantity), photo = String(p.image_front_small_url ?? '')
    const hit: Hit = {
      ...product, code, unit: p.serving_quantity_unit === 'ml' ? 'ml' : 'g',
      ...(serving > 0 && serving <= 330 && { serving }),
      ...(photo.startsWith('https://images.openfoodfacts.org/') && { photo }),
    }
    const key = [...new Set(stems(`${product.name} ${product.brand}`))].sort().join(' ')
    groups.set(key, [...(groups.get(key) ?? []), { hit, scans: Number(p.unique_scans_n) || 0, france: strings(p.countries).includes('en:france') }])
  }
  return [...groups.values()]
    .flatMap((same) => {
      const known = same.filter((x) => x.hit.aspartame !== 'inconnu')
      const kinds = known.length ? (['oui', 'non'] as const).map((a) => known.filter((x) => x.hit.aspartame === a)) : [same]
      return kinds.filter((k) => k.length).map((k) => ({
        hit: [...k].sort((a, b) => Number(b.hit.prot != null) - Number(a.hit.prot != null) || b.scans - a.scans)[0].hit,
        scans: Math.max(...k.map((x) => x.scans)), france: k.some((x) => x.france),
      }))
    })
    .sort((a, b) => Number(b.france) - Number(a.france) || b.scans - a.scans)
    .map((x) => x.hit)
}

const SEARCH_FIELDS = 'code,product_name,product_name_fr,brands,nutriments,additives,ingredients_tags,ingredients_text,ingredients_text_fr,ingredients_text_en,image_front_small_url,unique_scans_n,serving_quantity,serving_quantity_unit,countries'

/** Recherche par nom. La ponctuation est retirée : elle a un sens spécial pour le moteur. */
export const searchOnline = async (q: string, signal: AbortSignal): Promise<Hit[]> => {
  const query = new URLSearchParams({ q: words(q).join(' '), langs: 'fr', page_size: '40', fields: SEARCH_FIELDS })
  const r = await fetch(`https://search.openfoodfacts.org/search?${query}`, { signal })
  if (!r.ok) throw new Error(String(r.status))
  const j = await r.json()
  if (!Array.isArray(j.hits)) throw new Error('réponse illisible')
  return readHits(j.hits)
}
