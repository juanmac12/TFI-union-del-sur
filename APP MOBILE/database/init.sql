-- ═══════════════════════════════════════════════════════════════════════════
--  Unión del Sur — Esquema de la base de datos (MySQL / MariaDB)
--
--  Este script documenta el esquema completo. NO hace falta ejecutarlo a mano:
--  el backend lo crea solo al arrancar (Data/InitDb.cs + Data/Migraciones.cs)
--  y carga los datos de demostración (Data/SeedDemo.cs).
--  Sirve para crear la base manualmente desde phpMyAdmin o para el informe.
-- ═══════════════════════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS union_del_sur CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE union_del_sur;

-- Grupo familiar: madre/padre/tutor de contacto. Los jugadores que comparten grupo son hermanos.
CREATE TABLE IF NOT EXISTS grupos_familiares (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    nombre_contacto VARCHAR(200) NOT NULL,
    telefono        VARCHAR(50)  NULL,
    email           VARCHAR(200) NULL,
    activo          TINYINT(1)   NOT NULL DEFAULT 1,
    created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Cuentas de acceso. Cada cuenta tiene un único rol.
-- grupo_familiar_id solo se usa en el rol familia: define qué jugadores puede ver.
CREATE TABLE IF NOT EXISTS usuarios (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    nombre            VARCHAR(200) NOT NULL,
    email             VARCHAR(200) NOT NULL UNIQUE,
    password_hash     VARCHAR(255) NOT NULL,              -- BCrypt
    rol               ENUM('admin','entrenador','familia') NOT NULL DEFAULT 'familia',
    grupo_familiar_id INT NULL,
    activo            TINYINT(1) NOT NULL DEFAULT 1,
    created_at        DATETIME   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuario_grupo FOREIGN KEY (grupo_familiar_id) REFERENCES grupos_familiares(id)
);

-- Categorías del club (por año de nacimiento), con su entrenador y el monto de la cuota mensual.
CREATE TABLE IF NOT EXISTS categorias (
    id                    INT AUTO_INCREMENT PRIMARY KEY,
    nombre                VARCHAR(100) NOT NULL,
    anio_nacimiento_desde INT NOT NULL,
    anio_nacimiento_hasta INT NOT NULL,
    entrenador_id         INT NULL,
    monto_cuota           DECIMAL(10,2) NOT NULL DEFAULT 15000,
    activo                TINYINT(1) NOT NULL DEFAULT 1,
    created_at            DATETIME   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_categoria_entrenador FOREIGN KEY (entrenador_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS jugadores (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    nombre            VARCHAR(100) NOT NULL,
    apellido          VARCHAR(100) NOT NULL,
    dni               VARCHAR(20)  NOT NULL UNIQUE,
    fecha_nacimiento  DATE NOT NULL,
    categoria_id      INT NOT NULL,
    grupo_familiar_id INT NULL,
    activo            TINYINT(1) NOT NULL DEFAULT 1,      -- baja lógica
    fecha_alta        DATETIME   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_jugador_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id),
    CONSTRAINT fk_jugador_grupo     FOREIGN KEY (grupo_familiar_id) REFERENCES grupos_familiares(id)
);

-- Una cuota por jugador y período. descuento_hermanos = 10% del monto si tiene hermanos activos.
CREATE TABLE IF NOT EXISTS cuotas (
    id                 INT AUTO_INCREMENT PRIMARY KEY,
    jugador_id         INT NOT NULL,
    periodo_mes        TINYINT  NOT NULL,
    periodo_anio       SMALLINT NOT NULL,
    monto              DECIMAL(10,2) NOT NULL,
    descuento_hermanos DECIMAL(10,2) NOT NULL DEFAULT 0,
    estado             ENUM('pendiente','pagada','vencida') NOT NULL DEFAULT 'pendiente',
    fecha_vencimiento  DATE NOT NULL,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_cuota_jugador_periodo (jugador_id, periodo_mes, periodo_anio),
    CONSTRAINT fk_cuota_jugador FOREIGN KEY (jugador_id) REFERENCES jugadores(id)
);

CREATE TABLE IF NOT EXISTS pagos (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    cuota_id          INT NOT NULL,
    monto_pagado      DECIMAL(10,2) NOT NULL,
    fecha_pago        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    metodo_pago       VARCHAR(50) NOT NULL DEFAULT 'Efectivo',   -- Efectivo | Transferencia | Tarjeta
    registrado_por_id INT NULL,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pago_cuota   FOREIGN KEY (cuota_id) REFERENCES cuotas(id),
    CONSTRAINT fk_pago_usuario FOREIGN KEY (registrado_por_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS seguros (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    jugador_id    INT NOT NULL,
    numero_poliza VARCHAR(100) NOT NULL,
    vigente_desde DATE NOT NULL,
    vigente_hasta DATE NOT NULL,
    estado        ENUM('vigente','vencido','pendiente') NOT NULL DEFAULT 'vigente',
    CONSTRAINT fk_seguro_jugador FOREIGN KEY (jugador_id) REFERENCES jugadores(id)
);

CREATE TABLE IF NOT EXISTS carnets_liga (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    jugador_id        INT NOT NULL,
    numero_carnet     VARCHAR(100) NOT NULL,
    temporada         VARCHAR(20)  NOT NULL,
    estado            ENUM('activo','vencido','pendiente') NOT NULL DEFAULT 'pendiente',  -- pendiente = en trámite
    fecha_emision     DATE NULL,
    fecha_vencimiento DATE NULL,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_carnet_jugador FOREIGN KEY (jugador_id) REFERENCES jugadores(id)
);

-- Un registro por jugador y día de entrenamiento.
CREATE TABLE IF NOT EXISTS asistencias (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    jugador_id    INT NOT NULL,
    categoria_id  INT NOT NULL,
    fecha         DATE NOT NULL,
    presente      TINYINT(1) NOT NULL DEFAULT 0,
    observaciones VARCHAR(500) NULL,
    UNIQUE KEY uq_asistencia (jugador_id, fecha),
    CONSTRAINT fk_asistencia_jugador   FOREIGN KEY (jugador_id) REFERENCES jugadores(id),
    CONSTRAINT fk_asistencia_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

-- Partidos de liga y amistosos. resultado_local/visitante según la condición (lugar) del club.
CREATE TABLE IF NOT EXISTS partidos (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    categoria_id        INT NOT NULL,
    rival               VARCHAR(200) NOT NULL,
    fecha               DATE NOT NULL,
    hora                VARCHAR(10) NOT NULL,
    lugar               ENUM('local','visitante') NOT NULL DEFAULT 'local',
    tipo                ENUM('liga','amistoso')   NOT NULL DEFAULT 'liga',
    resultado_local     INT NULL,
    resultado_visitante INT NULL,
    estado              ENUM('programado','jugado','suspendido') NOT NULL DEFAULT 'programado',
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_partido_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

CREATE TABLE IF NOT EXISTS goleadores (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    partido_id INT NOT NULL,
    jugador_id INT NOT NULL,
    cantidad   INT NOT NULL DEFAULT 1,
    CONSTRAINT fk_goleador_partido FOREIGN KEY (partido_id) REFERENCES partidos(id),
    CONSTRAINT fk_goleador_jugador FOREIGN KEY (jugador_id) REFERENCES jugadores(id)
);

-- Historial de recordatorios generados para las familias (con IA o con plantilla).
CREATE TABLE IF NOT EXISTS recordatorios (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    tipo            VARCHAR(20)  NOT NULL,               -- morosidad | seguro | carnet
    jugadores       VARCHAR(500) NOT NULL,
    texto           TEXT NOT NULL,
    generado_por_ia TINYINT(1) NOT NULL DEFAULT 0,
    usuario_id      INT NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Nota: las tablas que crea el backend (InitDb) no declaran las FOREIGN KEY para simplificar
-- el arranque; las relaciones son las indicadas arriba y la integridad se controla desde la API.
