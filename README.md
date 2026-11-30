# Clean Code Frontend

Application React + TypeScript (Vite), stylée avec Tailwind CSS v4.

## Prérequis

- Node.js 20.19+ ou 22.12+ (`node -v`)
- npm (`npm -v`)
- Docker et Docker Compose (optionnel, pour lancer via Docker)

## Installer les dépendances

```bash
npm install
```

## Lancer l'application

```bash
npm run dev
```

L'application répond sur http://localhost:5173.

Port 5173 déjà pris ? Changer le port :

```bash
npm run dev -- --port 5174
```

## Lancer les tests

Tests avec Vitest et Testing Library, plus les règles d'architecture hexagonale (ArchUnitTS) :

```bash
npm test
```

En mode watch :

```bash
npm run test:watch
```

## Couverture de code

```bash
npm run coverage
```

Le rapport est généré dans `coverage/index.html`.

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
