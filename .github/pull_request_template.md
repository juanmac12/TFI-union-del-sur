## Qué cambia

<!-- Una o dos oraciones: qué módulo sube este PR (backend, app y web). -->

**Rama:** `feat/tfi-...`
**Requerimientos:** RF__ · RF__
**Tipo:** feat / fix / docs / chore

Closes #

## Cómo probarlo

<!-- Usuario de demo, pantalla y resultado esperado. -->

1. Levantar el backend (`iniciar-backend.ps1` o `dotnet run`) en http://localhost:5089
2. Entrar con el usuario de demo: `...` (rol: admin / entrenador / familia)
3.

## Checklist del autor

- [ ] Partí de `main` actualizado (`git pull`) y la rama contiene **solo** los archivos de mi fila del Reparto
- [ ] No subí `bin/`, `obj/` ni `node_modules/` (lo revisé con `git status`)
- [ ] En `appsettings.json` quedó `"ApiKey": ""` (ninguna API key ni contraseña real)
- [ ] El backend compila (`dotnet build`) y la app abre en Expo
- [ ] Probé mi módulo con el rol que corresponde

## Checklist del revisor

- [ ] Los archivos coinciden con lo asignado a esta rama en el Plan de Trabajo
- [ ] Los endpoints nuevos validan el rol (no se puede entrar a datos de otro rol)
- [ ] No hay credenciales ni datos personales reales
- [ ] Probé al menos un flujo del módulo (o dejé comentario de por qué no)
