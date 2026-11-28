# TFI Unión del Sur — notas locales (no se sube al repo)

Equipo: Cantero Juan Manuel · Valussi Agustín · Escobar Alabert Lucas. **Exposición: lunes 30/11/2026.**

## Contexto
- El TFI se mudó a este repo (`juanmac12/TFI-union-del-sur`) el 28/11/2026. Antes estaba en
  `AgusValussi10/TP_FACULTAD` → `4TO CUATRIMESTRE/TFI/`, que quedó desactualizado (último commit del 04/11).
- El código completo sale de la copia de trabajo `C:\Users\agusv\OneDrive\Desktop\TFI CLAUDE`
  (21 pantallas, 3 roles, IE3 redactada). Su `ESTADO-Y-PLAN.md` tiene el estado detallado.
- Acá el proyecto va en la **raíz** (`APP MOBILE/`, `web-admin/`), sin el prefijo `4TO CUATRIMESTRE/TFI/`.
  Se copia cada archivo desde `TFI CLAUDE` a la misma ruta.
- Plan de cierre (sáb 28 y dom 29/11): doc "TFI Unión del Sur — Plan de cierre"
  https://claude.ai/artifact/57X6vLDUc6fYfG6jfgZaQH (sus rutas todavía dicen `4TO CUATRIMESTRE/TFI/`).

## Estado (28/11, tarde)
- Rama local actual: `main` (al día). Única modificación local: `.gitignore` con la línea del PDF del plan (sin commitear).
- PR #1 y PR #2 mergeados en `main`.
- PR #3 `chore/mysql-local` abierto (MySQL 8.4 + `instalar-mysql.ps1` + dump + `appsettings.json` con `uds_app`).
  **Hasta que se mergee, en `main` el backend apunta a root sin contraseña y no conecta**: para probar, usar la rama `chore/mysql-local`.
- No hay Issues en el repo: los PRs no tienen `Closes #`.
- **Próximo paso:** cuando se mergee el #2 → `git switch main` + `git pull`. Después, ramas de Cantero
  y Escobar, luego `feat/tfi-familia-ia` (con `App.js`) y por último `docs/tfi-ie3`.

## Reparto de ramas
| Orden | Rama | Quién | Estado |
|---|---|---|---|
| 1 | `feat/tfi-base-roles` | Valussi | PR #1 mergeado |
| 2 | `feat/tfi-jugadores-documentacion` | Valussi | PR #2 abierto |
| 2 | `feat/tfi-cuotas-reportes` | Cantero | pendiente |
| 2 | `feat/tfi-asistencia-partidos` | Escobar | pendiente; sumar `web-admin/js/asistencia.js` |
| 3 | `feat/tfi-familia-ia` | Escobar | pendiente; sumar `web-admin/js/ia.js`; lleva `mobile/App.js` (hasta que entre, la app no abre). **Sin** `ClaudeService.cs` (ya está en `main`) |
| 4 | `docs/tfi-ie3` | los tres | pendiente: `README.md`, `iniciar-backend.ps1`, `APP MOBILE/CLAUDE.md`, `database/init.sql`, `ESTRUCTURA - ENTREGABLES/` |

Archivos por rama (desde `TFI CLAUDE`):
- **Cantero:** `CuotasController`, `ReportesController` · `screens/admin/PanelScreen`, `CuotasScreen`,
  `RegistrarPagoScreen` · `screens/familia/EstadoCuentaScreen` · `web-admin/js/cuotas.js`, `reportes.js`.
- **Escobar (asistencia-partidos):** `AsistenciaController`, `PartidosController` · `screens/entrenador/*` ·
  `screens/familia/FamiliaPartidosScreen` · `web-admin/js/partidos.js`, `asistencia.js`.
- **Escobar (familia-ia):** `FamiliaController`, `IaController`, `Services/FamiliaService.cs` ·
  `screens/familia/FamiliaInicioScreen`, `AsistenteScreen` · `screens/admin/RecordatorioIAScreen` ·
  `web-admin/js/ia.js` · `mobile/App.js`.

## Qué se hizo el 28/11
**Rama 1 (PR #1, mergeado):** 3 commits (backend, mobile, web-admin) con la fila 1 del Reparto, más archivos
de proyecto que no estaban en ninguna fila (`.csproj`, `.http`, `Properties/`, `appsettings.Development.json`,
`backend/.gitignore`, `mobile/.gitignore`, `index.js`, `assets/`, logos). `Services/ClaudeService.cs` pasó
a esta rama porque `Program.cs` lo registra y sin él no compila.

**Rama 2 (PR #2, abierto):** 4 commits sin coautor: `chore` del `.gitignore` (ignora `CLAUDE.md` y
`CONTEXTO-TFI-equipo.md`), backend (5 controllers: Categorias, Jugadores, Seguro, Carnet, Documentacion),
mobile (7 pantallas en `screens/admin/`) y web (`categorias.js`, `jugadores.js`, `seguro.js`, `carnets.js`;
los tres últimos no estaban en ninguna fila).

En las dos: `dotnet build` sin errores. **No se levantó el backend ni se probó nada en ejecución.**

## Repo viejo (TP_FACULTAD), por si acaso
- Se aflojó el ruleset "Proteger-Main": solo PR con 1 aprobación, sin checks obligatorios.
- Se deshabilitó el workflow "CI Educar para Transformar" (era de Metodología, ya aprobada).

## Reglas
- Un PR por rama, aprobado por otro integrante. Cada uno commitea con su cuenta.
- **Commits siempre sin coautor:** nada de `Co-Authored-By` ni "Generated with Claude Code" en commits o PRs.
  El autor es solo el perfil de git de quien está trabajando (Agustín u otro integrante).
  (Los 3 commits del PR #1 ya mergeados tienen el `Co-Authored-By`: quedan así, no se reescribe `main`.)
- Antes de commitear: `dotnet build` en `APP MOBILE/backend` y `git status` para ver que no entre nada ajeno.
- Nunca subir una API key real (`"ApiKey": ""`) ni `bin/`, `obj/`, `node_modules/`.
- Levantar todo: ver `README.md` e `iniciar-backend.ps1` en `TFI CLAUDE` (van en la rama `docs/tfi-ie3`).

## Base de datos (desde el 28/11): MySQL 8.4, sin XAMPP
- Servicio de Windows `MySQL84`, inicio automático, solo escucha en `127.0.0.1:3306`.
  Config: `C:\ProgramData\MySQL\MySQL Server 8.4\my.ini` · binarios: `C:\Program Files\MySQL\MySQL Server 8.4\bin`.
- **root / `union`** (solo esta PC; no va al repo; cada integrante elige la suya).
- App: **`uds_app` / `UnionDelSur_App_2026`**, permisos solo sobre `union_del_sur` (esta sí va en `appsettings.json`).
- Datos copiados de XAMPP (MariaDB 10.11) el 28/11. Dump: `APP MOBILE/database/union_del_sur.sql`.
- `instalar-mysql.ps1` (raíz): instala/configura todo en otra PC. Va en `docs/tfi-ie3` con el dump.
- XAMPP: no iniciar su MySQL (choca en el 3306).
