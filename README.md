# Romy

Suivi quotidien des parts de phénylalanine (PCU), pensé pour le téléphone. 1 part = 20 mg.

En ligne : https://fraisdo.github.io/romy/ (republié à chaque envoi sur `main`, si les tests passent).

```
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```

- `http://localhost:5173/?demo` : données d'exemple, dans un stockage séparé des vraies données.
- Tout reste dans le navigateur. Seuls le code-barres scanné ou le texte cherché partent vers Open Food Facts, rien d'autre.

## Règles de calcul (`src/lib/calc.ts`)

| Type | mg de phénylalanine par g de protéines |
|---|---|
| Fruits et légumes | 35 |
| Céréales et légumineuses | 50, ou 35 au choix dans les réglages |
| Animales, mélange ou doute | 50 |

- Aucun arrondi dans les totaux, seulement à l'affichage.
- Chaque ligne garde son coefficient : changer un réglage ne réécrit pas les jours passés.
- Aspartame (E951, E962) : ajout bloqué.

Protéines du catalogue (`src/lib/foods.ts`) : Open Food Facts pour les marques, table Ciqual de l'Anses pour le reste.

Images (`src/assets/food.svg`) : Fluent Emoji de Microsoft, licence MIT, complétées par quelques dessins maison.

Les valeurs et coefficients sont à faire valider par l'équipe qui suit l'enfant.
