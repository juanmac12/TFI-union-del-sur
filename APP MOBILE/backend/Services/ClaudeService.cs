using System.Text;
using System.Text.Json;

namespace UnionDelSur.API.Services;

public record MensajeChat(string Rol, string Texto);

/// <summary>
/// Cliente mínimo de la API de Anthropic (Messages API). Si no hay API key configurada
/// devuelve null y quien lo llama responde con su versión sin IA.
/// </summary>
public class ClaudeService
{
    private const string Endpoint = "https://api.anthropic.com/v1/messages";
    private const string ModeloPorDefecto = "claude-haiku-5-5";

    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(45) };

    private readonly IConfiguration _config;
    private readonly ILogger<ClaudeService> _logger;

    public ClaudeService(IConfiguration config, ILogger<ClaudeService> logger)
    {
        _config = config;
        _logger = logger;
    }

    public bool Disponible => !string.IsNullOrWhiteSpace(_config["Anthropic:ApiKey"]);

    /// <returns>El texto generado, o null si no hay API key o la llamada falló.</returns>
    public async Task<string?> GenerarAsync(string system, IEnumerable<MensajeChat> mensajes, int maxTokens = 2000)
    {
        var apiKey = _config["Anthropic:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey)) return null;

        var modelo = _config["Anthropic:Model"];
        if (string.IsNullOrWhiteSpace(modelo)) modelo = ModeloPorDefecto;

        var body = new
        {
            model = modelo,
            max_tokens = maxTokens,
            system,
            messages = mensajes.Select(m => new { role = m.Rol, content = m.Texto }).ToArray()
        };

        try
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, Endpoint);
            request.Headers.Add("x-api-key", apiKey);
            request.Headers.Add("anthropic-version", "2023-06-01");
            request.Content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");

            using var response = await Http.SendAsync(request);
            var json = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning("La API de Anthropic respondió {Status}: {Body}", (int)response.StatusCode, json);
                return null;
            }

            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;

            if (root.TryGetProperty("stop_reason", out var stop) && stop.GetString() == "refusal")
                return null;

            // La respuesta puede traer bloques que no son texto (por ejemplo, de razonamiento):
            // se juntan solo los de tipo "text".
            var texto = new StringBuilder();
            foreach (var bloque in root.GetProperty("content").EnumerateArray())
            {
                if (bloque.TryGetProperty("type", out var tipo) && tipo.GetString() == "text")
                    texto.Append(bloque.GetProperty("text").GetString());
            }

            var resultado = texto.ToString().Trim();
            return resultado.Length == 0 ? null : resultado;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "No se pudo consultar la API de Anthropic");
            return null;
        }
    }
}
