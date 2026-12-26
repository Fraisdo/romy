/** 1 part = 20 mg de phénylalanine. */
export const PART_MG = 20

export type Kind = 'vegetal' | 'cereale' | 'animal' | 'mixte'

export const KINDS: { id: Kind; label: string }[] = [
  { id: 'vegetal', label: 'Fruits et légumes' },
  { id: 'cereale', label: 'Céréales et légumineuses' },
  { id: 'animal', label: 'Animales' },
  { id: 'mixte', label: 'Mélange ou doute' },
]

/** mg de phénylalanine par gramme de protéines. `cereal` se choisit dans les réglages. */
export const mgPerG = (kind: Kind, cereal: number) =>
  kind === 'vegetal' ? 35 : kind === 'cereale' ? cereal : 50

/** Jamais arrondi ici : l'arrondi se fait uniquement à l'affichage. */
export const partsOf = (prot: number, grams: number, mg: number) => ((prot / 100) * grams * mg) / PART_MG

/** Plus grand poids entier qui tient dans les parts restantes. Infinity si l'aliment n'a pas de protéines. */
export const maxGrams = (remaining: number, prot: number, mg: number) => {
  if (remaining <= 0) return 0
  const perGram = partsOf(prot, 1, mg)
  return perGram === 0 ? Infinity : Math.floor(remaining / perGram + 1e-9)
}

export const fmt = (n: number, digits = 1) => {
  const r = Math.abs(n) < 0.5 / 10 ** digits ? 0 : n
  return r.toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

/** Accepte la virgule et le point. NaN pour tout ce qui n'est pas un nombre positif. */
export const parseNum = (s: string) => {
  const t = s.trim().replace(',', '.')
  return /^(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN
}

export const plural = (n: number, word: string) => (Math.round(Math.abs(n) * 10) < 20 ? word : word + 's')
