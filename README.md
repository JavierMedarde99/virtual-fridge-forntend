# Nevera — frontend

PWA de cocina para uso doméstico compartido: inventario de nevera, congelador y
despensa, lista de la compra y recetario que calcula los ingredientes que faltan
y los añade a la lista.

Stack: React 19, Vite, TypeScript estricto, Tailwind CSS v4, shadcn/ui (Radix +
CVA), TanStack Query v5, React Router 7 y `vite-plugin-pwa`.

## Requisitos

- Node 22 LTS
- npm 10 o superior
- La API de Nevera levantada y accesible (backend `nevera`)

## Puesta en marcha

```bash
npm install
cp .env.example .env
# Edita .env si la API no está en http://localhost:3000
npm run dev
```

La app queda en `http://localhost:5173`. El cliente habla con la API usando
`VITE_API_URL` como base, envía `credentials: 'include'` (cookie de sesión de
Better Auth) y espera los DTO en `camelCase` descritos en el diseño de Nevera.

> La cookie de sesión exige que el backend permita el origen del frontend
> (`http://localhost:5173`) con credenciales.

## Scripts

```bash
npm run dev         # servidor de desarrollo
npm run test        # suite de Vitest (jsdom + Testing Library)
npm run typecheck   # tsc --noEmit
npm run build       # typecheck + build de producción + service worker PWA
npm run preview     # sirve el build de producción
```

## Tests

La suite simula la API con `vi.mock` de los módulos `api.ts` de cada feature y
prueba el comportamiento real de las páginas y hooks con TanStack Query. No
necesita backend.

```bash
npx vitest run
```

El test de extremo a extremo con Playwright queda pendiente para cuando la API
esté desplegada.

## PWA

- `public/manifest.webmanifest` con nombre, colores e iconos 192/512.
- `vite-plugin-pwa` con `registerType: 'autoUpdate'`.
- El service worker no intercepta rutas `/api/*`.

## Estructura

```text
src/
  components/     layout, guard de sesión, campos compartidos y UI shadcn
  features/       api.ts + queries.ts por dominio (auth, pantry, shopping,
                  recipes, households)
  lib/            cliente HTTP, formato de cantidades y utilidades
  routes/         una pantalla por ruta
  test/           setup de Vitest y renderWithProviders
```
