using Dapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using MySqlConnector;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using UnionDelSur.API.DTOs;
using UnionDelSur.API.Models;
using UnionDelSur.API.Services;

namespace UnionDelSur.API.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IConfiguration _config;

    public AuthController(IConfiguration config)
    {
        _config = config;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var connStr = _config.GetConnectionString("Default");
        await using var conn = new MySqlConnection(connStr);

        var usuario = await conn.QueryFirstOrDefaultAsync<Usuario>(@"
            SELECT id, nombre, email, password_hash AS PasswordHash, rol, activo,
                   grupo_familiar_id AS GrupoFamiliarId
            FROM usuarios WHERE email = @Email AND activo = 1",
            new { request.Email });

        if (usuario == null || !BCrypt.Net.BCrypt.Verify(request.Password, usuario.PasswordHash))
            return Unauthorized(new { message = "Credenciales inválidas" });

        var token = GenerarToken(usuario);
        return Ok(new LoginResponse(token, usuario.Nombre, usuario.Rol, usuario.Id, usuario.Email));
    }

    // Datos de la sesión actual (la app la usa para validar el token guardado al abrir).
    [HttpGet("me")]
    [Authorize]
    public IActionResult Me() => Ok(new
    {
        id = User.UserId(),
        nombre = User.FindFirstValue(ClaimTypes.Name),
        email = User.FindFirstValue(ClaimTypes.Email),
        rol = User.Rol(),
        grupoFamiliarId = User.GrupoFamiliarId()
    });

    private string GenerarToken(Usuario usuario)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiry = DateTime.UtcNow.AddHours(double.Parse(_config["Jwt:ExpiryHours"]!));

        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, usuario.Id.ToString()),
            new Claim(ClaimTypes.Name, usuario.Nombre),
            new Claim(ClaimTypes.Email, usuario.Email),
            new Claim(ClaimTypes.Role, usuario.Rol)
        };

        // El grupo familiar viaja en el token para filtrar los datos de la familia sin consultar de nuevo.
        if (usuario.GrupoFamiliarId.HasValue)
            claims.Add(new Claim(Acceso.ClaimGrupoFamiliar, usuario.GrupoFamiliarId.Value.ToString()));

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: expiry,
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
