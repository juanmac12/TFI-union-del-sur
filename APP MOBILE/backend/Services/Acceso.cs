using System.Security.Claims;
using Dapper;
using MySqlConnector;

namespace UnionDelSur.API.Services;

/// <summary>
/// Control de acceso por rol (jerarquía Rol → Categoría → Jugador):
/// admin ve todo, entrenador solo sus categorías, familia solo sus hijos.
/// </summary>
public static class Acceso
{
    public const string ClaimGrupoFamiliar = "gf";

    public static int UserId(this ClaimsPrincipal user) =>
        int.TryParse(user.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : 0;

    public static string Rol(this ClaimsPrincipal user) => user.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

    public static bool EsAdmin(this ClaimsPrincipal user) => user.Rol() == "admin";
    public static bool EsEntrenador(this ClaimsPrincipal user) => user.Rol() == "entrenador";
    public static bool EsFamilia(this ClaimsPrincipal user) => user.Rol() == "familia";

    public static int? GrupoFamiliarId(this ClaimsPrincipal user) =>
        int.TryParse(user.FindFirstValue(ClaimGrupoFamiliar), out var g) ? (int?)g : null;

    /// <summary>Ids de categorías visibles para el usuario. null = todas (admin).</summary>
    public static async Task<List<int>?> CategoriasPermitidasAsync(MySqlConnection conn, ClaimsPrincipal user)
    {
        if (user.EsAdmin()) return null;

        if (user.EsEntrenador())
        {
            var propias = await conn.QueryAsync<int>(
                "SELECT id FROM categorias WHERE entrenador_id = @uid AND activo = 1", new { uid = user.UserId() });
            return propias.ToList();
        }

        var grupo = user.GrupoFamiliarId();
        if (grupo == null) return new List<int>();

        var deLosHijos = await conn.QueryAsync<int>(
            "SELECT DISTINCT categoria_id FROM jugadores WHERE grupo_familiar_id = @grupo AND activo = 1", new { grupo });
        return deLosHijos.ToList();
    }

    public static async Task<bool> PuedeVerCategoriaAsync(MySqlConnection conn, ClaimsPrincipal user, int categoriaId)
    {
        var permitidas = await CategoriasPermitidasAsync(conn, user);
        return permitidas == null || permitidas.Contains(categoriaId);
    }

    public static async Task<bool> PuedeVerJugadorAsync(MySqlConnection conn, ClaimsPrincipal user, int jugadorId)
    {
        if (user.EsAdmin()) return true;

        if (user.EsEntrenador())
        {
            return await conn.ExecuteScalarAsync<int>(@"
                SELECT COUNT(*) FROM jugadores j JOIN categorias c ON c.id = j.categoria_id
                WHERE j.id = @jugadorId AND c.entrenador_id = @uid", new { jugadorId, uid = user.UserId() }) > 0;
        }

        var grupo = user.GrupoFamiliarId();
        if (grupo == null) return false;
        return await conn.ExecuteScalarAsync<int>(
            "SELECT COUNT(*) FROM jugadores WHERE id = @jugadorId AND grupo_familiar_id = @grupo",
            new { jugadorId, grupo }) > 0;
    }
}
