# adminfront

Front del panel de administración de Vigía (Next.js 16, App Router, Tailwind v4, `cacheComponents`).
Habla con **adminback** a través del rewrite `/api/*` (mismo origen, sin CORS).

## Uso local

```bash
cp .env.example .env.local   # ADMIN_API_URL=http://localhost:8082
npm install
npm run dev                  # http://localhost:3001
```

La página de inicio muestra el estado de adminback y de su base de datos (`GET /api/health`).

## Estructura

```
src/app/                 rutas (una carpeta por sección: src/app/<seccion>/page.tsx)
src/components/          componentes reutilizables
src/lib/api.ts           cliente HTTP hacia adminback (api<T>(), ApiError, errorMessage)
next.config.ts           rewrite /api/* → ADMIN_API_URL
```
