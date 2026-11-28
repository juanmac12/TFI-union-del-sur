using Dapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
using UnionDelSur.API.Models;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Controllers;

[ApiController]
[Route("api/seguros")]
[Authorize(Roles = "admin")]
public class SeguroController : ControllerBase
{
    private readonly IConfiguration _config;
    public SeguroController(IConfiguration config) => _config = config;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool? vencimientoProximo)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        await DocumentacionService.ActualizarEstadosAsync(conn);

        var sql = @"
            SELECT s.id, s.jugador_id AS JugadorId, s.numero_poliza AS NumeroPoliza,
                   s.vigente_desde AS VigenteDesde, s.vigente_hasta AS VigenteHasta, s.estado,
                   CONCAT(j.nombre, ' ', j.apellido) AS JugadorNombre, c.nombre AS CategoriaNombre
            FROM seguros s
            JOIN jugadores j ON j.id = s.jugador_id
            JOIN categorias c ON c.id = j.categoria_id
            WHERE j.activo = 1";

        // Alerta: vencen dentro de los próximos 15 días
        if (vencimientoProximo == true)
            sql += $" AND s.vigente_hasta BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL {DocumentacionService.DiasAlerta} DAY)";

        sql += " ORDER BY s.vigente_hasta ASC";
        var seguros = await conn.QueryAsync<Seguro>(sql);
        return Ok(seguros);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SeguroRequest req)
    {
        var error = Validar(req);
        if (error != null) return BadRequest(new { message = error });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var estado = req.VigenteHasta.Date < DateTime.Today ? "vencido" : "vigente";
        var id = await conn.ExecuteScalarAsync<int>(@"
            INSERT INTO seguros (jugador_id, numero_poliza, vigente_desde, vigente_hasta, estado)
            VALUES (@JugadorId, @NumeroPoliza, @VigenteDesde, @VigenteHasta, @estado);
            SELECT LAST_INSERT_ID();",
            new { req.JugadorId, req.NumeroPoliza, req.VigenteDesde, req.VigenteHasta, estado });
        return Ok(new { id });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] SeguroRequest req)
    {
        var error = Validar(req);
        if (error != null) return BadRequest(new { message = error });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var estado = req.VigenteHasta.Date < DateTime.Today ? "vencido" : "vigente";
        var rows = await conn.ExecuteAsync(@"
            UPDATE seguros SET numero_poliza = @NumeroPoliza, vigente_desde = @VigenteDesde,
            vigente_hasta = @VigenteHasta, estado = @estado WHERE id = @id",
            new { req.NumeroPoliza, req.VigenteDesde, req.VigenteHasta, estado, id });
        if (rows == 0) return NotFound();
        return NoContent();
    }

    private static string? Validar(SeguroRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.NumeroPoliza)) return "El número de póliza es obligatorio";
        if (req.VigenteHasta < req.VigenteDesde) return "La fecha 'hasta' no puede ser anterior a la fecha 'desde'";
        return null;
    }
}

public record SeguroRequest(int JugadorId, string NumeroPoliza, DateTime VigenteDesde, DateTime VigenteHasta);
