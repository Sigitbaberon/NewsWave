import { users, articles, type User, type InsertUser, type Article, type InsertArticle, type UpdateArticle } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, like, or } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Article methods
  getArticles(limit?: number, offset?: number, category?: string, search?: string): Promise<Article[]>;
  getArticleById(id: string): Promise<Article | undefined>;
  getArticleBySlug(slug: string): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  updateArticle(id: string, article: UpdateArticle): Promise<Article | undefined>;
  deleteArticle(id: string): Promise<boolean>;
  incrementViewCount(id: string): Promise<void>;
  getArticlesByCategory(category: string, limit?: number): Promise<Article[]>;
  getTrendingArticles(limit?: number): Promise<Article[]>;
  getBreakingNews(): Promise<Article | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Article methods
  async getArticles(limit = 20, offset = 0, category?: string, search?: string): Promise<Article[]> {
    const conditions = [];
    if (category) {
      conditions.push(eq(articles.category, category));
    }
    if (search) {
      conditions.push(
        or(
          like(articles.title, `%${search}%`),
          like(articles.content, `%${search}%`)
        )
      );
    }
    
    let query = db.select().from(articles);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query
      .orderBy(desc(articles.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getArticleById(id: string): Promise<Article | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.id, id));
    return article || undefined;
  }

  async getArticleBySlug(slug: string): Promise<Article | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.slug, slug));
    return article || undefined;
  }

  async createArticle(insertArticle: InsertArticle): Promise<Article> {
    const [article] = await db
      .insert(articles)
      .values({
        ...insertArticle,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .returning();
    return article;
  }

  async updateArticle(id: string, updateArticle: UpdateArticle): Promise<Article | undefined> {
    const [article] = await db
      .update(articles)
      .set({
        ...updateArticle,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(articles.id, id))
      .returning();
    return article || undefined;
  }

  async deleteArticle(id: string): Promise<boolean> {
    const result = await db.delete(articles).where(eq(articles.id, id));
    return result.changes > 0;
  }

  async incrementViewCount(id: string): Promise<void> {
    await db
      .update(articles)
      .set({
        viewCount: sql`${articles.viewCount} + 1`,
      })
      .where(eq(articles.id, id));
  }

  async getArticlesByCategory(category: string, limit = 10): Promise<Article[]> {
    return await db
      .select()
      .from(articles)
      .where(eq(articles.category, category))
      .orderBy(desc(articles.createdAt))
      .limit(limit);
  }

  async getTrendingArticles(limit = 10): Promise<Article[]> {
    return await db
      .select()
      .from(articles)
      .orderBy(desc(articles.viewCount), desc(articles.createdAt))
      .limit(limit);
  }

  async getBreakingNews(): Promise<Article | undefined> {
    const [article] = await db
      .select()
      .from(articles)
      .where(eq(articles.isBreaking, true))
      .orderBy(desc(articles.createdAt))
      .limit(1);
    return article || undefined;
  }
}

export const storage = new DatabaseStorage();
