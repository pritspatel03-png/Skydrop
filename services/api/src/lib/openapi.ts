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

// --- Auth (S1-BE-03) ---
const PublicUser = z.object({
  id: z.string().openapi({ example: 'usr_01JF' }),
  phone: z.string().openapi({ example: '+919812345678' }),
  name: z.string().nullable().openapi({ example: null }),
  role: z.enum(['customer', 'hub_staff', 'dispatcher', 'admin']).openapi({ example: 'customer' }),
  language: z.enum(['en', 'gu', 'hi']).openapi({ example: 'en' }),
  hub_id: z.string().nullable().openapi({ example: null }),
  is_pharmacist: z.boolean().openapi({ example: false }),
  default_drop_point_id: z.string().nullable().openapi({ example: null }),
  is_new: z.boolean().openapi({ example: true }),
});

const OtpRequestBody = registry.register('OtpRequest', z.object({
  phone: z.string().openapi({ example: '+919812345678' }),
  app: z.enum(['customer', 'hub', 'dashboard']).openapi({ example: 'customer' }),
}));
const OtpRequestResponse = registry.register('OtpRequestResponse', z.object({
  request_id: z.string().openapi({ example: 'otp_01JF' }),
  expires_in: z.number().openapi({ example: 300 }),
  resend_after: z.number().openapi({ example: 30 }),
  dev_otp: z.string().optional().openapi({ example: '482193' }),
}));
const OtpVerifyBody = registry.register('OtpVerify', z.object({
  request_id: z.string().openapi({ example: 'otp_01JF' }),
  phone: z.string().openapi({ example: '+919812345678' }),
  otp: z.string().openapi({ example: '482193' }),
  device: z.record(z.unknown()).optional(),
}));
const TokenPair = registry.register('TokenPair', z.object({
  access_token: z.string().openapi({ example: '<jwt>' }),
  refresh_token: z.string().openapi({ example: '<opaque>' }),
  token_type: z.string().openapi({ example: 'Bearer' }),
  expires_in: z.number().openapi({ example: 900 }),
  user: PublicUser,
}));
const RefreshBody = registry.register('RefreshRequest', z.object({
  refresh_token: z.string().openapi({ example: '<token>' }),
}));
const MeResponse = registry.register('Me', z.object({
  id: z.string(), phone: z.string(), name: z.string().nullable(),
  role: z.string(), language: z.string(), hub_id: z.string().nullable(),
  default_drop_point_id: z.string().nullable(), created_at: z.string(),
}).openapi('Me'));
const MePatchBody = registry.register('MePatch', z.object({
  name: z.string().optional(),
  language: z.enum(['en', 'gu', 'hi']).optional(),
  default_drop_point_id: z.string().optional(),
}));

const json = (schema: z.ZodTypeAny) => ({ 'application/json': { schema } });
const errResp = (description: string) => ({ description, content: json(ErrorSchema) });

registry.registerPath({
  method: 'post', path: '/api/v1/auth/otp/request', summary: 'Request a login OTP',
  request: { body: { content: json(OtpRequestBody) } },
  responses: {
    200: { description: 'OTP sent', content: json(OtpRequestResponse) },
    422: errResp('INVALID_PHONE'), 429: errResp('TOO_MANY_REQUESTS'), 403: errResp('ROLE_NOT_ALLOWED'),
  },
});
registry.registerPath({
  method: 'post', path: '/api/v1/auth/otp/verify', summary: 'Verify OTP and log in',
  request: { body: { content: json(OtpVerifyBody) } },
  responses: {
    200: { description: 'Logged in', content: json(TokenPair) },
    401: errResp('INVALID_OTP'), 410: errResp('OTP_EXPIRED'),
    423: errResp('TOO_MANY_ATTEMPTS'), 409: errResp('OTP_ALREADY_USED'), 403: errResp('ROLE_NOT_ALLOWED'),
  },
});
registry.registerPath({
  method: 'post', path: '/api/v1/auth/refresh', summary: 'Rotate refresh token',
  request: { body: { content: json(RefreshBody) } },
  responses: { 200: { description: 'New token pair', content: json(TokenPair.partial()) }, 401: errResp('REFRESH_INVALID / REFRESH_REUSED') },
});
registry.registerPath({
  method: 'post', path: '/api/v1/auth/logout', summary: 'Log out (one device or all)',
  request: { body: { content: json(z.object({ refresh_token: z.string().optional(), all_devices: z.boolean().optional() })) } },
  responses: { 204: { description: 'Logged out' } },
});
registry.registerPath({
  method: 'get', path: '/api/v1/me', summary: 'Current user',
  responses: { 200: { description: 'User', content: json(MeResponse) }, 401: errResp('TOKEN_EXPIRED') },
});
registry.registerPath({
  method: 'patch', path: '/api/v1/me', summary: 'Update current user',
  request: { body: { content: json(MePatchBody) } },
  responses: {
    200: { description: 'Updated user', content: json(MeResponse) },
    422: errResp('INVALID_LANGUAGE / NAME_TOO_LONG'), 404: errResp('DROP_POINT_NOT_FOUND'),
  },
});

// --- Drop points (S1-BE-05) ---
const DropPoint = registry.register('DropPoint', z.object({
  id: z.string(), name: z.string(), type: z.string(),
  location: z.object({ lat: z.number(), lng: z.number() }),
  walking_distance_m: z.number().optional(),
  hub_id: z.string(), serviceable: z.boolean(),
  unserviceable_reason: z.string().nullable(), opening_hours: z.string().nullable(),
  locker: z.object({ has_locker: z.boolean(), slots_free: z.number() }),
}).openapi('DropPoint'));

registry.registerPath({
  method: 'get', path: '/api/v1/drop-points/nearby', summary: 'Nearest drop points',
  responses: {
    200: { description: 'Nearest drop points', content: json(z.object({ items: z.array(DropPoint) })) },
    400: errResp('INVALID_COORDINATES'), 422: errResp('OUTSIDE_SERVICE_AREA'),
  },
});
registry.registerPath({
  method: 'get', path: '/api/v1/drop-points/{id}', summary: 'One drop point',
  responses: { 200: { description: 'Drop point', content: json(DropPoint) }, 404: errResp('DROP_POINT_NOT_FOUND') },
});

// --- Catalog (S1-BE-06) ---
const ProductListItem = registry.register('ProductListItem', z.object({
  id: z.string(), name: z.string(), category_id: z.string(), image_url: z.string().nullable(),
  price_paise: z.number(), mrp_paise: z.number(), weight_g: z.number(),
  pack_size: z.string().nullable(), needs_prescription: z.boolean(),
  in_stock: z.boolean(), available_qty: z.number(),
}).openapi('ProductListItem'));

registry.registerPath({
  method: 'get', path: '/api/v1/categories', summary: 'List categories',
  responses: { 200: { description: 'Categories', content: json(z.object({ items: z.array(z.object({ id: z.string(), name: z.string(), icon: z.string().nullable(), sort: z.number() })) })) } },
});
registry.registerPath({
  method: 'get', path: '/api/v1/products', summary: 'Search products at a hub',
  responses: {
    200: { description: 'Products', content: json(z.object({ items: z.array(ProductListItem), next_cursor: z.string().nullable() })) },
    400: errResp('QUERY_TOO_SHORT'), 404: errResp('HUB_NOT_FOUND'),
  },
});
registry.registerPath({
  method: 'get', path: '/api/v1/products/{id}', summary: 'Product detail with hub stock',
  responses: { 200: { description: 'Product', content: json(ProductListItem) }, 404: errResp('PRODUCT_NOT_FOUND') },
});

// --- Cart quote (S1-BE-07) ---
registry.registerPath({
  method: 'post', path: '/api/v1/cart/quote', summary: 'Price a cart with payload/stock/serviceability checks',
  request: { body: { content: json(z.object({
    drop_point_id: z.string(),
    items: z.array(z.object({ product_id: z.string(), qty: z.number().int().positive() })),
    priority: z.boolean().optional(),
  })) } },
  responses: {
    200: { description: 'Quote (business problems come back in blocking_reasons[])', content: json(z.object({
      hub_id: z.string(),
      lines: z.array(z.object({
        product_id: z.string(), name: z.string(), qty: z.number(), unit_price_paise: z.number(),
        line_total_paise: z.number(), weight_g: z.number(), available_qty: z.number(),
        ok: z.boolean(), issue: z.string().nullable(),
      })),
      subtotal_paise: z.number(), gst_paise: z.number(), delivery_fee_paise: z.number(), priority_fee_paise: z.number(),
      total_paise: z.number(), total_weight_g: z.number(), payload_limit_g: z.number(),
      within_payload: z.boolean(), box_size_ok: z.boolean(), needs_prescription: z.boolean(),
      serviceable: z.boolean(), blocking_reasons: z.array(z.string()),
      estimate: z.object({ drone_eta_min: z.number(), bike_eta_min: z.number().nullable() }),
    })) },
    400: errResp('EMPTY_CART'), 404: errResp('DROP_POINT_NOT_FOUND'),
  },
});

// --- Create order (S1-BE-08) ---
registry.registerPath({
  method: 'post', path: '/api/v1/orders', summary: 'Place an order (idempotent, reserves stock)',
  request: {
    headers: z.object({ 'Idempotency-Key': z.string().uuid() }),
    body: { content: json(z.object({
      drop_point_id: z.string(),
      items: z.array(z.object({ product_id: z.string(), qty: z.number().int().positive() })),
      priority: z.boolean().optional(),
      payment_method: z.enum(['card', 'demo']),
      prescription_file_id: z.string().nullable().optional(),
      notes: z.string().nullable().optional(),
    })) },
  },
  responses: {
    201: { description: 'Order created', content: json(z.object({ id: z.string(), status: z.string() }).passthrough()) },
    200: { description: 'Existing order (same Idempotency-Key)', content: json(z.object({ id: z.string() }).passthrough()) },
    400: errResp('MISSING_IDEMPOTENCY_KEY'), 409: errResp('STOCK_CHANGED'),
    422: errResp('OVER_PAYLOAD'), 503: errResp('SERVICE_ON_HOLD'),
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
