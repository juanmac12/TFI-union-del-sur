using Dapper;
using MySqlConnector;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Data;

/// <summary>
/// Datos de demostración para poder probar los tres roles de punta a punta.
/// Cada bloque se ejecuta solo si su tabla está vacía, así que no pisa datos reales.
/// Todas las cuentas demo usan la contraseña Admin123!
/// </summary>
public static class SeedDemo
{
    private const string PasswordDemo = "Admin123!";

    public static async Task SembrarAsync(MySqlConnection conn)
    {
        await SembrarUsuariosAsync(conn);
        await AsignarEntrenadoresAsync(conn);
        await SembrarFamiliasAsync(conn);
        await VincularCuentasFamiliaAsync(conn);
        await SembrarSegurosAsync(conn);
        await SembrarCarnetsAsync(conn);
        await SembrarCuotasAsync(conn);
        await SembrarPartidosAsync(conn);
        await SembrarAsistenciasAsync(conn);
    }

    private static async Task SembrarUsuariosAsync(MySqlConnection conn)
    {
        var usuarios = new[]
        {
            (Nombre: "Lucas Entrenador",  Email: "lucas@uniondelsur.com",  Rol: "entrenador"),
            (Nombre: "Carlos Entrenador", Email: "carlos@uniondelsur.com", Rol: "entrenador"),
            (Nombre: "Juan Familia",      Email: "juan@mail.com",          Rol: "familia"),
            (Nombre: "Laura Familia",     Email: "laura@mail.com",         Rol: "familia"),
        };

        foreach (var u in usuarios)
        {
            var existe = await conn.ExecuteScalarAsync<int>(
                "SELECT COUNT(*) FROM usuarios WHERE email = @Email", new { u.Email });
            if (existe > 0) continue;

            var hash = BCrypt.Net.BCrypt.HashPassword(PasswordDemo);
            await conn.ExecuteAsync(
                "INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (@Nombre, @Email, @hash, @Rol)",
                new { u.Nombre, u.Email, hash, u.Rol });
        }
    }

    // Si ninguna categoría tiene entrenador, reparte las categorías entre los dos entrenadores demo.
    private static async Task AsignarEntrenadoresAsync(MySqlConnection conn)
    {
        var conEntrenador = await conn.ExecuteScalarAsync<int>(
            "SELECT COUNT(*) FROM categorias WHERE entrenador_id IS NOT NULL");
        if (conEntrenador > 0) return;

        var lucas = await conn.ExecuteScalarAsync<int?>("SELECT id FROM usuarios WHERE email = 'lucas@uniondelsur.com'");
        var carlos = await conn.ExecuteScalarAsync<int?>("SELECT id FROM usuarios WHERE email = 'carlos@uniondelsur.com'");
        if (lucas == null || carlos == null) return;

        var cats = (await conn.QueryAsync<int>(
            "SELECT id FROM categorias WHERE activo = 1 ORDER BY anio_nacimiento_desde DESC")).ToList();

        for (var i = 0; i < cats.Count; i++)
        {
            var entrenador = i < (cats.Count + 1) / 2 ? lucas : carlos;
            await conn.ExecuteAsync("UPDATE categorias SET entrenador_id = @entrenador WHERE id = @id",
                new { entrenador, id = cats[i] });
        }
    }

    // Familias demo (incluye hermanos en categorías distintas para probar el 10% de descuento).
    private static async Task SembrarFamiliasAsync(MySqlConnection conn)
    {
        var hayFamilias = await conn.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM grupos_familiares");
        if (hayFamilias > 0) return;

        var familias = new[]
        {
            (Contacto: "Juan Pérez",       Telefono: "3624000001", Email: "juan@mail.com",     Dnis: new[] { "45000007", "45000011" }),
            (Contacto: "Laura González",   Telefono: "3624000002", Email: "laura@mail.com",    Dnis: new[] { "45000001", "45000010" }),
            (Contacto: "Carolina Herrera", Telefono: "3624000003", Email: "carolina@mail.com", Dnis: new[] { "45000015", "45000019", "45000024" }),
            (Contacto: "Marcela López",    Telefono: "3624000004", Email: "marcela@mail.com",  Dnis: new[] { "45000003" }),
            (Contacto: "Romina Ríos",      Telefono: "3624000005", Email: "romina@mail.com",   Dnis: new[] { "45000013" }),
        };

        foreach (var f in familias)
        {
            var grupoId = await conn.ExecuteScalarAsync<int>(@"
                INSERT INTO grupos_familiares (nombre_contacto, telefono, email)
                VALUES (@Contacto, @Telefono, @Email);
                SELECT LAST_INSERT_ID();", new { f.Contacto, f.Telefono, f.Email });

            foreach (var dni in f.Dnis)
            {
                await conn.ExecuteAsync(
                    "UPDATE jugadores SET grupo_familiar_id = @grupoId WHERE dni = @dni AND grupo_familiar_id IS NULL",
                    new { grupoId, dni });
            }
        }
    }

    // Cada cuenta de rol familia queda asociada a un grupo familiar (por email; si no, a una familia con hermanos).
    private static async Task VincularCuentasFamiliaAsync(MySqlConnection conn)
    {
        var cuentas = (await conn.QueryAsync<(int Id, string Email)>(
            "SELECT id AS Id, email AS Email FROM usuarios WHERE rol = 'familia' AND grupo_familiar_id IS NULL")).ToList();

        foreach (var cuenta in cuentas)
        {
            var grupoId = await conn.ExecuteScalarAsync<int?>(
                "SELECT id FROM grupos_familiares WHERE email = @Email AND activo = 1 ORDER BY id LIMIT 1",
                new { cuenta.Email });

            // Sin coincidencia por email: la primera familia libre con más de un hijo, o cualquiera libre.
            grupoId ??= await conn.ExecuteScalarAsync<int?>(@"
                SELECT g.id FROM grupos_familiares g
                JOIN jugadores j ON j.grupo_familiar_id = g.id AND j.activo = 1
                WHERE g.id NOT IN (SELECT grupo_familiar_id FROM usuarios WHERE grupo_familiar_id IS NOT NULL)
                GROUP BY g.id
                ORDER BY COUNT(j.id) DESC, g.id
                LIMIT 1");

            if (grupoId == null) continue;
            await conn.ExecuteAsync("UPDATE usuarios SET grupo_familiar_id = @grupoId WHERE id = @Id",
                new { grupoId, cuenta.Id });
        }
    }

    // Mezcla de seguros vigentes, por vencer, vencidos y jugadores sin seguro.
    private static async Task SembrarSegurosAsync(MySqlConnection conn)
    {
        if (await conn.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM seguros") > 0) return;

        var jugadores = (await conn.QueryAsync<int>("SELECT id FROM jugadores WHERE activo = 1 ORDER BY id")).ToList();
        var hoy = DateTime.Today;

        for (var i = 0; i < jugadores.Count; i++)
        {
            var caso = i % 10;
            if (caso == 9) continue; // sin seguro

            var hasta = caso switch
            {
                7 => hoy.AddDays(-20),   // vencido
                8 => hoy.AddDays(7),     // vence en una semana (dispara la alerta)
                _ => hoy.AddDays(200)
            };

            await conn.ExecuteAsync(@"
                INSERT INTO seguros (jugador_id, numero_poliza, vigente_desde, vigente_hasta, estado)
                VALUES (@jugadorId, @poliza, @desde, @hasta, @estado)",
                new
                {
                    jugadorId = jugadores[i],
                    poliza = $"POL-{hoy.Year}-{jugadores[i]:0000}",
                    desde = hasta.AddYears(-1),
                    hasta,
                    estado = hasta < hoy ? "vencido" : "vigente"
                });
        }
    }

    private static async Task SembrarCarnetsAsync(MySqlConnection conn)
    {
        if (await conn.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM carnets_liga") > 0) return;

        var jugadores = (await conn.QueryAsync<int>("SELECT id FROM jugadores WHERE activo = 1 ORDER BY id")).ToList();
        var hoy = DateTime.Today;
        var temporada = hoy.Year.ToString();

        for (var i = 0; i < jugadores.Count; i++)
        {
            var caso = i % 8;
            if (caso == 7) continue; // sin carnet

            string estado;
            DateTime? emision;
            DateTime? vencimiento;

            if (caso == 5)
            {
                estado = "pendiente"; emision = null; vencimiento = null;
            }
            else if (caso == 6)
            {
                estado = "vencido"; emision = hoy.AddYears(-1); vencimiento = hoy.AddDays(-10);
            }
            else
            {
                estado = "activo"; emision = hoy.AddMonths(-6); vencimiento = hoy.AddMonths(6);
            }

            await conn.ExecuteAsync(@"
                INSERT INTO carnets_liga (jugador_id, numero_carnet, temporada, estado, fecha_emision, fecha_vencimiento)
                VALUES (@jugadorId, @numero, @temporada, @estado, @emision, @vencimiento)",
                new
                {
                    jugadorId = jugadores[i],
                    numero = estado == "pendiente" ? "EN TRÁMITE" : $"LCH-{jugadores[i]:00000}",
                    temporada,
                    estado,
                    emision,
                    vencimiento
                });
        }
    }

    // Cuotas del mes pasado (casi todas pagas) y del mes actual (algunas pagas).
    private static async Task SembrarCuotasAsync(MySqlConnection conn)
    {
        if (await conn.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM cuotas") > 0) return;

        var hoy = DateTime.Today;
        var anterior = hoy.AddMonths(-1);

        await CuotasService.GenerarAsync(conn, anterior.Month, anterior.Year, null);
        await CuotasService.GenerarAsync(conn, hoy.Month, hoy.Year, null);

        await conn.ExecuteAsync(@"
            UPDATE cuotas SET estado = 'pagada'
            WHERE (periodo_mes = @mesAnt AND periodo_anio = @anioAnt AND MOD(jugador_id, 5) <> 0)
               OR (periodo_mes = @mes AND periodo_anio = @anio AND MOD(jugador_id, 3) = 0)",
            new { mesAnt = anterior.Month, anioAnt = anterior.Year, mes = hoy.Month, anio = hoy.Year });

        await conn.ExecuteAsync(@"
            INSERT INTO pagos (cuota_id, monto_pagado, fecha_pago, metodo_pago)
            SELECT id, monto - descuento_hermanos, DATE_SUB(fecha_vencimiento, INTERVAL 3 DAY),
                   IF(MOD(jugador_id, 2) = 0, 'Transferencia', 'Efectivo')
            FROM cuotas WHERE estado = 'pagada'");

        await CuotasService.ActualizarVencidasAsync(conn);
    }

    // Por categoría: dos partidos jugados (liga y amistoso, con goleadores) y dos programados.
    private static async Task SembrarPartidosAsync(MySqlConnection conn)
    {
        if (await conn.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM partidos") > 0) return;

        var cats = (await conn.QueryAsync<int>("SELECT id FROM categorias WHERE activo = 1 ORDER BY id")).ToList();
        var rivales = new[] { "Sarmiento", "Chaco For Ever", "Villa Alvear", "Don Orione", "Regional", "Central Norte", "Estudiantes", "Fontana" };
        var hoy = DateTime.Today;

        for (var i = 0; i < cats.Count; i++)
        {
            var catId = cats[i];
            var jugadores = (await conn.QueryAsync<int>(
                "SELECT id FROM jugadores WHERE categoria_id = @catId AND activo = 1 ORDER BY id LIMIT 2", new { catId })).ToList();

            // (díasDesdeHoy, tipo, lugar, golesNuestros, golesRival) — goles null = todavía no se jugó
            var fixture = new (int Dias, string Tipo, string Lugar, int? Nuestros, int? Rival)[]
            {
                (-14, "liga",     "local",     2 + i % 2, i % 3),
                (-7,  "amistoso", "visitante", i % 3,     1),
                (3 + i, "liga",   "local",     null,      null),
                (14 + i, "liga",  "visitante", null,      null),
            };

            for (var k = 0; k < fixture.Length; k++)
            {
                var f = fixture[k];
                var jugado = f.Nuestros.HasValue;
                int? local = jugado ? (f.Lugar == "local" ? f.Nuestros : f.Rival) : null;
                int? visitante = jugado ? (f.Lugar == "local" ? f.Rival : f.Nuestros) : null;

                var partidoId = await conn.ExecuteScalarAsync<int>(@"
                    INSERT INTO partidos (categoria_id, rival, fecha, hora, lugar, tipo, resultado_local, resultado_visitante, estado)
                    VALUES (@catId, @rival, @fecha, @hora, @lugar, @tipo, @local, @visitante, @estado);
                    SELECT LAST_INSERT_ID();",
                    new
                    {
                        catId,
                        rival = rivales[(i * 2 + k) % rivales.Length],
                        fecha = hoy.AddDays(f.Dias),
                        hora = k % 2 == 0 ? "10:00" : "16:30",
                        lugar = f.Lugar,
                        tipo = f.Tipo,
                        local,
                        visitante,
                        estado = jugado ? "jugado" : "programado"
                    });

                var goles = f.Nuestros ?? 0;
                if (goles > 0 && jugadores.Count > 0)
                {
                    var primero = jugadores.Count > 1 ? (goles + 1) / 2 : goles;
                    await conn.ExecuteAsync(
                        "INSERT INTO goleadores (partido_id, jugador_id, cantidad) VALUES (@partidoId, @jugadorId, @cantidad)",
                        new { partidoId, jugadorId = jugadores[0], cantidad = primero });

                    if (goles - primero > 0)
                    {
                        await conn.ExecuteAsync(
                            "INSERT INTO goleadores (partido_id, jugador_id, cantidad) VALUES (@partidoId, @jugadorId, @cantidad)",
                            new { partidoId, jugadorId = jugadores[1], cantidad = goles - primero });
                    }
                }
            }
        }
    }

    // Seis entrenamientos recientes con presentismo variado.
    private static async Task SembrarAsistenciasAsync(MySqlConnection conn)
    {
        if (await conn.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM asistencias") > 0) return;

        var hoy = DateTime.Today;
        var dias = new[] { 1, 3, 6, 8, 10, 13 };

        for (var k = 0; k < dias.Length; k++)
        {
            await conn.ExecuteAsync(@"
                INSERT IGNORE INTO asistencias (jugador_id, categoria_id, fecha, presente)
                SELECT id, categoria_id, @fecha, IF(MOD(id + @k, 4) <> 0, 1, 0)
                FROM jugadores WHERE activo = 1",
                new { fecha = hoy.AddDays(-dias[k]), k });
        }
    }
}
