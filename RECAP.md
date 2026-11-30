# Récapitulatif : outillage qualité TypeScript

Mise en place du 30/11/2026. Dépôt : https://github.com/Enraya/demo-ts-quality (public)

## 1. Besoin

Pour une équipe TypeScript :

- des outils sur les postes et en CI GitHub pour garantir la qualité du code ;
- des messages de commit au format Conventional Commits ;
- un contrôle de couverture de code en CI ;
- le workflow de branches Gitflow ;
- un petit projet pour faire une démonstration.

## 2. Choix retenus

| Sujet                   | Décision                                         | Raison                                                                           |
| ----------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------- |
| Lint et format          | ESLint + typescript-eslint + Prettier            | Règles typées (promesses oubliées, `any`), standard de l'écosystème              |
| Gestionnaire de paquets | npm                                              | Déjà installé sur tous les postes                                                |
| Node                    | **26**                                           | LTS active depuis le 28/10/2026 (Node 24 est passé en maintenance le 20/10/2026) |
| TypeScript              | **6.0**                                          | typescript-eslint ne prend pas encore en charge TypeScript 7                     |
| Tests et couverture     | Vitest + couverture v8                           | Rapide, compatible TypeScript sans configuration                                 |
| Seuil de couverture     | 80 % (lignes, branches, fonctions, instructions) | Valeur classique, à ajuster selon le projet                                      |
| Extras                  | Dependabot + release-please                      | Mises à jour automatiques ; versions et CHANGELOG calculés à partir des commits  |
| Branches                | Gitflow                                          | `main`, `develop`, `feature/*`, `bugfix/*`, `release/*`, `hotfix/*`              |

Versions installées : ESLint 10, typescript-eslint 8, Prettier 3, Vitest 5, Husky 9, lint-staged 17, commitlint 21, Commitizen 4.
Actions GitHub : checkout v7, setup-node v7, upload-artifact v7, release-please v5, action-semantic-pull-request v6, vitest-coverage-report-action v2.

## 3. Ce qui a été construit

### Sur les postes

| Fichier                                    | Rôle                                                                        |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| `.nvmrc`, `.npmrc` (`engine-strict`)       | Impose Node 26                                                              |
| `.editorconfig`, `.gitattributes`          | Même indentation et fins de ligne LF (évite les faux diffs Windows)         |
| `.vscode/extensions.json`, `settings.json` | Extensions recommandées, formatage et corrections ESLint à l'enregistrement |
| `eslint.config.js`                         | `strictTypeChecked` + `stylisticTypeChecked`, Prettier en dernier           |
| `.prettierrc.json`, `.prettierignore`      | Style unique                                                                |
| `tsconfig.json`, `tsconfig.build.json`     | Mode strict renforcé, build vers `dist/`                                    |
| `vitest.config.ts`                         | Couverture v8, seuils à 80 %                                                |
| `commitlint.config.js`                     | Conventional Commits (commits Dependabot ignorés)                           |
| `.husky/pre-commit`                        | lint-staged : ESLint et Prettier sur les fichiers modifiés                  |
| `.husky/commit-msg`                        | commitlint sur le message                                                   |
| `.husky/pre-push`                          | Vérifie le nom de branche Gitflow                                           |
| `scripts/check-branch.mjs`                 | Règles Gitflow, partagées entre le hook et la CI                            |

Commande utile : `npm run commit` lance l'assistant Commitizen.

### Sur GitHub

| Fichier                            | Déclencheur                   | Contrôles                                                                                             |
| ---------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| `.github/workflows/ci.yml`         | push et PR sur main / develop | Lint, format, types, build ; tests et couverture (commentaire de PR, rapport HTML) ; commits de la PR |
| `.github/workflows/pr.yml`         | PR sur main / develop         | Titre de PR conventionnel ; branche source et cible conformes à Gitflow                               |
| `.github/workflows/release.yml`    | push sur main                 | PR de release (version + CHANGELOG), tag, GitHub Release, back-merge vers develop                     |
| `.github/dependabot.yml`           | chaque semaine                | PR de mise à jour npm et actions, vers develop                                                        |
| `.github/pull_request_template.md` | ouverture de PR               | Checklist                                                                                             |

### Projet de démo

- `src/cart.ts` : calcul de panier en centimes (sous-total, remise, TVA, formatage en euros).
- `tests/cart.test.ts` : 14 tests, 100 % de couverture.
- `README.md`, `CONTRIBUTING.md` (Gitflow, Conventional Commits), `DEMO.md` (scénario de démonstration en 5 étapes).

## 4. Vérifications faites en local

| Test                                              | Résultat attendu  | Obtenu |
| ------------------------------------------------- | ----------------- | ------ |
| `npm run check` (lint, format, types, couverture) | Succès            | ✔      |
| `npm run build`                                   | `dist/` généré    | ✔      |
| Commit `update stuff`                             | Refusé            | ✔      |
| Commit `chore: ...`                               | Accepté           | ✔      |
| Commit d'une promesse non attendue                | Bloqué par ESLint | ✔      |
| Push de `ma-branche`                              | Refusé            | ✔      |
| Push de `feature/remise-fixe`                     | Accepté           | ✔      |
| PR `feature/*` vers `main` (script Gitflow)       | Refusée           | ✔      |
| Tests partiels (couverture à 27 %)                | Échec             | ✔      |

## 5. Mise en ligne sur GitHub

1. Commits attribués au compte GitHub `Enraya` (adresse noreply).
2. Création du dépôt `Enraya/demo-ts-quality`, d'abord privé (voir étape 13).
3. Push de `main` et `develop`.
4. Branche `feature/test-tva-nulle` (un test de plus : TVA à taux nul), puis PR #1 vers `develop`.
5. Commit vide `ci: relance les workflows` pour relancer la CI.

6. Aucun workflow ne démarrait : GitHub demandait d'**activer Actions** sur l'onglet Actions du dépôt (action manuelle du propriétaire).
   Une fois activé, les PR #1 et #2 ont été fermées puis rouvertes pour déclencher la CI.
7. Premier passage : 4 checks sur 5 au vert. **Règles Gitflow** échouait au checkout (`Repository not found`) :
   `pr.yml` ne déclarait que `pull-requests: read`. Déclarer une permission met toutes les autres à « aucune » :
   le job ne pouvait plus lire un dépôt privé.
8. Correctif `contents: read` sur `bugfix/permissions-checkout-pr`, PR #3 vers `develop` : 5 checks au vert, fusionnée (merge commit).
9. PR #1 et #2 mises à jour depuis `develop` : 5 checks au vert sur chacune.
10. Fusion des PR #1, #2 et #3 dans `develop` (merge commits) ; CI au vert sur `develop` après chaque fusion.
11. Réglages du dépôt : `develop` branche par défaut, suppression des branches après fusion,
    GitHub Actions autorisé à créer des pull requests.
12. Protection des branches refusée : sur l'offre gratuite, elle n'existe que pour les dépôts publics (sinon GitHub Pro).
13. Vérification de l'historique (uniquement des e-mails noreply, aucun secret), puis passage du dépôt en **public**.
14. Ruleset « Gitflow : main et develop protégées » sur `main` et `develop` : PR obligatoire (sans relecteur imposé),
    5 checks requis, push forcé et suppression interdits. L'administrateur peut déroger via une PR seulement
    (utile pour la PR de release-please, sur laquelle la CI ne tourne pas sans `RELEASE_TOKEN`).
15. Cette correction du récapitulatif passe elle-même par une PR, premier test de la protection.

**Résultat :** CI complète et fonctionnelle. Commentaire de couverture posté sur les PR (100 %, seuil 80 %),
rapport HTML disponible en artefact `coverage-report`.

**À retenir :** sur un nouveau dépôt, vérifier que l'onglet Actions ne demande pas d'activation. Dans un workflow,
dès qu'on écrit un bloc `permissions`, il faut y lister tout ce dont les jobs ont besoin, `contents: read` compris.

## 6. Reste à faire

1. Optionnel : secret `RELEASE_TOKEN` (PAT limité au dépôt) pour que la CI tourne aussi sur les PR créées par les workflows.
2. Première release : branche `release/*` depuis `develop`, PR vers `main`, puis PR de release-please.
3. Dérouler `DEMO.md` devant l'équipe.

## 7. Reproduire sur un poste

```powershell
git clone https://github.com/Enraya/demo-ts-quality.git
cd demo-ts-quality
npm.cmd ci
npm.cmd run check
```

`npm ci` installe aussi les hooks Git. Sur Windows, utiliser `npm.cmd` / `npx.cmd` si la stratégie d'exécution PowerShell bloque les scripts `.ps1`.
