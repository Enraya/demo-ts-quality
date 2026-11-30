# demo-ts-quality

Projet minimal de démonstration de l'outillage qualité TypeScript de l'équipe :
lint, formatage, typage strict, tests avec couverture minimale, Conventional Commits,
Gitflow et releases automatiques. Le code métier (un calcul de panier) sert seulement de support.

## Démarrage

Prérequis : **Node 26** (LTS active, voir `.nvmrc`) et Git.

```powershell
npm.cmd ci
npm.cmd run check
```

`npm ci` installe aussi les hooks Git (script `prepare`). Sur Windows, la stratégie d'exécution PowerShell
bloque souvent `npm.ps1` : utilisez `npm.cmd` / `npx.cmd`, ou lancez les commandes depuis Git Bash.

Dans VS Code, acceptez les extensions recommandées : le formatage et les corrections ESLint se font à l'enregistrement.

## Scripts

| Commande                | Rôle                                                     |
| ----------------------- | -------------------------------------------------------- |
| `npm run lint`          | ESLint avec règles typées, zéro avertissement toléré     |
| `npm run lint:fix`      | Corrige automatiquement ce qui peut l'être               |
| `npm run format`        | Formate tout le projet avec Prettier                     |
| `npm run format:check`  | Vérifie le formatage sans modifier                       |
| `npm run typecheck`     | Vérification des types (`tsc --noEmit`)                  |
| `npm test`              | Lance les tests Vitest                                   |
| `npm run test:watch`    | Tests en mode surveillance                               |
| `npm run test:coverage` | Tests et couverture ; échoue sous 80 %                   |
| `npm run check`         | Tout ce que fait la CI, en local                         |
| `npm run build`         | Compile `src/` vers `dist/`                              |
| `npm run commit`        | Assistant Commitizen pour écrire un commit conventionnel |

Le rapport de couverture HTML est généré dans `coverage/index.html`.

## L'outillage, et pourquoi

| Niveau             | Outil                                               | Ce qu'il garantit                                                      |
| ------------------ | --------------------------------------------------- | ---------------------------------------------------------------------- |
| Éditeur            | `.editorconfig`, `.vscode/`                         | Même indentation, mêmes fins de ligne, formatage à l'enregistrement    |
| Lint               | ESLint 10 + typescript-eslint (`strictTypeChecked`) | Bugs détectés grâce aux types (promesses oubliées, `any`, etc.)        |
| Format             | Prettier                                            | Un seul style, plus aucun débat de forme en revue                      |
| Types              | TypeScript 6 en mode strict                         | Erreurs de typage bloquantes                                           |
| Tests              | Vitest + couverture v8                              | Seuil de 80 % (lignes, branches, fonctions, instructions)              |
| `pre-commit`       | Husky + lint-staged                                 | Lint et format des seuls fichiers modifiés                             |
| `commit-msg`       | commitlint (`config-conventional`)                  | Messages au format Conventional Commits                                |
| `pre-push`         | `scripts/check-branch.mjs`                          | Noms de branche Gitflow                                                |
| CI (`ci.yml`)      | GitHub Actions                                      | Lint, format, types, build, tests et couverture, commits de la PR      |
| CI (`pr.yml`)      | GitHub Actions                                      | Titre de PR conventionnel, branche source et cible conformes à Gitflow |
| CI (`release.yml`) | release-please                                      | Version SemVer, CHANGELOG, tag et GitHub Release à partir des commits  |
| Dépendances        | Dependabot                                          | PR hebdomadaires de mise à jour vers `develop`                         |

Les hooks locaux évitent les allers-retours, ils ne sont pas une sécurité : `git commit --no-verify` les contourne.
Le vrai garde-fou est la CI, rendue obligatoire par la protection des branches.

Note de version : TypeScript reste en 6.0, car typescript-eslint ne prend pas encore en charge TypeScript 7.

## Configuration du dépôt GitHub (une seule fois)

1. Créer la branche `develop` depuis `main` et la définir comme branche par défaut (les PR de fonctionnalités y arrivent).
2. **Settings > Branches** (ou Rulesets), pour `main` et `develop` :
   - exiger une pull request avant fusion ;
   - exiger les checks : `Lint, format, types, build`, `Tests et couverture`, `Conventional Commits`,
     `Titre de PR conventionnel`, `Règles Gitflow` ;
   - interdire les push forcés.
3. **Settings > Actions > General** : cocher _Allow GitHub Actions to create and approve pull requests_
   (nécessaire à release-please et au back-merge).
4. Optionnel : ajouter un secret `RELEASE_TOKEN` (PAT à portée limitée au dépôt). Sans lui, les PR ouvertes
   par les workflows ne déclenchent pas la CI (limitation volontaire de GitHub) : il faut alors les relancer
   à la main pour satisfaire les checks obligatoires.

Voir [CONTRIBUTING.md](CONTRIBUTING.md) pour le flux de travail et [DEMO.md](DEMO.md) pour le scénario de démonstration.
