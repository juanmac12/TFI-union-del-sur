using Dapper;
using MySqlConnector;

namespace UnionDelSur.API.Data;

/// <summary>
/// Cambios de esquema que se aplican sobre una base ya creada (columnas nuevas).
/// Es idempotente: consulta information_schema antes de cada ALTER.
/// </summary>
public static class Migraciones
{
    public static async Task AplicarAsync(MySqlConnection conn, string dbName)
    {
        // Rol familia: a qué grupo familiar pertenece la cuenta
        await AgregarColumnaAsync(conn, dbName, "usuarios", "grupo_familiar_id", "INT NULL");

        // Monto de la cuota mensual por categoría
        await AgregarColumnaAsync(conn, dbName, "categorias", "monto_cuota", "DECIMAL(10,2) NOT NULL DEFAULT 15000");

        // Partidos de liga y amistosos
        await AgregarColumnaAsync(conn, dbName, "partidos", "tipo", "ENUM('liga','amistoso') NOT NULL DEFAULT 'liga'");

        // Historial de recordatorios generados (con o sin IA)
        await conn.ExecuteAsync(@"
            CREATE TABLE IF NOT EXISTS recordatorios (
                id INT AUTO_INCREMENT PRIMARY KEY,
                tipo VARCHAR(20) NOT NULL,
                jugadores VARCHAR(500) NOT NULL,
                texto TEXT NOT NULL,
                generado_por_ia TINYINT(1) NOT NULL DEFAULT 0,
                usuario_id INT NULL,
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
            );");
    }

    private static async Task AgregarColumnaAsync(MySqlConnection conn, string dbName, string tabla, string columna, string definicion)
    {
        var existe = await conn.ExecuteScalarAsync<int>(@"
            SELECT COUNT(*) FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = @dbName AND TABLE_NAME = @tabla AND COLUMN_NAME = @columna",
            new { dbName, tabla, columna });

        if (existe == 0)
            await conn.ExecuteAsync($"ALTER TABLE `{tabla}` ADD COLUMN `{columna}` {definicion};");
    }
}
