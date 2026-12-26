import type { Kind } from './calc'
import { baseOf, GROUPS, words, type Food, type Group } from './foods'
import type { Meal } from './data'

/** Une image et une couleur de fond par rayon. Les noms viennent de src/assets/food.svg. */
export const GROUP_LOOK: Record<Group, { icon: string; short: string; tint: string }> = {
  perso: { icon: 'star', short: 'Les miens', tint: '#e9e5f7' },
  pains: { icon: 'bread', short: 'Pains, céréales', tint: '#fbeacb' },
  gateaux: { icon: 'madeleine', short: 'Goûters, biscuits', tint: '#f9dfcd' },
  patisseries: { icon: 'shortcake', short: 'Pâtisseries', tint: '#fde3ea' },
  sucre: { icon: 'chocolate-bar', short: 'Sucré', tint: '#f3dce6' },
  laitages: { icon: 'yaourt', short: 'Yaourts', tint: '#dcecfb' },
  fromages: { icon: 'cheese-wedge', short: 'Fromages', tint: '#fff0b8' },
  fruits: { icon: 'red-apple', short: 'Fruits', tint: '#ffdfda' },
  boissons: { icon: 'beverage-box', short: 'Boissons', tint: '#d8f0ea' },
  legumes: { icon: 'carrot', short: 'Légumes', tint: '#def2d2' },
  feculents: { icon: 'spaghetti', short: 'Pâtes, riz', tint: '#f6ebcf' },
  viandes: { icon: 'poultry-leg', short: 'Viande, œuf', tint: '#f9dada' },
  plats: { icon: 'pizza', short: 'Plats, sauces', tint: '#fbe3cf' },
}
export const MEAL_ICON: Record<Meal, string> = {
  matin: 'hot-beverage', midi: 'fork-and-knife-with-plate', gouter: 'cookie', soir: 'crescent-moon',
}
export const KIND_ICON: Record<Kind, string> = { vegetal: 'carrot', cereale: 'bread', animal: 'cheese-wedge', mixte: 'shortcake' }

const FOOD_ICON: Record<string, string> = {
  pain: 'baguette-bread', 'pain-cereales': 'bread', 'pain-mie': 'bread', 'pain-mie-cereales': 'bread', biscotte: 'bread',
  'corn-flakes': 'bowl-with-spoon', chocapic: 'bowl-with-spoon',
  doowap: 'brioche', 'madeleine-bm': 'madeleine', 'pain-lait': 'baguette-bread', pitch: 'brioche', savane: 'shortcake', prince: 'sable-choco',
  bn: 'sable-choco', 'petit-ecolier': 'petit-beurre', 'petit-beurre': 'petit-beurre', brioche: 'bread', croissant: 'croissant',
  'pain-chocolat': 'croissant', crepe: 'pancakes', gaufre: 'waffle', 'quatre-quarts': 'shortcake',
  confiture: 'confiture', miel: 'honey-pot', beurre: 'butter', nutella: 'tartiner', 'chocolat-lait': 'chocolate-bar', 'chocolat-noir': 'chocolate-bar',
  bueno: 'chocolate-bar', bonbon: 'candy',
  'yaourt-soja': 'yaourt-soja', 'yaourt-soja-alpro': 'yaourt-soja', 'yaourt-soja-fruits': 'yaourt-soja', danette: 'custard', 'riz-lait': 'bowl-with-spoon', sorbet: 'ice-cream',
  tartare: 'tartare', 'tartare-portion': 'tartare', babybel: 'babybel',
  pomme: 'red-apple', banane: 'banana', orange: 'tangerine', clementine: 'tangerine', fraise: 'strawberry', framboise: 'framboise', raisin: 'grapes',
  poire: 'pear', peche: 'peach', abricot: 'peach', kiwi: 'kiwi-fruit', melon: 'melon', pasteque: 'watermelon', mangue: 'mango', ananas: 'pineapple',
  compote: 'green-apple', pompote: 'gourde',
  lait: 'glass-of-milk', 'chocolat-chaud': 'hot-beverage', 'boisson-riz': 'glass-of-milk', 'boisson-amande': 'glass-of-milk', 'boisson-soja': 'glass-of-milk', 'jus-orange': 'jus',
  tomate: 'tomato', carotte: 'carrot', courgette: 'cucumber', 'haricot-vert': 'haricot-vert', brocoli: 'broccoli', 'chou-fleur': 'chou-fleur', epinards: 'leafy-green',
  'petits-pois': 'pea-pod', mais: 'ear-of-corn', salade: 'leafy-green', concombre: 'cucumber', avocat: 'avocado', courge: 'butternut', champignon: 'brown-mushroom',
  'vermicelle-soja': 'bol-soja', shirataki: 'bol-soja', 'vermicelle-riz': 'steaming-bowl', nouilles: 'steaming-bowl', pates: 'spaghetti', 'pates-riz': 'spaghetti',
  riz: 'cooked-rice', semoule: 'pot-of-food', quinoa: 'cooked-rice', 'pomme-terre': 'potato', puree: 'bowl-with-spoon', frites: 'french-fries',
  'patate-douce': 'roasted-sweet-potato', chips: 'potato', lentilles: 'beans', 'pois-chiches': 'beans', haricots: 'beans',
  oeuf: 'egg', jambon: 'bacon', poulet: 'poultry-leg', boeuf: 'cut-of-meat', porc: 'cut-of-meat', saumon: 'fish', thon: 'fish',
  'miel-pops': 'bowl-with-spoon', frosties: 'bowl-with-spoon', oreo: 'sable-choco', 'st-michel': 'petit-beurre', pepito: 'sable-choco', pancake: 'pancakes',
  muffin: 'cupcake', donut: 'doughnut', chausson: 'croissant', 'barre-cereales': 'chocolate-bar',
  'ours-or': 'candy', guimauve: 'lollipop', caramel: 'candy', 'pate-fruits': 'candy', meringue: 'soft-ice-cream', sucre: 'sucre',
  'creme-caramel': 'custard', glace: 'soft-ice-cream', 'glace-eau': 'ice-cream', boursin: 'tartare',
  cerise: 'cherries', prune: 'blueberries', nectarine: 'peach', myrtille: 'blueberries', litchi: 'cherries', kaki: 'tomato', datte: 'chestnut', 'raisin-sec': 'grapes', nectar: 'jus',
  'jus-pomme': 'jus', 'jus-raisin': 'jus', 'jus-multi': 'jus', smoothie: 'cup-with-straw', sirop: 'sirop', limonade: 'cup-with-straw', cola: 'cup-with-straw', 'ice-tea': 'cup-with-straw', oasis: 'cup-with-straw',
  eclair: 'chocolate-bar', flan: 'custard', 'tarte-pommes': 'green-apple', 'tarte-fraises': 'strawberry', 'mousse-chocolat': 'custard', 'creme-fraiche': 'yaourt', chantilly: 'soft-ice-cream', hamburger: 'hamburger',
  poivron: 'bell-pepper', aubergine: 'eggplant', poireau: 'leafy-green', betterave: 'betterave', radis: 'radis', potiron: 'butternut', endive: 'leafy-green', celeri: 'leafy-green',
  'pois-carottes': 'pea-pod', olive: 'olive', gnocchi: 'potato', polenta: 'ear-of-corn', 'tortilla-chips': 'ear-of-corn',
  cabillaud: 'fish', steak: 'cut-of-meat', knacki: 'hot-dog', 'poisson-pane': 'fish', surimi: 'fish',
  soupe: 'pot-of-food', ratatouille: 'pot-of-food', lasagnes: 'spaghetti', 'sauce-tomate': 'tomato', ketchup: 'ketchup', mayonnaise: 'mayonnaise',
}

/** Devine l'image et le rayon d'un produit ajouté à la main, d'après son nom. Le premier mot reconnu gagne. */
const HINTS: [string, string, Group][] = [
  ['yaourt yahourt yogourt yogurt skyr suisse filou filous', 'yaourt', 'laitages'], ['danette flan creme mousse', 'custard', 'laitages'], ['glace sorbet', 'ice-cream', 'laitages'],
  ['tartare boursin', 'tartare', 'fromages'], ['babybel', 'babybel', 'fromages'], ['fromage kiri mozzarella emmental comte chevre camembert', 'cheese-wedge', 'fromages'],
  ['madeleine', 'madeleine', 'gateaux'], ['brioche', 'brioche', 'gateaux'], ['croissant chausson', 'croissant', 'patisseries'], ['crepe pancake', 'pancakes', 'patisseries'], ['gaufre', 'waffle', 'patisseries'], ['donut beignet', 'doughnut', 'patisseries'], ['muffin', 'cupcake', 'patisseries'],
  ['biscuit cookie granola sable', 'cookie', 'gateaux'], ['gateau cake moelleux tarte eclair buche brownie', 'shortcake', 'patisseries'],
  ['cereale muesli petales', 'bowl-with-spoon', 'pains'], ['pain biscotte tartine cracotte', 'bread', 'pains'],
  ['confiture gelee', 'confiture', 'sucre'], ['tartiner', 'tartiner', 'sucre'], ['chocolat kinder', 'chocolate-bar', 'sucre'], ['bonbon haribo chewing carambar', 'candy', 'sucre'], ['miel', 'honey-pot', 'sucre'],
  ['compote gourde', 'gourde', 'fruits'], ['fruit pomme', 'red-apple', 'fruits'], ['sirop', 'sirop', 'boissons'], ['jus', 'jus', 'boissons'], ['coca cola soda limonade ice orangina fanta sprite', 'cup-with-straw', 'boissons'], ['lait boisson', 'glass-of-milk', 'boissons'], ['eau the', 'beverage-box', 'boissons'],
  ['vermicelle nouille', 'steaming-bowl', 'feculents'], ['pate spaghetti coquillette penne', 'spaghetti', 'feculents'], ['riz quinoa', 'cooked-rice', 'feculents'], ['puree gnocchi', 'potato', 'feculents'], ['frite', 'french-fries', 'feculents'],
  ['soupe veloute potage', 'pot-of-food', 'plats'], ['pizza', 'pizza', 'plats'], ['lasagne', 'spaghetti', 'plats'], ['ketchup', 'ketchup', 'plats'], ['mayonnaise', 'mayonnaise', 'plats'], ['legume', 'carrot', 'legumes'], ['jambon saucisson lardon', 'bacon', 'viandes'], ['poulet dinde nugget', 'poultry-leg', 'viandes'], ['steak boeuf viande', 'cut-of-meat', 'viandes'], ['poisson saumon thon surimi', 'fish', 'viandes'], ['oeuf', 'egg', 'viandes'],
]
export const guess = (name: string) => {
  for (const w of words(name)) {
    const hit = HINTS.find(([keys]) => keys.split(' ').some((k) => w === k || w === k + 's' || w === k + 'x'))
    if (hit) return { icon: hit[1], group: hit[2] }
  }
}

type Thing = Pick<Food, 'name' | 'kind'> & { id?: string; group?: string }
export const groupOf = (f: Thing): Group =>
  baseOf(f.id)?.group ?? (f.group && f.group in GROUPS ? (f.group as Group) : guess(f.name)?.group ?? 'perso')

export const lookOf = (f: Thing) => {
  const g = groupOf(f), own = f.id && FOOD_ICON[f.id], hint = baseOf(f.id) ? undefined : guess(f.name)
  return {
    icon: own || (hint?.group === g && hint.icon) || (g === 'perso' ? KIND_ICON[f.kind] : GROUP_LOOK[g].icon),
    tint: GROUP_LOOK[g].tint,
  }
}
export const ICON_NAMES = [
  ...Object.values(FOOD_ICON), ...HINTS.map((h) => h[1]), ...Object.values(GROUP_LOOK).map((g) => g.icon), ...Object.values(MEAL_ICON), ...Object.values(KIND_ICON),
]
