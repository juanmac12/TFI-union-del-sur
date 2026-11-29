using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Controllers;

/// <summary>Portal de la familia: todo lo que una madre/padre/tutor puede ver de sus hijos.</summary>
[ApiController]
[Route("api/familia")]
[Authorize(Roles = "familia")]
public class FamiliaController : ControllerBase
{
    private readonly IConfiguration _config;
    public FamiliaController(IConfiguration config) => _config = config;

    [HttpGet("resumen")]
    public async Task<IActionResult> Resumen()
    {
        var grupo = User.GrupoFamiliarId();
        if (grupo == null)
            return BadRequest(new { message = "Tu cuenta todavía no está asociada a un grupo familiar. Pedile a Secretaría que la vincule." });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        return Ok(await FamiliaService.ObtenerResumenAsync(conn, grupo.Value));
    }
}
