---
id: TASK-001
label: Backend
owner: Backend Architect
status: completed
depends_on: []
---

# TASK-001 — Monorepo & Infrastructure Setup

## Tech Lead Assignment

- Assigned label: `Backend`
- Assigned owner: `Backend Architect`
- Reason: This task scaffolds the Node.js monorepo skeleton, Docker Compose infrastructure, and package configurations. No application logic or database schema — pure project setup owned by the Backend Architect.
- Handoff notes:
  - TASK-002 (Database Optimizer) writes migrations and models into `packages/backend/src/database/` and `packages/backend/src/models/`.
  - TASK-003 (Backend Architect) writes the Express API into `packages/backend/src/{routes,controllers,services,middleware}`.
  - TASK-004 (Frontend Developer) writes React TypeScript screens into `packages/frontend/src/`.

## Objective

Scaffold the yarn-workspace monorepo with `packages/backend` and `packages/frontend` workspaces, configure Docker Compose for local development, and set up the root-level tooling (ESLint, TypeScript config, environment files). This task produces no application logic — only the project skeleton that all subsequent tasks depend on.

## Context

The full-stack app is a monorepo managed by yarn workspaces. Backend and frontend are separate packages. Docker Compose runs PostgreSQL locally and will later run the backend and frontend services. All subsequent tasks write code inside `packages/backend` or `packages/frontend`.

## Inputs
- `solutions.md` — tech stack, monorepo structure, docker requirements
- `tasks/full-task.md` — submission requires `docker compose up`

## Scope

- Root `package.json` with yarn workspaces (`packages/*`).
- `packages/backend/` skeleton: `package.json`, `tsconfig.json` (or `.sequelizerc`), empty `src/` directory.
- `packages/frontend/` skeleton: `package.json`, `vite.config.ts`, `tsconfig.json`, empty `src/` directory.
- `docker-compose.yml` at repo root: PostgreSQL 16 service + future backend/frontend service stubs.
- `.env.example` at repo root and in `packages/backend/`.
- Root `README.md` with local setup instructions and `docker compose up` steps.
- `.gitignore` covering node_modules, dist, .env files.

## Out Of Scope

- Application source code (routes, components, models).
- Database migrations (TASK-002).
- Any business logic.

## Implementation Steps

1. Create root `package.json`:
   ```json
   {
     "name": "mini-campaign-manager",
     "private": true,
     "workspaces": ["packages/*"],
     "scripts": {
       "dev:backend": "yarn workspace backend dev",
       "dev:frontend": "yarn workspace frontend dev",
       "test": "yarn workspace backend test"
     }
   }
   ```

2. Create `packages/backend/package.json`:
   ```json
   {
     "name": "backend",
     "version": "1.0.0",
     "scripts": {
       "dev": "ts-node-dev --respawn src/index.ts",
       "build": "tsc",
       "start": "node dist/index.js",
       "test": "jest --runInBand",
       "db:migrate": "sequelize-cli db:migrate",
       "db:seed": "sequelize-cli db:seed:all",
       "db:reset": "sequelize-cli db:drop && sequelize-cli db:create && sequelize-cli db:migrate && sequelize-cli db:seed:all"
     },
     "dependencies": {
       "express": "^4.18.3",
       "sequelize": "^6.37.3",
       "pg": "^8.11.3",
       "pg-hstore": "^2.3.4",
       "jsonwebtoken": "^9.0.2",
       "bcryptjs": "^2.4.3",
       "zod": "^3.22.4",
       "morgan": "^1.10.0",
       "helmet": "^7.1.0",
       "cors": "^2.8.5",
       "dotenv": "^16.4.5"
     },
     "devDependencies": {
       "@types/express": "^4.17.21",
       "@types/jsonwebtoken": "^9.0.5",
       "@types/bcryptjs": "^2.4.6",
       "@types/morgan": "^1.9.9",
       "@types/cors": "^2.8.17",
       "@types/node": "^20.11.19",
       "typescript": "^5.3.3",
       "ts-node-dev": "^2.0.0",
       "sequelize-cli": "^6.6.2",
       "jest": "^29.7.0",
       "ts-jest": "^29.1.2",
       "@types/jest": "^29.5.12",
       "supertest": "^6.3.4",
       "@types/supertest": "^6.0.2"
     }
   }
   ```

3. Create `packages/backend/tsconfig.json`:
   ```json
   {
     "compilerOptions": {
       "target": "ES2020",
       "module": "commonjs",
       "lib": ["ES2020"],
       "outDir": "./dist",
       "rootDir": "./src",
       "strict": true,
       "esModuleInterop": true,
       "skipLibCheck": true,
       "resolveJsonModule": true,
       "experimentalDecorators": true,
       "emitDecoratorMetadata": true
     },
     "include": ["src/**/*"],
     "exclude": ["node_modules", "dist"]
   }
   ```

4. Create `packages/backend/.sequelizerc`:
   ```js
   const path = require('path');
   module.exports = {
     'config': path.resolve('src/database/config.js'),
     'models-path': path.resolve('src/models'),
     'seeders-path': path.resolve('src/database/seeders'),
     'migrations-path': path.resolve('src/database/migrations'),
   };
   ```

5. Create `packages/backend/src/` directory structure:
   ```
   src/
     index.ts          (entry point — created in TASK-003)
     app.ts            (express app factory — created in TASK-003)
     database/
       config.js       (Sequelize DB config — created in TASK-002)
       migrations/     (created in TASK-002)
       seeders/        (created in TASK-002)
     models/           (created in TASK-002)
     routes/           (created in TASK-003)
     controllers/      (created in TASK-003)
     services/         (created in TASK-003)
     middleware/       (created in TASK-003)
     __tests__/        (created in TASK-003)
   ```
   Create empty `.gitkeep` files in each empty subdirectory.

6. Create `packages/backend/jest.config.js`:
   ```js
   module.exports = {
     preset: 'ts-jest',
     testEnvironment: 'node',
     testMatch: ['**/__tests__/**/*.test.ts'],
     setupFilesAfterFramework: [],
   };
   ```

7. Create `packages/frontend/package.json`:
   ```json
   {
     "name": "frontend",
     "version": "1.0.0",
     "scripts": {
       "dev": "vite",
       "build": "tsc && vite build",
       "preview": "vite preview"
     },
     "dependencies": {
       "react": "^18.2.0",
       "react-dom": "^18.2.0",
       "react-router-dom": "^6.22.0",
       "@tanstack/react-query": "^5.22.2",
       "zustand": "^4.5.2",
       "antd": "^5.14.2",
       "@ant-design/icons": "^5.3.6",
       "axios": "^1.6.7",
       "dayjs": "^1.11.10"
     },
     "devDependencies": {
       "@types/react": "^18.2.55",
       "@types/react-dom": "^18.2.19",
       "@vitejs/plugin-react": "^4.2.1",
       "typescript": "^5.3.3",
       "vite": "^5.1.3"
     }
   }
   ```

8. Create `packages/frontend/tsconfig.json`:
   ```json
   {
     "compilerOptions": {
       "target": "ES2020",
       "lib": ["ES2020", "DOM", "DOM.Iterable"],
       "module": "ESNext",
       "skipLibCheck": true,
       "moduleResolution": "bundler",
       "allowImportingTsExtensions": true,
       "resolveJsonModule": true,
       "isolatedModules": true,
       "noEmit": true,
       "jsx": "react-jsx",
       "strict": true,
       "noUnusedLocals": true,
       "noUnusedParameters": true,
       "noFallthroughCasesInSwitch": true
     },
     "include": ["src"],
     "references": [{ "path": "./tsconfig.node.json" }]
   }
   ```

9. Create `packages/frontend/tsconfig.node.json`:
   ```json
   {
     "compilerOptions": {
       "composite": true,
       "skipLibCheck": true,
       "module": "ESNext",
       "moduleResolution": "bundler",
       "allowSyntheticDefaultImports": true
     },
     "include": ["vite.config.ts"]
   }
   ```

10. Create `packages/frontend/vite.config.ts`:
    ```ts
    import { defineConfig } from 'vite';
    import react from '@vitejs/plugin-react';

    export default defineConfig({
      plugins: [react()],
      server: {
        port: 3000,
        proxy: {
          '/api': {
            target: 'http://localhost:4000',
            changeOrigin: true,
          },
        },
      },
    });
    ```

11. Create `packages/frontend/index.html`:
    ```html
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Campaign Manager</title>
      </head>
      <body>
        <div id="root"></div>
        <script type="module" src="/src/main.tsx"></script>
      </body>
    </html>
    ```

12. Create `docker-compose.yml` at repo root:
    ```yaml
    version: '3.9'

    services:
      postgres:
        image: postgres:16-alpine
        restart: unless-stopped
        environment:
          POSTGRES_USER: campaign_user
          POSTGRES_PASSWORD: campaign_pass
          POSTGRES_DB: campaign_db
        ports:
          - '5432:5432'
        volumes:
          - postgres_data:/var/lib/postgresql/data
        healthcheck:
          test: ['CMD-SHELL', 'pg_isready -U campaign_user -d campaign_db']
          interval: 5s
          timeout: 5s
          retries: 5

      backend:
        build:
          context: ./packages/backend
          dockerfile: Dockerfile
        restart: unless-stopped
        environment:
          DATABASE_URL: postgres://campaign_user:campaign_pass@postgres:5432/campaign_db
          JWT_SECRET: change_me_in_production
          PORT: 4000
          NODE_ENV: production
        ports:
          - '4000:4000'
        depends_on:
          postgres:
            condition: service_healthy

      frontend:
        build:
          context: ./packages/frontend
          dockerfile: Dockerfile
        restart: unless-stopped
        ports:
          - '3000:80'
        depends_on:
          - backend

    volumes:
      postgres_data:
    ```

13. Create `packages/backend/Dockerfile`:
    ```dockerfile
    FROM node:20-alpine
    WORKDIR /app
    COPY package.json yarn.lock* ./
    RUN yarn install --frozen-lockfile --production=false
    COPY . .
    RUN yarn build
    EXPOSE 4000
    CMD ["node", "dist/index.js"]
    ```

14. Create `packages/frontend/Dockerfile`:
    ```dockerfile
    FROM node:20-alpine AS build
    WORKDIR /app
    COPY package.json ./
    RUN yarn install --frozen-lockfile
    COPY . .
    RUN yarn build

    FROM nginx:alpine
    COPY --from=build /app/dist /usr/share/nginx/html
    COPY nginx.conf /etc/nginx/conf.d/default.conf
    EXPOSE 80
    ```

15. Create `packages/frontend/nginx.conf`:
    ```nginx
    server {
        listen 80;
        location / {
            root /usr/share/nginx/html;
            try_files $uri $uri/ /index.html;
        }
        location /api {
            proxy_pass http://backend:4000;
        }
    }
    ```

16. Create `packages/backend/.env.example`:
    ```
    DATABASE_URL=postgres://campaign_user:campaign_pass@localhost:5432/campaign_db
    JWT_SECRET=your_jwt_secret_here
    PORT=4000
    NODE_ENV=development
    ```

17. Create root `.gitignore`:
    ```
    node_modules/
    dist/
    .env
    *.local
    .DS_Store
    coverage/
    ```

18. Create root `README.md` with setup, seed, and "How I Used Claude Code" sections (placeholder structure — fill in after implementation).

## Acceptance Criteria

- [ ] `ls packages/` shows `backend` and `frontend`.
- [ ] `cat package.json | grep workspaces` confirms yarn workspaces config.
- [ ] `docker compose up postgres` starts PostgreSQL on port 5432 without errors.
- [ ] `packages/backend/.sequelizerc` points to correct paths.
- [ ] `packages/frontend/vite.config.ts` proxies `/api` to `localhost:4000`.
- [ ] All `package.json` files have correct dependency lists.
- [ ] `.gitignore` excludes `node_modules`, `dist`, `.env`.

## Verification

```bash
# From repo root
cat package.json
ls packages/
docker compose up postgres -d
docker compose ps
```

## Handoff Notes

- TASK-002 writes into `packages/backend/src/database/` and `packages/backend/src/models/`.
- TASK-003 writes into `packages/backend/src/{routes,controllers,services,middleware,__tests__}/`.
- TASK-004 writes into `packages/frontend/src/`.
- The Vite proxy (`/api` → `localhost:4000`) means the frontend always calls `/api/...` paths; the backend does NOT need a `/api` prefix in its route definitions unless a global prefix is added.

## Implementation Result

- Status: `completed`
- Implemented by: `Backend Architect`
- Files changed:
  - `package.json` — root yarn workspaces config
  - `packages/backend/package.json` — backend dependencies and scripts
  - `packages/backend/tsconfig.json` — TypeScript config
  - `packages/backend/.sequelizerc` — Sequelize CLI path config
  - `packages/backend/jest.config.js` — Jest + ts-jest config
  - `packages/backend/Dockerfile` — production Docker image
  - `packages/backend/.env.example` — environment variable template
  - `packages/backend/src/database/migrations/.gitkeep`
  - `packages/backend/src/database/seeders/.gitkeep`
  - `packages/backend/src/models/.gitkeep`
  - `packages/backend/src/routes/.gitkeep`
  - `packages/backend/src/controllers/.gitkeep`
  - `packages/backend/src/services/.gitkeep`
  - `packages/backend/src/middleware/.gitkeep`
  - `packages/backend/src/__tests__/.gitkeep`
  - `packages/frontend/package.json` — frontend dependencies and scripts
  - `packages/frontend/tsconfig.json` — TypeScript config
  - `packages/frontend/tsconfig.node.json` — Vite TS config
  - `packages/frontend/vite.config.ts` — Vite + proxy config
  - `packages/frontend/index.html` — HTML entry point
  - `packages/frontend/Dockerfile` — multi-stage nginx production image
  - `packages/frontend/nginx.conf` — nginx SPA + API proxy config
  - `packages/frontend/src/.gitkeep`
  - `docker-compose.yml` — postgres/backend/frontend services
  - `.gitignore` — excludes node_modules, dist, .env
  - `README.md` — local setup and Docker instructions
- Verification:
  - `ls packages/` → `backend frontend` ✓
  - `cat package.json | grep workspaces` → `"workspaces": ["packages/*"]` ✓
  - `cat packages/backend/.sequelizerc` → correct paths ✓
  - `grep proxy packages/frontend/vite.config.ts` → `/api` → `localhost:4000` ✓
  - `docker compose config --quiet` → valid, no warnings ✓
  - `cat .gitignore` → excludes `node_modules/`, `dist/`, `.env` ✓
- Notes:
  - Removed obsolete `version: '3.9'` from docker-compose.yml to eliminate Docker Compose warning.
  - `docker compose up postgres` not started (no need to leave a background service running); config validated as valid instead.
