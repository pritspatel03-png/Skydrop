import {
  OpenAPIRegistry,
  OpenApiGeneratorV3,
  extendZodWithOpenApi,
} from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

extendZodWithOpenApi(z);

export const registry = new OpenAPIRegistry();

// --- Shared error schema (every error uses this shape) ---
export const ErrorSchema = registry.register(
  'Error',
  z
    .object({
      error: z.object({
        code: z.string().openapi({ example: 'VALIDATION_ERROR' }),
        message: z.string().openapi({ example: 'Human readable text' }),
        details: z.record(z.unknown()).openapi({ example: {} }),
      }),
    })
    .openapi('Error'),
);

// --- Health ---
export const HealthSchema = registry.register(
  'Health',
  z
    .object({
      status: z.enum(['ok', 'degraded']).openapi({ example: 'ok' }),
      version: z.string().openapi({ example: '0.1.0' }),
      db: z.enum(['ok', 'error']).openapi({ example: 'ok' }),
      redis: z.enum(['ok', 'error']).openapi({ example: 'ok' }),
      ml: z.enum(['ok', 'error']).openapi({ example: 'ok' }),
      time: z.string().openapi({ example: '2026-12-01T04:30:00Z' }),
    })
    .openapi('Health'),
);

registry.registerPath({
  method: 'get',
  path: '/api/v1/health',
  summary: 'Liveness/readiness check',
  responses: {
    200: {
      description: 'Service healthy',
      content: { 'application/json': { schema: HealthSchema } },
    },
    503: {
      description: 'Degraded (a dependency is down)',
      content: { 'application/json': { schema: HealthSchema } },
    },
  },
});

export function buildOpenApiDocument(version: string) {
  const generator = new OpenApiGeneratorV3(registry.definitions);
  return generator.generateDocument({
    openapi: '3.0.0',
    info: { title: 'SkyDrop API', version },
    servers: [{ url: '/' }],
  });
}
