import type { Kind } from './calc'

export interface Food {
  id: string
  name: string
  prot: number
  kind: Kind
  usual: number
  unit: 'g' | 'ml'
  /** Rayon choisi pour un aliment ajouté à la main. */
  group?: Group
}
export type Group =
  | 'pains' | 'gateaux' | 'patisseries' | 'sucre' | 'laitages' | 'fromages' | 'fruits' | 'boissons' | 'legumes' | 'feculents' | 'viandes' | 'plats' | 'perso'

export const GROUPS: Record<Group, string> = {
  perso: 'Mes aliments',
  pains: 'Pains et céréales',
  gateaux: 'Brioches, goûters et biscuits',
  patisseries: 'Viennoiseries et pâtisseries',
  sucre: 'Confiture, chocolat et bonbons',
  laitages: 'Yaourts et desserts',
  fromages: 'Fromages',
  fruits: 'Fruits et compotes',
  boissons: 'Boissons',
  legumes: 'Légumes',
  feculents: 'Pâtes, riz et féculents',
  viandes: 'Viandes, poissons et œufs',
  plats: 'Plats, soupes et sauces',
}

interface BaseFood extends Food {
  group: Group
  /** Nom d'une unité : `usual` est alors son poids. */
  piece?: string
  /** Autres mots qui doivent trouver l'aliment. */
  alias?: string
  /** Explication affichée au moment de choisir la portion. */
  tip?: string
}

type Extra = Partial<Pick<BaseFood, 'piece' | 'alias' | 'tip' | 'unit'>>
const list = (group: Group, rows: [id: string, name: string, prot: number, kind: Kind, usual: number, extra?: Extra][]): BaseFood[] =>
  rows.map(([id, name, prot, kind, usual, extra]) => ({ id, name, prot, kind, usual, unit: 'g', group, ...extra }))

const BRAND = "Valeur relevée sur Open Food Facts. La recette peut changer : compare avec l'étiquette."
const GLASS = { unit: 'ml', piece: 'verre' } as const
const ZERO = "Sur une version « zéro », « light » ou « sans sucres », vérifie qu'il n'y a pas d'aspartame."
const RICE = 'Pas à 0 : le riz contient des protéines. Celles qui sont presque à 0 sont les vermicelles de soja (haricot mungo), transparents une fois cuits.'

/**
 * Protéines pour 100 g, relevées le 26/12/2026.
 * Marques : Open Food Facts. Le reste : table Ciqual de l'Anses, ou RomyTool quand sa valeur était plus prudente.
 */
export const BASE_FOODS: BaseFood[] = [
  ...list('pains', [
    ['pain', 'Pain blanc', 9.1, 'cereale', 20, { alias: 'baguette' }],
    ['pain-cereales', 'Pain aux céréales', 10.5, 'cereale', 20, { alias: 'graines' }],
    ['pain-mie', 'Pain de mie', 7.8, 'cereale', 25],
    ['pain-mie-cereales', 'Pain de mie aux céréales', 9.7, 'cereale', 25],
    ['biscotte', 'Biscottes', 11, 'cereale', 10],
    ['corn-flakes', 'Corn flakes', 6.9, 'cereale', 25, { alias: 'pétales maïs céréales' }],
    ['chocapic', 'Chocapic', 8.9, 'cereale', 25, { alias: 'céréales chocolat', tip: BRAND }],
    ['miel-pops', 'Miel Pops', 5.4, 'cereale', 25, { alias: 'céréales kelloggs', tip: BRAND }],
    ['frosties', 'Frosties', 4.5, 'cereale', 25, { alias: 'céréales kelloggs', tip: BRAND }],
    ['pain-sans-gluten', 'Pain sans gluten', 4.8, 'cereale', 30],
    ['galette-riz', 'Galettes de riz soufflé', 8.8, 'cereale', 8],
  ]),
  ...list('gateaux', [
    ['doowap', 'DooWap Harrys', 8.3, 'mixte', 40, { piece: 'brioche', alias: 'doo wap douap pépites chocolat', tip: BRAND }],
    ['madeleine-bm', 'Madeleine Bonne Maman', 6.1, 'mixte', 25, { piece: 'madeleine', tip: BRAND }],
    ['pain-lait', 'Pain au lait Pasquier', 9.4, 'mixte', 35, { piece: 'pain', tip: BRAND }],
    ['pitch', 'Pitch chocolat', 5.9, 'mixte', 38, { piece: 'brioche', alias: 'pasquier', tip: BRAND }],
    ['savane', 'Savane pocket', 5.5, 'mixte', 30, { piece: 'gâteau', alias: 'brossard', tip: BRAND }],
    ['prince', 'Prince chocolat', 6.5, 'mixte', 20, { piece: 'biscuit', alias: 'lu', tip: BRAND }],
    ['bn', 'BN chocolat', 6.7, 'mixte', 19, { piece: 'biscuit', tip: BRAND }],
    ['petit-ecolier', 'Petit Écolier', 6.5, 'mixte', 12.5, { piece: 'biscuit', alias: 'lu', tip: BRAND }],
    ['petit-beurre', 'Petit beurre', 8, 'mixte', 8.3, { piece: 'biscuit', alias: 'lu' }],
    ['brioche', 'Brioche', 8.3, 'mixte', 30],
    ['oreo', 'Oreo', 5.4, 'mixte', 11, { piece: 'biscuit', tip: BRAND }],
    ['st-michel', 'Galette St Michel', 7, 'mixte', 6.5, { piece: 'galette', alias: 'saint biscuit', tip: BRAND }],
    ['pepito', 'Pépito', 7.3, 'mixte', 9.6, { piece: 'biscuit', alias: 'lu', tip: BRAND }],
    ['granola', 'Cookie Granola', 5.7, 'mixte', 23, { piece: 'cookie', alias: 'lu biscuit', tip: BRAND }],
    ['barre-cereales', 'Barre de céréales', 6.6, 'mixte', 21, { alias: 'grany' }],
  ]),
  ...list('patisseries', [
    ['croissant', 'Croissant', 7.3, 'mixte', 30],
    ['pain-chocolat', 'Pain au chocolat', 8.2, 'mixte', 30, { alias: 'chocolatine' }],
    ['crepe', 'Crêpe nature', 7.7, 'mixte', 30],
    ['gaufre', 'Gaufre', 6.2, 'mixte', 30],
    ['quatre-quarts', 'Quatre-quarts', 6, 'mixte', 30, { alias: 'gâteau' }],
    ['pancake', 'Pancake', 5.5, 'mixte', 30],
    ['muffin', 'Muffin au chocolat', 5.6, 'mixte', 40],
    ['donut', 'Beignet, donut', 5.1, 'mixte', 40],
    ['chausson', 'Chausson aux pommes', 4.2, 'mixte', 50],
    ['eclair', 'Éclair', 5.8, 'mixte', 35, { alias: 'religieuse chocolat café' }],
    ['chou-creme', 'Chou à la crème', 4.6, 'mixte', 35, { alias: 'chantilly pâtissière saint honoré' }],
    ['mille-feuille', 'Mille-feuille', 3.9, 'mixte', 40],
    ['flan', 'Flan pâtissier', 3.9, 'mixte', 40, { alias: 'parisien' }],
    ['tarte-pommes', 'Tarte aux pommes', 2.5, 'mixte', 50],
    ['tarte-fraises', 'Tarte aux fraises', 3.2, 'mixte', 50],
    ['fraisier', 'Fraisier', 2.6, 'mixte', 50, { alias: 'framboisier gâteau' }],
    ['gateau-chocolat', 'Gâteau au chocolat', 5.9, 'mixte', 30, { alias: 'fondant moelleux brownie' }],
    ['tiramisu', 'Tiramisu', 4.3, 'mixte', 40],
    ['buche', 'Bûche de Noël', 4.3, 'mixte', 40, { alias: 'gâteau' }],
    ['galette-rois', 'Galette des rois', 7.6, 'mixte', 30, { alias: 'frangipane' }],
  ]),
  ...list('sucre', [
    ['confiture', 'Confiture', 0.6, 'vegetal', 15],
    ['miel', 'Miel', 0.7, 'mixte', 10],
    ['beurre', 'Beurre', 0.7, 'animal', 10],
    ['nutella', 'Nutella', 6.3, 'mixte', 15, { alias: 'pâte à tartiner', tip: BRAND }],
    ['chocolat-lait', 'Chocolat au lait', 7.5, 'mixte', 10],
    ['chocolat-noir', 'Chocolat noir', 6.4, 'mixte', 10],
    ['bueno', 'Kinder Bueno', 8.6, 'mixte', 21.5, { piece: 'barre', tip: BRAND }],
    ['bonbon', 'Bonbons gélifiés', 4.9, 'mixte', 15, { alias: 'gélatine', tip: "La gélatine apporte des protéines. Vérifie aussi l'aspartame sur les bonbons sans sucre." }],
    ['ours-or', "Ours d'or Haribo", 6.9, 'mixte', 15, { alias: 'bonbon gélifié', tip: BRAND }],
    ['kinder', 'Kinder Chocolat', 8.7, 'mixte', 12.5, { piece: 'barre', tip: BRAND }],
    ['guimauve', 'Guimauve', 3.3, 'mixte', 10, { alias: 'marshmallow chamallow' }],
    ['caramel', 'Caramel tendre', 2.2, 'mixte', 10, { alias: 'bonbon' }],
    ['pate-fruits', 'Pâte de fruits', 1.7, 'mixte', 15, { alias: 'bonbon' }],
    ['meringue', 'Meringue', 4.8, 'mixte', 10],
    ['sucre', 'Sucre', 0, 'vegetal', 5],
  ]),
  ...list('laitages', [
    ['yaourt-soja', 'Yaourt soja nature Sojasun', 4.6, 'cereale', 100, { piece: 'pot', alias: 'yahourt', tip: BRAND }],
    ['yaourt-soja-alpro', 'Yaourt soja nature Alpro', 4, 'cereale', 100, { alias: 'yahourt', tip: BRAND }],
    ['yaourt-soja-fruits', 'Yaourt soja aux fruits', 3.7, 'cereale', 100, { alias: 'yahourt' }],
    ['yaourt', 'Yaourt nature', 3.8, 'animal', 60, { alias: 'yahourt' }],
    ['yaourt-sucre', 'Yaourt nature sucré', 3, 'animal', 60, { alias: 'yahourt' }],
    ['fromage-blanc', 'Fromage blanc', 7.5, 'animal', 30],
    ['petit-suisse', 'Petit-suisse nature', 9.3, 'animal', 60, { piece: 'pot', alias: 'gervais' }],
    ['danette', 'Danette chocolat', 3.4, 'mixte', 125, { piece: 'pot', alias: 'crème dessert', tip: BRAND }],
    ['riz-lait', 'Riz au lait', 3, 'mixte', 60],
    ['petit-suisse-fruits', 'Petit-suisse aux fruits', 6.3, 'animal', 50, { alias: 'gervais petits filous' }],
    ['actimel', 'Actimel', 3.1, 'animal', 100, { piece: 'bouteille', alias: 'yaourt à boire', tip: BRAND }],
    ['creme-caramel', 'Crème caramel', 4.7, 'mixte', 50, { alias: 'flan' }],
    ['mousse-chocolat', 'Mousse au chocolat', 7.2, 'mixte', 30],
    ['creme-fraiche', 'Crème fraîche', 2.6, 'animal', 15, { alias: 'crème liquide épaisse' }],
    ['chantilly', 'Chantilly', 2.1, 'animal', 15, { alias: 'crème fouettée' }],
    ['glace', 'Crème glacée', 3.9, 'mixte', 50, { alias: 'glace vanille chocolat' }],
    ['glace-eau', "Glace à l'eau", 0.2, 'mixte', 60, { alias: 'mister freeze bâtonnet', tip: "Vérifie l'aspartame sur les glaces à l'eau « sans sucres »." }],
    ['sorbet', 'Sorbet', 0.5, 'vegetal', 60, { alias: 'glace' }],
  ]),
  ...list('fromages', [
    ['tartare', 'Tartare en pot', 7, 'animal', 20, { alias: 'ail fines herbes fromage frais', tip: 'Le pot est à 7 g de protéines pour 100 g, les portions individuelles à 9 g. Choisis la bonne ligne.' }],
    ['tartare-portion', 'Tartare en portion', 9, 'animal', 16, { piece: 'portion', alias: 'ail fines herbes fromage frais', tip: 'Les portions individuelles sont à 9 g de protéines pour 100 g, le pot à 7 g. Choisis la bonne ligne.' }],
    ['vache-qui-rit', 'La Vache qui rit', 11.5, 'animal', 16, { piece: 'portion', tip: BRAND }],
    ['babybel', 'Mini Babybel', 22, 'animal', 20, { piece: 'babybel', tip: BRAND }],
    ['emmental', 'Emmental', 28, 'animal', 5, { alias: 'gruyère râpé' }],
    ['camembert', 'Camembert', 20, 'animal', 5],
    ['kiri', 'Kiri', 9, 'animal', 18, { piece: 'portion', alias: 'fromage frais', tip: BRAND }],
    ['boursin', 'Boursin ail et fines herbes', 8.5, 'animal', 16, { alias: 'fromage frais', tip: BRAND }],
    ['mozzarella', 'Mozzarella', 16.1, 'animal', 10],
    ['comte', 'Comté', 27.2, 'animal', 5],
    ['chevre', 'Bûche de chèvre', 18.4, 'animal', 5],
  ]),
  ...list('fruits', [
    ['pomme', 'Pomme', 0.3, 'vegetal', 100],
    ['banane', 'Banane', 1.1, 'vegetal', 80],
    ['orange', 'Orange', 0.9, 'vegetal', 100],
    ['clementine', 'Clémentine', 0.9, 'vegetal', 60, { alias: 'mandarine' }],
    ['fraise', 'Fraises', 0.7, 'vegetal', 100],
    ['framboise', 'Framboises', 1.2, 'vegetal', 80],
    ['raisin', 'Raisin', 0.7, 'vegetal', 80],
    ['poire', 'Poire', 0.4, 'vegetal', 100],
    ['peche', 'Pêche', 0.9, 'vegetal', 100],
    ['abricot', 'Abricot', 0.8, 'vegetal', 80],
    ['kiwi', 'Kiwi', 0.9, 'vegetal', 80],
    ['melon', 'Melon', 1.1, 'vegetal', 100],
    ['pasteque', 'Pastèque', 0.7, 'vegetal', 100],
    ['mangue', 'Mangue', 0.7, 'vegetal', 80],
    ['ananas', 'Ananas', 0.6, 'vegetal', 80],
    ['compote', 'Compote de pomme', 0.3, 'vegetal', 100],
    ['pompote', "Pom'Potes", 0.5, 'vegetal', 90, { piece: 'gourde', alias: 'compote materne', tip: BRAND }],
    ['cerise', 'Cerises', 0.8, 'vegetal', 80],
    ['prune', 'Prune', 0.9, 'vegetal', 80, { alias: 'mirabelle reine claude' }],
    ['nectarine', 'Nectarine', 0.8, 'vegetal', 100, { alias: 'brugnon' }],
    ['myrtille', 'Myrtilles', 0.9, 'vegetal', 60],
    ['litchi', 'Litchi', 1.1, 'vegetal', 60],
    ['kaki', 'Kaki', 0.9, 'vegetal', 80],
    ['grenade', 'Grenade', 1.4, 'vegetal', 60],
    ['datte', 'Dattes', 1.8, 'vegetal', 20],
    ['raisin-sec', 'Raisins secs', 3, 'vegetal', 15],
  ]),
  ...list('boissons', [
    ['lait', 'Lait', 3.4, 'animal', 50, { unit: 'ml' }],
    ['chocolat-chaud', 'Chocolat chaud au lait', 4.1, 'animal', 50, { unit: 'ml' }],
    ['boisson-riz', 'Boisson au riz', 0.3, 'cereale', 150, { unit: 'ml', alias: 'lait de riz' }],
    ['boisson-amande', "Boisson à l'amande", 1.1, 'mixte', 100, { unit: 'ml', alias: "lait d'amande" }],
    ['boisson-soja', 'Boisson au soja', 3.8, 'cereale', 50, { unit: 'ml', alias: 'lait de soja' }],
    ['jus-orange', "Jus d'orange", 0.7, 'vegetal', 150, { ...GLASS }],
    ['jus-pomme', 'Jus de pomme', 0.3, 'vegetal', 150, { ...GLASS }],
    ['jus-raisin', 'Jus de raisin', 0.3, 'vegetal', 150, { ...GLASS }],
    ['jus-multi', 'Jus multifruit', 0.7, 'vegetal', 150, { ...GLASS, tip: "Entre 0,2 et 0,7 g selon la marque. C'est la valeur haute qui est comptée." }],
    ['nectar', 'Nectar de fruits', 0.3, 'vegetal', 150, { ...GLASS, alias: 'jus abricot pêche ananas' }],
    ['smoothie', 'Smoothie', 0.8, 'vegetal', 150, { ...GLASS }],
    ['sirop', "Sirop à l'eau", 0.07, 'vegetal', 150, { ...GLASS, alias: 'grenadine menthe teisseire dilué', tip: `Pour un verre de sirop sucré déjà dilué. ${ZERO}` }],
    ['limonade', 'Limonade', 0, 'vegetal', 150, { ...GLASS, tip: ZERO }],
    ['cola', 'Coca-Cola classique', 0, 'vegetal', 150, { ...GLASS, alias: 'soda', tip: "Le classique sucré seulement. Le Zero et le Light contiennent de l'aspartame." }],
    ['ice-tea', 'Thé glacé', 0.02, 'vegetal', 150, { ...GLASS, alias: 'ice tea lipton', tip: ZERO }],
    ['oasis', 'Oasis, Orangina', 0.1, 'vegetal', 150, { ...GLASS, alias: 'soda fruits', tip: ZERO }],
  ]),
  ...list('legumes', [
    ['tomate', 'Tomate', 0.9, 'vegetal', 100],
    ['carotte', 'Carottes', 0.9, 'vegetal', 80],
    ['courgette', 'Courgette', 1.5, 'vegetal', 80],
    ['haricot-vert', 'Haricots verts', 2, 'vegetal', 80],
    ['brocoli', 'Brocoli', 3.2, 'vegetal', 80],
    ['chou-fleur', 'Chou-fleur', 2.6, 'vegetal', 80],
    ['epinards', 'Épinards', 3.4, 'vegetal', 60],
    ['petits-pois', 'Petits pois', 6.4, 'cereale', 30],
    ['mais', 'Maïs doux', 3.4, 'cereale', 30],
    ['salade', 'Salade verte', 1.4, 'vegetal', 30],
    ['concombre', 'Concombre', 0.7, 'vegetal', 80],
    ['avocat', 'Avocat', 1.6, 'vegetal', 50],
    ['courge', 'Butternut', 1.1, 'vegetal', 100, { alias: 'courge' }],
    ['champignon', 'Champignons', 2.4, 'vegetal', 50],
    ['poivron', 'Poivron', 1.2, 'vegetal', 60],
    ['aubergine', 'Aubergine', 1.3, 'vegetal', 80],
    ['poireau', 'Poireaux', 2.6, 'vegetal', 80],
    ['betterave', 'Betterave', 1.6, 'vegetal', 60],
    ['radis', 'Radis', 0.9, 'vegetal', 40],
    ['potiron', 'Potiron', 1.1, 'vegetal', 100, { alias: 'courge citrouille' }],
    ['endive', 'Endive', 1.2, 'vegetal', 60],
    ['celeri', 'Céleri-rave', 1.3, 'vegetal', 60],
    ['pois-carottes', 'Petits pois et carottes', 3.4, 'cereale', 50],
    ['olive', 'Olives', 1.4, 'vegetal', 15],
  ]),
  ...list('feculents', [
    ['vermicelle-soja', 'Vermicelles de soja cuits', 0.4, 'cereale', 120, { alias: 'nouilles chinoises transparentes haricot mungo pâtes', tip: "Ce sont les nouilles chinoises fines, transparentes une fois cuites. Sur le paquet : « vermicelles de soja » ou « haricot mungo ». Les nouilles au riz, au blé ou aux œufs ne sont pas à 0." }],
    ['shirataki', 'Shirataki de konjac', 0.5, 'cereale', 100, { alias: 'nouilles chinoises pâtes', tip: "Les paquets affichent entre 0 et 1 g selon la marque : compare avec l'étiquette." }],
    ['vermicelle-riz', 'Vermicelles de riz cuits', 1.5, 'cereale', 80, { alias: 'nouilles chinoises pâtes', tip: RICE }],
    ['pates-riz', 'Pâtes de riz et maïs cuites', 3.4, 'cereale', 80, { alias: 'sans gluten nouilles', tip: RICE }],
    ['nouilles', 'Nouilles instantanées cuites', 3.8, 'cereale', 60, { alias: 'chinoises asiatiques blé ramen' }],
    ['pates', 'Pâtes cuites', 6.7, 'cereale', 40],
    ['riz', 'Riz cuit', 3.3, 'cereale', 50],
    ['semoule', 'Semoule cuite', 6.4, 'cereale', 40, { alias: 'couscous' }],
    ['quinoa', 'Quinoa cuit', 5, 'cereale', 40],
    ['pomme-terre', 'Pommes de terre', 2, 'vegetal', 150, { alias: 'patate' }],
    ['puree', 'Purée de pommes de terre', 2.7, 'mixte', 100],
    ['frites', 'Frites', 3.8, 'vegetal', 60, { alias: 'pommes de terre' }],
    ['patate-douce', 'Patate douce', 1.7, 'vegetal', 100],
    ['chips', 'Chips', 6.2, 'vegetal', 20],
    ['lentilles', 'Lentilles cuites', 10.1, 'cereale', 20],
    ['pois-chiches', 'Pois chiches cuits', 8.9, 'cereale', 20],
    ['haricots', 'Haricots rouges cuits', 9.7, 'cereale', 20],
    ['gnocchi', 'Gnocchis', 5, 'cereale', 50],
    ['polenta', 'Polenta cuite', 1.4, 'cereale', 80],
    ['tortilla-chips', 'Chips de maïs', 6.7, 'cereale', 15, { alias: 'tortilla doritos' }],
  ]),
  ...list('viandes', [
    ['oeuf', 'Œuf', 13.5, 'animal', 10],
    ['jambon', 'Jambon', 21, 'animal', 5],
    ['poulet', 'Poulet', 29, 'animal', 5],
    ['boeuf', 'Bœuf', 26, 'animal', 5],
    ['porc', 'Porc', 27, 'animal', 5],
    ['saumon', 'Saumon', 20, 'animal', 5],
    ['thon', 'Thon', 23, 'animal', 5],
    ['cabillaud', 'Cabillaud', 24.5, 'animal', 5, { alias: 'poisson blanc' }],
    ['steak', 'Steak haché', 26.1, 'animal', 5, { alias: 'boeuf viande' }],
    ['knacki', 'Knacki', 15, 'animal', 35, { piece: 'saucisse', alias: 'francfort strasbourg', tip: BRAND }],
    ['nuggets', 'Nuggets de poulet', 15.6, 'mixte', 20, { piece: 'nugget' }],
    ['cordon-bleu', 'Cordon bleu', 14, 'mixte', 20],
    ['poisson-pane', 'Poisson pané', 12, 'mixte', 20, { alias: 'bâtonnet' }],
    ['surimi', 'Surimi', 7.5, 'mixte', 15, { alias: 'bâtonnet crabe' }],
  ]),
  ...list('plats', [
    ['soupe', 'Soupe de légumes', 1.4, 'mixte', 200, { unit: 'ml', alias: 'velouté potage' }],
    ['ratatouille', 'Ratatouille', 1.2, 'vegetal', 100],
    ['pizza', 'Pizza margherita', 8.7, 'mixte', 30, { alias: 'fromage' }],
    ['quiche', 'Quiche lorraine', 8.4, 'mixte', 30],
    ['hamburger', 'Hamburger', 13.3, 'mixte', 30, { alias: 'burger' }],
    ['lasagnes', 'Lasagnes à la viande', 6.3, 'mixte', 40, { alias: 'bolognaise' }],
    ['sauce-tomate', 'Sauce tomate', 1.8, 'vegetal', 40],
    ['ketchup', 'Ketchup', 1.3, 'vegetal', 10, { alias: 'sauce' }],
    ['mayonnaise', 'Mayonnaise', 1.3, 'animal', 10, { alias: 'sauce' }],
  ]),
]

const BASE = new Map(BASE_FOODS.map((f) => [f.id, f]))
export const baseOf = (id?: string) => (id ? BASE.get(id) : undefined)

const count = (n: number) => n.toLocaleString('fr-FR')
/** « 2 madeleines (50 g) » quand le poids tombe juste, sinon « 37 g ». */
export const quantity = (grams: number, unit: string, id?: string) => {
  const b = baseOf(id), w = `${count(grams)} ${unit}`
  const n = b?.piece ? grams / b.usual : 0
  return b?.piece && n >= 1 && Math.abs(n - Math.round(n)) < 1e-9
    ? `${n} ${n < 2 ? b.piece : b.piece === 'gâteau' ? 'gâteaux' : b.piece + 's'} (${w})`
    : w
}

const norm = (s: string) =>
  s.toLowerCase().replace(/œ/g, 'oe').replace(/['’]/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export const words = (s: string) => norm(s).split(/[^a-z0-9]+/).filter(Boolean)
const SKIP = new Set(['de', 'du', 'des', 'd', 'a', 'au', 'aux', 'la', 'le', 'les', 'l', 'et', 'en'])

/** Chaque mot cherché doit commencer un mot du nom ou de ses synonymes. Les petits mots sont ignorés. */
export const matches = (food: Food, q: string) => {
  const text = words(`${food.name} ${baseOf(food.id)?.alias ?? ''}`), all = words(q)
  const useful = all.filter((w) => !SKIP.has(w))
  return (useful.length ? useful : all).every((w) => text.some((t) => t.startsWith(w)))
}
/** Les noms qui commencent par la recherche d'abord, puis ordre alphabétique. */
export const search = (foods: Food[], q: string) => {
  const n = norm(q.trim()), rank = (f: Food) => (norm(f.name).startsWith(n) ? 0 : norm(f.name).includes(n) ? 1 : 2)
  return foods.filter((f) => matches(f, q.trim())).sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, 'fr'))
}
