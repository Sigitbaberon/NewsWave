import { drizzle } from 'drizzle-orm/d1';
import * as schema from '../shared/schema';

export interface Env {
  DB: D1Database;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  // Make D1 database available to all API routes
  context.env.db = drizzle(context.env.DB, { schema });
  return await context.next();
};