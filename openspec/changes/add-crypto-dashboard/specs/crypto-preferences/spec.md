## Purpose

Persiste en base de datos, por usuario, qué monedas tiene guardadas, en qué
orden y cuáles marcó como favoritas, para que esas preferencias sobrevivan
entre sesiones.

## ADDED Requirements

### Requirement: Persistencia de la lista de monedas por usuario
El sistema SHALL guardar en base de datos la lista de monedas de cada
usuario, de forma que persista entre sesiones y reinicios de la aplicación.

#### Scenario: Preferencias sobreviven a un reinicio
- **WHEN** el usuario agrega monedas a su lista, cierra la app y la vuelve
  a abrir más tarde
- **THEN** el sistema muestra la misma lista de monedas que tenía guardada

### Requirement: Quitar moneda de la lista personal
El sistema SHALL permitir quitar una moneda de la lista personal del
usuario, eliminando su preferencia guardada.

#### Scenario: Quitar moneda existente
- **WHEN** el usuario quita una moneda de su lista
- **THEN** el sistema deja de mostrarla en el dashboard y no la conserva en
  la base de datos para ese usuario

### Requirement: Marcar y desmarcar moneda como favorita
El sistema SHALL permitir marcar o desmarcar cualquier moneda de la lista
personal como favorita, y persistir ese estado.

#### Scenario: Marcar como favorita
- **WHEN** el usuario marca una moneda de su lista como favorita
- **THEN** el sistema guarda ese estado y la moneda pasa a mostrarse en el
  grupo de favoritas

#### Scenario: Desmarcar favorita
- **WHEN** el usuario desmarca una moneda que era favorita
- **THEN** el sistema guarda el cambio y la moneda pasa a mostrarse en el
  grupo de no favoritas

### Requirement: Favoritas siempre primero
El sistema SHALL mostrar las monedas marcadas como favoritas antes que las
no favoritas en el listado del dashboard, sin importar el orden en que
fueron agregadas.

#### Scenario: Lista con favoritas y no favoritas mezcladas
- **WHEN** el usuario tiene monedas favoritas y no favoritas en su lista
- **THEN** el sistema muestra primero todas las favoritas y después todas
  las no favoritas

### Requirement: Reordenar la lista de monedas
El sistema SHALL permitir reordenar las monedas de la lista personal
arrastrándolas (drag & drop), y persistir el nuevo orden.

#### Scenario: Reordenar por drag & drop
- **WHEN** el usuario arrastra una moneda a una nueva posición dentro de su
  grupo (favoritas o no favoritas) y la suelta
- **THEN** el sistema actualiza el orden mostrado y guarda el nuevo orden
  para que persista entre sesiones

#### Scenario: Reinicio de sesión respeta el orden guardado
- **WHEN** el usuario reordenó sus monedas y luego vuelve a abrir la app
- **THEN** el sistema muestra las monedas en el mismo orden en que quedaron
  la última vez
