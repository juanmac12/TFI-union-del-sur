using Dapper;
using MySqlConnector;

namespace UnionDelSur.API.Services;

public class JugadorParaCuota
{
    public int Id { get; set; }
    public decimal MontoCategoria { get; set; }
    public int Hermanos { get; set; }
}

/// <summary>
/// Regla de negocio de cuotas: una cuota por jugador y período, con el monto de su
/// categoría y 10% de descuento si tiene al menos un hermano activo en el club.
/// </summary>
public static class CuotasService
{
    public const decimal PorcentajeHermanos = 0.10m;
    public const int DiaVencimiento = 10;

    public static decimal CalcularDescuento(decimal monto, int hermanosActivos) =>
        hermanosActivos > 0 ? Math.Round(monto * PorcentajeHermanos, 2) : 0m;

    /// <returns>Cantidad de cuotas nuevas (las que ya existían no se duplican).</returns>
    public static async Task<int> GenerarAsync(MySqlConnection conn, int mes, int anio, decimal? montoFijo)
    {
        var jugadores = await conn.QueryAsync<JugadorParaCuota>(@"
            SELECT j.id AS Id, c.monto_cuota AS MontoCategoria,
                   (SELECT COUNT(*) FROM jugadores h
                     WHERE h.grupo_familiar_id = j.grupo_familiar_id AND h.id <> j.id AND h.activo = 1) AS Hermanos
            FROM jugadores j
            JOIN categorias c ON c.id = j.categoria_id
            WHERE j.activo = 1");

        var fechaVenc = new DateTime(anio, mes, DiaVencimiento);
        var generadas = 0;

        foreach (var j in jugadores)
        {
            var monto = montoFijo.HasValue && montoFijo.Value > 0 ? montoFijo.Value : j.MontoCategoria;
            var descuento = CalcularDescuento(monto, j.Hermanos);

            generadas += await conn.ExecuteAsync(@"
                INSERT IGNORE INTO cuotas (jugador_id, periodo_mes, periodo_anio, monto, descuento_hermanos, fecha_vencimiento)
                VALUES (@JugadorId, @mes, @anio, @monto, @descuento, @fechaVenc)",
                new { JugadorId = j.Id, mes, anio, monto, descuento, fechaVenc });
        }

        return generadas;
    }

    /// <summary>Pasa a 'vencida' toda cuota pendiente cuya fecha de vencimiento ya pasó.</summary>
    public static Task ActualizarVencidasAsync(MySqlConnection conn) =>
        conn.ExecuteAsync("UPDATE cuotas SET estado = 'vencida' WHERE estado = 'pendiente' AND fecha_vencimiento < CURDATE()");
}
