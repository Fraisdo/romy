import type { Kind } from './calc'

export interface Food {
  id: string
  name: string
  prot: number
  kind: Kind
  usual: number
  unit: 'g' | 'ml'
}

const f = (id: string, name: string, prot: number, kind: Kind, usual: number, unit: 'g' | 'ml' = 'g'): Food => ({
  id, name, prot, kind, usual, unit,
})

/** Teneurs en protéines pour 100 g reprises de RomyTool. */
export const BASE_FOODS: Food[] = [
  f('pomme', 'Pomme', 0.3, 'vegetal', 100),
  f('banane', 'Banane', 1.1, 'vegetal', 80),
  f('orange', 'Orange', 0.9, 'vegetal', 100),
  f('fraise', 'Fraises', 0.7, 'vegetal', 120),
  f('raisin', 'Raisin', 0.6, 'vegetal', 80),
  f('tomate', 'Tomate', 0.9, 'vegetal', 100),
  f('carotte', 'Carottes', 0.9, 'vegetal', 80),
  f('brocoli', 'Brocoli', 2.8, 'vegetal', 80),
  f('salade', 'Salade verte', 1.4, 'vegetal', 30),
  f('pomme-terre', 'Pommes de terre', 2, 'vegetal', 150),
  f('epinards', 'Épinards', 2.9, 'vegetal', 80),
  f('pain', 'Pain blanc', 9, 'cereale', 20),
  f('riz', 'Riz cuit', 2.7, 'cereale', 50),
  f('pates', 'Pâtes cuites', 5, 'cereale', 50),
  f('quinoa', 'Quinoa cuit', 4.4, 'cereale', 50),
  f('lentilles', 'Lentilles cuites', 9, 'cereale', 20),
  f('pois-chiches', 'Pois chiches cuits', 8.9, 'cereale', 20),
  f('haricots', 'Haricots rouges cuits', 8.7, 'cereale', 20),
  f('lait', 'Lait', 3.4, 'animal', 50, 'ml'),
  f('yaourt', 'Yaourt nature', 3.5, 'animal', 60),
  f('fromage-blanc', 'Fromage blanc', 7.5, 'animal', 30),
  f('emmental', 'Emmental', 28, 'animal', 5),
  f('camembert', 'Camembert', 20, 'animal', 5),
  f('oeuf', 'Œuf', 13, 'animal', 10),
  f('jambon', 'Jambon', 21, 'animal', 5),
  f('poulet', 'Poulet', 27, 'animal', 5),
  f('boeuf', 'Bœuf', 26, 'animal', 5),
  f('porc', 'Porc', 27, 'animal', 5),
  f('saumon', 'Saumon', 20, 'animal', 5),
  f('thon', 'Thon', 23, 'animal', 5),
]

const norm = (s: string) =>
  s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export const matches = (food: Food, q: string) => {
  const name = norm(food.name)
  return norm(q).split(/\s+/).every((w) => name.includes(w))
}
