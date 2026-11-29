using Dapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
using UnionDelSur.API.Models;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Controllers;

[ApiController]
[Route("api/cuotas")]
[Authorize(Roles = "admin,familia")]
public class CuotasController : ControllerBase
{
    private readonly IConfiguration _config;
    public CuotasController(IConfiguration config) => _config = config;

    // admin: cuotas del período · familia: solo las de sus hijos
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? mes, [FromQuery] int? anio,
        [FromQuery] int? categoriaId, [FromQuery] string? estado)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        await CuotasService.ActualizarVencidasAsync(conn);

        int? grupo = null;
        if (User.EsFamilia())
        {
            grupo = User.GrupoFamiliarId();
            if (grupo == null) return Ok(Array.Empty<Cuota>());
        }

        var sql = @"
            SELECT cu.id, cu.jugador_id AS JugadorId, cu.periodo_mes AS PeriodoMes,
                   cu.periodo_anio AS PeriodoAnio, cu.monto, cu.descuento_hermanos AS DescuentoHermanos,
                   cu.estado, cu.fecha_vencimiento AS FechaVencimiento,
                   CONCAT(j.nombre, ' ', j.apellido) AS JugadorNombre, c.nombre AS CategoriaNombre,
                   (SELECT MAX(p.fecha_pago) FROM pagos p WHERE p.cuota_id = cu.id) AS FechaPago,
                   (SELECT p.metodo_pago FROM pagos p WHERE p.cuota_id = cu.id ORDER BY p.id DESC LIMIT 1) AS MetodoPago
            FROM cuotas cu
            JOIN jugadores j ON j.id = cu.jugador_id
            JOIN categorias c ON c.id = j.categoria_id
            WHERE 1=1";
        if (grupo.HasValue) sql += " AND j.grupo_familiar_id = @grupo";
        if (mes.HasValue) sql += " AND cu.periodo_mes = @mes";
        if (anio.HasValue) sql += " AND cu.periodo_anio = @anio";
        if (categoriaId.HasValue) sql += " AND j.categoria_id = @categoriaId";
        if (estado == "impaga") sql += " AND cu.estado <> 'pagada'";
        else if (!string.IsNullOrEmpty(estado)) sql += " AND cu.estado = @estado";
        sql += " ORDER BY cu.periodo_anio DESC, cu.periodo_mes DESC, j.apellido, j.nombre";

        var cuotas = await conn.QueryAsync<Cuota>(sql, new { grupo, mes, anio, categoriaId, estado });
        return Ok(cuotas);
    }

    // Genera la cuota del período para todos los jugadores activos.
    // Monto vacío o 0 = se usa el monto configurado en cada categoría.
    [HttpPost("generar")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Generar([FromBody] GenerarCuotasRequest req)
    {
        if (req.Mes < 1 || req.Mes > 12 || req.Anio < 2020 || req.Anio > 2100)
            return BadRequest(new { message = "Período inválido" });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var generadas = await CuotasService.GenerarAsync(conn, req.Mes, req.Anio, req.Monto);

        var mensaje = generadas == 0
            ? $"Las cuotas de {req.Mes}/{req.Anio} ya estaban generadas"
            : $"Se generaron {generadas} cuotas para {req.Mes}/{req.Anio}";
        return Ok(new { generadas, message = mensaje });
    }

    [HttpPost("{id}/pagar")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Pagar(int id, [FromBody] PagarCuotaRequest req)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var cuota = await conn.QueryFirstOrDefaultAsync<Cuota>(
            "SELECT id, estado, monto, descuento_hermanos AS DescuentoHermanos FROM cuotas WHERE id = @id", new { id });
        if (cuota == null) return NotFound();
        if (cuota.Estado == "pagada") return BadRequest(new { message = "La cuota ya fue pagada" });

        var monto = req.Monto > 0 ? req.Monto : cuota.Total;
        var metodo = string.IsNullOrWhiteSpace(req.Metodo) ? "Efectivo" : req.Metodo;
        int? userId = User.UserId() > 0 ? User.UserId() : null;

        await conn.ExecuteAsync(@"
            INSERT INTO pagos (cuota_id, monto_pagado, metodo_pago, registrado_por_id)
            VALUES (@id, @monto, @metodo, @userId)",
            new { id, monto, metodo, userId });

        await conn.ExecuteAsync(
            "UPDATE cuotas SET estado = 'pagada' WHERE id = @id", new { id });

        return Ok(new { message = "Pago registrado correctamente" });
    }

    // Deshace un pago cargado por error: la cuota vuelve a quedar pendiente.
    [HttpPost("{id}/anular-pago")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> AnularPago(int id)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var rows = await conn.ExecuteAsync(
            "UPDATE cuotas SET estado = 'pendiente' WHERE id = @id AND estado = 'pagada'", new { id });
        if (rows == 0) return BadRequest(new { message = "La cuota no está pagada" });

        await conn.ExecuteAsync("DELETE FROM pagos WHERE cuota_id = @id", new { id });
        await CuotasService.ActualizarVencidasAsync(conn);
        return Ok(new { message = "Pago anulado" });
    }
}

public record GenerarCuotasRequest(int Mes, int Anio, decimal? Monto = null);
public record PagarCuotaRequest(decimal Monto = 0, string? Metodo = null);
