# Instala y deja corriendo MySQL 8.4 como servicio de Windows (arranca solo con la PC)
# y carga la base union_del_sur desde "APP MOBILE/database/union_del_sur.sql".
#
# Uso (una sola vez por PC): clic derecho -> "Ejecutar con PowerShell" y aceptar el permiso de administrador.
#
# Queda así (igual en las PCs de los tres):
#   - Servicio de Windows "MySQL84", inicio automático, puerto 3306, solo acepta conexiones de la misma PC.
#   - Usuario root SIN contraseña (es lo que usan el backend y MySQL Workbench).
#   - Base union_del_sur con los datos de prueba.
#
# No hace falta instalar MySQL Server desde el "MySQL Installer": este script ya lo instala.
# Para ver la base, instalar solo MySQL Workbench.

$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path

# --- Reabrir como administrador si hace falta ---
$esAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
    [Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $esAdmin) {
    Start-Process powershell -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$($MyInvocation.MyCommand.Path)`""
    exit
}

$log = Join-Path $env:TEMP 'instalar-mysql.log'
Start-Transcript -Path $log -Force | Out-Null

function Paso($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
function Fin($ok) {
    Stop-Transcript | Out-Null
    Write-Host ''
    Read-Host 'Presioná Enter para cerrar'
    if ($ok) { exit 0 } else { exit 1 }
}

try {
    $servicio = 'MySQL84'
    $base     = 'C:\Program Files\MySQL\MySQL Server 8.4'
    $datosDir = 'C:\ProgramData\MySQL\MySQL Server 8.4'
    $ini      = Join-Path $datosDir 'my.ini'
    $dump     = Join-Path $raiz 'APP MOBILE\database\union_del_sur.sql'
    $mysqld   = Join-Path $base 'bin\mysqld.exe'
    $mysql    = Join-Path $base 'bin\mysql.exe'

    # 1. Instalar MySQL 8.4
    if (-not (Test-Path $mysqld)) {
        Paso 'Instalando MySQL 8.4 (puede tardar unos minutos)...'
        winget install --id Oracle.MySQL -e --version 8.4.9 --silent --accept-package-agreements --accept-source-agreements
        if (-not (Test-Path $mysqld)) { throw "No se encontró $mysqld después de instalar." }
    } else { Paso 'MySQL 8.4 ya está instalado.' }

    $svc = Get-Service $servicio -ErrorAction SilentlyContinue
    if ($svc) {
        Paso "El servicio $servicio ya existe."
        if ($svc.Status -ne 'Running') { Start-Service $servicio }
    } else {
        # 2. Liberar el puerto 3306
        $escucha = Get-NetTCPConnection -LocalPort 3306 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($escucha) {
            $proc = Get-Process -Id $escucha.OwningProcess
            if ($proc.Path -like '*xampp*') {
                Paso 'Apagando el MySQL de XAMPP (puerto 3306)...'
                try { & (Join-Path (Split-Path $proc.Path) 'mysqladmin.exe') -u root shutdown 2>$null } catch {}
                Start-Sleep -Seconds 3
                if (-not $proc.HasExited) { Stop-Process -Id $proc.Id -Force }
                Write-Host 'Listo. No lo vuelvas a iniciar desde el panel de XAMPP.'
            } else {
                throw "El puerto 3306 lo está usando '$($proc.Name)' ($($proc.Path)). Detenelo y volvé a correr el script."
            }
        }

        # 3. Configuración + servicio
        Paso 'Configurando MySQL...'
        New-Item -ItemType Directory -Force $datosDir | Out-Null
        $baseIni  = $base.Replace('\', '/')
        $datosIni = (Join-Path $datosDir 'Data').Replace('\', '/')
        @"
[mysqld]
basedir="$baseIni"
datadir="$datosIni"
port=3306
bind-address=127.0.0.1
character-set-server=utf8mb4
collation-server=utf8mb4_unicode_ci
default-time-zone='-03:00'

[client]
port=3306
default-character-set=utf8mb4
"@ | Set-Content -Path $ini -Encoding Ascii

        if (-not (Test-Path (Join-Path $datosDir 'Data'))) {
            # --initialize-insecure = root sin contraseña
            & $mysqld --defaults-file="$ini" --initialize-insecure --console
            if ($LASTEXITCODE -ne 0) { throw 'Falló la inicialización de MySQL.' }
        }
        & $mysqld --install $servicio --defaults-file="$ini"
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo registrar el servicio.' }
        Set-Service $servicio -StartupType Automatic
        Start-Service $servicio
        Start-Sleep -Seconds 3
        Write-Host "Servicio $servicio iniciado (arranca solo con Windows)."
    }

    # 4. Base + datos
    Paso 'Creando la base union_del_sur...'
    & $mysql -u root -h 127.0.0.1 -e "CREATE DATABASE IF NOT EXISTS union_del_sur CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear la base (¿root tiene contraseña?).' }

    if (Test-Path $dump) {
        Paso 'Importando datos...'
        cmd /c "`"$mysql`" -u root -h 127.0.0.1 --default-character-set=utf8mb4 union_del_sur < `"$dump`""
        if ($LASTEXITCODE -ne 0) { throw 'Falló la importación del .sql.' }
        & $mysql -u root -h 127.0.0.1 -e "SELECT COUNT(*) AS jugadores FROM union_del_sur.jugadores;"
    } else {
        Write-Host "No está $dump. La base queda vacía y el backend la completa al arrancar." -ForegroundColor Yellow
    }

    Paso 'Todo listo.'
    Write-Host "MySQL 8.4 corriendo como servicio '$servicio' en 127.0.0.1:3306, usuario root sin contraseña." -ForegroundColor Green
    Fin $true
} catch {
    Write-Host "`nERROR: $_" -ForegroundColor Red
    Write-Host "Detalle guardado en $log"
    Fin $false
}
