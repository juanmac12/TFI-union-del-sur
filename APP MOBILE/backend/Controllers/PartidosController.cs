using Dapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
using UnionDelSur.API.Models;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Controllers;

[ApiController]
[Route("api/partidos")]
[Authorize]
public class PartidosController : ControllerBase
{
    private const string SelectPartido = @"
        SELECT p.id, p.categoria_id AS CategoriaId, p.rival, p.fecha, p.hora,
               p.lugar, p.tipo, p.resultado_local AS ResultadoLocal,
               p.resultado_visitante AS ResultadoVisitante, p.estado,
               c.nombre AS CategoriaNombre,
               (SELECT GROUP_CONCAT(CONCAT(j.apellido, IF(g.cantidad > 1, CONCAT(' x', g.cantidad), ''))
                        ORDER BY g.cantidad DESC SEPARATOR ', ')
                  FROM goleadores g JOIN jugadores j ON j.id = g.jugador_id
                 WHERE g.partido_id = p.id) AS GoleadoresTexto
        FROM partidos p
        JOIN categorias c ON c.id = p.categoria_id";

    private readonly IConfiguration _config;
    public PartidosController(IConfiguration config) => _config = config;

    // admin: todos · entrenador: sus categorías · familia: las categorías de sus hijos
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? categoriaId, [FromQuery] string? estado)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var ids = await Acceso.CategoriasPermitidasAsync(conn, User);
        if (ids != null && ids.Count == 0) return Ok(Array.Empty<Partido>());

        var sql = SelectPartido + " WHERE 1=1";
        if (ids != null) sql += " AND p.categoria_id IN @ids";
        if (categoriaId.HasValue) sql += " AND p.categoria_id = @categoriaId";
        if (!string.IsNullOrEmpty(estado)) sql += " AND p.estado = @estado";
        sql += " ORDER BY p.fecha DESC, p.hora DESC";

        var partidos = await conn.QueryAsync<Partido>(sql, new { ids, categoriaId, estado });
        return Ok(partidos);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var partido = await conn.QueryFirstOrDefaultAsync<Partido>(SelectPartido + " WHERE p.id = @id", new { id });
        if (partido == null) return NotFound();
        if (!await Acceso.PuedeVerCategoriaAsync(conn, User, partido.CategoriaId)) return Forbid();

        partido.Goleadores = (await conn.QueryAsync<Goleador>(@"
            SELECT g.id, g.partido_id AS PartidoId, g.jugador_id AS JugadorId, g.cantidad,
                   CONCAT(j.apellido, ', ', j.nombre) AS JugadorNombre
            FROM goleadores g JOIN jugadores j ON j.id = g.jugador_id
            WHERE g.partido_id = @id ORDER BY g.cantidad DESC", new { id })).ToList();

        return Ok(partido);
    }

    // Plantel de la categoría del partido con su habilitación (seguro vigente + carnet activo).
    [HttpGet("{id:int}/plantel")]
    [Authorize(Roles = "admin,entrenador")]
    public async Task<IActionResult> Plantel(int id)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var categoriaId = await conn.ExecuteScalarAsync<int?>("SELECT categoria_id FROM partidos WHERE id = @id", new { id });
        if (categoriaId == null) return NotFound();
        if (!await Acceso.PuedeVerCategoriaAsync(conn, User, categoriaId.Value)) return Forbid();

        return Ok(await DocumentacionService.ObtenerAsync(conn, new[] { categoriaId.Value }));
    }

    [HttpPost]
    [Authorize(Roles = "admin,entrenador")]
    public async Task<IActionResult> Create([FromBody] PartidoRequest req)
    {
        var error = Validar(req);
        if (error != null) return BadRequest(new { message = error });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        if (!await Acceso.PuedeVerCategoriaAsync(conn, User, req.CategoriaId)) return Forbid();

        var id = await conn.ExecuteScalarAsync<int>(@"
            INSERT INTO partidos (categoria_id, rival, fecha, hora, lugar, tipo)
            VALUES (@CategoriaId, @Rival, @Fecha, @Hora, @Lugar, @Tipo);
            SELECT LAST_INSERT_ID();",
            new { req.CategoriaId, Rival = req.Rival.Trim(), req.Fecha, req.Hora, req.Lugar, Tipo = req.Tipo ?? "liga" });
        return Ok(new { id });
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "admin,entrenador")]
    public async Task<IActionResult> Update(int id, [FromBody] PartidoRequest req)
    {
        var error = Validar(req);
        if (error != null) return BadRequest(new { message = error });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        if (!await PuedeEditarAsync(conn, id)) return Forbid();

        var rows = await conn.ExecuteAsync(@"
            UPDATE partidos SET rival = @Rival, fecha = @Fecha, hora = @Hora, lugar = @Lugar, tipo = @Tipo
            WHERE id = @id",
            new { Rival = req.Rival.Trim(), req.Fecha, req.Hora, req.Lugar, Tipo = req.Tipo ?? "liga", id });
        if (rows == 0) return NotFound();
        return NoContent();
    }

    // Carga el resultado y los goleadores. Un jugador sin seguro vigente o sin carnet activo
    // no está habilitado para jugar, así que no puede figurar como goleador.
    [HttpPut("{id:int}/resultado")]
    [Authorize(Roles = "admin,entrenador")]
    public async Task<IActionResult> CargarResultado(int id, [FromBody] ResultadoRequest req)
    {
        if (req.Local < 0 || req.Visitante < 0)
            return BadRequest(new { message = "El resultado no puede tener goles negativos" });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var partido = await conn.QueryFirstOrDefaultAsync<Partido>(
            "SELECT id, categoria_id AS CategoriaId, lugar FROM partidos WHERE id = @id", new { id });
        if (partido == null) return NotFound();
        if (!await Acceso.PuedeVerCategoriaAsync(conn, User, partido.CategoriaId)) return Forbid();

        var goleadores = (req.Goleadores ?? new List<GoleadorRequest>()).Where(g => g.Cantidad > 0).ToList();
        if (goleadores.Count > 0)
        {
            var plantel = await DocumentacionService.ObtenerAsync(conn, new[] { partido.CategoriaId });

            foreach (var g in goleadores)
            {
                var jugador = plantel.FirstOrDefault(p => p.JugadorId == g.JugadorId);
                if (jugador == null)
                    return BadRequest(new { message = "Uno de los goleadores no pertenece a la categoría del partido" });
                if (!jugador.Habilitado)
                    return BadRequest(new { message = $"{jugador.JugadorNombre} no está habilitado para jugar ({jugador.MotivoBloqueo})" });
            }

            var golesPropios = partido.Lugar == "local" ? req.Local : req.Visitante;
            if (goleadores.Sum(g => g.Cantidad) > golesPropios)
                return BadRequest(new { message = $"Los goleadores suman más goles ({goleadores.Sum(g => g.Cantidad)}) que los que hizo el equipo ({golesPropios})" });
        }

        await conn.ExecuteAsync(@"
            UPDATE partidos SET resultado_local = @Local, resultado_visitante = @Visitante,
            estado = 'jugado' WHERE id = @id",
            new { req.Local, req.Visitante, id });

        await conn.ExecuteAsync("DELETE FROM goleadores WHERE partido_id = @id", new { id });
        foreach (var g in goleadores)
        {
            await conn.ExecuteAsync(
                "INSERT INTO goleadores (partido_id, jugador_id, cantidad) VALUES (@id, @JugadorId, @Cantidad)",
                new { id, g.JugadorId, g.Cantidad });
        }

        return NoContent();
    }

    [HttpPut("{id:int}/suspender")]
    [Authorize(Roles = "admin,entrenador")]
    public async Task<IActionResult> Suspender(int id)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        if (!await PuedeEditarAsync(conn, id)) return Forbid();

        var rows = await conn.ExecuteAsync(
            "UPDATE partidos SET estado = 'suspendido' WHERE id = @id AND estado = 'programado'", new { id });
        if (rows == 0) return BadRequest(new { message = "Solo se puede suspender un partido programado" });
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(int id)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        await conn.ExecuteAsync("DELETE FROM goleadores WHERE partido_id = @id", new { id });
        await conn.ExecuteAsync("DELETE FROM partidos WHERE id = @id", new { id });
        return NoContent();
    }

    private async Task<bool> PuedeEditarAsync(MySqlConnection conn, int partidoId)
    {
        var categoriaId = await conn.ExecuteScalarAsync<int?>(
            "SELECT categoria_id FROM partidos WHERE id = @partidoId", new { partidoId });
        return categoriaId != null && await Acceso.PuedeVerCategoriaAsync(conn, User, categoriaId.Value);
    }

    private static string? Validar(PartidoRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Rival)) return "El rival es obligatorio";
        if (req.Lugar != "local" && req.Lugar != "visitante") return "El lugar debe ser 'local' o 'visitante'";
        if (req.Tipo != null && req.Tipo != "liga" && req.Tipo != "amistoso") return "El tipo debe ser 'liga' o 'amistoso'";
        return null;
    }
}

public record PartidoRequest(int CategoriaId, string Rival, DateTime Fecha, string Hora, string Lugar, string? Tipo = null);
public record GoleadorRequest(int JugadorId, int Cantidad);
public record ResultadoRequest(int Local, int Visitante, List<GoleadorRequest>? Goleadores);
