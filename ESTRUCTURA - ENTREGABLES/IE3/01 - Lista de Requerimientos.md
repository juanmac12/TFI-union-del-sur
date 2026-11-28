# Lista de Requerimientos

**Proyecto:** App de gestión integral — Fundación Unión del Sur
**Equipo:** Cantero Juan Manuel · Valussi Agustín · Escobar Alabert Lucas
**Materia:** Trabajo Final Integrador — TUP — UTN FRRe — 2026

Estado: ✅ implementado · ⚠️ parcial · ❌ no implementado (fuera del MVP).

## 1. Roles del sistema

| Rol | Descripción | Canal |
|---|---|---|
| Administración / Secretaría | Gestiona todo el club | App móvil y panel web |
| Entrenador / DT | Trabaja sobre las categorías que tiene asignadas | App móvil |
| Familia (madre, padre o tutor) | Consulta la información de sus hijos | App móvil |

## 2. Requerimientos funcionales

### Acceso y usuarios
| ID | Requerimiento | Rol | Estado |
|---|---|---|---|
| RF01 | Iniciar sesión con correo y contraseña | Todos | ✅ |
| RF02 | Mostrar solo las secciones del rol de la cuenta | Todos | ✅ |
| RF03 | Mantener la sesión abierta y permitir cerrarla | Todos | ✅ |
| RF04 | Crear, editar y dar de baja cuentas de usuario | Admin | ✅ (panel web) |
| RF05 | Asociar una cuenta de familia a un grupo familiar | Admin | ✅ (panel web) |

### Categorías
| ID | Requerimiento | Rol | Estado |
|---|---|---|---|
| RF06 | Alta, modificación y baja de categorías con rango de años de nacimiento | Admin | ✅ |
| RF07 | Asignar un entrenador a cada categoría | Admin | ✅ |
| RF08 | Definir el monto de la cuota mensual por categoría | Admin | ✅ |
| RF09 | Impedir la baja de una categoría con jugadores activos | Admin | ✅ |

### Jugadores y hermanos
| ID | Requerimiento | Rol | Estado |
|---|---|---|---|
| RF10 | Registrar jugadores por categoría (nombre, apellido, DNI, fecha de nacimiento) | Admin | ✅ |
| RF11 | Validar que el año de nacimiento corresponda a la categoría | Admin | ✅ |
| RF12 | Impedir dos jugadores con el mismo DNI | Admin | ✅ |
| RF13 | Buscar jugadores por nombre o DNI | Admin, Entrenador | ✅ |
| RF14 | Ver la ficha del jugador: datos, familia, documentación, asistencia y cuotas | Admin | ✅ |
| RF15 | Vincular hermanos mediante un grupo familiar | Admin | ✅ |
| RF16 | Dar de baja un jugador sin perder su historial | Admin | ✅ |
| RF17 | Cargar foto y documentación adjunta del jugador | Admin | ❌ |

### Cuotas y pagos
| ID | Requerimiento | Rol | Estado |
|---|---|---|---|
| RF18 | Generar las cuotas de un período para todos los jugadores activos | Admin | ✅ |
| RF19 | Aplicar automáticamente 10% de descuento a los jugadores con hermanos | Sistema | ✅ |
| RF20 | No duplicar la cuota de un jugador en un mismo período | Sistema | ✅ |
| RF21 | Registrar el pago de una cuota indicando medio de pago e importe | Admin | ✅ |
| RF22 | Anular un pago cargado por error | Admin | ✅ |
| RF23 | Marcar como vencidas las cuotas impagas pasado el día 10 | Sistema | ✅ |
| RF24 | Consultar el estado de cuenta con el descuento aplicado | Familia | ✅ |

### Seguro y carnet de liga
| ID | Requerimiento | Rol | Estado |
|---|---|---|---|
| RF25 | Cargar y renovar la póliza de seguro de cada jugador con su vigencia | Admin | ✅ |
| RF26 | Cargar el carnet de liga: número, temporada, estado y vencimiento | Admin | ✅ |
| RF27 | Alertar los seguros y carnets que vencen en los próximos 15 días | Admin | ✅ |
| RF28 | Determinar si un jugador está habilitado para jugar (seguro vigente y carnet activo) | Sistema | ✅ |
| RF29 | Impedir registrar como goleador a un jugador no habilitado | Sistema | ✅ |
| RF30 | Consultar la vigencia del seguro y el estado del carnet de sus hijos | Familia | ✅ |

### Asistencia
| ID | Requerimiento | Rol | Estado |
|---|---|---|---|
| RF31 | Tomar asistencia de un entrenamiento por categoría y fecha | Entrenador, Admin | ✅ |
| RF32 | Corregir una asistencia ya registrada | Entrenador, Admin | ✅ |
| RF33 | Calcular el porcentaje histórico de asistencia de cada jugador | Sistema | ✅ |
| RF34 | Consultar la asistencia de sus hijos | Familia | ✅ |

### Partidos y resultados
| ID | Requerimiento | Rol | Estado |
|---|---|---|---|
| RF35 | Programar partidos de liga y amistosos por categoría | Entrenador, Admin | ✅ |
| RF36 | Cargar el resultado y los goleadores | Entrenador, Admin | ✅ |
| RF37 | Suspender un partido programado | Entrenador, Admin | ✅ |
| RF38 | Consultar fixture y resultados de las categorías de sus hijos | Familia | ✅ |

### Reportes
| ID | Requerimiento | Rol | Estado |
|---|---|---|---|
| RF39 | Panel con indicadores: jugadores, cuotas impagas, deuda, recaudación, no habilitados, asistencia | Admin | ✅ |
| RF40 | Morosidad por categoría y detalle de deudores | Admin | ✅ |
| RF41 | Asistencia por categoría, goleadores y récord deportivo | Admin | ✅ |
| RF42 | Exportar reportes a PDF o Excel | Admin | ❌ |

### Inteligencia artificial
| ID | Requerimiento | Rol | Estado |
|---|---|---|---|
| RF43 | Generar recordatorios personalizados de morosidad, seguro o carnet | Admin | ✅ |
| RF44 | Asistente conversacional que responde con los datos de la familia (cuota, próximo partido, seguro) | Familia | ✅ |
| RF45 | Funcionar sin conexión a la IA, con respuestas por reglas | Sistema | ✅ |
| RF46 | Enviar notificaciones push automáticas | Sistema | ❌ |

## 3. Requerimientos no funcionales

| ID | Requerimiento | Cómo se cumple |
|---|---|---|
| RNF01 | Seguridad de acceso | Autenticación JWT; contraseñas con hash BCrypt |
| RNF02 | Privacidad | Los permisos se validan en el servidor: una familia no puede obtener datos de otra aunque modifique la app |
| RNF03 | Privacidad en la IA | Al modelo solo se le envían los datos de la familia que consulta |
| RNF04 | Multiplataforma | React Native + Expo: Android e iOS con un único código |
| RNF05 | Usabilidad | Navegación por pestañas según el rol; identidad visual del club |
| RNF06 | Disponibilidad de la IA | Si la API externa falla, el sistema responde con plantillas |
| RNF07 | Integridad | Restricciones de unicidad (DNI, cuota por período, asistencia por día) y baja lógica |
| RNF08 | Mantenibilidad | API REST por módulos; reglas de negocio en servicios; interfaz con componentes reutilizables |

## 4. Reglas de negocio

1. **Descuento por hermanos:** 10% sobre la cuota de cada jugador que comparte grupo familiar con otro jugador activo.
2. **Cuota:** una por jugador y por mes, con el monto de su categoría. Vence el día 10.
3. **Habilitación:** un jugador puede jugar solo con seguro vigente y carnet de liga activo.
4. **Alerta de vencimiento:** 15 días antes de que venza el seguro o el carnet.
5. **Categoría:** el año de nacimiento del jugador debe estar dentro del rango de la categoría.
6. **Visibilidad:** Rol → Categoría → Jugador. El entrenador ve sus categorías y la familia ve a sus hijos.

## 5. Trazabilidad con las historias de usuario del Plan de Trabajo

| Historia | Requerimientos | Estado |
|---|---|---|
| HU1 — Registrar jugadores por categoría | RF10 a RF16 | ✅ (sin foto ni adjuntos: RF17) |
| HU2 — Consultar el estado de mi cuota | RF19, RF24 | ✅ |
| HU3 — Tomar asistencia de mi categoría | RF31 a RF33 | ✅ |
| HU4 — Alertas de seguros y carnets vencidos | RF27 a RF29 | ✅ |
