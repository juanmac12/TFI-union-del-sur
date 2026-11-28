using Dapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
using UnionDelSur.API.Models;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Controllers;

[ApiController]
[Route("api/carnets")]
[Authorize(Roles = "admin")]
public class CarnetController : ControllerBase
{
    private static readonly string[] EstadosValidos = { "activo", "vencido", "pendiente" };

    private readonly IConfiguration _config;
    public CarnetController(IConfiguration config) => _config = config;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? temporada)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        await DocumentacionService.ActualizarEstadosAsync(conn);

        var sql = @"
            SELECT cl.id, cl.jugador_id AS JugadorId, cl.numero_carnet AS NumeroCarnet,
                   cl.temporada, cl.estado, cl.fecha_emision AS FechaEmision,
                   cl.fecha_vencimiento AS FechaVencimiento,
                   CONCAT(j.nombre, ' ', j.apellido) AS JugadorNombre, c.nombre AS CategoriaNombre
            FROM carnets_liga cl
            JOIN jugadores j ON j.id = cl.jugador_id
            JOIN categorias c ON c.id = j.categoria_id
            WHERE j.activo = 1";
        if (!string.IsNullOrEmpty(temporada)) sql += " AND cl.temporada = @temporada";
        sql += " ORDER BY j.apellido, j.nombre";

        var carnets = await conn.QueryAsync<CarnetLiga>(sql, new { temporada });
        return Ok(carnets);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CarnetRequest req)
    {
        if (!EstadosValidos.Contains(req.Estado)) return BadRequest(new { message = "Estado de carnet inválido" });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var id = await conn.ExecuteScalarAsync<int>(@"
            INSERT INTO carnets_liga (jugador_id, numero_carnet, temporada, estado, fecha_emision, fecha_vencimiento)
            VALUES (@JugadorId, @NumeroCarnet, @Temporada, @Estado, @FechaEmision, @FechaVencimiento);
            SELECT LAST_INSERT_ID();", req);
        return Ok(new { id });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] CarnetRequest req)
    {
        if (!EstadosValidos.Contains(req.Estado)) return BadRequest(new { message = "Estado de carnet inválido" });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var rows = await conn.ExecuteAsync(@"
            UPDATE carnets_liga SET numero_carnet = @NumeroCarnet, temporada = @Temporada,
            estado = @Estado, fecha_emision = @FechaEmision, fecha_vencimiento = @FechaVencimiento
            WHERE id = @id",
            new { req.NumeroCarnet, req.Temporada, req.Estado, req.FechaEmision, req.FechaVencimiento, id });
        if (rows == 0) return NotFound();
        return NoContent();
    }
}

public record CarnetRequest(int JugadorId, string NumeroCarnet, string Temporada, string Estado,
    DateTime? FechaEmision, DateTime? FechaVencimiento);
