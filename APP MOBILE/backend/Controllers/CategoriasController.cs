using Dapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
using UnionDelSur.API.Models;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Controllers;

[ApiController]
[Route("api/categorias")]
[Authorize]
public class CategoriasController : ControllerBase
{
    private const string SelectCategoria = @"
        SELECT c.id, c.nombre, c.anio_nacimiento_desde AS AnioNacimientoDesde,
               c.anio_nacimiento_hasta AS AnioNacimientoHasta, c.entrenador_id AS EntrenadorId,
               c.monto_cuota AS MontoCuota, c.activo, c.created_at AS CreatedAt,
               u.nombre AS EntrenadorNombre,
               (SELECT COUNT(*) FROM jugadores j WHERE j.categoria_id = c.id AND j.activo = 1) AS CantJugadores
        FROM categorias c
        LEFT JOIN usuarios u ON u.id = c.entrenador_id";

    private readonly IConfiguration _config;
    public CategoriasController(IConfiguration config) => _config = config;

    // admin: todas · entrenador: las que dirige · familia: las de sus hijos
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var ids = await Acceso.CategoriasPermitidasAsync(conn, User);
        if (ids != null && ids.Count == 0) return Ok(Array.Empty<Categoria>());

        var sql = SelectCategoria + " WHERE c.activo = 1";
        if (ids != null) sql += " AND c.id IN @ids";
        sql += " ORDER BY c.anio_nacimiento_desde DESC, c.nombre";

        return Ok(await conn.QueryAsync<Categoria>(sql, new { ids }));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        if (!await Acceso.PuedeVerCategoriaAsync(conn, User, id)) return Forbid();

        var categoria = await conn.QueryFirstOrDefaultAsync<Categoria>(SelectCategoria + " WHERE c.id = @id", new { id });
        if (categoria == null) return NotFound();
        return Ok(categoria);
    }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] CategoriaRequest req)
    {
        var error = Validar(req);
        if (error != null) return BadRequest(new { message = error });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var id = await conn.ExecuteScalarAsync<int>(@"
            INSERT INTO categorias (nombre, anio_nacimiento_desde, anio_nacimiento_hasta, entrenador_id, monto_cuota)
            VALUES (@Nombre, @AnioDesde, @AnioHasta, @EntrenadorId, @MontoCuota);
            SELECT LAST_INSERT_ID();",
            new { req.Nombre, req.AnioDesde, req.AnioHasta, req.EntrenadorId, MontoCuota = req.MontoCuota ?? 15000m });
        return CreatedAtAction(nameof(GetById), new { id }, new { id });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(int id, [FromBody] CategoriaRequest req)
    {
        var error = Validar(req);
        if (error != null) return BadRequest(new { message = error });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        // Si no se envía monto se conserva el que ya tenía.
        var rows = await conn.ExecuteAsync(@"
            UPDATE categorias SET nombre = @Nombre, anio_nacimiento_desde = @AnioDesde,
            anio_nacimiento_hasta = @AnioHasta, entrenador_id = @EntrenadorId,
            monto_cuota = COALESCE(@MontoCuota, monto_cuota) WHERE id = @id",
            new { req.Nombre, req.AnioDesde, req.AnioHasta, req.EntrenadorId, req.MontoCuota, id });
        if (rows == 0) return NotFound();
        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(int id)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var jugadores = await conn.ExecuteScalarAsync<int>(
            "SELECT COUNT(*) FROM jugadores WHERE categoria_id = @id AND activo = 1", new { id });
        if (jugadores > 0)
            return BadRequest(new { message = $"La categoría tiene {jugadores} jugadores activos. Pasalos a otra categoría antes de desactivarla." });

        await conn.ExecuteAsync("UPDATE categorias SET activo = 0 WHERE id = @id", new { id });
        return NoContent();
    }

    private static string? Validar(CategoriaRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Nombre)) return "El nombre es obligatorio";
        if (req.AnioDesde > req.AnioHasta) return "El año 'desde' no puede ser mayor que el año 'hasta'";
        if (req.MontoCuota.HasValue && req.MontoCuota.Value < 0) return "El monto de la cuota no puede ser negativo";
        return null;
    }
}

public record CategoriaRequest(string Nombre, int AnioDesde, int AnioHasta, int? EntrenadorId, decimal? MontoCuota = null);
