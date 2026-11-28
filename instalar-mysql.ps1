# Instala y deja corriendo MySQL 8.4 como servicio de Windows (arranca solo con la PC)
# y carga la base union_del_sur desde "APP MOBILE/database/union_del_sur.sql".
#
# Uso (una sola vez por PC): clic derecho -> "Ejecutar con PowerShell".
# Pide permisos de administrador y la contraseña que quieras para root.
#
# Qué hace:
#   1. Instala MySQL 8.4 LTS con winget (si no está instalado).
#   2. Si el MySQL de XAMPP está ocupando el puerto 3306, lo apaga.
#   3. Crea el servicio "MySQL84" (inicio automático, solo escucha en 127.0.0.1).
#   4. Pone contraseña a root, crea el usuario de la app (uds_app) y la base union_del_sur.
#   5. Importa los datos del .sql.
param([switch]$SoloImportar)

$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path

# --- Reabrir como administrador si hace falta ---
$esAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
    [Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $esAdmin) {
    $args2 = "-NoProfile -ExecutionPolicy Bypass -File `"$($MyInvocation.MyCommand.Path)`""
    if ($SoloImportar) { $args2 += ' -SoloImportar' }
    Start-Process powershell -Verb RunAs -ArgumentList $args2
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
    $servicio  = 'MySQL84'
    $base      = 'C:\Program Files\MySQL\MySQL Server 8.4'
    $datosDir  = 'C:\ProgramData\MySQL\MySQL Server 8.4'
    $ini       = Join-Path $datosDir 'my.ini'
    $dump      = Join-Path $raiz 'APP MOBILE\database\union_del_sur.sql'
    $appUser   = 'uds_app'
    $appPass   = 'UnionDelSur_App_2026'   # solo local: MySQL no acepta conexiones de afuera
    $mysqld    = Join-Path $base 'bin\mysqld.exe'
    $mysql     = Join-Path $base 'bin\mysql.exe'

    # 1. Instalar MySQL
    if (-not (Test-Path $mysqld)) {
        Paso 'Instalando MySQL 8.4 (puede tardar unos minutos)...'
        winget install --id Oracle.MySQL -e --silent --accept-package-agreements --accept-source-agreements
        if (-not (Test-Path $mysqld)) { throw "No se encontró $mysqld después de instalar." }
    } else { Paso 'MySQL 8.4 ya está instalado.' }

    $svc = Get-Service $servicio -ErrorAction SilentlyContinue

    if (-not $SoloImportar -and -not $svc) {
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
                throw "El puerto 3306 lo está usando '$($proc.Name)' ($($proc.Path)). Cerralo y volvé a correr el script."
            }
        }

        # 3. Directorio de datos + servicio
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
            & $mysqld --defaults-file="$ini" --initialize-insecure --console
            if ($LASTEXITCODE -ne 0) { throw 'Falló la inicialización de MySQL.' }
        }
        & $mysqld --install $servicio --defaults-file="$ini"
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo registrar el servicio.' }
        Set-Service $servicio -StartupType Automatic
        Start-Service $servicio
        Write-Host "Servicio $servicio iniciado (arranca solo con Windows)."

        # 4. Contraseña de root
        Paso 'Contraseña para el usuario root de MySQL'
        do {
            $p1 = Read-Host 'Elegí la contraseña de root' -AsSecureString
            $p2 = Read-Host 'Repetila' -AsSecureString
            $t1 = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($p1))
            $t2 = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($p2))
            if ($t1 -ne $t2 -or $t1.Length -lt 4) { Write-Host 'No coinciden o es muy corta. Probá de nuevo.' -ForegroundColor Yellow }
        } while ($t1 -ne $t2 -or $t1.Length -lt 4)
        $rootPass = $t1.Replace("'", "''")
        & $mysql -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED BY '$rootPass';"
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo poner la contraseña de root.' }
        Write-Host 'Contraseña de root guardada. Anotala: la vas a necesitar para Workbench.'
    } else {
        if ($svc.Status -ne 'Running') { Start-Service $servicio }
        Paso "El servicio $servicio ya existe."
        $p1 = Read-Host 'Contraseña de root de MySQL' -AsSecureString
        $t1 = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($p1))
    }
    $env:MYSQL_PWD = $t1   # así no queda la contraseña en la línea de comandos

    # 5. Base + usuario de la app
    Paso 'Creando la base union_del_sur y el usuario de la app...'
    $sql = @"
CREATE DATABASE IF NOT EXISTS union_del_sur CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '$appUser'@'localhost' IDENTIFIED BY '$appPass';
CREATE USER IF NOT EXISTS '$appUser'@'127.0.0.1' IDENTIFIED BY '$appPass';
GRANT ALL PRIVILEGES ON union_del_sur.* TO '$appUser'@'localhost';
GRANT ALL PRIVILEGES ON union_del_sur.* TO '$appUser'@'127.0.0.1';
FLUSH PRIVILEGES;
"@
    & $mysql -u root -h 127.0.0.1 -e $sql
    if ($LASTEXITCODE -ne 0) { throw 'Falló la creación de la base o del usuario (¿contraseña de root correcta?).' }

    # 6. Importar datos (se saltea la primera línea si el dump viene de MariaDB)
    if (Test-Path $dump) {
        Paso 'Importando datos...'
        $lineas = Get-Content $dump -Encoding UTF8
        if ($lineas[0] -like '/`*M!999999*') { $lineas = $lineas[1..($lineas.Count - 1)] }
        $tmp = Join-Path $env:TEMP 'union_del_sur_import.sql'
        [IO.File]::WriteAllLines($tmp, $lineas, (New-Object Text.UTF8Encoding $false))
        cmd /c "`"$mysql`" -u root -h 127.0.0.1 --default-character-set=utf8mb4 union_del_sur < `"$tmp`""
        if ($LASTEXITCODE -ne 0) { throw 'Falló la importación del .sql.' }
        Remove-Item $tmp
        & $mysql -u root -h 127.0.0.1 -e "SELECT table_name AS tabla, table_rows AS filas FROM information_schema.tables WHERE table_schema='union_del_sur' ORDER BY 1;"
    } else {
        Write-Host "No está $dump. La base queda vacía y el backend la completa al arrancar." -ForegroundColor Yellow
    }

    Paso 'Todo listo.'
    Write-Host "MySQL 8.4 corriendo como servicio '$servicio' en 127.0.0.1:3306." -ForegroundColor Green
    Write-Host "El backend se conecta con el usuario '$appUser' (ver appsettings.json)."
    Fin $true
} catch {
    Write-Host "`nERROR: $_" -ForegroundColor Red
    Write-Host "Detalle guardado en $log"
    Fin $false
}
