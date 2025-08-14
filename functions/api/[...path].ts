import { Hono } from 'hono';
import { handle } from 'hono/cloudflare-pages';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '../../shared/schema';
import { registerRoutes } from '../../server/routes';

export interface Env {
  DB: D1Database;
}

const app = new Hono<{ Bindings: Env }>();

// Initialize database and register routes
app.use('*', async (c, next) => {
  const db = drizzle(c.env.DB, { schema });
  c.set('db', db);
  await next();
});

// Register all API routes
registerRoutes(app);

export const onRequest = handle(app);