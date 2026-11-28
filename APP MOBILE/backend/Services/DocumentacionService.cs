using Dapper;
using MySqlConnector;

namespace UnionDelSur.API.Services;

/// <summary>Estado de seguro y carnet de un jugador, y si está habilitado para jugar.</summary>
public class DocumentacionJugador
{
    public int JugadorId { get; set; }
    public string JugadorNombre { get; set; } = string.Empty;
    public int CategoriaId { get; set; }
    public string CategoriaNombre { get; set; } = string.Empty;
    public string? Contacto { get; set; }
    public string? Telefono { get; set; }

    public int? SeguroId { get; set; }
    public string? NumeroPoliza { get; set; }
    public DateTime? SeguroDesde { get; set; }
    public DateTime? SeguroHasta { get; set; }

    public int? CarnetId { get; set; }
    public string? NumeroCarnet { get; set; }
    public string? CarnetTemporada { get; set; }
    public string? CarnetEstadoDb { get; set; }
    public DateTime? CarnetEmision { get; set; }
    public DateTime? CarnetVencimiento { get; set; }

    // Calculados (no vienen de la consulta)
    public string SeguroEstado { get; set; } = "sin_seguro";   // vigente | por_vencer | vencido | sin_seguro
    public string CarnetEstado { get; set; } = "sin_carnet";   // activo | por_vencer | vencido | pendiente | sin_carnet
    public int? SeguroDiasRestantes { get; set; }
    public bool Habilitado { get; set; }
    public string? MotivoBloqueo { get; set; }
}

public static class DocumentacionService
{
    /// <summary>Días de anticipación con los que se avisa un vencimiento.</summary>
    public const int DiasAlerta = 15;

    /// <param name="categoriaIds">null = todas las categorías.</param>
    /// <param name="grupoFamiliarId">si se indica, solo los jugadores de esa familia.</param>
    public static async Task<List<DocumentacionJugador>> ObtenerAsync(
        MySqlConnection conn, IEnumerable<int>? categoriaIds = null, int? grupoFamiliarId = null, int? jugadorId = null)
    {
        var ids = categoriaIds?.ToList();
        if (ids != null && ids.Count == 0) return new List<DocumentacionJugador>();

        var sql = @"
            SELECT j.id AS JugadorId, CONCAT(j.apellido, ', ', j.nombre) AS JugadorNombre,
                   j.categoria_id AS CategoriaId, c.nombre AS CategoriaNombre,
                   g.nombre_contacto AS Contacto, g.telefono AS Telefono,
                   s.id AS SeguroId, s.numero_poliza AS NumeroPoliza,
                   s.vigente_desde AS SeguroDesde, s.vigente_hasta AS SeguroHasta,
                   cl.id AS CarnetId, cl.numero_carnet AS NumeroCarnet, cl.temporada AS CarnetTemporada,
                   cl.estado AS CarnetEstadoDb, cl.fecha_emision AS CarnetEmision,
                   cl.fecha_vencimiento AS CarnetVencimiento
            FROM jugadores j
            JOIN categorias c ON c.id = j.categoria_id
            LEFT JOIN grupos_familiares g ON g.id = j.grupo_familiar_id
            LEFT JOIN seguros s ON s.id = (
                SELECT s2.id FROM seguros s2 WHERE s2.jugador_id = j.id
                ORDER BY s2.vigente_hasta DESC, s2.id DESC LIMIT 1)
            LEFT JOIN carnets_liga cl ON cl.id = (
                SELECT c2.id FROM carnets_liga c2 WHERE c2.jugador_id = j.id
                ORDER BY c2.id DESC LIMIT 1)
            WHERE j.activo = 1";

        if (ids != null) sql += " AND j.categoria_id IN @ids";
        if (grupoFamiliarId.HasValue) sql += " AND j.grupo_familiar_id = @grupoFamiliarId";
        if (jugadorId.HasValue) sql += " AND j.id = @jugadorId";
        sql += " ORDER BY c.nombre, j.apellido, j.nombre";

        var lista = (await conn.QueryAsync<DocumentacionJugador>(sql, new { ids, grupoFamiliarId, jugadorId })).ToList();
        foreach (var d in lista) Calcular(d, DateTime.Today);
        return lista;
    }

    public static void Calcular(DocumentacionJugador d, DateTime hoy)
    {
        // Seguro
        if (d.SeguroId == null || d.SeguroHasta == null)
        {
            d.SeguroEstado = "sin_seguro";
        }
        else
        {
            var dias = (d.SeguroHasta.Value.Date - hoy).Days;
            d.SeguroDiasRestantes = dias;
            d.SeguroEstado = dias < 0 ? "vencido" : dias <= DiasAlerta ? "por_vencer" : "vigente";
        }

        // Carnet
        if (d.CarnetId == null)
        {
            d.CarnetEstado = "sin_carnet";
        }
        else if (d.CarnetEstadoDb == "pendiente")
        {
            d.CarnetEstado = "pendiente";
        }
        else if (d.CarnetEstadoDb == "vencido" || (d.CarnetVencimiento.HasValue && d.CarnetVencimiento.Value.Date < hoy))
        {
            d.CarnetEstado = "vencido";
        }
        else if (d.CarnetVencimiento.HasValue && (d.CarnetVencimiento.Value.Date - hoy).Days <= DiasAlerta)
        {
            d.CarnetEstado = "por_vencer";
        }
        else
        {
            d.CarnetEstado = "activo";
        }

        var seguroOk = d.SeguroEstado == "vigente" || d.SeguroEstado == "por_vencer";
        var carnetOk = d.CarnetEstado == "activo" || d.CarnetEstado == "por_vencer";
        d.Habilitado = seguroOk && carnetOk;

        if (!d.Habilitado)
        {
            var motivos = new List<string>();
            if (!seguroOk) motivos.Add(d.SeguroEstado == "vencido" ? "seguro vencido" : "sin seguro");
            if (!carnetOk) motivos.Add(d.CarnetEstado switch
            {
                "vencido" => "carnet vencido",
                "pendiente" => "carnet en trámite",
                _ => "sin carnet"
            });
            d.MotivoBloqueo = string.Join(" y ", motivos);
        }
    }

    /// <summary>Mantiene la columna estado de seguros y carnets coherente con las fechas.</summary>
    public static async Task ActualizarEstadosAsync(MySqlConnection conn)
    {
        await conn.ExecuteAsync("UPDATE seguros SET estado = 'vencido' WHERE estado = 'vigente' AND vigente_hasta < CURDATE()");
        await conn.ExecuteAsync("UPDATE seguros SET estado = 'vigente' WHERE estado = 'vencido' AND vigente_hasta >= CURDATE()");
        await conn.ExecuteAsync(@"UPDATE carnets_liga SET estado = 'vencido'
                                  WHERE estado = 'activo' AND fecha_vencimiento IS NOT NULL AND fecha_vencimiento < CURDATE()");
    }
}
