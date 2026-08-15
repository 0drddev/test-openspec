## Purpose

Permite encontrar cualquier moneda del catálogo de CoinGecko por nombre o
símbolo para agregarla a la lista personal del usuario, en vez de estar
limitado a una lista fija.

## ADDED Requirements

### Requirement: Búsqueda de monedas por texto
El sistema SHALL permitir buscar monedas escribiendo texto (nombre o
símbolo) y mostrar como resultado las monedas del catálogo de CoinGecko que
coinciden.

#### Scenario: Búsqueda con resultados
- **WHEN** el usuario escribe un texto de búsqueda que coincide con
  monedas existentes en CoinGecko
- **THEN** el sistema muestra una lista de monedas candidatas (nombre,
  símbolo) para elegir

#### Scenario: Búsqueda sin resultados
- **WHEN** el usuario escribe un texto de búsqueda que no coincide con
  ninguna moneda
- **THEN** el sistema muestra un estado vacío indicando que no se
  encontraron resultados

### Requirement: Agregar moneda encontrada a la lista personal
El sistema SHALL permitir agregar cualquier moneda de los resultados de
búsqueda a la lista de monedas del usuario activo.

#### Scenario: Agregar moneda nueva
- **WHEN** el usuario selecciona una moneda de los resultados de búsqueda
  que no está en su lista
- **THEN** el sistema la agrega a la lista personal del usuario y queda
  visible en el dashboard

#### Scenario: Intentar agregar moneda ya agregada
- **WHEN** el usuario intenta agregar una moneda que ya está en su lista
  personal
- **THEN** el sistema no crea una entrada duplicada y muestra un aviso de
  que la moneda ya fue agregada

### Requirement: Manejo de error de búsqueda
El sistema SHALL mostrar un mensaje de error visible si la búsqueda contra
CoinGecko falla (por ejemplo, sin conexión o rate limit).

#### Scenario: Falla de red durante la búsqueda
- **WHEN** el usuario realiza una búsqueda y la solicitud a CoinGecko falla
- **THEN** el sistema muestra un mensaje de error y no rompe el resto del
  dashboard
