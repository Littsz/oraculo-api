-- Ejecutar en Neon: SQL Editor (rama production, base neondb)
CREATE TABLE consultas (
    id           INTEGER     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    personaje_id VARCHAR(30) NOT NULL,
    afinidad     SMALLINT    NOT NULL CHECK (afinidad BETWEEN 0 AND 100),
    creado_en    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Comprobar: debe salir vacia (0 filas)
SELECT * FROM consultas;
