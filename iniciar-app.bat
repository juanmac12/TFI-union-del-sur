@echo off
REM Doble clic: abre MySQL Workbench, levanta el backend y abre el panel web.
REM La base (servicio MySQL84) arranca sola con Windows; esto solo lo verifica.
title Union del Sur - inicio
cd /d "%~dp0"

sc query MySQL84 | find "RUNNING" >nul
if errorlevel 1 (
    echo [!] MySQL no esta corriendo. Correr instalar-mysql.ps1 una vez, o iniciar el servicio MySQL84.
    pause
    exit /b 1
)
echo [OK] MySQL 8.4 corriendo.

set "WB=%LOCALAPPDATA%\Programs\MySQL\MySQL Workbench\MySQL Workbench.exe"
if not exist "%WB%" set "WB=C:\Program Files\MySQL\MySQL Workbench 8.0 CE\MySQLWorkbench.exe"
if exist "%WB%" start "" "%WB%"

curl -s -o nul http://localhost:5089/api/categorias
if not errorlevel 1 (
    echo [OK] El backend ya estaba corriendo.
    goto listo
)

REM Si quedo un backend colgado de antes, traba la compilacion: se cierra.
taskkill /im UnionDelSur.API.exe /f >nul 2>&1

echo Levantando el backend (se abre otra ventana; no la cierres mientras uses la app)...
start "Backend Union del Sur" cmd /k "cd /d "%~dp0APP MOBILE\backend" && dotnet run --launch-profile http"

echo Esperando a que el backend responda en http://localhost:5089 ...
:esperar
ping -n 3 127.0.0.1 >nul
curl -s -o nul http://localhost:5089/api/categorias
if errorlevel 1 goto esperar

:listo
echo [OK] Backend listo. Abriendo el panel web...
start "" "%~dp0web-admin\login.html"
echo.
echo App celular: en otra terminal, cd "APP MOBILE\mobile" y npx expo start --clear
ping -n 9 127.0.0.1 >nul
