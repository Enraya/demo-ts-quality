# Scénario de démonstration (environ 15 minutes)

Prérequis : le dépôt est poussé sur GitHub et configuré (voir la section « Configuration du dépôt GitHub » du README),
`npm.cmd ci` a été lancé.

## 1. Un commit mal nommé est refusé

```powershell
git switch develop
git switch -c feature/demo
git commit --allow-empty -m "update stuff"
```

commitlint refuse : `type may not be empty`, `subject may not be empty`.

```powershell
git commit --allow-empty -m "chore: démarre la démo"
```

Accepté. Montrer aussi `npm.cmd run commit` : l'assistant pose les questions et construit le message.

## 2. Une erreur de code est bloquée avant le commit

Créer `src/bad.ts` :

```ts
export async function load(): Promise<number> {
  return 1;
}

export function run(): void {
  load();
}
```

```powershell
git add src/bad.ts
git commit -m "feat: ajoute run"
```

Le hook `pre-commit` lance ESLint sur le fichier : `no-floating-promises` (promesse non attendue) bloque le commit.
C'est une règle **typée** : un linter sans les types ne la verrait pas. Supprimer le fichier ensuite.

```powershell
git reset; Remove-Item src/bad.ts
```

## 3. Gitflow : une branche mal nommée ne part pas

```powershell
git switch -c ma-branche
git push -u origin ma-branche
```

Le hook `pre-push` refuse et rappelle les noms autorisés. Même chose en CI : une PR `feature/*` vers `main`
est rejetée par le job `Règles Gitflow`.

```powershell
git switch feature/demo; git branch -D ma-branche
```

## 4. La couverture fait échouer la CI

Dans `tests/cart.test.ts`, commenter le bloc `describe('discountAmount', ...)` puis :

```powershell
npm.cmd run test:coverage
```

Les seuils de 80 % ne sont plus atteints : la commande échoue. Ouvrir `coverage/index.html` pour voir les lignes non couvertes.

Pousser (`git commit -am "test: retire des tests"` puis `git push -u origin feature/demo`) et ouvrir une PR vers `develop` :

- le job `Tests et couverture` passe au rouge ;
- un commentaire de PR affiche le tableau de couverture ;
- le rapport HTML est téléchargeable dans les artefacts du run ;
- la fusion est bloquée par la protection de branche.

Annuler la modification du test : la CI repasse au vert.

## 5. Release automatique

1. Fusionner la PR `feature/demo` dans `develop` avec un commit `feat` (par exemple `feat(cart): exporte formatEuros`).
2. Créer `release/demo` depuis `develop`, ouvrir la PR vers `main`, fusionner.
3. release-please ouvre la PR `chore(main): release 0.2.0` avec le CHANGELOG généré à partir des commits.
4. Fusionner cette PR : tag `v0.2.0`, GitHub Release et PR de back-merge `main` vers `develop` sont créés automatiquement.

Message à faire passer : écrire des commits conventionnels n'est pas une contrainte gratuite,
c'est ce qui permet d'automatiser les versions et le CHANGELOG.
