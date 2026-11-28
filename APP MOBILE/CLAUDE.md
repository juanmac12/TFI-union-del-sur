# TFI — Unión del Sur App · CLAUDE.md

## Proyecto
Sistema de gestión integral para la **Fundación Unión del Sur** (fútbol formativo, Resistencia, Chaco).
Reemplaza planillas Excel/WhatsApp con una app móvil multiplataforma + panel web de administración.

## Equipo
| Alumno | Módulo asignado |
|--------|-----------------|
| Cantero Juan Manuel | Cuotas y Pagos + Descuento hermanos + Panel reportes |
| Valussi Agustín | Categorías y Jugadores + Seguro y Carnet de liga |
| Escobar Alabert Lucas | Asistencia + Partidos y Resultados + integración app móvil |

## Stack
| Capa | Tecnología |
|------|-----------|
| Backend | .NET 10 / ASP.NET Core Web API · Dapper + MySqlConnector (sin ORM) |
| App móvil | React Native + Expo 57 · React Navigation (native stack) |
| Web admin | HTML5 + CSS3 + JS sin framework (SPA) |
| Base de datos | MySQL 8.4 (servicio de Windows `MySQL84`, root sin contraseña; ver `instalar-mysql.ps1`) |
| Auth | JWT con roles · BCrypt para contraseñas |
| IA | API de Anthropic (modelo configurable en `appsettings.json`, por defecto `claude-haiku-5-5`) |

## Estructura
```
APP MOBILE/
├── backend/
│   ├── Controllers/   Auth, Usuarios, Categorias, Jugadores, Cuotas, Seguro, Carnet,
│   │                  Documentacion, Asistencia, Partidos, Reportes, Familia, Ia
│   ├── Services/      Acceso (permisos por rol) · CuotasService (descuento hermanos) ·
│   │                  DocumentacionService (habilitación) · FamiliaService · ClaudeService
│   ├── Data/          InitDb (tablas + seed base) · Migraciones (columnas nuevas) · SeedDemo (datos demo)
│   ├── Models/ DTOs/
│   └── appsettings.json   connection string, JWT, Anthropic
├── mobile/
│   ├── App.js             stack con todas las pantallas; ruta inicial según el rol guardado
│   └── src/
│       ├── theme.js       colores del club (violeta / negro / blanco)
│       ├── components/ui.js   Screen (header + tabs por rol), Card, Badge, Boton, Chips, Campo…
│       ├── services/api.js    cliente HTTP, sesión, servidor configurable, un service por módulo
│       ├── utils/         formato.js (fechas, pesos) · useCarga.js (carga al enfocar la pantalla)
│       └── screens/       LoginScreen · admin/ · entrenador/ · familia/
└── database/
    ├── union_del_sur.sql  base con datos de prueba (la carga instalar-mysql.ps1)
    ├── union_del_sur.dbml DER de la base real (para dbdiagram.io)
    └── init.sql           esquema documentado con FOREIGN KEY (el backend crea las tablas sin ellas)
web-admin/                 login.html · index.html · css/ · js/ (un archivo por sección)
```

## Roles y permisos (se validan en el backend, `Services/Acceso.cs`)
- **admin** — todo.
- **entrenador** — solo las categorías donde `categorias.entrenador_id` es su usuario: plantel, asistencia, partidos.
- **familia** — solo los jugadores de `usuarios.grupo_familiar_id` (viaja en el JWT como claim `gf`).

## Reglas de negocio
- **Descuento por hermanos:** 10% si el jugador comparte grupo familiar con otro jugador activo (`CuotasService`).
- **Cuota:** una por jugador y período (`UNIQUE`), con el monto de su categoría (`categorias.monto_cuota`). Vence el día 10; pasada la fecha pasa a `vencida`.
- **Habilitación para jugar:** seguro vigente **y** carnet activo (`DocumentacionService`). Un jugador no habilitado no puede figurar como goleador.
- **Alerta de vencimiento:** 15 días antes (`DocumentacionService.DiasAlerta`).
- **Edad vs categoría:** el año de nacimiento tiene que entrar en el rango de la categoría.
- **Asistencia:** un registro por jugador y día; no se puede cargar una fecha futura.

## Pantallas (Figma → archivo)
| Figma | Pantalla | Archivo |
|---|---|---|
| 00 | Login | `screens/LoginScreen.js` |
| A1 | Panel de reportes | `admin/PanelScreen.js` |
| A2 | Categorías (+ alta/edición) | `admin/CategoriasScreen.js`, `CategoriaFormScreen.js` |
| A3 | Jugadores | `admin/JugadoresScreen.js` |
| A4 | Ficha del jugador | `admin/JugadorDetalleScreen.js` |
| A5 | Alta de jugador | `admin/JugadorFormScreen.js` |
| A6 | Cuotas del período | `admin/CuotasScreen.js` |
| A7 | Registrar pago | `admin/RegistrarPagoScreen.js` |
| A8 | Seguro y carnets | `admin/DocumentacionScreen.js`, `DocumentacionFormScreen.js` |
| A9 | Recordatorio IA | `admin/RecordatorioIAScreen.js` |
| E1 | Inicio entrenador | `entrenador/EntrenadorInicioScreen.js` |
| E2 | Tomar asistencia | `entrenador/AsistenciaScreen.js` |
| E3 | Partidos (+ nuevo) | `entrenador/PartidosScreen.js`, `PartidoFormScreen.js` |
| E4 | Cargar resultado | `entrenador/ResultadoScreen.js` |
| F1 | Inicio familia | `familia/FamiliaInicioScreen.js` |
| F2 | Estado de cuenta | `familia/EstadoCuentaScreen.js` |
| F3 | Partidos y resultados | `familia/FamiliaPartidosScreen.js` |
| F4 | Asistente IA | `familia/AsistenteScreen.js` |

Diseño: https://www.figma.com/design/wesJXtRoba8kTICHIogqlS/

## API REST (resumen)
- `POST /api/auth/login` · `GET /api/auth/me`
- `GET|POST|PUT|DELETE /api/usuarios` *(admin)*
- `GET|POST|PUT|DELETE /api/categorias`
- `GET|POST|PUT|DELETE /api/jugadores` · `GET /api/jugadores/grupos`
- `GET /api/cuotas` · `POST /api/cuotas/generar` · `POST /api/cuotas/{id}/pagar` · `POST /api/cuotas/{id}/anular-pago`
- `GET|POST|PUT /api/seguros` · `GET|POST|PUT /api/carnets` · `GET /api/documentacion?filtro=`
- `GET|POST /api/asistencia` · `GET /api/asistencia/resumen` · `GET /api/asistencia/fechas`
- `GET|POST|PUT|DELETE /api/partidos` · `GET /api/partidos/{id}/plantel` · `PUT /api/partidos/{id}/resultado` · `PUT /api/partidos/{id}/suspender`
- `GET /api/reportes/dashboard|morosidad|alertas|asistencia|deportivo` *(admin)*
- `GET /api/familia/resumen` *(familia)*
- `POST /api/ia/recordatorio` *(admin)* · `POST /api/ia/chat` *(familia)*

## Cómo correr
Ver el `README.md` de la raíz. Cuentas demo: `admin@uniondelsur.com`, `lucas@uniondelsur.com`, `juan@mail.com` — todas con `Admin123!`.

## Notas de desarrollo
- `@react-native-async-storage/async-storage` se instala con `npx expo install`, no con `npm install`.
- La dirección del backend se cambia desde el Login («Servidor») y queda guardada en el teléfono.
- No se usa `@react-navigation/bottom-tabs`: la barra inferior es propia (`components/ui.js`) para no sumar dependencias.
- CORS está en AllowAnyOrigin para desarrollo; en producción hay que restringirlo.
- El JWT del panel web se guarda en `localStorage` (`jwt_token`). El panel web solo admite el rol admin.
