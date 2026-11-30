# Unión del Sur — App de gestión integral (TFI 2026)

Sistema para la **Fundación Unión del Sur** (fútbol formativo, Resistencia, Chaco): app móvil para
Administración, Entrenadores y Familias + panel web para Administración.

**Equipo:** Cantero Juan Manuel · Valussi Agustín · Escobar Alabert Lucas

**Tecnicatura Universitaria en Programación · UTN FRRe**

## Documentación probatoria

Toda la documentación que se anexa al trabajo está en esta carpeta de Google Drive:

**[Documentación probatoria del TFI (Google Drive)](https://drive.google.com/drive/folders/1tVSTF0DqAGpihIGUlkMkGu7RZciq0eoY)**

| Documento | Contenido |
|---|---|
| Plan de Trabajo TFI | plan presentado al inicio |
| Documentación Técnica | requerimientos, diseño de la base de datos y maquetación |
| Manual de Usuario | uso de la app según el rol |
| Infografía TFI | resumen visual del proyecto |
| DER y Arquitectura de la Aplicación | imágenes de los diagramas |
| Video TFI | presentación del proyecto |
| Informes - Convenio | informe final de cada alumno, informe del tutor y convenio marco |
| Link YouTube - Figma - GitHub | enlaces al video, la maquetación y este repositorio |

> El estado del trabajo, el reparto de ramas y las reglas del equipo están en [CLAUDE.md](CLAUDE.md).

## Estructura

```
APP MOBILE/
  backend/     API REST · ASP.NET Core (.NET 10) + Dapper + MySQL + JWT
  mobile/      App · React Native + Expo 58 (21 pantallas, 3 roles)
  database/    union_del_sur.sql (base con datos de prueba) · union_del_sur.dbml (DER)
               init.sql (esquema documentado, con las claves foráneas)
web-admin/     Panel web de Administración · HTML + CSS + JS
instalar-mysql.ps1   Instala MySQL 8.4 y carga la base (una vez por PC)
iniciar-app.bat      Levanta todo con doble clic
```

## Funcionalidades

| Módulo | App móvil | Panel web |
|---|---|---|
| Panel de reportes | Administración | sí |
| Categorías, jugadores y hermanos | Administración · Entrenador (su plantel) | sí |
| Cuotas y pagos, con descuento por hermanos | Administración · Familia (estado de cuenta) | sí, con comprobante imprimible en PDF |
| Seguro, carnet de liga y habilitación del jugador | Administración · Familia (consulta) | seguros y carnets |
| Asistencia | Entrenador · Familia (consulta) | sí |
| Partidos y resultados | Entrenador · Familia | sí |
| Recordatorio IA | Administración | sí |
| Asistente IA | Familia | no |
| Usuarios y roles | no | sí |

## Qué hace falta instalar

| Herramienta | Para qué | Cómo |
|---|---|---|
| .NET SDK 10 | correr el backend | https://dotnet.microsoft.com/download |
| MySQL 8.4 | base de datos | lo instala `instalar-mysql.ps1` (ver abajo) |
| MySQL Workbench (opcional) | ver la base | `winget install Oracle.MySQLWorkbench` |
| Node.js LTS | correr la app con Expo | https://nodejs.org |
| Expo Go (en el teléfono) | abrir la app | Play Store / App Store |

> **No** instalar "MySQL Server" desde el *MySQL Installer* ni usar el MySQL de XAMPP: los dos usan el
> puerto 3306 y chocan con el servicio que crea el script.

## Base de datos (una sola vez por PC)

Clic derecho en **`instalar-mysql.ps1`** → *Ejecutar con PowerShell* → aceptar el permiso de administrador.
El script:
1. instala MySQL 8.4 LTS con `winget` si no está;
2. si el MySQL de XAMPP está ocupando el puerto 3306, lo apaga;
3. crea el servicio de Windows **`MySQL84`** con inicio automático (arranca solo con la PC) que solo
   acepta conexiones de la misma PC (`127.0.0.1`);
4. deja el usuario **`root` sin contraseña** (lo usan el backend y Workbench);
5. crea la base `union_del_sur` y carga los datos de `APP MOBILE/database/union_del_sur.sql`.

**MySQL Workbench:** nueva conexión con Hostname `127.0.0.1`, Port `3306`, Username `root`, sin contraseña
(método de autenticación: `password`).

**DER:** pegar `APP MOBILE/database/union_del_sur.dbml` en https://dbdiagram.io/d.

## Cómo correr todo

**Atajo:** doble clic en **`iniciar-app.bat`**. Verifica que MySQL esté corriendo, abre Workbench, levanta
el backend en otra ventana (no cerrarla mientras se usa la app) y, cuando responde, abre el panel web.
Los pasos manuales son estos:

### 1. Base de datos
Nada: el servicio `MySQL84` ya está corriendo. Para comprobarlo: `Get-Service MySQL84` → `Running`.

### 2. Backend
```bash
cd "APP MOBILE/backend"
dotnet run --launch-profile http
```
Queda escuchando en `http://0.0.0.0:5089`. Para comprobarlo: abrir `http://localhost:5089/api/categorias`
en el navegador → tiene que responder **401** (pide login).
Al arrancar, el backend crea las tablas que falten y carga datos de demostración en las que estén vacías.

### 3. Panel web (Administración)
Abrir `web-admin/login.html` en el navegador, con el backend corriendo.

### 4. App móvil
```bash
cd "APP MOBILE/mobile"
npm install
npx expo start --clear
```
Escanear el QR con **Expo Go**. El teléfono y la PC tienen que estar en la **misma red WiFi**.

En la pantalla de Login tocar **«Servidor»** y poner la IP de la PC, por ejemplo `http://192.168.0.118:5089`
(se ve con `ipconfig` → "Dirección IPv4"). Se guarda en el teléfono; no hay que tocar el código.
Si no conecta: revisar que el Firewall de Windows permita el puerto 5089.

**Sin teléfono:** con Expo corriendo, tocar `w` abre la app en el navegador. En ese caso el servidor es
`http://localhost:5089`. En el navegador no aparecen los diálogos de confirmación (generar cuotas,
registrar pago, dar de baja), así que esas acciones hay que probarlas en el teléfono.

## Cuentas de demostración

Todas con la contraseña **`Admin123!`** (los botones «Acceso rápido» del Login las cargan solas).

| Rol | Email | Qué ve |
|---|---|---|
| Administración | `admin@uniondelsur.com` | Todo: panel, jugadores, cuotas, documentación, recordatorio IA |
| Entrenador | `lucas@uniondelsur.com` | Sus categorías: asistencia, plantel, partidos y resultados |
| Entrenador | `carlos@uniondelsur.com` | Las otras categorías |
| Familia | `juan@mail.com` | Sus hijos (2 hermanos → 10% de descuento): cuenta, partidos, asistente |
| Familia | `laura@mail.com` | Otra familia con hermanos |

Los datos demo incluyen: 6 categorías, 30 jugadores, cuotas del mes pasado y del actual (pagas, pendientes y
vencidas), seguros vigentes / por vencer / vencidos / faltantes, carnets activos / en trámite / vencidos,
partidos jugados con goleadores y programados, y 6 entrenamientos con asistencia.

> Para volver a los datos originales: en Workbench ejecutar `DROP DATABASE union_del_sur;` y volver a
> correr `instalar-mysql.ps1` (recarga el `.sql`).

## Inteligencia artificial

Dos usos, los dos con la API de Anthropic (Claude):

- **Recordatorio IA (Administración):** redacta el mensaje para las familias con los datos reales de cada jugador.
- **Asistente (Familia):** chat que responde con los datos de esa familia y de ninguna otra.

Para activarla, poner la API key en `APP MOBILE/backend/appsettings.json` → `"Anthropic": { "ApiKey": "sk-ant-..." }`.
**Sin API key todo funciona igual**: el recordatorio usa una plantilla y el asistente responde por reglas las
consultas frecuentes (cuota, próximo partido, seguro, asistencia). La app indica cuándo la respuesta no vino de la IA.

> No subir la API key al repositorio.

## Identidad visual

Colores tomados del escudo del club: violeta `#4F2D7F`, negro `#141414` y blanco. Están centralizados en
`APP MOBILE/mobile/src/theme.js` (app) y en las variables `:root` de `web-admin/css/styles.css` (web).
