import { z } from 'zod';

// Mensajes de validación en español
z.config(z.locales.es());

// Los mismos id que tiene data/personajes.js en el sitio
export const PERSONAJES = [
  'trapper', 'wraith', 'nurse', 'ghostface',
  'dwight', 'claudette', 'laurie', 'ace',
];

export const consultaSchema = z.object({
  personajeId: z.enum(PERSONAJES),
  afinidad: z.number().int().min(0).max(100),
});
