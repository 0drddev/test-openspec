## Purpose

Permite que distintas personas que usan el mismo dashboard tengan sus
propias preferencias de monedas, identificándose con un perfil simple sin
password.

## ADDED Requirements

### Requirement: Selección de perfil existente
El sistema SHALL permitir elegir, entre los perfiles ya creados, cuál es el
usuario activo antes de mostrar el dashboard.

#### Scenario: Hay perfiles existentes
- **WHEN** el usuario abre la app y no tiene un perfil activo recordado
- **THEN** el sistema muestra la lista de perfiles existentes para elegir
  uno como usuario activo

### Requirement: Creación de perfil nuevo
El sistema SHALL permitir crear un perfil nuevo indicando únicamente un
nombre, sin requerir password ni otro dato adicional.

#### Scenario: Crear perfil por primera vez
- **WHEN** el usuario ingresa un nombre nuevo y confirma la creación de
  perfil
- **THEN** el sistema crea el perfil y lo establece como usuario activo,
  con una lista de monedas vacía

#### Scenario: Nombre de perfil ya usado
- **WHEN** el usuario intenta crear un perfil con un nombre que ya existe
- **THEN** el sistema rechaza la creación y muestra un mensaje indicando
  que el nombre ya está en uso

### Requirement: Persistencia del perfil activo entre sesiones
El sistema SHALL recordar cuál es el usuario activo entre visitas, de forma
que no sea necesario volver a elegir perfil cada vez que se abre la app en
el mismo navegador.

#### Scenario: Reapertura de la app
- **WHEN** el usuario vuelve a abrir la app en el mismo navegador tras
  haber elegido un perfil anteriormente
- **THEN** el sistema muestra directamente el dashboard de ese usuario, sin
  pedir elegir perfil de nuevo

### Requirement: Aislamiento de datos por usuario
El sistema SHALL mostrar y modificar únicamente las monedas guardadas del
usuario activo, sin exponer ni mezclar datos de otros perfiles.

#### Scenario: Cambio de perfil activo
- **WHEN** el usuario cambia el perfil activo a otro ya existente
- **THEN** el sistema muestra la lista de monedas guardada de ese otro
  usuario, no la del usuario anterior
