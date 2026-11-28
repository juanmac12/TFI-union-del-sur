using Dapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;

namespace UnionDelSur.API.Controllers;

public class UsuarioListado
{
    public int Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Rol { get; set; } = string.Empty;
    public bool Activo { get; set; }
    public int? GrupoFamiliarId { get; set; }
    public string? GrupoFamiliarContacto { get; set; }
    public string? Categorias { get; set; }
}

/// <summary>Cuentas de acceso: el administrador crea entrenadores y familias.</summary>
[ApiController]
[Route("api/usuarios")]
[Authorize(Roles = "admin")]
public class UsuariosController : ControllerBase
{
    private static readonly string[] RolesValidos = { "admin", "entrenador", "familia" };

    private readonly IConfiguration _config;
    public UsuariosController(IConfiguration config) => _config = config;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? rol)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var sql = @"
            SELECT u.id, u.nombre, u.email, u.rol, u.activo,
                   u.grupo_familiar_id AS GrupoFamiliarId,
                   g.nombre_contacto AS GrupoFamiliarContacto,
                   (SELECT GROUP_CONCAT(c.nombre ORDER BY c.nombre SEPARATOR ', ')
                      FROM categorias c WHERE c.entrenador_id = u.id AND c.activo = 1) AS Categorias
            FROM usuarios u
            LEFT JOIN grupos_familiares g ON g.id = u.grupo_familiar_id
            WHERE u.activo = 1";
        if (!string.IsNullOrEmpty(rol)) sql += " AND u.rol = @rol";
        sql += " ORDER BY u.rol, u.nombre";

        return Ok(await conn.QueryAsync<UsuarioListado>(sql, new { rol }));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] UsuarioRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Nombre) || string.IsNullOrWhiteSpace(req.Email))
            return BadRequest(new { message = "Nombre y email son obligatorios" });
        if (!RolesValidos.Contains(req.Rol))
            return BadRequest(new { message = "Rol inválido" });
        if (string.IsNullOrWhiteSpace(req.Password) || req.Password.Length < 6)
            return BadRequest(new { message = "La contraseña debe tener al menos 6 caracteres" });
        if (req.Rol == "familia" && req.GrupoFamiliarId == null)
            return BadRequest(new { message = "Una cuenta de familia debe estar asociada a un grupo familiar" });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        try
        {
            var hash = BCrypt.Net.BCrypt.HashPassword(req.Password);
            var id = await conn.ExecuteScalarAsync<int>(@"
                INSERT INTO usuarios (nombre, email, password_hash, rol, grupo_familiar_id)
                VALUES (@Nombre, @Email, @hash, @Rol, @GrupoFamiliarId);
                SELECT LAST_INSERT_ID();",
                new { Nombre = req.Nombre.Trim(), Email = req.Email.Trim().ToLowerInvariant(), hash, req.Rol,
                      GrupoFamiliarId = req.Rol == "familia" ? req.GrupoFamiliarId : null });
            return Ok(new { id });
        }
        catch (MySqlException ex) when (ex.ErrorCode == MySqlErrorCode.DuplicateKeyEntry)
        {
            return BadRequest(new { message = "Ya existe un usuario con ese email" });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UsuarioRequest req)
    {
        if (!RolesValidos.Contains(req.Rol))
            return BadRequest(new { message = "Rol inválido" });

        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        try
        {
            var rows = await conn.ExecuteAsync(@"
                UPDATE usuarios SET nombre = @Nombre, email = @Email, rol = @Rol, grupo_familiar_id = @GrupoFamiliarId
                WHERE id = @id",
                new { Nombre = req.Nombre.Trim(), Email = req.Email.Trim().ToLowerInvariant(), req.Rol,
                      GrupoFamiliarId = req.Rol == "familia" ? req.GrupoFamiliarId : null, id });
            if (rows == 0) return NotFound();

            // La contraseña solo se cambia si se envía una nueva.
            if (!string.IsNullOrWhiteSpace(req.Password))
            {
                if (req.Password.Length < 6)
                    return BadRequest(new { message = "La contraseña debe tener al menos 6 caracteres" });
                await conn.ExecuteAsync("UPDATE usuarios SET password_hash = @hash WHERE id = @id",
                    new { hash = BCrypt.Net.BCrypt.HashPassword(req.Password), id });
            }
            return NoContent();
        }
        catch (MySqlException ex) when (ex.ErrorCode == MySqlErrorCode.DuplicateKeyEntry)
        {
            return BadRequest(new { message = "Ya existe un usuario con ese email" });
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        await using var conn = new MySqlConnection(_config.GetConnectionString("Default"));
        var admins = await conn.ExecuteScalarAsync<int>(
            "SELECT COUNT(*) FROM usuarios WHERE rol = 'admin' AND activo = 1 AND id <> @id", new { id });
        var esAdmin = await conn.ExecuteScalarAsync<int>(
            "SELECT COUNT(*) FROM usuarios WHERE id = @id AND rol = 'admin'", new { id });
        if (esAdmin > 0 && admins == 0)
            return BadRequest(new { message = "No se puede dar de baja al único administrador" });

        await conn.ExecuteAsync("UPDATE usuarios SET activo = 0 WHERE id = @id", new { id });
        await conn.ExecuteAsync("UPDATE categorias SET entrenador_id = NULL WHERE entrenador_id = @id", new { id });
        return NoContent();
    }
}

public record UsuarioRequest(string Nombre, string Email, string Rol, string? Password, int? GrupoFamiliarId);
