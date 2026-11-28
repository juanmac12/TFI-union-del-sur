# TFI Unión del Sur — contexto del equipo

Equipo: Cantero Juan Manuel · Valussi Agustín · Escobar Alabert Lucas. **Exposición: lunes 30/11/2026.**

Este archivo está en el repo para que los tres (y Claude Code, que lo lee al abrir el proyecto) vean
cómo venimos trabajando. Actualizarlo cuando cambie algo importante.

## Contexto
- El TFI se mudó a este repo (`juanmac12/TFI-union-del-sur`) el 28/11/2026. Antes estaba en
  `AgusValussi10/TP_FACULTAD` → `4TO CUATRIMESTRE/TFI/`, que quedó desactualizado (último commit del 04/11).
- El código completo sale de la copia de trabajo de Agustín (`C:\Users\agusv\OneDrive\Desktop\TFI CLAUDE`:
  21 pantallas, 3 roles, IE3 redactada). Su `ESTADO-Y-PLAN.md` tiene el estado detallado.
- Acá el proyecto va en la **raíz** (`APP MOBILE/`, `web-admin/`), sin el prefijo `4TO CUATRIMESTRE/TFI/`.
  Se copia cada archivo desde `TFI CLAUDE` a la misma ruta.
- Plan de cierre (sáb 28 y dom 29/11): doc "TFI Unión del Sur — Plan de cierre"
  https://claude.ai/artifact/57X6vLDUc6fYfG6jfgZaQH (sus rutas todavía dicen `4TO CUATRIMESTRE/TFI/`).
- Plan de trabajo original (PDF, no se sube): MySQL, .NET, React Native + Expo, JWT, IA para familias.
  Diferencias con el código real que conviene saber explicar: usamos **Dapper** (SQL a mano) y las tablas
  las crea `InitDb.cs`, no EF Core con migraciones; el backend es **.NET 10**, no .NET 8.

## Estado (28/11, tarde)
- PR #1, #2, #3 (MySQL 8.4) y #4 (asistencia y partidos, Escobar) mergeados en `main`.
- PR #6 `chore/iniciar-app-y-der` abierto: `iniciar-app.bat`, arreglo del panel web, DER en DBML. Son commits
  que se subieron a `chore/mysql-local` después de que se mergeó el #3 y quedaron afuera.
- PR #5 `docs/tfi-ie3` abierto: README, IE3, `APP MOBILE/CLAUDE.md`, `init.sql`.
- No hay Issues en el repo: los PRs no tienen `Closes #`.
- **Próximo paso:** aprobar #5 y #6; rama de Cantero (`feat/tfi-cuotas-reportes`) y luego `feat/tfi-familia-ia` (con `App.js`).

## Reparto de ramas
| Orden | Rama | Quién | Estado |
|---|---|---|---|
| 1 | `feat/tfi-base-roles` | Valussi | PR #1 mergeado |
| 2 | `feat/tfi-jugadores-documentacion` | Valussi | PR #2 mergeado |
| – | `chore/mysql-local` | Valussi | PR #3 mergeado |
| – | `chore/iniciar-app-y-der` | Valussi | PR #6 abierto |
| 2 | `feat/tfi-cuotas-reportes` | Cantero | pendiente |
| 2 | `feat/tfi-asistencia-partidos` | Escobar | PR #4 mergeado |
| 3 | `feat/tfi-familia-ia` | Escobar | pendiente; sumar `web-admin/js/ia.js`; lleva `mobile/App.js` (hasta que entre, la app no abre). **Sin** `ClaudeService.cs` (ya está en `main`) |
| 4 | `docs/tfi-ie3` | Valussi (completan los tres) | PR #5 abierto: `README.md`, `APP MOBILE/CLAUDE.md`, `database/init.sql`, `ESTRUCTURA - ENTREGABLES/IE3/`. Sin IE1/IE2 (DNI, firmas) ni `iniciar-backend.ps1` (reemplazado por `iniciar-app.bat`) |

Archivos por rama (desde `TFI CLAUDE`):
- **Cantero:** `CuotasController`, `ReportesController` · `screens/admin/PanelScreen`, `CuotasScreen`,
  `RegistrarPagoScreen` · `screens/familia/EstadoCuentaScreen` · `web-admin/js/cuotas.js`, `reportes.js`.
- **Escobar (asistencia-partidos):** `AsistenciaController`, `PartidosController` · `screens/entrenador/*` ·
  `screens/familia/FamiliaPartidosScreen` · `web-admin/js/partidos.js`, `asistencia.js`.
- **Escobar (familia-ia):** `FamiliaController`, `IaController`, `Services/FamiliaService.cs` ·
  `screens/familia/FamiliaInicioScreen`, `AsistenteScreen` · `screens/admin/RecordatorioIAScreen` ·
  `web-admin/js/ia.js` · `mobile/App.js`.

## Qué se hizo el 28/11
**Rama 1 (PR #1):** 3 commits (backend, mobile, web-admin) con la fila 1 del Reparto, más archivos de proyecto
que no estaban en ninguna fila (`.csproj`, `.http`, `Properties/`, `appsettings.Development.json`,
`backend/.gitignore`, `mobile/.gitignore`, `index.js`, `assets/`, logos). `Services/ClaudeService.cs` pasó
a esta rama porque `Program.cs` lo registra y sin él no compila.

**Rama 2 (PR #2):** backend (5 controllers: Categorias, Jugadores, Seguro, Carnet, Documentacion),
mobile (7 pantallas en `screens/admin/`) y web (`categorias.js`, `jugadores.js`, `seguro.js`, `carnets.js`).

**MySQL (PR #3):** se dejó XAMPP y se pasó a MySQL 8.4 como servicio de Windows. Backend probado contra
MySQL: login de admin OK, `/api/jugadores` (30) y `/api/categorias` (6) responden.

## Base de datos: MySQL 8.4, sin XAMPP (igual en las tres PCs)
- Servicio de Windows **`MySQL84`**, inicio automático: arranca solo al prender la PC, no hay que abrir nada.
  Puerto `3306`, solo acepta conexiones de la misma PC (`127.0.0.1`).
- Usuario **`root` sin contraseña**. Lo usan el backend (`appsettings.json`) y MySQL Workbench.
- Base `union_del_sur`. Datos de prueba en `APP MOBILE/database/union_del_sur.sql`
  (copiados de XAMPP el 28/11: 5 usuarios, 6 categorías, 30 jugadores, cuotas, pagos, seguros, carnets,
  asistencias, partidos).
- **Instalar en otra PC (una sola vez):** clic derecho en `instalar-mysql.ps1` → *Ejecutar con PowerShell* →
  aceptar el permiso de administrador. Instala MySQL 8.4, crea el servicio y carga los datos.
- **MySQL Workbench:** instalar **solo Workbench** (`winget install Oracle.MySQLWorkbench`).
  **No** instalar "MySQL Server" desde el *MySQL Installer*: mete otro servidor que choca en el puerto 3306.
  (Pasó en la PC de Agustín el 28/11: el Installer creó el servicio `MySQL80`, apagó `MySQL84` y le puso
  contraseña a root. Se arregló dejando `MySQL80` detenido y en Manual, y `MySQL84` en Automático.)
  Conexión: Hostname `127.0.0.1`, Port `3306`, Username `root`, sin contraseña, Factor 1 = `password`.
  Workbench 26 no dibuja diagramas: sirve para mostrar tablas y datos.
- **DER para la exposición:** pegar `APP MOBILE/database/union_del_sur.dbml` en https://dbdiagram.io/d
  (12 tablas reales, sacadas de MySQL). El PDF de maquetación es el diseño de la IE2 (20 tablas): no coincide con
  la base implementada; las diferencias están en la IE3 (`02 - Diseño de la Base de Datos.md`).
  Las relaciones son lógicas: en MySQL no hay `FOREIGN KEY` declaradas (las controla la API).
- XAMPP: no iniciar su MySQL (usa el mismo puerto).
- Rehacer la base desde cero: en Workbench `DROP DATABASE union_del_sur;` y volver a correr `instalar-mysql.ps1`.

## Cómo levantar la app (cada vez)
**Doble clic en `iniciar-app.bat`** (raíz): verifica MySQL, abre Workbench, levanta el backend en otra ventana
(no cerrarla mientras se usa la app) y, cuando responde, abre el panel web. A mano son estos pasos:
1. **Base:** nada, ya está corriendo (`Get-Service MySQL84` → `Running`).
2. **Backend:** `cd "APP MOBILE/backend"` → `dotnet run --launch-profile http`.
   Listo cuando dice `Now listening on: http://0.0.0.0:5089`. `http://localhost:5089/api/categorias` → 401 = anda.
3. **Panel web:** abrir `web-admin/login.html` en el navegador.
4. **App celular:** `cd "APP MOBILE/mobile"` → `npm install` (la primera vez) → `npx expo start --clear`,
   QR con Expo Go (mismo WiFi), en el Login tocar «Servidor» → `http://<IP de la PC>:5089`.
   Hasta que entre `feat/tfi-familia-ia` falta `App.js` y la app no abre.
- Cuentas demo (contraseña `Admin123!`): `admin@uniondelsur.com`, `lucas@uniondelsur.com`,
  `carlos@uniondelsur.com` (entrenadores), `juan@mail.com`, `laura@mail.com` (familias).

## Reglas
- Un PR por rama, aprobado por otro integrante. Cada uno commitea con su cuenta.
- **Commits siempre sin coautor:** nada de `Co-Authored-By` ni "Generated with Claude Code" en commits o PRs.
  El autor es solo el perfil de git de quien está trabajando.
  (Los 3 commits del PR #1 tienen el `Co-Authored-By`: quedan así, no se reescribe `main`.)
- Antes de commitear: `dotnet build` en `APP MOBILE/backend` y `git status` para ver que no entre nada ajeno.
- Nunca subir una API key real (`"ApiKey": ""`) ni `bin/`, `obj/`, `node_modules/`.

## Repo viejo (TP_FACULTAD), por si acaso
- Se aflojó el ruleset "Proteger-Main": solo PR con 1 aprobación, sin checks obligatorios.
- Se deshabilitó el workflow "CI Educar para Transformar" (era de Metodología, ya aprobada).
