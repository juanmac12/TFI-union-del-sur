using Dapper;
using MySqlConnector;
using UnionDelSur.API.Models;

namespace UnionDelSur.API.Services;

public class HijoResumen
{
    public int Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Apellido { get; set; } = string.Empty;
    public int CategoriaId { get; set; }
    public string CategoriaNombre { get; set; } = string.Empty;
    public string? EntrenadorNombre { get; set; }
    public DocumentacionJugador? Documentacion { get; set; }
    public int? AsistenciaPorcentaje { get; set; }
    public int AsistenciasTotal { get; set; }
    public List<Asistencia> UltimasAsistencias { get; set; } = new();
    public List<Cuota> Cuotas { get; set; } = new();
    public decimal Adeudado { get; set; }
}

public class FamiliaResumen
{
    public string Contacto { get; set; } = string.Empty;
    public string? Telefono { get; set; }
    public string? Email { get; set; }
    public bool TieneDescuentoHermanos { get; set; }
    public decimal TotalAdeudado { get; set; }
    public int CuotasImpagas { get; set; }
    public List<HijoResumen> Hijos { get; set; } = new();
    public List<Partido> ProximosPartidos { get; set; } = new();
    public List<Partido> UltimosResultados { get; set; } = new();
}

/// <summary>
/// Arma la vista completa de una familia. La usan el portal de la familia y el asistente de IA,
/// que solo recibe estos datos (nunca los de otra familia).
/// </summary>
public static class FamiliaService
{
    private const string SelectPartido = @"
        SELECT p.id, p.categoria_id AS CategoriaId, p.rival, p.fecha, p.hora, p.lugar, p.tipo,
               p.resultado_local AS ResultadoLocal, p.resultado_visitante AS ResultadoVisitante,
               p.estado, c.nombre AS CategoriaNombre,
               (SELECT GROUP_CONCAT(CONCAT(j.apellido, IF(g.cantidad > 1, CONCAT(' x', g.cantidad), ''))
                        ORDER BY g.cantidad DESC SEPARATOR ', ')
                  FROM goleadores g JOIN jugadores j ON j.id = g.jugador_id
                 WHERE g.partido_id = p.id) AS GoleadoresTexto
        FROM partidos p JOIN categorias c ON c.id = p.categoria_id";

    public static async Task<FamiliaResumen> ObtenerResumenAsync(MySqlConnection conn, int grupoId)
    {
        await CuotasService.ActualizarVencidasAsync(conn);

        var resumen = await conn.QueryFirstOrDefaultAsync<FamiliaResumen>(@"
            SELECT nombre_contacto AS Contacto, telefono AS Telefono, email AS Email
            FROM grupos_familiares WHERE id = @grupoId", new { grupoId }) ?? new FamiliaResumen();

        resumen.Hijos = (await conn.QueryAsync<HijoResumen>(@"
            SELECT j.id, j.nombre, j.apellido, j.categoria_id AS CategoriaId,
                   c.nombre AS CategoriaNombre, u.nombre AS EntrenadorNombre
            FROM jugadores j
            JOIN categorias c ON c.id = j.categoria_id
            LEFT JOIN usuarios u ON u.id = c.entrenador_id
            WHERE j.grupo_familiar_id = @grupoId AND j.activo = 1
            ORDER BY j.fecha_nacimiento", new { grupoId })).ToList();

        resumen.TieneDescuentoHermanos = resumen.Hijos.Count > 1;
        if (resumen.Hijos.Count == 0) return resumen;

        var documentacion = await DocumentacionService.ObtenerAsync(conn, grupoFamiliarId: grupoId);

        foreach (var hijo in resumen.Hijos)
        {
            hijo.Documentacion = documentacion.FirstOrDefault(d => d.JugadorId == hijo.Id);

            hijo.Cuotas = (await conn.QueryAsync<Cuota>(@"
                SELECT cu.id, cu.jugador_id AS JugadorId, cu.periodo_mes AS PeriodoMes, cu.periodo_anio AS PeriodoAnio,
                       cu.monto, cu.descuento_hermanos AS DescuentoHermanos, cu.estado,
                       cu.fecha_vencimiento AS FechaVencimiento,
                       (SELECT MAX(p.fecha_pago) FROM pagos p WHERE p.cuota_id = cu.id) AS FechaPago,
                       (SELECT p.metodo_pago FROM pagos p WHERE p.cuota_id = cu.id ORDER BY p.id DESC LIMIT 1) AS MetodoPago
                FROM cuotas cu WHERE cu.jugador_id = @id
                ORDER BY cu.periodo_anio DESC, cu.periodo_mes DESC LIMIT 12", new { id = hijo.Id })).ToList();

            hijo.Adeudado = hijo.Cuotas.Where(c => c.Estado != "pagada").Sum(c => c.Total);

            hijo.UltimasAsistencias = (await conn.QueryAsync<Asistencia>(@"
                SELECT id, jugador_id AS JugadorId, categoria_id AS CategoriaId, fecha, presente
                FROM asistencias WHERE jugador_id = @id ORDER BY fecha DESC LIMIT 8", new { id = hijo.Id })).ToList();

            hijo.AsistenciasTotal = await conn.ExecuteScalarAsync<int>(
                "SELECT COUNT(*) FROM asistencias WHERE jugador_id = @id", new { id = hijo.Id });
            var presentes = await conn.ExecuteScalarAsync<int>(
                "SELECT COUNT(*) FROM asistencias WHERE jugador_id = @id AND presente = 1", new { id = hijo.Id });
            hijo.AsistenciaPorcentaje = hijo.AsistenciasTotal == 0
                ? null
                : (int)Math.Round(presentes * 100.0 / hijo.AsistenciasTotal);
        }

        resumen.TotalAdeudado = resumen.Hijos.Sum(h => h.Adeudado);
        resumen.CuotasImpagas = resumen.Hijos.Sum(h => h.Cuotas.Count(c => c.Estado != "pagada"));

        var categorias = resumen.Hijos.Select(h => h.CategoriaId).Distinct().ToList();

        resumen.ProximosPartidos = (await conn.QueryAsync<Partido>(
            SelectPartido + @" WHERE p.categoria_id IN @categorias AND p.estado = 'programado' AND p.fecha >= CURDATE()
                               ORDER BY p.fecha ASC, p.hora ASC LIMIT 6", new { categorias })).ToList();

        resumen.UltimosResultados = (await conn.QueryAsync<Partido>(
            SelectPartido + @" WHERE p.categoria_id IN @categorias AND p.estado = 'jugado'
                               ORDER BY p.fecha DESC LIMIT 6", new { categorias })).ToList();

        return resumen;
    }
}
