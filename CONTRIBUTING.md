# Contribuer

## Gitflow

Deux branches permanentes :

- `main` : ce qui est en production. Chaque fusion déclenche release-please.
- `develop` : intégration des développements en cours.

Branches de travail (noms en minuscules, chiffres, `.`, `_` ou `-`) :

| Branche         | Part de   | Fusionne dans          | Usage                                  |
| --------------- | --------- | ---------------------- | -------------------------------------- |
| `feature/<nom>` | `develop` | `develop`              | Nouvelle fonctionnalité                |
| `bugfix/<nom>`  | `develop` | `develop`              | Correction d'un bug pas encore livré   |
| `release/<nom>` | `develop` | `main`, puis `develop` | Stabilisation avant mise en production |
| `hotfix/<nom>`  | `main`    | `main`, puis `develop` | Correction urgente en production       |

Ces règles sont vérifiées au `git push` (hook) et sur chaque PR (job `Règles Gitflow`).

### Les commandes

Pas besoin de l'extension `git flow` : les commandes Git classiques suffisent.

```powershell
# Fonctionnalité
git switch develop; git pull
git switch -c feature/remise-fixe
# ... commits ...
git push -u origin feature/remise-fixe
# puis PR feature/remise-fixe -> develop
```

```powershell
# Release
git switch develop; git pull
git switch -c release/2026-12
git push -u origin release/2026-12
# PR release/2026-12 -> main. Après fusion, release-please ouvre une PR "chore(main): release x.y.z".
# Fusionner cette PR crée le tag, la GitHub Release et le CHANGELOG,
# puis le workflow ouvre une PR de back-merge main -> develop.
```

```powershell
# Hotfix
git switch main; git pull
git switch -c hotfix/arrondi-tva
# ... correctif ...
git push -u origin hotfix/arrondi-tva
# PR hotfix/arrondi-tva -> main, puis le back-merge reporte le correctif sur develop
```

Le numéro de version n'est jamais choisi à la main : release-please le calcule à partir des commits.

## Conventional Commits

Format : `type(scope optionnel): description`

| Type                                                                          | Effet sur la version (SemVer) | Exemple                                 |
| ----------------------------------------------------------------------------- | ----------------------------- | --------------------------------------- |
| `feat`                                                                        | mineure (1.**2**.0)           | `feat(cart): ajoute les remises fixes`  |
| `fix`                                                                         | correctif (1.1.**3**)         | `fix(cart): arrondit la TVA au centime` |
| `feat!` ou `BREAKING CHANGE:` en pied                                         | majeure (**2**.0.0)           | `feat!: montants exprimés en centimes`  |
| `docs`, `test`, `refactor`, `chore`, `ci`, `build`, `perf`, `style`, `revert` | aucune                        | `test(cart): couvre le panier vide`     |

Tant que la version est en `0.x`, un changement cassant fait monter la mineure (option `bump-minor-pre-major`).

Pour être guidé : `npm run commit` (Commitizen), ou l'extension VS Code _Conventional Commits_.

Le titre de chaque PR doit aussi respecter ce format : en cas de squash merge, c'est lui qui devient le commit sur la branche cible.
