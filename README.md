# Clean Code Frontend

Application React + TypeScript (Vite), stylée avec Tailwind CSS v4, du projet « Revue de code espacée ». Elle appelle une API qui respecte le contrat `Swagger.yaml` fourni avec l'énoncé.

Backend associé : https://github.com/4al-clean-code/backend

## Prérequis

- Node.js 20.19+ ou 22.12+ (`node -v`)
- npm (`npm -v`)
- Docker et Docker Compose (optionnel, pour lancer via Docker)

## Installer

```bash
git clone https://github.com/4al-clean-code/frontend.git
cd frontend
npm install
```

## Lancer l'application

```bash
npm run dev
```

L'application répond sur http://localhost:5173.

### Connexion au backend

En dev, les appels vers `/api/*` sont redirigés par Vite vers le backend (`http://localhost:8080`), sans le préfixe `/api` (ex. `/api/cards` → `/cards`). Lancer le [backend](https://github.com/4al-clean-code/backend) avant le front (`mvn spring-boot:run`, port 8080).

Backend sur un autre port :

```bash
API_PROXY_TARGET=http://localhost:8081 npm run dev
```

L'URL de base utilisée par le code est `VITE_API_URL` (défaut `/api`, voir `.env.example`). Pour la surcharger, copier `.env.example` en `.env`.

Port 5173 déjà pris ? Changer le port :

```bash
npm run dev -- --port 5174
```

## Lancer les tests

Tests avec Vitest et Testing Library, plus les règles d'architecture hexagonale (ArchUnitTS) :

```bash
npm test
```

| Suite | Emplacement | Ce qui est testé |
|---|---|---|
| Domaine | `src/domain/*.test.ts` | Objets valeur, niveaux, écarts, conformité, session |
| Application | `src/application/**/*.test.ts` | Cas d'usage avec des gateways en mémoire (`application/fake`) |
| API | `src/infrastructure/api/*.test.ts` | Appels HTTP, lecture des réponses, erreurs du contrat |
| Session | `src/infrastructure/session/*.test.ts` | Sauvegarde de la session en cours dans `sessionStorage` |
| UI | `src/infrastructure/ui/**/*.test.tsx` | Pages et composants (Testing Library) |
| Architecture | `src/architecture.test.ts` | Règles de dépendance entre couches |

En mode watch :

```bash
npm run test:watch
```

## Couverture de code

```bash
npm run coverage
```

Le rapport est généré dans `coverage/index.html`.

## Test end-to-end (bonus 2)

Scénario écrit en Gherkin ([e2e/features/promotion.feature](e2e/features/promotion.feature)) et exécuté avec Playwright et playwright-bdd ; les étapes sont dans `e2e/steps/`. Il crée une fiche, démarre la session du jour, revoit la fiche avec une mesure conforme puis vérifie qu'elle passe au niveau 2.

Prérequis : Java 25 et Maven, avec le [backend](https://github.com/4al-clean-code/backend) cloné à côté du front (`../backend`).

```bash
npm install
npx playwright install chromium
npm run test:e2e
```

Le test démarre lui-même le backend (port 8180, base SQLite temporaire vidée à chaque lancement) et le front (port 5180). Variables utiles :

- `BACKEND_DIR` : dossier du backend s'il n'est pas dans `../backend`
- `PLAYWRIGHT_CHANNEL=chrome` : utiliser le Chrome installé au lieu de télécharger Chromium

Le rapport HTML est généré dans `playwright-report/` (`npx playwright show-report`).

## Architecture

Le code suit une architecture hexagonale, vérifiée par `src/architecture.test.ts` :

- `src/domain/` : ne dépend ni de `application/` ni de `infrastructure/`
- `src/application/` : ne dépend pas de `infrastructure/`
- `src/infrastructure/` : adaptateurs (API, UI…)

## Vérifier le code

```bash
npm run lint
```

## Build de production

```bash
npm run build
```

Les fichiers générés sont dans `dist/`. Pour les prévisualiser :

```bash
npm run preview
```

## Lancer avec Docker

```bash
docker compose up --build
```

L'application (build de production servi par nginx) répond sur http://localhost:5173. Pour un autre port :

```bash
FRONTEND_PORT=5174 docker compose up --build
```

L'URL du backend est figée au build (`VITE_API_URL`, défaut `http://localhost:8080`). Le navigateur appelle cette URL directement, le backend doit donc autoriser l'origine du front (CORS). Pour un autre backend :

```bash
VITE_API_URL=http://localhost:9090 docker compose up --build
```
