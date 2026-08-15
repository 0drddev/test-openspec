## Context

Ver proposal.md - Why/What Changes. El change anterior (mismo nombre) asumía
"sin backend, un solo HTML"; ese enfoque se abandona acá porque persistencia
multiusuario y búsqueda dinámica requieren estado del lado del servidor. Se
mantiene la preferencia original por pnpm y por mantener el frontend simple
(sin frameworks pesados), pero ahora conviven con un backend propio.

## Goals / Non-Goals

**Goals:**
- Cada usuario gestiona su propia lista de monedas (agregar vía búsqueda,
  quitar, reordenar, marcar favoritas) y esas preferencias persisten entre
  sesiones.
- Todo corre local, en la máquina del usuario, sin depender de servicios de
  hosting externos.
- Backend y DB mínimos y simples de operar (un solo proceso, un archivo de
  base de datos).

**Non-Goals:**
- No hay seguridad fuerte de autenticación (no hay passwords, tokens ni
  protección contra que un usuario local elija el perfil de otro) — el
  "multiusuario" acá es para separar preferencias entre personas de
  confianza que comparten la misma máquina/red, no un sistema de cuentas
  seguro.
- No hay despliegue a internet ni acceso remoto fuera de la red local.
- No hay límite ni gestión de cuántas monedas puede agregar un usuario.

## Decisions

### Arquitectura general: frontend Vite (single-file) + backend Express + SQLite
Se mantiene el frontend compilado a un único `dist/index.html` (Vite +
`vite-plugin-singlefile`), pero ahora se sirve desde un backend Express local
que también expone una API REST (`/api/...`) respaldada por SQLite
(`better-sqlite3`, síncrono, sin dependencias nativas complejas).

- Alternativa considerada: framework full-stack tipo Next.js. Se descartó
  por sumar complejidad (routing, SSR) innecesaria para una app local
  simple; Express + Vite build estático es más directo dado que ya se venía
  usando Vite.
- Alternativa considerada: Postgres. Se descartó (decisión ya tomada por el
  usuario) a favor de SQLite por ser embebido y no requerir infraestructura
  adicional para uso local.

### Modelo de datos (SQLite)
- `users(id INTEGER PK, name TEXT UNIQUE, created_at)`
- `user_coins(id INTEGER PK, user_id FK, coin_id TEXT, position INTEGER, is_favorite BOOLEAN, added_at)`

El orden de visualización se calcula como: favoritas primero (ordenadas por
`position` entre sí), luego no favoritas (ordenadas por `position` entre
sí). `position` se reasigna al hacer drag & drop.

### Selección de usuario: perfil simple sin password
Al abrir la app, si no hay usuario activo guardado en `localStorage`, se
muestra un selector de perfiles existentes (`GET /api/users`) más un campo
para crear uno nuevo (`POST /api/users` con solo `name`). Una vez elegido,
el id del usuario se guarda en `localStorage` para las próximas visitas.

- Alternativa considerada: password por usuario. Descartada explícitamente
  por el usuario — el objetivo es separar preferencias, no proteger acceso.

### Búsqueda y precios: se siguen pidiendo directo a CoinGecko desde el navegador
- Búsqueda: `GET https://api.coingecko.com/api/v3/search?query=...` al
  escribir en el buscador, para elegir qué moneda agregar.
- Precio + variación 24h: se sigue usando `simple/price` con refresh manual,
  ahora armado dinámicamente con los `coin_id` que el usuario tiene guardados
  en vez de una lista fija.
- El backend NO actúa de proxy hacia CoinGecko — solo persiste preferencias.
  Esto mantiene el backend simple y evita un punto único de rate-limit para
  todos los usuarios.

### Drag & drop: HTML5 Drag and Drop API nativa
Sin librería externa: se usan los eventos nativos (`draggable`,
`dragstart`, `dragover`, `drop`) para reordenar la lista en el cliente, y al
soltar se persiste el nuevo orden completo con una llamada
`PATCH /api/users/:id/coins/reorder`.

- Alternativa considerada: librería como `sortablejs`. Se descartó para
  mantener cero dependencias de UI dado que el alcance de drag & drop es
  simple (una sola lista, sin sub-listas anidadas).

### API REST mínima expuesta por el backend
- `GET /api/users` — listar perfiles existentes
- `POST /api/users` — crear perfil (`{ name }`)
- `GET /api/users/:id/coins` — lista de monedas guardadas del usuario (con
  `position`, `is_favorite`)
- `POST /api/users/:id/coins` — agregar moneda (`{ coin_id }`)
- `DELETE /api/users/:id/coins/:coinId` — quitar moneda
- `PATCH /api/users/:id/coins/:coinId/favorite` — marcar/desmarcar favorita
- `PATCH /api/users/:id/coins/reorder` — persistir nuevo orden completo

## Risks / Trade-offs

- [Sin protección real entre perfiles: cualquiera puede elegir el perfil de
  otro usuario en la misma red] → Mitigación: aceptado como trade-off
  explícito (ver Non-Goals); documentado como uso "de confianza" (hogar/red
  local), no apto para escenarios adversariales.
- [SQLite con escrituras concurrentes de varios usuarios a la vez] →
  Mitigación: `better-sqlite3` maneja bien concurrencia baja/moderada
  típica de un puñado de usuarios domésticos; no se espera contención real.
- [Reordenar con drag & drop y persistir mal el `position` puede
  desincronizar el orden visual del real] → Mitigación: el PATCH de reorder
  envía la lista completa de `coin_id` en el nuevo orden, evitando cálculos
  incrementales propensos a error.
- [Búsqueda de CoinGecko puede devolver monedas ambiguas/duplicadas] →
  Mitigación: se usa el `id` único de CoinGecko (no el símbolo) como
  identificador al agregar, evitando colisiones entre monedas con ticker
  similar.

## Migration Plan

Este change reemplaza el enfoque del proposal original (mismo nombre, aún
no implementado) antes de llegar a implementarse. No hay usuarios reales ni
datos previos que migrar — se parte directo de este diseño.
