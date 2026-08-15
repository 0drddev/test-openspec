## Why

Un dashboard de crypto con lista fija hardcodeada no alcanza: distintas
personas quieren seguir distintas monedas, elegirlas libremente y priorizar
las que más les importan. Se necesita que cada usuario pueda buscar y
gestionar su propia lista de monedas favoritas, con orden personalizado, y
que esas preferencias persistan entre sesiones.

## What Changes

- **BREAKING**: se abandona el modelo de lista fija hardcodeada y de archivo
  único sin backend. El dashboard pasa a requerir un backend propio (Node)
  con base de datos (SQLite) corriendo localmente.
- Buscador de monedas contra el endpoint `search` de CoinGecko para agregar
  cualquier moneda a la lista personal (ya no solo BTC/ETH/SOL/USDT).
- Reordenamiento de la lista de monedas por drag & drop.
- Marcado de monedas como favoritas; las favoritas se muestran siempre
  primero en el listado, respetando el orden manual dentro de cada grupo
  (favoritas / no favoritas).
- Persistencia de las preferencias de cada usuario (lista de monedas,
  orden, favoritas) en una base de datos SQLite.
- Sistema multiusuario: cada usuario tiene su propio perfil (elegido por
  nombre, sin password) y ve únicamente sus propias monedas y su propio
  orden/favoritas.
- Se mantiene el refresh manual de precio y variación 24h vía CoinGecko
  (`simple/price`), ahora aplicado a la lista dinámica de cada usuario en
  vez de a la lista fija.

## Capabilities

### New Capabilities
- `user-profiles`: selección/creación de perfil de usuario simple (sin
  password) que identifica de quién son las preferencias guardadas.
- `crypto-search`: búsqueda de monedas en el catálogo de CoinGecko para
  agregarlas a la lista personal.
- `crypto-preferences`: persistencia en base de datos de la lista de
  monedas, su orden y su estado de favorita, por usuario.
- `crypto-dashboard`: muestra la lista dinámica y ordenada (favoritas
  primero) de monedas del usuario activo, con precio y variación 24h,
  agregadas/quitadas/reordenadas por él mismo. Reemplaza por completo el
  contenido de la versión anterior de este mismo capability (lista fija,
  sin backend), que nunca llegó a archivarse — se define de cero aquí.

### Modified Capabilities
(ninguna — `openspec/specs/` todavía no tiene ningún capability archivado;
todo lo de este change se define como capability nuevo)

## Impact

- Se agrega un backend Node local (API REST) y una base de datos SQLite
  embebida — ya no es un `dist/index.html` autosuficiente sin servidor.
- Nueva dependencia: endpoint `search` de CoinGecko (además de
  `simple/price`, ya usado).
- El frontend deja de tener una lista de monedas hardcodeada en código
  (`src/coins.js` del change anterior queda obsoleto).
- Se introduce el concepto de usuario/perfil, inexistente hasta ahora.
- Reemplaza por completo el enfoque "sin backend, sin DB, sin auth" del
  proposal original de este mismo change.
