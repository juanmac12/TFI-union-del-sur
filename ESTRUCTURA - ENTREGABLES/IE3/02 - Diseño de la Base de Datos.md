# Diseño de la Base de Datos

**Motor:** MySQL 8.4 LTS (servicio de Windows) · **Base:** `union_del_sur` · **Codificación:** utf8mb4
**Esquema documentado:** `APP MOBILE/database/init.sql` · **Base con datos de prueba:** `APP MOBILE/database/union_del_sur.sql`
**Diagrama (dbdiagram.io):** `APP MOBILE/database/union_del_sur.dbml`

## 1. Diferencias con el diseño presentado en la IE2

El DER de la IE2 tenía 17 tablas. Durante el desarrollo se simplificó a 12, manteniendo todas las
funciones del MVP:

| Diseño IE2 | Implementación | Motivo |
|---|---|---|
| `rol` + `usuario.id_rol` | Columna `usuarios.rol` (ENUM) | Los roles son tres y fijos |
| `categoria_entrenador` (N a N) | `categorias.entrenador_id` | Cada categoría tiene un solo entrenador |
| `jugador_tutor` | `grupos_familiares` + `usuarios.grupo_familiar_id` | El grupo familiar ya identifica al tutor y a los hermanos |
| `entrenamiento` + `asistencia` | `asistencias` con fecha | Un entrenamiento por día y por categoría |
| `poliza_seguro` + `cobertura_seguro` | `seguros` (una póliza por jugador) | El club contrata el seguro por jugador |
| `pago` + `pago_cuota` | `pagos` (un pago por cuota) | No se registran pagos parciales ni agrupados |
| `configuracion` | Constantes en el backend | 10% de descuento, día 10 y 15 días de alerta no cambian |
| `documento_jugador` | No implementada | Foto y adjuntos quedaron fuera del MVP |

> El diagrama entregado en la IE2 debe actualizarse con el de este documento.

## 2. Diagrama Entidad-Relación

La versión gráfica está en dbdiagram.io: pegar `APP MOBILE/database/union_del_sur.dbml` en
https://dbdiagram.io/d (se generó a partir de la base real en MySQL). Abajo, el mismo modelo en Mermaid.

```mermaid
erDiagram
    GRUPOS_FAMILIARES ||--o{ JUGADORES : "agrupa hermanos"
    GRUPOS_FAMILIARES ||--o{ USUARIOS : "cuenta de familia"
    USUARIOS ||--o{ CATEGORIAS : "entrena"
    CATEGORIAS ||--o{ JUGADORES : "tiene"
    CATEGORIAS ||--o{ PARTIDOS : "juega"
    JUGADORES ||--o{ CUOTAS : "debe"
    CUOTAS ||--o{ PAGOS : "se paga con"
    USUARIOS ||--o{ PAGOS : "registra"
    JUGADORES ||--o{ SEGUROS : "tiene"
    JUGADORES ||--o{ CARNETS_LIGA : "tiene"
    JUGADORES ||--o{ ASISTENCIAS : "registra"
    PARTIDOS ||--o{ GOLEADORES : "tiene"
    JUGADORES ||--o{ GOLEADORES : "convierte"
    USUARIOS ||--o{ RECORDATORIOS : "genera"

    USUARIOS {
        int id PK
        varchar nombre
        varchar email UK
        varchar password_hash
        enum rol "admin, entrenador, familia"
        int grupo_familiar_id FK
        bool activo
    }
    GRUPOS_FAMILIARES {
        int id PK
        varchar nombre_contacto
        varchar telefono
        varchar email
    }
    CATEGORIAS {
        int id PK
        varchar nombre
        int anio_nacimiento_desde
        int anio_nacimiento_hasta
        int entrenador_id FK
        decimal monto_cuota
        bool activo
    }
    JUGADORES {
        int id PK
        varchar nombre
        varchar apellido
        varchar dni UK
        date fecha_nacimiento
        int categoria_id FK
        int grupo_familiar_id FK
        bool activo
    }
    CUOTAS {
        int id PK
        int jugador_id FK
        tinyint periodo_mes
        smallint periodo_anio
        decimal monto
        decimal descuento_hermanos
        enum estado "pendiente, pagada, vencida"
        date fecha_vencimiento
    }
    PAGOS {
        int id PK
        int cuota_id FK
        decimal monto_pagado
        datetime fecha_pago
        varchar metodo_pago
        int registrado_por_id FK
    }
    SEGUROS {
        int id PK
        int jugador_id FK
        varchar numero_poliza
        date vigente_desde
        date vigente_hasta
        enum estado
    }
    CARNETS_LIGA {
        int id PK
        int jugador_id FK
        varchar numero_carnet
        varchar temporada
        enum estado "activo, vencido, pendiente"
        date fecha_emision
        date fecha_vencimiento
    }
    ASISTENCIAS {
        int id PK
        int jugador_id FK
        int categoria_id FK
        date fecha
        bool presente
    }
    PARTIDOS {
        int id PK
        int categoria_id FK
        varchar rival
        date fecha
        varchar hora
        enum lugar "local, visitante"
        enum tipo "liga, amistoso"
        int resultado_local
        int resultado_visitante
        enum estado "programado, jugado, suspendido"
    }
    GOLEADORES {
        int id PK
        int partido_id FK
        int jugador_id FK
        int cantidad
    }
    RECORDATORIOS {
        int id PK
        varchar tipo
        varchar jugadores
        text texto
        bool generado_por_ia
        int usuario_id FK
    }
```

## 3. Diccionario de datos

| Tabla | Qué guarda | Claves y restricciones |
|---|---|---|
| `usuarios` | Cuentas de acceso con su rol | `email` único. `grupo_familiar_id` solo en rol familia |
| `grupos_familiares` | Madre, padre o tutor de contacto | Los jugadores del mismo grupo son hermanos |
| `categorias` | Categorías por año de nacimiento, entrenador y monto de cuota | Baja lógica (`activo`) |
| `jugadores` | Padrón de jugadores | `dni` único. Baja lógica |
| `cuotas` | Cuota mensual de cada jugador | Única por (`jugador_id`, `periodo_mes`, `periodo_anio`) |
| `pagos` | Pago de una cuota | Referencia a la cuota y al usuario que lo registró |
| `seguros` | Pólizas de seguro | Se considera la de vigencia más lejana |
| `carnets_liga` | Carnet de la liga por temporada | `pendiente` equivale a "en trámite" |
| `asistencias` | Presente o ausente por entrenamiento | Única por (`jugador_id`, `fecha`) |
| `partidos` | Partidos de liga y amistosos | Resultado en nulo hasta que se juega |
| `goleadores` | Goles de cada jugador en un partido | — |
| `recordatorios` | Historial de mensajes generados | Indica si fue redactado con IA |

## 4. Normalización

El modelo está en tercera forma normal: cada tabla describe una sola entidad, no hay grupos
repetidos y los atributos dependen solo de la clave. Dos decisiones deliberadas:

- `cuotas.monto` y `cuotas.descuento_hermanos` guardan el valor del momento en que se generó la
  cuota. No se recalculan, para que un cambio posterior en el monto de la categoría o en la familia
  no altere cuotas ya emitidas.
- El estado de habilitación de un jugador no se almacena: se calcula con las fechas del seguro y
  del carnet cada vez que se consulta, para que nunca quede desactualizado.

## 5. Integridad referencial

Las relaciones del diagrama están declaradas como `FOREIGN KEY` en el esquema documentado
(`init.sql`). Las tablas que crea el backend no las declaran: la integridad la controla la API.
- Valida las referencias antes de cada alta o modificación (por ejemplo, que la categoría exista al dar
  de alta un jugador).
- Categorías, jugadores y usuarios se dan de **baja lógica** (`activo = 0`), así que nunca se borra una
  fila que otras referencian.
- Los únicos borrados físicos van de hijo a padre: al eliminar un partido se borran antes sus goleadores,
  y al anular un pago se borra el registro del pago (la cuota queda).

## 6. Creación de la base

En cada PC se corre una vez `instalar-mysql.ps1`: instala MySQL 8.4, crea el servicio y carga
`union_del_sur.sql`. Además, al iniciar, el backend:
1. crea la base si no existe (`Data/InitDb.cs`);
2. crea las tablas con `CREATE TABLE IF NOT EXISTS`;
3. agrega las columnas nuevas sobre bases anteriores (`Data/Migraciones.cs`);
4. carga datos de demostración solo en las tablas vacías (`Data/SeedDemo.cs`).
