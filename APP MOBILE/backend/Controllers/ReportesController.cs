using Dapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Controllers;

[ApiController]
[Route("api/reportes")]
[Authorize(Roles = "admin")]
public class ReportesController : ControllerBase
{
    private readonly IConfiguration _config;
    public ReportesController(IConfiguration config) => _config = config;

    [HttpGet("dashboard")]
    public async Task<IActionResult> Dashboard()
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        await CuotasService.ActualizarVencidasAsync(conn);
        await DocumentacionService.ActualizarEstadosAsync(conn);

        var totalJugadores = await conn.ExecuteScalarAsync<int>(
            "SELECT COUNT(*) FROM jugadores WHERE activo = 1");

        var totalCategorias = await conn.ExecuteScalarAsync<int>(
            "SELECT COUNT(*) FROM categorias WHERE activo = 1");

        // Cuotas impagas = pendientes + vencidas (de jugadores activos)
        var cuotasPendientes = await conn.ExecuteScalarAsync<int>(@"
            SELECT COUNT(*) FROM cuotas cu JOIN jugadores j ON j.id = cu.jugador_id
            WHERE cu.estado <> 'pagada' AND j.activo = 1");

        var deudaTotal = await conn.ExecuteScalarAsync<decimal>(@"
            SELECT COALESCE(SUM(cu.monto - cu.descuento_hermanos), 0)
            FROM cuotas cu JOIN jugadores j ON j.id = cu.jugador_id
            WHERE cu.estado <> 'pagada' AND j.activo = 1");

        var recaudadoMes = await conn.ExecuteScalarAsync<decimal>(@"
            SELECT COALESCE(SUM(monto_pagado), 0) FROM pagos
            WHERE MONTH(fecha_pago) = MONTH(CURDATE()) AND YEAR(fecha_pago) = YEAR(CURDATE())");

        // Documentación: una sola pasada sobre el estado de seguro y carnet de cada jugador
        var docs = await DocumentacionService.ObtenerAsync(conn);
        var jugadoresSinSeguro = docs.Count(d => d.SeguroEstado == "sin_seguro" || d.SeguroEstado == "vencido");
        var segurosPorVencer = docs.Count(d => d.SeguroEstado == "por_vencer");
        var carnetsConProblemas = docs.Count(d => d.CarnetEstado != "activo" && d.CarnetEstado != "por_vencer");
        var noHabilitados = docs.Count(d => !d.Habilitado);

        var asistenciaPromedio = await conn.ExecuteScalarAsync<decimal?>(@"
            SELECT ROUND(AVG(a.presente) * 100, 0) FROM asistencias a
            JOIN jugadores j ON j.id = a.jugador_id AND j.activo = 1");

        var proximoPartido = await conn.QueryFirstOrDefaultAsync<dynamic>(@"
            SELECT p.rival, p.fecha, p.hora, p.lugar, p.tipo, c.nombre AS categoria
            FROM partidos p JOIN categorias c ON c.id = p.categoria_id
            WHERE p.estado = 'programado' AND p.fecha >= CURDATE()
            ORDER BY p.fecha ASC, p.hora ASC LIMIT 1");

        var morosidadPorCategoria = await conn.QueryAsync<dynamic>(@"
            SELECT c.nombre AS categoria,
                   COUNT(DISTINCT j.id) AS totalJugadores,
                   COUNT(DISTINCT CASE WHEN cu.id IS NOT NULL THEN j.id END) AS morosos
            FROM categorias c
            JOIN jugadores j ON j.categoria_id = c.id AND j.activo = 1
            LEFT JOIN cuotas cu ON cu.jugador_id = j.id AND cu.estado <> 'pagada'
            WHERE c.activo = 1
            GROUP BY c.id, c.nombre
            ORDER BY c.nombre");

        var ultimosPartidos = await conn.QueryAsync<dynamic>(@"
            SELECT p.rival, p.resultado_local AS local, p.resultado_visitante AS visitante,
                   p.fecha, c.nombre AS categoria, p.lugar, p.tipo
            FROM partidos p JOIN categorias c ON c.id = p.categoria_id
            WHERE p.estado = 'jugado'
            ORDER BY p.fecha DESC LIMIT 5");

        return Ok(new
        {
            totalJugadores,
            totalCategorias,
            cuotasPendientes,
            deudaTotal,
            recaudadoMes,
            jugadoresSinSeguro,
            segurosPorVencer,
            carnetsConProblemas,
            noHabilitados,
            asistenciaPromedio,
            proximoPartido,
            morosidadPorCategoria,
            ultimosPartidos
        });
    }

    [HttpGet("morosidad")]
    public async Task<IActionResult> Morosidad()
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        await CuotasService.ActualizarVencidasAsync(conn);

        var morosos = await conn.QueryAsync<dynamic>(@"
            SELECT j.id AS jugadorId, CONCAT(j.nombre, ' ', j.apellido) AS jugador,
                   c.nombre AS categoria,
                   g.nombre_contacto AS contacto, g.telefono,
                   COUNT(cu.id) AS cuotasPendientes,
                   SUM(cu.monto - cu.descuento_hermanos) AS totalDeuda
            FROM jugadores j
            JOIN cuotas cu ON cu.jugador_id = j.id AND cu.estado <> 'pagada'
            JOIN categorias c ON c.id = j.categoria_id
            LEFT JOIN grupos_familiares g ON g.id = j.grupo_familiar_id
            WHERE j.activo = 1
            GROUP BY j.id, j.nombre, j.apellido, c.nombre, g.nombre_contacto, g.telefono
            ORDER BY totalDeuda DESC");
        return Ok(morosos);
    }

    // Alertas de documentación: vencidos, por vencer (15 días) y faltantes.
    [HttpGet("alertas")]
    public async Task<IActionResult> Alertas()
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var docs = await DocumentacionService.ObtenerAsync(conn);

        return Ok(new
        {
            diasAlerta = DocumentacionService.DiasAlerta,
            segurosVencidos = docs.Where(d => d.SeguroEstado == "vencido"),
            segurosPorVencer = docs.Where(d => d.SeguroEstado == "por_vencer"),
            sinSeguro = docs.Where(d => d.SeguroEstado == "sin_seguro"),
            carnetsVencidos = docs.Where(d => d.CarnetEstado == "vencido"),
            carnetsPorVencer = docs.Where(d => d.CarnetEstado == "por_vencer"),
            carnetsPendientes = docs.Where(d => d.CarnetEstado == "pendiente" || d.CarnetEstado == "sin_carnet"),
            noHabilitados = docs.Where(d => !d.Habilitado)
        });
    }

    // % de asistencia por categoría.
    [HttpGet("asistencia")]
    public async Task<IActionResult> Asistencia()
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var filas = await conn.QueryAsync<dynamic>(@"
            SELECT c.nombre AS categoria,
                   COUNT(DISTINCT a.fecha) AS entrenamientos,
                   COALESCE(ROUND(AVG(a.presente) * 100, 0), 0) AS porcentaje
            FROM categorias c
            LEFT JOIN jugadores j ON j.categoria_id = c.id AND j.activo = 1
            LEFT JOIN asistencias a ON a.jugador_id = j.id
            WHERE c.activo = 1
            GROUP BY c.id, c.nombre
            ORDER BY c.nombre");
        return Ok(filas);
    }

    // Estadísticas deportivas: goleadores del club y récord por categoría.
    [HttpGet("deportivo")]
    public async Task<IActionResult> Deportivo()
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));

        var goleadores = await conn.QueryAsync<dynamic>(@"
            SELECT CONCAT(j.nombre, ' ', j.apellido) AS jugador, c.nombre AS categoria,
                   CAST(SUM(g.cantidad) AS SIGNED) AS goles
            FROM goleadores g
            JOIN jugadores j ON j.id = g.jugador_id
            JOIN categorias c ON c.id = j.categoria_id
            GROUP BY j.id, j.nombre, j.apellido, c.nombre
            ORDER BY goles DESC, j.apellido
            LIMIT 10");

        var record = await conn.QueryAsync<dynamic>(@"
            SELECT c.nombre AS categoria,
                   COUNT(p.id) AS jugados,
                   CAST(COALESCE(SUM(CASE WHEN (p.lugar = 'local' AND p.resultado_local > p.resultado_visitante)
                              OR (p.lugar = 'visitante' AND p.resultado_visitante > p.resultado_local) THEN 1 ELSE 0 END), 0) AS SIGNED) AS ganados,
                   CAST(COALESCE(SUM(CASE WHEN p.resultado_local = p.resultado_visitante THEN 1 ELSE 0 END), 0) AS SIGNED) AS empatados,
                   CAST(COALESCE(SUM(CASE WHEN (p.lugar = 'local' AND p.resultado_local < p.resultado_visitante)
                              OR (p.lugar = 'visitante' AND p.resultado_visitante < p.resultado_local) THEN 1 ELSE 0 END), 0) AS SIGNED) AS perdidos
            FROM categorias c
            LEFT JOIN partidos p ON p.categoria_id = c.id AND p.estado = 'jugado'
            WHERE c.activo = 1
            GROUP BY c.id, c.nombre
            ORDER BY c.nombre");

        return Ok(new { goleadores, record });
    }
}
