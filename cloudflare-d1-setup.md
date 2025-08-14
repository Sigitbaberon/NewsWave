# Setup Cloudflare Pages + D1 untuk BeritaNusantara

## Prerequisites
1. Akun Cloudflare dengan akses ke Pages dan D1
2. Wrangler CLI terinstall: `npm install -g wrangler`
3. Login ke Cloudflare: `wrangler login`

## Langkah Setup D1 Database

### 1. Buat Database D1
```bash
wrangler d1 create berita-nusantara-db
```

Setelah menjalankan command ini, Anda akan mendapat:
- Database ID
- Database Name

### 2. Update wrangler.toml
Ganti `YOUR_DATABASE_ID_HERE` di file `wrangler.toml` dengan Database ID yang didapat dari step 1.

### 3. Buat Schema Database
```bash
# Generate migration files
npx drizzle-kit generate

# Apply migration ke D1 remote
wrangler d1 migrations apply berita-nusantara-db --remote
```

### 4. Seed Data ke D1
Buat file `d1-seed.sql`:
```sql
-- Insert admin user
INSERT INTO users (id, username, password, role, created_at, updated_at) 
VALUES ('admin-001', 'sigitsetiadi', '$2b$10$... (hash password)', 'admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert sample articles (lihat scripts/init-db.ts untuk contoh data)
```

Apply seed data:
```bash
wrangler d1 execute berita-nusantara-db --file=d1-seed.sql --remote
```

## Deployment ke Cloudflare Pages

### 1. Push kode ke GitHub/GitLab
```bash
git add .
git commit -m "Setup Cloudflare Pages deployment"
git push origin main
```

### 2. Connect Repository di Cloudflare Pages
1. Login ke Cloudflare Dashboard
2. Go to Pages > Create a project
3. Connect ke GitHub/GitLab repository
4. Set Build settings:
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: `/`

### 3. Environment Variables
Tambahkan di Pages Settings > Environment variables:
```
NODE_ENV=production
JWT_SECRET=your-secure-jwt-secret
```

### 4. Bind D1 Database
Di Pages Settings > Functions:
1. Scroll ke D1 database bindings
2. Add binding: variable name `DB`, D1 database `berita-nusantara-db`

### 5. Deploy
Setelah setup, Pages akan auto-deploy setiap kali ada push ke repository.

## Testing Local dengan D1

### Setup Local Development
```bash
# Install dependencies
npm install

# Run local development dengan D1
npx wrangler pages dev dist --d1 DB=berita-nusantara-db

# Atau untuk development mode
npm run dev
```

### Local Database
Untuk development, aplikasi menggunakan SQLite lokal (`dev.db`).
Untuk sync dengan D1:

```bash
# Download schema dari D1
wrangler d1 export berita-nusantara-db --output=backup.sql

# Import ke local SQLite
sqlite3 dev.db < backup.sql
```

## Custom Domain (Opsional)
1. Di Pages settings, tambahkan custom domain
2. Update DNS records sesuai instruksi Cloudflare
3. SSL otomatis dihandle oleh Cloudflare

## Monitoring & Analytics
- Cloudflare Analytics tersedia di dashboard
- D1 query metrics di D1 dashboard
- Pages Functions logs di Functions tab

## Tips
1. Gunakan `wrangler pages dev` untuk testing lokal dengan D1
2. Backup database secara rutin dengan `wrangler d1 export`
3. Monitor D1 usage limits di dashboard
4. Gunakan environment variables untuk config yang berbeda antara dev/prod