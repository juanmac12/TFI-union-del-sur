using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Controllers;

/// <summary>
/// Estado de seguro + carnet por jugador y habilitación para jugar.
/// Es la vista que usa la pantalla "Documentación" (admin) y el control previo al partido (entrenador).
/// </summary>
[ApiController]
[Route("api/documentacion")]
[Authorize]
public class DocumentacionController : ControllerBase
{
    private readonly IConfiguration _config;
    public DocumentacionController(IConfiguration config) => _config = config;

    // filtro: todos | alertas (algo vencido, por vencer o faltante) | no_habilitados
    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] int? categoriaId, [FromQuery] string? filtro)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        await DocumentacionService.ActualizarEstadosAsync(conn);

        List<DocumentacionJugador> lista;
        if (User.EsFamilia())
        {
            var grupo = User.GrupoFamiliarId();
            lista = grupo == null
                ? new List<DocumentacionJugador>()
                : await DocumentacionService.ObtenerAsync(conn, grupoFamiliarId: grupo);
        }
        else
        {
            var permitidas = await Acceso.CategoriasPermitidasAsync(conn, User);
            lista = await DocumentacionService.ObtenerAsync(conn, permitidas);
        }

        IEnumerable<DocumentacionJugador> resultado = lista;
        if (categoriaId.HasValue) resultado = resultado.Where(d => d.CategoriaId == categoriaId.Value);
        if (filtro == "alertas")
            resultado = resultado.Where(d => d.SeguroEstado != "vigente" || d.CarnetEstado != "activo");
        else if (filtro == "no_habilitados")
            resultado = resultado.Where(d => !d.Habilitado);

        return Ok(resultado);
    }
}
