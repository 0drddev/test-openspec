# Crypto Dashboard

Dashboard personal de criptomonedas favoritas, con soporte multiusuario.
Cada usuario busca y agrega las monedas que quiere seguir (vía CoinGecko),
las marca como favoritas, las reordena por drag & drop y consulta su precio
y variación 24h con un refresh manual. Todo corre local, sin depender de
servicios externos de hosting.

## Stack

| Capa      | Tecnología                                                    |
|-----------|----------------------------------------------------------------|
| Frontend  | Vite + JavaScript vanilla (sin frameworks), build a un único `index.html` autocontenido (`vite-plugin-singlefile`) |
| Backend   | Node.js + Express (API REST)                                   |
| Base de datos | SQLite (`better-sqlite3`), archivo embebido, sin servidor de DB aparte |
| Datos de mercado | API pública de CoinGecko (`search`, `simple/price`), consultada directamente desde el navegador |
| Gestor de paquetes | pnpm |

No hay autenticación con password: los "usuarios" son perfiles simples
identificados por nombre, pensados para separar preferencias entre personas
de confianza que comparten la misma máquina/red (ver `openspec/changes/add-crypto-dashboard/design.md` para el detalle de esta decisión).

## Estructura del proyecto

```
test-openspec/
├── client/                 # Frontend (Vite)
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.js         # Render + lógica de UI (perfiles, búsqueda, lista, drag&drop)
│       ├── api.js          # Llamadas al backend propio y a CoinGecko
│       ├── session.js      # Usuario activo en localStorage
│       └── style.css
├── server/                  # Backend (Express + SQLite)
│   ├── src/
│   │   ├── index.js         # Arranque del servidor
│   │   ├── app.js           # Rutas de la API + servido del frontend build
│   │   ├── db.js            # Conexión SQLite + creación de tablas
│   │   └── repository.js    # Acceso a datos (usuarios, monedas por usuario)
│   ├── public/               # Build del frontend (generado por `pnpm build`)
│   └── data/                  # Base de datos SQLite (generada en runtime, no versionar)
├── openspec/                 # Especificación del proyecto (proposal, design, specs, tasks)
├── package.json               # Scripts raíz (dev, build, start)
└── pnpm-workspace.yaml
```

## Requisitos previos

- **Node.js** ≥ 20 (probado con Node v26)
- **pnpm** ≥ 10 (probado con pnpm 11)
- Conexión a internet (para consultar la API pública de CoinGecko)

## Instalación local

1. Clonar/ubicarse en el proyecto:
   ```bash
   cd test-openspec
   ```

2. Instalar dependencias (instala tanto el root como implícitamente lo que
   necesitan `client/` y `server/`, que resuelven módulos contra el
   `node_modules` raíz):
   ```bash
   pnpm install
   ```

3. `better-sqlite3` es un módulo nativo que requiere compilar un build
   script. Si es la primera vez que instalás, pnpm puede pedir aprobación:
   ```bash
   pnpm approve-builds
   ```
   Seleccioná `better-sqlite3` y confirmá. Si preferís hacerlo sin
   interacción, el proyecto ya trae `pnpm-workspace.yaml` con:
   ```yaml
   allowBuilds:
     better-sqlite3: true
   ```
   por lo que un `pnpm install` limpio debería compilarlo automáticamente.

## Ejecución en desarrollo

Levanta el backend (con auto-reload) y el frontend (Vite dev server) en
paralelo:

```bash
pnpm dev
```

- Frontend (Vite): **http://localhost:5173** — con proxy configurado hacia
  `/api` → `http://localhost:3001`, así que podés trabajar directo contra
  esta URL mientras desarrollás.
- Backend (Express + API): **http://localhost:3001**

Para cortar la ejecución: `Ctrl+C` en la terminal donde corre `pnpm dev`.

## Build y ejecución en "producción" (uso local)

1. Generar el build del frontend (un único `server/public/index.html`
   autocontenido):
   ```bash
   pnpm build
   ```

2. Levantar el servidor, que sirve ese build y expone la API:
   ```bash
   pnpm start
   ```

3. Abrir **http://localhost:3001** en el navegador.

No hace falta ningún servidor adicional ni configuración de hosting: el
mismo proceso de Express sirve el frontend y la API.

## Primer uso

1. Al abrir la app por primera vez, se pide crear un perfil (solo nombre,
   sin password).
2. Buscá una moneda por nombre o símbolo y agregala a tu lista.
3. Marcá tus monedas favoritas (⭐) — siempre se muestran primero.
4. Reordená arrastrando (drag & drop) dentro de cada grupo (favoritas /
   otras).
5. Usá el botón **Actualizar** para refrescar precio y variación 24h
   (no hay auto-refresh).
6. **Cambiar perfil** en el header permite elegir otro usuario o crear uno
   nuevo; cada perfil ve únicamente sus propias monedas.

## Datos y persistencia

- La base de datos SQLite se crea automáticamente en `server/data/crypto-dashboard.sqlite3`
  al levantar el servidor por primera vez (tablas `users` y `user_coins`).
- Ese archivo (junto a `-wal`/`-shm`) contiene tus datos reales — no se debe
  versionar en git ni compartir si el repo se hace público.
- Para arrancar de cero (borrar todos los perfiles y preferencias):
  ```bash
  rm -rf server/data
  ```
  Se vuelve a crear vacía la próxima vez que se levante el servidor.

## API del backend

| Método | Ruta                                      | Descripción                          |
|--------|---------------------------------------------|---------------------------------------|
| GET    | `/api/users`                                | Listar perfiles                        |
| POST   | `/api/users`                                | Crear perfil (`{ name }`)              |
| GET    | `/api/users/:id/coins`                      | Monedas del usuario (orden + favoritas) |
| POST   | `/api/users/:id/coins`                      | Agregar moneda (`{ coin_id }`)         |
| DELETE | `/api/users/:id/coins/:coinId`              | Quitar moneda                          |
| PATCH  | `/api/users/:id/coins/:coinId/favorite`     | Marcar/desmarcar favorita (`{ is_favorite }`) |
| PATCH  | `/api/users/:id/coins/reorder`              | Persistir nuevo orden (`{ coin_ids }`) |

El buscador de monedas y los precios se piden **directo desde el
navegador** a la API pública de CoinGecko (`/search`, `/simple/price`); el
backend no actúa de proxy para esas llamadas.

## Documentación de especificación

El detalle de decisiones de diseño, requirements y tareas de este proyecto
vive en `openspec/changes/add-crypto-dashboard/` (proposal, design, specs
por capability y tasks). Es la referencia autoritativa sobre el "por qué"
detrás de cada decisión técnica.

## Troubleshooting

- **`ERR_PNPM_IGNORED_BUILDS` al instalar**: correr `pnpm approve-builds` y
  aprobar `better-sqlite3`, o revisar que `pnpm-workspace.yaml` tenga
  `allowBuilds.better-sqlite3: true`.
- **Precios o búsqueda no cargan**: la app depende de la API pública de
  CoinGecko; verificar conexión a internet. Si hay muchos refreshes
  seguidos, puede aparecer un rate limit temporal (mensaje de error visible
  en la UI, sin romper el resto del dashboard).
- **Puerto 3001 ocupado**: definir `PORT` antes de levantar el server, por
  ejemplo `PORT=4000 pnpm start`.
