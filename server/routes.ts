import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertArticleSchema, updateArticleSchema, users, insertUserSchema } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Extend Express Request type to include user
interface AuthenticatedRequest extends Express.Request {
  user?: {
    id: string;
    username: string;
    role: string;
  };
}

// Middleware to verify JWT token
const authenticateToken = (req: AuthenticatedRequest, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Helper function to generate slug
const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Article routes
  app.get("/api/articles", async (req, res) => {
    try {
      const { limit, offset, category, search } = req.query;
      const articles = await storage.getArticles(
        Number(limit) || 20,
        Number(offset) || 0,
        category as string,
        search as string
      );
      res.json(articles);
    } catch (error) {
      console.error('Get articles error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get("/api/articles/trending", async (req, res) => {
    try {
      const { limit } = req.query;
      const articles = await storage.getTrendingArticles(Number(limit) || 10);
      res.json(articles);
    } catch (error) {
      console.error('Get trending articles error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get("/api/articles/breaking", async (req, res) => {
    try {
      const article = await storage.getBreakingNews();
      res.json(article);
    } catch (error) {
      console.error('Get breaking news error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get("/api/articles/category/:category", async (req, res) => {
    try {
      const { category } = req.params;
      const { limit } = req.query;
      const articles = await storage.getArticlesByCategory(category, Number(limit) || 10);
      res.json(articles);
    } catch (error) {
      console.error('Get articles by category error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get("/api/articles/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const article = await storage.getArticleBySlug(slug);
      
      if (!article) {
        return res.status(404).json({ message: 'Article not found' });
      }

      // Increment view count
      await storage.incrementViewCount(article.id);
      
      res.json(article);
    } catch (error) {
      console.error('Get article error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post("/api/articles", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      // Check if user is admin
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const validatedData = insertArticleSchema.parse(req.body);
      
      // Generate slug from title
      const slug = generateSlug(validatedData.title);
      
      // Check if slug already exists
      const existingArticle = await storage.getArticleBySlug(slug);
      if (existingArticle) {
        return res.status(400).json({ message: 'Article with similar title already exists' });
      }

      const article = await storage.createArticle({
        ...validatedData,
        slug,
      });
      
      res.status(201).json(article);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Create article error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.put("/api/articles/:id", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      // Check if user is admin
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const { id } = req.params;
      const validatedData = updateArticleSchema.parse(req.body);
      
      // If title is being updated, update slug
      if (validatedData.title) {
        const slug = generateSlug(validatedData.title);
        validatedData.slug = slug;
      }

      const article = await storage.updateArticle(id, validatedData);
      
      if (!article) {
        return res.status(404).json({ message: 'Article not found' });
      }
      
      res.json(article);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Update article error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete("/api/articles/:id", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      // Check if user is admin
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const { id } = req.params;
      const success = await storage.deleteArticle(id);
      
      if (!success) {
        return res.status(404).json({ message: 'Article not found' });
      }
      
      res.json({ message: 'Article deleted successfully' });
    } catch (error) {
      console.error('Delete article error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Initialize admin user if not exists
  app.post("/api/init", async (req, res) => {
    try {
      const existingAdmin = await storage.getUserByUsername("sigitsetiadi");
      
      if (!existingAdmin) {
        const hashedPassword = await bcrypt.hash("24032000", 10);
        await storage.createUser({
          username: "sigitsetiadi",
          password: hashedPassword,
          role: "admin"
        });
        
        // Create sample articles
        const sampleArticles = [
          {
            title: "Pemerintah Indonesia Luncurkan Program Digitalisasi UMKM Senilai 50 Triliun Rupiah",
            content: "Presiden Joko Widodo meresmikan program ambisius untuk mentransformasi 10 juta UMKM menjadi bisnis digital dalam 3 tahun ke depan. Program ini diharapkan dapat meningkatkan kontribusi UMKM terhadap PDB nasional hingga 65%. Program digitalisasi ini akan meliputi pelatihan digital, akses ke platform e-commerce, dan bantuan teknologi untuk UMKM di seluruh Indonesia.",
            excerpt: "Presiden Joko Widodo meresmikan program ambisius untuk mentransformasi 10 juta UMKM menjadi bisnis digital dalam 3 tahun ke depan.",
            category: "Politik",
            imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            source: "Antara News",
            slug: "pemerintah-indonesia-luncurkan-program-digitalisasi-umkm-senilai-50-triliun-rupiah",
            readTime: 8
          },
          {
            title: "Startup Indonesia Raih Pendanaan Series B Senilai $50 Juta dari Investor Global",
            content: "TechCorp Indonesia berhasil mengamankan pendanaan untuk ekspansi ke Asia Tenggara. Pendanaan ini akan digunakan untuk mengembangkan teknologi AI dan machine learning yang telah menjadi keunggulan perusahaan. Dengan pendanaan ini, TechCorp berencana membuka kantor cabang di Singapura, Malaysia, dan Thailand dalam 12 bulan ke depan.",
            excerpt: "TechCorp Indonesia berhasil mengamankan pendanaan untuk ekspansi ke Asia Tenggara dengan fokus pada teknologi AI.",
            category: "Teknologi",
            imageUrl: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            source: "Tech.id",
            slug: "startup-indonesia-raih-pendanaan-series-b-senilai-50-juta-dari-investor-global",
            readTime: 5
          },
          {
            title: "Timnas Indonesia Lolos ke Semifinal Piala Asia 2024 Setelah Kalahkan Australia 2-1",
            content: "Garuda muda tampil cemerlang dengan gol spektakuler dari Marselino Ferdinan pada menit ke-78 yang menjadi penentu kemenangan. Kemenangan ini merupakan pencapaian bersejarah bagi sepak bola Indonesia. Tim asuhan Shin Tae-yong berhasil menunjukkan permainan yang kompak dan disiplin sepanjang pertandingan. Semifinal akan digelar minggu depan melawan Jepang.",
            excerpt: "Garuda muda tampil cemerlang dengan gol spektakuler dari Marselino Ferdinan yang membawa Indonesia ke semifinal.",
            category: "Olahraga",
            imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            source: "Bola.com",
            slug: "timnas-indonesia-lolos-ke-semifinal-piala-asia-2024-setelah-kalahkan-australia-2-1",
            readTime: 6
          },
          {
            title: "Bank Indonesia Naikkan Suku Bunga Acuan Jadi 6.25% untuk Stabilkan Rupiah",
            content: "Keputusan ini diambil untuk mengantisipasi volatilitas pasar global dan menjaga stabilitas nilai tukar rupiah terhadap dolar AS. Gubernur BI menyatakan bahwa langkah ini merupakan kebijakan pre-emptive untuk menjaga inflasi tetap terkendali. Kenaikan suku bunga ini juga diharapkan dapat menarik investasi asing ke Indonesia dan memperkuat fundamental ekonomi nasional.",
            excerpt: "Keputusan ini diambil untuk mengantisipasi volatilitas pasar global dan menjaga stabilitas nilai tukar rupiah.",
            category: "Ekonomi",
            imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            source: "Kompas.com",
            slug: "bank-indonesia-naikkan-suku-bunga-acuan-jadi-625-persen-untuk-stabilkan-rupiah",
            readTime: 5
          },
          {
            title: "Film Indonesia 'Senja dan Pagi' Raih Penghargaan di Festival Film Cannes 2024",
            content: "Sutradara muda Indonesia berhasil membawa pulang penghargaan bergengsi dari ajang film internasional. Film yang mengangkat tema kehidupan rural Indonesia ini mendapat standing ovation dari para juri internasional. Penghargaan ini merupakan yang pertama kali diraih Indonesia dalam kategori Un Certain Regard di Festival Film Cannes.",
            excerpt: "Sutradara muda Indonesia berhasil membawa pulang penghargaan bergengsi dari ajang film internasional.",
            category: "Hiburan",
            imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            source: "Detik.com",
            slug: "film-indonesia-senja-dan-pagi-raih-penghargaan-di-festival-film-cannes-2024",
            readTime: 4
          },
          {
            title: "Indonesia Terpilih Jadi Ketua G20 2024, Fokus pada Ekonomi Digital dan Berkelanjutan",
            content: "Presidensi G20 Indonesia akan mengangkat tema transformasi digital dan pembangunan berkelanjutan untuk negara berkembang. Indonesia berkomitmen untuk memimpin diskusi global tentang inklusi digital dan transisi energi hijau. Presidensi ini diharapkan dapat memperkuat posisi Indonesia sebagai pemimpin regional dalam isu-isu global.",
            excerpt: "Presidensi G20 Indonesia akan mengangkat tema transformasi digital dan pembangunan berkelanjutan.",
            category: "Dunia",
            imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            source: "CNN Indonesia",
            slug: "indonesia-terpilih-jadi-ketua-g20-2024-fokus-pada-ekonomi-digital-dan-berkelanjutan",
            readTime: 7
          },
          {
            title: "#IndonesiaMaju Trending Worldwide di Twitter Setelah Peluncuran Satelit Nusantara Dua",
            content: "Peluncuran satelit kedua Indonesia mendapat apresiasi global dan memicu kebanggaan netizen Indonesia. Hashtag #IndonesiaMaju berhasil trending di 15 negara sekaligus. Satelit Nusantara Dua akan meningkatkan konektivitas internet di daerah terpencil Indonesia dan mendukung program digitalisasi nasional.",
            excerpt: "Peluncuran satelit kedua Indonesia mendapat apresiasi global dan memicu kebanggaan netizen Indonesia.",
            category: "Trending",
            imageUrl: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            source: "Liputan6.com",
            slug: "indonesiamaju-trending-worldwide-di-twitter-setelah-peluncuran-satelit-nusantara-dua",
            readTime: 3
          }
        ];

        for (const articleData of sampleArticles) {
          await storage.createArticle(articleData);
        }
      }
      
      res.json({ message: 'Initialization complete' });
    } catch (error) {
      console.error('Init error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
