using Dapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
using System.Globalization;
using System.Text;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Controllers;

[ApiController]
[Route("api/ia")]
[Authorize]
public class IaController : ControllerBase
{
    private static readonly CultureInfo Ar = new("es-AR");

    private readonly IConfiguration _config;
    private readonly ClaudeService _claude;

    public IaController(IConfiguration config, ClaudeService claude)
    {
        _config = config;
        _claude = claude;
    }

    // ─────────────────────────────────────────────────────────────────────
    // Caso de uso 1 (Administración): recordatorio personalizado para las familias
    // ─────────────────────────────────────────────────────────────────────
    [HttpPost("recordatorio")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Recordatorio([FromBody] RecordatorioRequest req)
    {
        if (req.JugadorIds == null || req.JugadorIds.Count == 0)
            return BadRequest(new { message = "Seleccioná al menos un jugador" });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        await CuotasService.ActualizarVencidasAsync(conn);

        var ids = req.JugadorIds.Distinct().ToList();
        var docs = (await DocumentacionService.ObtenerAsync(conn)).Where(d => ids.Contains(d.JugadorId)).ToList();
        if (docs.Count == 0) return BadRequest(new { message = "No se encontraron los jugadores seleccionados" });

        var deudas = (await conn.QueryAsync<(int JugadorId, long Cuotas, decimal Total)>(@"
            SELECT jugador_id AS JugadorId, COUNT(*) AS Cuotas, SUM(monto - descuento_hermanos) AS Total
            FROM cuotas WHERE estado <> 'pagada' AND jugador_id IN @ids
            GROUP BY jugador_id", new { ids })).ToDictionary(d => d.JugadorId);

        // Datos concretos de cada jugador según el motivo del recordatorio
        var detalle = new StringBuilder();
        foreach (var d in docs)
        {
            var linea = req.Tipo switch
            {
                "morosidad" => deudas.TryGetValue(d.JugadorId, out var deuda)
                    ? $"{deuda.Cuotas} cuota(s) impaga(s) por un total de {deuda.Total.ToString("C0", Ar)}"
                    : "sin cuotas impagas",
                "seguro" => d.SeguroEstado switch
                {
                    "vencido" => $"seguro vencido el {d.SeguroHasta:dd/MM/yyyy}",
                    "por_vencer" => $"seguro que vence el {d.SeguroHasta:dd/MM/yyyy}",
                    "sin_seguro" => "sin seguro cargado",
                    _ => $"seguro vigente hasta el {d.SeguroHasta:dd/MM/yyyy}"
                },
                "carnet" => d.CarnetEstado switch
                {
                    "vencido" => "carnet de liga vencido",
                    "por_vencer" => $"carnet de liga que vence el {d.CarnetVencimiento:dd/MM/yyyy}",
                    "pendiente" => "carnet de liga en trámite",
                    "sin_carnet" => "sin carnet de liga",
                    _ => "carnet de liga al día"
                },
                _ => "documentación pendiente"
            };
            detalle.AppendLine($"- {d.JugadorNombre} ({d.CategoriaNombre}): {linea}");
        }

        var motivo = req.Tipo switch
        {
            "morosidad" => "cuotas mensuales pendientes de pago",
            "seguro" => "el seguro deportivo vencido o próximo a vencer",
            "carnet" => "el carnet de liga vencido o pendiente de tramitar",
            _ => "documentación pendiente"
        };

        var system =
            "Sos la secretaría de la Fundación Unión del Sur, un club de fútbol formativo de Resistencia, Chaco. " +
            "Redactás mensajes para enviar por WhatsApp a las familias: en español rioplatense, cordiales, breves " +
            "(máximo 8 líneas), sin emojis ni formato Markdown. Usá solo los datos que te pasan; no inventes montos ni fechas. " +
            "Cerrá con 'Gracias, Secretaría Unión del Sur'.";
        var pedido = $"Escribí un recordatorio para la familia sobre {motivo}.\n\nDatos:\n{detalle}";

        var mensaje = await _claude.GenerarAsync(system, new[] { new MensajeChat("user", pedido) }, 1500);
        var generadoPorIa = mensaje != null;

        mensaje ??=
            $"Estimada familia:\n\nLes escribimos desde la Secretaría de Unión del Sur para recordarles que registramos {motivo}:\n\n" +
            $"{detalle}\nLes pedimos que se acerquen a la secretaría del club o respondan este mensaje para regularizar la situación.\n\n" +
            "Gracias, Secretaría Unión del Sur";

        mensaje = mensaje.Replace("\r\n", "\n");

        await conn.ExecuteAsync(@"
            INSERT INTO recordatorios (tipo, jugadores, texto, generado_por_ia, usuario_id)
            VALUES (@tipo, @jugadores, @texto, @ia, @uid)",
            new
            {
                tipo = req.Tipo,
                jugadores = Truncar(string.Join("; ", docs.Select(d => d.JugadorNombre)), 500),
                texto = mensaje,
                ia = generadoPorIa,
                uid = User.UserId()
            });

        return Ok(new { mensaje, generadoPorIa });
    }

    [HttpGet("recordatorios")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Historial()
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var filas = await conn.QueryAsync<dynamic>(@"
            SELECT id, tipo, jugadores, texto, generado_por_ia AS generadoPorIa, created_at AS fecha
            FROM recordatorios ORDER BY id DESC LIMIT 20");
        return Ok(filas);
    }

    // ─────────────────────────────────────────────────────────────────────
    // Caso de uso 2 (Familia): asistente que responde con los datos de esa familia
    // ─────────────────────────────────────────────────────────────────────
    [HttpPost("chat")]
    [Authorize(Roles = "familia")]
    public async Task<IActionResult> Chat([FromBody] ChatRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Pregunta))
            return BadRequest(new { message = "Escribí tu consulta" });

        var grupo = User.GrupoFamiliarId();
        if (grupo == null)
            return Ok(new { respuesta = "Tu cuenta todavía no está asociada a un grupo familiar. Pedile a Secretaría que la vincule.", generadoPorIa = false });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var familia = await FamiliaService.ObtenerResumenAsync(conn, grupo.Value);
        var contexto = ArmarContexto(familia);

        var system =
            "Sos el asistente virtual de la Fundación Unión del Sur, un club de fútbol formativo de Resistencia, Chaco. " +
            "Respondés consultas de una familia del club en español rioplatense, con calidez y en pocas líneas, sin Markdown. " +
            "Usá ÚNICAMENTE los datos de la familia que figuran abajo: no inventes montos, fechas ni resultados, y no des " +
            "información de otras familias o jugadores. Si la respuesta no está en los datos, decilo y sugerí consultar en Secretaría.\n\n" +
            $"Fecha de hoy: {DateTime.Today:dd/MM/yyyy}\n\nDATOS DE LA FAMILIA\n{contexto}";

        // Historial reciente (la conversación la guarda la app) + la pregunta nueva
        var mensajes = new List<MensajeChat>();
        foreach (var m in (req.Historial ?? new List<MensajeChat>()).TakeLast(8))
        {
            var rol = m.Rol == "assistant" ? "assistant" : "user";
            if (mensajes.Count == 0 && rol != "user") continue;           // debe empezar el usuario
            if (mensajes.Count > 0 && mensajes[^1].Rol == rol) continue;  // y alternar los roles
            if (!string.IsNullOrWhiteSpace(m.Texto)) mensajes.Add(new MensajeChat(rol, m.Texto));
        }
        if (mensajes.Count > 0 && mensajes[^1].Rol == "user") mensajes.RemoveAt(mensajes.Count - 1);
        mensajes.Add(new MensajeChat("user", req.Pregunta.Trim()));

        var respuesta = await _claude.GenerarAsync(system, mensajes);
        var generadoPorIa = respuesta != null;
        respuesta ??= ResponderSinIa(req.Pregunta, familia);

        return Ok(new { respuesta, generadoPorIa });
    }

    // Texto con los datos de la familia que recibe el modelo (y nada más).
    private static string ArmarContexto(FamiliaResumen f)
    {
        var sb = new StringBuilder();
        sb.AppendLine($"Contacto: {f.Contacto}");
        sb.AppendLine($"Descuento por hermanos (10%): {(f.TieneDescuentoHermanos ? "sí" : "no")}");
        sb.AppendLine($"Total adeudado: {f.TotalAdeudado.ToString("C0", Ar)} en {f.CuotasImpagas} cuota(s)");

        foreach (var h in f.Hijos)
        {
            sb.AppendLine();
            sb.AppendLine($"Hijo/a: {h.Nombre} {h.Apellido} — categoría {h.CategoriaNombre} (DT: {h.EntrenadorNombre ?? "sin asignar"})");
            foreach (var c in h.Cuotas.Take(6))
            {
                var desc = c.DescuentoHermanos > 0 ? $" (incluye descuento por hermanos de {c.DescuentoHermanos.ToString("C0", Ar)})" : "";
                sb.AppendLine($"  Cuota {c.PeriodoMes:00}/{c.PeriodoAnio}: {c.Total.ToString("C0", Ar)}{desc}, estado {c.Estado}, vence {c.FechaVencimiento:dd/MM/yyyy}");
            }

            var d = h.Documentacion;
            if (d != null)
            {
                sb.AppendLine($"  Seguro: {TextoSeguro(d)}");
                sb.AppendLine($"  Carnet de liga: {TextoCarnet(d)}");
                sb.AppendLine($"  Habilitado para jugar: {(d.Habilitado ? "sí" : $"no ({d.MotivoBloqueo})")}");
            }

            sb.AppendLine(h.AsistenciaPorcentaje.HasValue
                ? $"  Asistencia a entrenamientos: {h.AsistenciaPorcentaje}% ({h.AsistenciasTotal} registrados)"
                : "  Asistencia a entrenamientos: sin registros");
        }

        sb.AppendLine();
        sb.AppendLine("Próximos partidos:");
        if (f.ProximosPartidos.Count == 0) sb.AppendLine("  (ninguno programado)");
        foreach (var p in f.ProximosPartidos)
            sb.AppendLine($"  {p.CategoriaNombre}: {p.Fecha:dddd dd/MM} a las {p.Hora} vs {p.Rival} ({p.Lugar}, {p.Tipo})");

        sb.AppendLine("Últimos resultados:");
        if (f.UltimosResultados.Count == 0) sb.AppendLine("  (sin partidos jugados)");
        foreach (var p in f.UltimosResultados)
            sb.AppendLine($"  {p.CategoriaNombre}: {TextoResultado(p)} el {p.Fecha:dd/MM}{(string.IsNullOrEmpty(p.GoleadoresTexto) ? "" : $" — goles: {p.GoleadoresTexto}")}");

        return sb.ToString();
    }

    // Respuesta por reglas para las consultas frecuentes cuando no hay API key (o la API falla).
    private static string ResponderSinIa(string pregunta, FamiliaResumen f)
    {
        var q = pregunta.ToLowerInvariant();
        bool Tiene(params string[] claves) => claves.Any(c => q.Contains(c));
        var sb = new StringBuilder();

        if (f.Hijos.Count == 0)
            return "Todavía no hay jugadores asociados a tu familia. Consultá en Secretaría.";

        if (Tiene("cuota", "deb", "deuda", "pag", "al día", "al dia", "moros", "cuenta", "descuento"))
        {
            if (f.CuotasImpagas == 0)
                sb.AppendLine("¡Estás al día! No tenés cuotas pendientes.");
            else
                sb.AppendLine($"Tenés {f.CuotasImpagas} cuota(s) pendiente(s) por un total de {f.TotalAdeudado.ToString("C0", Ar)}:");

            foreach (var h in f.Hijos)
                foreach (var c in h.Cuotas.Where(c => c.Estado != "pagada"))
                    sb.AppendLine($"• {h.Nombre}: {c.PeriodoMes:00}/{c.PeriodoAnio} — {c.Total.ToString("C0", Ar)} ({c.Estado}, {(c.Estado == "vencida" ? "venció" : "vence")} el {c.FechaVencimiento:dd/MM})");

            if (f.TieneDescuentoHermanos)
                sb.AppendLine("Tus cuotas ya tienen aplicado el 10% de descuento por hermanos.");
        }
        else if (Tiene("partido", "juega", "jugar", "cuándo", "cuando", "fixture", "resultado", "salió", "salio", "finde", "fin de semana"))
        {
            if (Tiene("resultado", "salió", "salio", "ganó", "gano"))
            {
                if (f.UltimosResultados.Count == 0) sb.AppendLine("Todavía no hay resultados cargados.");
                foreach (var p in f.UltimosResultados.Take(4))
                    sb.AppendLine($"• {p.CategoriaNombre}: {TextoResultado(p)} ({p.Fecha:dd/MM})");
            }
            else
            {
                if (f.ProximosPartidos.Count == 0) sb.AppendLine("No hay partidos programados por ahora.");
                foreach (var p in f.ProximosPartidos.Take(4))
                    sb.AppendLine($"• {p.CategoriaNombre}: {p.Fecha.ToString("dddd dd/MM", Ar)} a las {p.Hora} vs {p.Rival} ({(p.Lugar == "local" ? "de local" : "de visitante")})");
            }
        }
        else if (Tiene("seguro", "carnet", "habilit", "póliza", "poliza", "document", "vence"))
        {
            foreach (var h in f.Hijos)
            {
                var d = h.Documentacion;
                if (d == null) continue;
                sb.AppendLine($"• {h.Nombre}: seguro {TextoSeguro(d)}; carnet {TextoCarnet(d)}. " +
                              (d.Habilitado ? "Está habilitado para jugar." : $"No está habilitado para jugar ({d.MotivoBloqueo})."));
            }
        }
        else if (Tiene("asist", "falt", "entren", "presente"))
        {
            foreach (var h in f.Hijos)
                sb.AppendLine(h.AsistenciaPorcentaje.HasValue
                    ? $"• {h.Nombre}: {h.AsistenciaPorcentaje}% de asistencia en {h.AsistenciasTotal} entrenamientos."
                    : $"• {h.Nombre}: todavía no tiene asistencias registradas.");
        }
        else
        {
            sb.AppendLine("Puedo ayudarte con estas consultas sobre tus hijos:");
            sb.AppendLine("• ¿Estoy al día con la cuota?");
            sb.AppendLine("• ¿Cuándo juega mi hijo?");
            sb.AppendLine("• ¿Vence pronto el seguro?");
            sb.AppendLine("• ¿Cómo viene la asistencia?");
        }

        return sb.ToString().Replace("\r\n", "\n").Trim();
    }

    private static string TextoSeguro(DocumentacionJugador d) => d.SeguroEstado switch
    {
        "vigente" => $"vigente hasta el {d.SeguroHasta:dd/MM/yyyy}",
        "por_vencer" => $"vence pronto, el {d.SeguroHasta:dd/MM/yyyy} (en {d.SeguroDiasRestantes} días)",
        "vencido" => $"vencido desde el {d.SeguroHasta:dd/MM/yyyy}",
        _ => "sin seguro cargado"
    };

    private static string TextoCarnet(DocumentacionJugador d) => d.CarnetEstado switch
    {
        "activo" => $"activo (temporada {d.CarnetTemporada})",
        "por_vencer" => $"activo, vence el {d.CarnetVencimiento:dd/MM/yyyy}",
        "vencido" => "vencido",
        "pendiente" => "en trámite",
        _ => "sin carnet"
    };

    // "Unión del Sur 2 - 1 Sarmiento" respetando quién fue local.
    private static string TextoResultado(Models.Partido p) => p.Lugar == "local"
        ? $"Unión del Sur {p.ResultadoLocal} - {p.ResultadoVisitante} {p.Rival}"
        : $"{p.Rival} {p.ResultadoLocal} - {p.ResultadoVisitante} Unión del Sur";

    private static string Truncar(string texto, int max) => texto.Length <= max ? texto : texto[..max];
}

public record RecordatorioRequest(string Tipo, List<int> JugadorIds);
public record ChatRequest(string Pregunta, List<MensajeChat>? Historial = null);
