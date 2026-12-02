import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { ZodError } from 'zod';
import { crearBd } from './db.js';
import { consultaSchema } from './schemas.js';

const app = new Hono();

app.use('*', cors());

const bd = (c) => crearBd(c.env.DATABASE_URL);

// Lee el JSON del body; si viene mal o vacío, devuelve null para que zod lo rechace
const leerJson = async (c) => {
  try {
    return await c.req.json();
  } catch {
    return null;
  }
};

app.get('/', (c) =>
  c.json({
    servicio: 'oraculo-api',
    rutas: ['POST /api/consultas', 'GET /api/estadisticas'],
    salud: '/health',
  }),
);

app.get('/health', async (c) => {
  await bd(c).verificar();
  return c.json({ estado: 'ok' });
});

// El sitio manda aquí el personaje que le tocó a cada persona
app.post('/api/consultas', async (c) => {
  const datos = consultaSchema.parse(await leerJson(c));
  const consulta = await bd(c).registrar(datos);

  return c.json({ data: consulta }, 201);
});

// Cuántas veces salió cada personaje
app.get('/api/estadisticas', async (c) => {
  const estadisticas = await bd(c).estadisticas();

  return c.json({ data: estadisticas });
});

app.notFound((c) =>
  c.json(
    { error: { mensaje: `Ruta ${c.req.method} ${new URL(c.req.url).pathname} no encontrada` } },
    404,
  ),
);

app.onError((err, c) => {
  if (err instanceof ZodError) {
    return c.json(
      {
        error: {
          mensaje: 'Datos inválidos',
          detalles: err.issues.map((issue) => ({
            campo: issue.path.join('.'),
            mensaje: issue.message,
          })),
        },
      },
      400,
    );
  }

  console.error(err);
  return c.json({ error: { mensaje: 'Error interno del servidor' } }, 500);
});

export default app;
