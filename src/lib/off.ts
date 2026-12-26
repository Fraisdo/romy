/** Open Food Facts : seul le code-barres est envoyé. */
export interface Product {
  name: string
  prot: number | null
  /** 'inconnu' quand la fiche n'a ni ingrédients ni additifs : l'absence d'alerte ne prouve alors rien. */
  aspartame: 'oui' | 'non' | 'inconnu'
}

export const validBarcode = (code: string) => {
  if (!/^(\d{8}|\d{12,14})$/.test(code)) return false
  const d = [...code].map(Number)
  const check = d.pop()!
  const sum = d.reverse().reduce((t, x, i) => t + x * (i % 2 ? 1 : 3), 0)
  return (10 - (sum % 10)) % 10 === check
}

/** E951 = aspartame, E962 = sel d'aspartame-acésulfame. */
const TEXT = /aspartam|\be\s?-?\s?(951|962)(?!\d)|source\s(?:de|of)\s(?:la\s)?ph[eé]nylalanin/i

export const readProduct = (p: any): Product => {
  const tags: string[] = [...(p.additives_tags ?? []), ...(p.ingredients_tags ?? [])]
  const texts = Object.entries(p)
    .filter(([k, v]) => k.startsWith('ingredients_text') && typeof v === 'string' && v.trim())
    .map(([, v]) => v as string)
  const found = tags.some((t) => /:e(951|962)(?!\d)/i.test(t) || TEXT.test(t)) || texts.some((t) => TEXT.test(t))
  const raw = p.nutriments?.proteins_100g
  const prot = raw === '' || raw == null ? NaN : Number(raw)
  return {
    name: [p.product_name_fr || p.product_name, p.brands?.split(',')[0]].filter(Boolean).join(', ') || 'Produit sans nom',
    prot: prot >= 0 && prot <= 100 ? prot : null,
    aspartame: found ? 'oui' : tags.length || texts.length ? 'non' : 'inconnu',
  }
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
