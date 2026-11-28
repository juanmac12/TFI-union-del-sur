# Informe Final del Alumno — BORRADOR

> **Borrador para completar.** Todo lo que está entre corchetes `[...]` son datos que solo el equipo
> conoce (horas reales, reuniones con la Fundación, dificultades, conclusiones personales).
> El informe se presenta **por alumno**: cada uno completa su parte. Revisar contra la plantilla
> que dé la cátedra.

## 1. Datos generales

| | |
|---|---|
| Título | App de gestión integral para la Fundación Unión del Sur |
| Carrera / Materia | TUP — Trabajo Final Integrador — UTN FRRe — 2026 |
| Docente | Ing. Carolina Ileana Vargas |
| Alumno | [Apellido y nombre — Legajo] |
| Equipo | Cantero Juan Manuel · Valussi Agustín · Escobar Alabert Lucas |
| Organización | Fundación Unión del Sur — Resistencia, Chaco |
| Tutor de la organización | [Nombre y cargo] |
| Período | [fecha de inicio] a [fecha de fin] |
| Horas | [horas reales] de 95 previstas |

## 2. Resumen

La Fundación Unión del Sur administraba sus categorías formativas con planillas, cuadernos y grupos
de WhatsApp. Se desarrolló una aplicación móvil multiplataforma, con un panel web para
Administración, que centraliza categorías, jugadores, asistencia, cuotas, seguros, carnets de liga
y partidos, con acceso diferenciado para Administración, Entrenadores y Familias.

## 3. Problema y solución

**Problema.** Sin registro centralizado de asistencia; seguimiento manual de cuotas y del descuento
por hermanos; riesgo de que un jugador participe sin seguro vigente; pérdida de seguimiento del
carnet de liga; resultados dispersos.

**Solución.** Un único sistema con tres perfiles:
- Administración gestiona el padrón, las cuotas y la documentación, y consulta reportes.
- El entrenador toma asistencia y carga partidos de sus categorías.
- La familia consulta la situación de sus hijos y dispone de un asistente con IA.

## 4. Objetivos y grado de cumplimiento

| Objetivo del Plan de Trabajo | Resultado |
|---|---|
| OE1 — Módulos de Categorías, Jugadores, Asistencia y Partidos operativos | Implementados en app y panel web. [Indicar si se validó con la Fundación y cuándo] |
| OE2 — Descuento por hermanos y control de vigencia automáticos, con alerta a 15 días | Implementados. El descuento se aplica al generar las cuotas; la alerta figura en Documentación y en el Panel |
| OE3 — Asistente de IA que responde cuota, próximo partido y vigencia del seguro | Implementado para el rol Familia. [Indicar si se probó con la API real y con usuarios] |

## 5. Tecnologías utilizadas y cambios respecto del Plan

| Capa | Planificado | Utilizado | Motivo del cambio |
|---|---|---|---|
| Backend | .NET 8 / ASP.NET Core | .NET 10 / ASP.NET Core | [versión disponible al iniciar el desarrollo] |
| Acceso a datos | Entity Framework Core | Dapper + MySqlConnector | [completar: por ejemplo, control directo del SQL] |
| App móvil | React Native + Expo | React Native + Expo 57 | — |
| Navegación | Expo Router | React Navigation | [completar] |
| Base de datos | MySQL | MySQL 8.4 LTS | — |
| Documentación de la API | Swagger | [no implementado / completar] | |
| Además | — | Panel web (HTML, CSS, JS) | Pedido en la IE2 para quienes administran el sistema |

Patrones aplicados: arquitectura en capas (controladores, servicios, datos), inyección de
dependencias, DTO para las peticiones, autenticación JWT con autorización por rol y un único cliente
HTTP en la app. [Revisar contra lo declarado en el Plan: Repository y Observer no se implementaron como tales.]

## 6. Desarrollo por etapas

| Etapa | Tareas realizadas | Horas previstas | Horas reales |
|---|---|---|---|
| 1. Relevamiento y análisis | [reuniones, requerimientos, DER, Figma] | [ ] | [ ] |
| 2. Diseño y configuración | Proyecto backend, proyecto móvil, login por rol, base de datos | [ ] | [ ] |
| 3. Módulos deportivos | Categorías, Jugadores y hermanos, Asistencia, Partidos | [ ] | [ ] |
| 4. Módulos administrativos | Cuotas y pagos, Seguro, Carnet de liga | [ ] | [ ] |
| 5. Reportes e integración | Panel, asistente de IA, integración por rol, pruebas | [ ] | [ ] |
| 6. Cierre y documentación | Manual de usuario, informe, video, infografía | [ ] | [ ] |

### Aporte individual
- **Cantero:** Cuotas y pagos, descuento por hermanos, panel de reportes. [detallar]
- **Valussi:** Categorías y jugadores, seguro y carnet de liga. [detallar]
- **Escobar:** Asistencia, partidos y resultados, integración de la app móvil. [detallar]

## 7. Gestión del proyecto

- **Metodología:** Scrum, 6 sprints. [fechas y qué se entregó en cada uno]
- **Jira:** [enlace al tablero y captura del backlog]
- **GitHub:** https://github.com/juanmac12/TFI-union-del-sur (un PR por rama, aprobado por otro integrante;
  registro de incidencias en los Issues #7 a #21). [capturas del historial de commits, de las ramas y de los Issues]
- **Diagramas de Gantt y Pert:** [adjuntar los del Plan de Trabajo, actualizados]

## 8. Pruebas

| Prueba | Resultado |
|---|---|
| Ingreso con cada rol y acceso solo a sus secciones | [ ] |
| Una familia no puede ver datos de otra | [ ] |
| Cuota de un jugador con hermanos: 10% de descuento | [ ] |
| Jugador sin seguro vigente no puede cargarse como goleador | [ ] |
| Alerta de seguro que vence en menos de 15 días | [ ] |
| Asistente: cuota, próximo partido y seguro | [ ] |
| Pruebas con usuarios de la Fundación | [fecha, quiénes, observaciones] |

## 9. Dificultades y cómo se resolvieron
[Completar con situaciones reales del equipo.]

## 10. Conocimientos aplicados y adquiridos

| Asignatura | Temas | Dónde se aplicó |
|---|---|---|
| Bases de Datos | Modelo entidad-relación, normalización, SQL | Diseño y consultas de la base |
| Programación III / Desarrollo de Software | Arquitectura en capas, API REST | Backend ASP.NET Core |
| Ingeniería y Calidad de Software | Scrum, historias de usuario | Gestión con Jira y GitHub |
| [otras] | | |

Conocimientos nuevos: [JWT, React Native, integración con una API de IA, …].

## 11. Aportes
- **A la formación profesional:** [completar por alumno]
- **A la Fundación:** [completar]
- **A la comunidad:** [completar]

## 12. Trabajo futuro
Foto y documentación adjunta del jugador, notificaciones automáticas, exportación de reportes,
pago en línea de la cuota y publicación en las tiendas de aplicaciones.

## 13. Conclusiones
[Completar por alumno.]

## 14. Bibliografía
- Pressman, R. (2010). *Ingeniería de Software: un enfoque práctico*. McGraw-Hill.
- Sommerville, I. (2011). *Ingeniería de Software* (9.ª ed.). Pearson.
- Microsoft. Documentación de ASP.NET Core. https://learn.microsoft.com/aspnet/core
- Expo. Documentación. https://docs.expo.dev
- [completar con las fuentes realmente consultadas y su fecha de consulta]

## Anexos
Lista de requerimientos · Diseño de la base de datos · Maquetación (Figma) · Manual del usuario.
