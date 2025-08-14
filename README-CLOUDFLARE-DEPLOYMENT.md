# Panduan Deployment BeritaNusantara ke Cloudflare Pages + D1

Portal berita **BeritaNusantara** telah dikonfigurasi untuk deployment ke Cloudflare Pages dengan database D1. Panduan ini memberikan langkah-langkah lengkap untuk melakukan deployment.

## ✅ Yang Sudah Disiapkan

### 🗂️ Struktur File Cloudflare
- `wrangler.toml` - Konfigurasi proyek Cloudflare
- `_headers` - HTTP security headers
- `_redirects` - URL routing untuk SPA
- `functions/api/[...path].ts` - Handler API untuk Cloudflare Pages Functions
- `functions/_middleware.ts` - Database middleware

### 🗄️ Database
- ✅ Schema dikonversi dari PostgreSQL ke SQLite
- ✅ Sample data termasuk admin user dan 6 artikel berita
- ✅ Auto-seeding script tersedia
- ✅ Admin credentials: `sigitsetiadi` / `24032000`

### 📦 Dependencies
- ✅ Cloudflare Workers types
- ✅ Wrangler CLI
- ✅ SQLite support (better-sqlite3 untuk dev)

## 🚀 Langkah Deployment

### 1. Persiapan Akun Cloudflare
```bash
# Install Wrangler globally
npm install -g wrangler

# Login ke Cloudflare
wrangler login
```

### 2. Buat Database D1
```bash
# Buat database D1 baru
wrangler d1 create berita-nusantara-db
```

**Copy Database ID** yang muncul, lalu update `wrangler.toml`:
```toml
database_id = "PASTE_YOUR_DATABASE_ID_HERE"
```

### 3. Setup Database Schema
```bash
# Generate migrations
npx drizzle-kit generate

# Apply ke D1 remote
wrangler d1 migrations apply berita-nusantara-db --remote
```

### 4. Seed Data Produksi
Buat file `d1-seed.sql` dengan data produksi:
```sql
-- Admin user (password: 24032000)
INSERT INTO users (id, username, password, role, created_at, updated_at) 
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'sigitsetiadi', 
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'admin',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Sample articles (gunakan data dari scripts/init-db.ts)
```

```bash
# Apply seed data
wrangler d1 execute berita-nusantara-db --file=d1-seed.sql --remote
```

### 5. Deploy ke Cloudflare Pages

#### Option A: Via GitHub/GitLab (Recommended)
1. Push kode ke repository:
```bash
git add .
git commit -m "Setup Cloudflare deployment"
git push origin main
```

2. Buat project di Cloudflare Pages:
   - Go to [Cloudflare Dashboard](https://dash.cloudflare.com) > Pages
   - Create a project > Connect to Git
   - Select repository
   - Build settings:
     - Build command: `npm run build`
     - Build output directory: `dist`

3. Environment Variables (Pages Settings > Environment variables):
```
NODE_ENV=production
JWT_SECRET=your-super-secure-jwt-secret-key
```

4. D1 Database Binding (Pages Settings > Functions):
   - Variable name: `DB`
   - D1 database: `berita-nusantara-db`

#### Option B: Wrangler CLI
```bash
# Build project
npm run build

# Deploy via Wrangler
wrangler pages deploy dist --project-name=berita-nusantara
```

### 6. Testing Deployment
1. Buka URL yang diberikan Cloudflare
2. Test halaman utama - pastikan artikel loading
3. Test admin dashboard di: `https://your-domain.pages.dev/admin-secret-dashboard`
4. Login dengan: `sigitsetiadi` / `24032000`

## 🛠️ Development Workflow

### Local Development
```bash
# Development dengan SQLite lokal
npm run dev

# Testing dengan D1 lokal
npm run pages:dev
```

### Database Management
```bash
# Generate schema changes
npx drizzle-kit generate

# Push ke D1 produksi
wrangler d1 migrations apply berita-nusantara-db --remote

# Backup D1 database
wrangler d1 export berita-nusantara-db --output=backup.sql

# View D1 data
wrangler d1 execute berita-nusantara-db --command="SELECT * FROM articles LIMIT 5" --remote
```

## 🔧 Konfigurasi Lanjutan

### Custom Domain
1. Pages Settings > Custom domains
2. Add domain
3. Update DNS sesuai instruksi Cloudflare

### Analytics & Monitoring
- Pages Analytics: otomatis tersedia
- D1 Metrics: di D1 dashboard
- Real User Monitoring: enable di Pages settings

### Security Headers
File `_headers` sudah dikonfigurasi dengan:
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- CORS untuk API endpoints

## 📊 Limits & Considerations

### Cloudflare D1 Limits (Free Tier)
- 5GB storage per database
- 25 million row reads/month
- 50,000 row writes/month
- 1,000 databases per account

### Pages Limits (Free Tier)
- 1 build at a time
- 500 builds/month
- 100GB bandwidth/month

## 🆘 Troubleshooting

### Common Issues
1. **Database binding error**: Pastikan D1 binding sudah diset di Pages settings
2. **Build failed**: Check build logs di Pages dashboard
3. **API not working**: Verify functions are deployed di Functions tab

### Debug Commands
```bash
# Check D1 connection
wrangler d1 list

# View function logs
wrangler pages deployment tail

# Local D1 debugging
wrangler d1 execute berita-nusantara-db --local --command="SELECT * FROM users"
```

## 📞 Support
- [Cloudflare Discord](https://discord.gg/cloudflaredev)
- [Cloudflare Community](https://community.cloudflare.com)
- [D1 Documentation](https://developers.cloudflare.com/d1)

---

🎉 **Selamat!** BeritaNusantara sekarang siap di-deploy ke Cloudflare Pages dengan performa dan skalabilitas global!