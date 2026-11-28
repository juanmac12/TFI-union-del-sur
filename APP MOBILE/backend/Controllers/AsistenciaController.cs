using Dapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Controllers;

public class AsistenciaDia
{
    public int JugadorId { get; set; }
    public string JugadorNombre { get; set; } = string.Empty;
    public bool? Presente { get; set; }
}

public class AsistenciaResumen
{
    public int JugadorId { get; set; }
    public string JugadorNombre { get; set; } = string.Empty;
    public int Total { get; set; }
    public int Presentes { get; set; }
    public int? Porcentaje => Total == 0 ? null : (int)Math.Round(Presentes * 100.0 / Total);
}

public class AsistenciaFecha
{
    public DateTime Fecha { get; set; }
    public int Total { get; set; }
    public int Presentes { get; set; }
}

[ApiController]
[Route("api/asistencia")]
[Authorize(Roles = "admin,entrenador")]
public class AsistenciaController : ControllerBase
{
    private readonly IConfiguration _config;
    public AsistenciaController(IConfiguration config) => _config = config;

    // Lista de la categoría con el presente/ausente del día (null = todavía no se tomó).
    [HttpGet]
    public async Task<IActionResult> GetByFecha([FromQuery] int categoriaId, [FromQuery] string fecha)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        if (!await Acceso.PuedeVerCategoriaAsync(conn, User, categoriaId)) return Forbid();

        var resultado = await conn.QueryAsync<AsistenciaDia>(@"
            SELECT j.id AS JugadorId, CONCAT(j.apellido, ', ', j.nombre) AS JugadorNombre, a.presente AS Presente
            FROM jugadores j
            LEFT JOIN asistencias a ON a.jugador_id = j.id AND a.fecha = @fecha
            WHERE j.categoria_id = @categoriaId AND j.activo = 1
            ORDER BY j.apellido, j.nombre", new { categoriaId, fecha });

        return Ok(resultado);
    }

    [HttpPost]
    public async Task<IActionResult> Guardar([FromBody] GuardarAsistenciaRequest req)
    {
        if (!DateTime.TryParse(req.Fecha, out var fecha))
            return BadRequest(new { message = "Fecha inválida" });
        if (fecha.Date > DateTime.Today)
            return BadRequest(new { message = "No se puede tomar asistencia de una fecha futura" });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        if (!await Acceso.PuedeVerCategoriaAsync(conn, User, req.CategoriaId)) return Forbid();

        foreach (var r in req.Registros)
        {
            await conn.ExecuteAsync(@"
                INSERT INTO asistencias (jugador_id, categoria_id, fecha, presente)
                VALUES (@JugadorId, @CategoriaId, @fecha, @Presente)
                ON DUPLICATE KEY UPDATE presente = @Presente, categoria_id = @CategoriaId",
                new { r.JugadorId, req.CategoriaId, fecha = fecha.Date, r.Presente });
        }

        var presentes = req.Registros.Count(r => r.Presente);
        return Ok(new { message = $"Asistencia guardada: {presentes} presentes de {req.Registros.Count}" });
    }

    // % de asistencia histórico de cada jugador de la categoría.
    [HttpGet("resumen")]
    public async Task<IActionResult> Resumen([FromQuery] int categoriaId)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        if (!await Acceso.PuedeVerCategoriaAsync(conn, User, categoriaId)) return Forbid();

        var resumen = await conn.QueryAsync<AsistenciaResumen>(@"
            SELECT j.id AS JugadorId, CONCAT(j.apellido, ', ', j.nombre) AS JugadorNombre,
                   COUNT(a.id) AS Total, CAST(COALESCE(SUM(a.presente), 0) AS SIGNED) AS Presentes
            FROM jugadores j
            LEFT JOIN asistencias a ON a.jugador_id = j.id
            WHERE j.categoria_id = @categoriaId AND j.activo = 1
            GROUP BY j.id, j.apellido, j.nombre
            ORDER BY j.apellido, j.nombre", new { categoriaId });

        return Ok(resumen);
    }

    // Entrenamientos ya registrados de la categoría (últimos 30).
    [HttpGet("fechas")]
    public async Task<IActionResult> Fechas([FromQuery] int categoriaId)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        if (!await Acceso.PuedeVerCategoriaAsync(conn, User, categoriaId)) return Forbid();

        var fechas = await conn.QueryAsync<AsistenciaFecha>(@"
            SELECT a.fecha AS Fecha, COUNT(*) AS Total, CAST(COALESCE(SUM(a.presente), 0) AS SIGNED) AS Presentes
            FROM asistencias a
            JOIN jugadores j ON j.id = a.jugador_id AND j.activo = 1
            WHERE j.categoria_id = @categoriaId
            GROUP BY a.fecha
            ORDER BY a.fecha DESC
            LIMIT 30", new { categoriaId });

        return Ok(fechas);
    }
}

public record RegistroAsistencia(int JugadorId, bool Presente);
public record GuardarAsistenciaRequest(int CategoriaId, string Fecha, List<RegistroAsistencia> Registros);
