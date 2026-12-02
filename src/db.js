import { neon } from '@neondatabase/serverless';

// Un Worker no mantiene conexiones abiertas: se crea el cliente
// en cada petición con la cadena DATABASE_URL.
// Siempre con parámetros ($1, $2...) para evitar inyección SQL.
export function crearBd(databaseUrl) {
  const sql = neon(databaseUrl);

  return {
    async verificar() {
      await sql.query('SELECT 1');
    },

    async registrar({ personajeId, afinidad }) {
      const filas = await sql.query(
        `INSERT INTO consultas (personaje_id, afinidad)
         VALUES ($1, $2)
         RETURNING id, personaje_id AS "personajeId", afinidad, creado_en AS "creadoEn"`,
        [personajeId, afinidad],
      );
      return filas[0];
    },

    // Cuántas veces salió cada personaje
    async estadisticas() {
      const filas = await sql.query(
        `SELECT personaje_id AS "personajeId", COUNT(*)::int AS total
         FROM consultas
         GROUP BY personaje_id
         ORDER BY total DESC, personaje_id`,
      );
      const total = filas.reduce((suma, fila) => suma + fila.total, 0);
      return { total, personajes: filas };
    },
  };
}
