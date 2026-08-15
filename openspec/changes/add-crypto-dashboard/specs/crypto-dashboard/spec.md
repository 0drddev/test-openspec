## Purpose

El dashboard muestra, para el usuario activo, el precio y la variación 24h
de las monedas que él mismo agregó a su lista personal, ordenadas según sus
preferencias (favoritas primero).

## ADDED Requirements

### Requirement: Mostrar precio y variación 24h de la lista personal del usuario
El sistema SHALL mostrar, para cada moneda de la lista personal del usuario
activo, su precio actual en USD y su variación porcentual de las últimas 24
horas, obtenidos de la API pública de CoinGecko.

#### Scenario: Carga del dashboard con monedas guardadas
- **WHEN** el usuario activo tiene monedas en su lista personal y abre el
  dashboard
- **THEN** el sistema solicita a CoinGecko el precio y variación 24h de
  esas monedas y las muestra

#### Scenario: Lista personal vacía
- **WHEN** el usuario activo no tiene ninguna moneda agregada
- **THEN** el sistema muestra un estado vacío invitando a buscar y agregar
  monedas, sin intentar pedir precios a CoinGecko

#### Scenario: Respuesta de CoinGecko sin datos para una moneda
- **WHEN** la respuesta de CoinGecko no incluye datos para alguna moneda de
  la lista del usuario
- **THEN** el sistema muestra esa moneda con un estado "sin datos" en lugar
  de un precio, sin romper la visualización de las demás monedas

### Requirement: Refresh manual de los datos
El sistema SHALL proveer un botón "Actualizar" que, al presionarse, vuelve a
solicitar a CoinGecko el precio y variación 24h de la lista personal actual
del usuario. El sistema NO SHALL refrescar los datos automáticamente sin
interacción del usuario.

#### Scenario: Usuario actualiza manualmente
- **WHEN** el usuario presiona el botón "Actualizar"
- **THEN** el sistema vuelve a solicitar los datos a CoinGecko para su
  lista personal actual y reemplaza los valores mostrados por los nuevos

### Requirement: Indicación visual del signo de la variación 24h
El sistema SHALL distinguir visualmente mediante color si la variación 24h de
cada moneda es positiva (verde) o negativa (rojo).

#### Scenario: Variación positiva
- **WHEN** la variación 24h de una moneda es mayor a 0
- **THEN** el valor de variación se muestra en color verde

#### Scenario: Variación negativa
- **WHEN** la variación 24h de una moneda es menor a 0
- **THEN** el valor de variación se muestra en color rojo

### Requirement: Manejo de errores de red o API
El sistema SHALL mostrar un mensaje de error visible al usuario cuando la
solicitud de precios a CoinGecko falla (por ejemplo, sin conexión o rate
limit excedido), sin dejar la interfaz en un estado inconsistente o vacío
sin explicación.

#### Scenario: Falla de red al actualizar
- **WHEN** el usuario presiona "Actualizar" y la solicitud a CoinGecko falla
- **THEN** el sistema muestra un mensaje de error y conserva los últimos
  datos válidos mostrados en pantalla
