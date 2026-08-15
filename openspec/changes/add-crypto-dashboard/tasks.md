## 1. Setup del proyecto

- [x] 1.1 Inicializar proyecto con `pnpm init` y estructura `client/` (frontend Vite) + `server/` (backend Express)
- [x] 1.2 Instalar dependencias del frontend: `vite`, `vite-plugin-singlefile`
- [x] 1.3 Instalar dependencias del backend: `express`, `better-sqlite3`
- [x] 1.4 Configurar scripts pnpm: `dev` (server + client en paralelo), `build` (build del client a single-file y arranque del server sirviéndolo)

## 2. Base de datos

- [x] 2.1 Crear script de inicialización de SQLite con tablas `users` y `user_coins`
- [x] 2.2 Implementar capa de acceso a datos (queries) para usuarios y monedas de usuario

## 3. Backend - perfiles de usuario

- [x] 3.1 Endpoint `GET /api/users` — listar perfiles existentes
- [x] 3.2 Endpoint `POST /api/users` — crear perfil nuevo, validando nombre único

## 4. Backend - preferencias de monedas

- [x] 4.1 Endpoint `GET /api/users/:id/coins` — lista de monedas del usuario con `position` e `is_favorite`
- [x] 4.2 Endpoint `POST /api/users/:id/coins` — agregar moneda (evitar duplicados)
- [x] 4.3 Endpoint `DELETE /api/users/:id/coins/:coinId` — quitar moneda
- [x] 4.4 Endpoint `PATCH /api/users/:id/coins/:coinId/favorite` — marcar/desmarcar favorita
- [x] 4.5 Endpoint `PATCH /api/users/:id/coins/reorder` — persistir nuevo orden completo

## 5. Frontend - selección de perfil

- [x] 5.1 Pantalla de selección/creación de perfil al abrir la app sin usuario activo guardado
- [x] 5.2 Guardar y leer el usuario activo desde `localStorage`
- [x] 5.3 Permitir cambiar de perfil activo desde el dashboard

## 6. Frontend - búsqueda y alta de monedas

- [x] 6.1 Input de búsqueda que consulta `GET https://api.coingecko.com/api/v3/search` al escribir
- [x] 6.2 Mostrar resultados de búsqueda (nombre, símbolo) con opción de agregar
- [x] 6.3 Al agregar, llamar a `POST /api/users/:id/coins` y evitar agregar duplicados
- [x] 6.4 Manejar y mostrar errores de búsqueda (red caída, rate limit)

## 7. Frontend - listado, favoritas y drag & drop

- [x] 7.1 Renderizar lista de monedas del usuario agrupada: favoritas primero, luego el resto, respetando `position`
- [x] 7.2 Botón/ícono para marcar y desmarcar favorita, llamando al endpoint correspondiente
- [x] 7.3 Implementar drag & drop nativo (HTML5) para reordenar dentro de cada grupo
- [x] 7.4 Al soltar un drag, llamar a `PATCH /api/users/:id/coins/reorder` con el nuevo orden completo
- [x] 7.5 Botón para quitar una moneda de la lista

## 8. Frontend - precios y refresh

- [x] 8.1 Al cargar el dashboard (con lista no vacía), pedir precio + variación 24h a `simple/price` para las monedas del usuario
- [x] 8.2 Botón "Actualizar" que repite la solicitud de precios
- [x] 8.3 Aplicar color verde/rojo según signo de la variación 24h
- [x] 8.4 Manejar moneda sin datos en la respuesta y errores de red, conservando el último dato válido

## 9. Build y verificación end-to-end

- [x] 9.1 Verificar `pnpm build` genera el bundle single-file del client y el server lo sirve correctamente
- [x] 9.2 Probar flujo completo: crear perfil → buscar y agregar monedas → marcar favoritas → reordenar por drag & drop → refrescar precios
- [x] 9.3 Reiniciar el server y confirmar que las preferencias (lista, orden, favoritas) persisten en SQLite
- [x] 9.4 Probar con un segundo perfil de usuario y confirmar aislamiento total de datos entre perfiles
