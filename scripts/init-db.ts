import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from '../shared/schema';
import { users, articles } from '../shared/schema';
import bcrypt from 'bcrypt';

const sqlite = new Database('dev.db');
const db = drizzle(sqlite, { schema });

// Create tables
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
  );
`);

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT,
    source TEXT,
    slug TEXT NOT NULL UNIQUE,
    read_time INTEGER NOT NULL DEFAULT 5,
    view_count INTEGER NOT NULL DEFAULT 0,
    is_breaking INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
  );
`);

console.log('Database initialized!');

// Add sample data
async function seedData() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('24032000', 10);
  
  await db.insert(users).values({
    username: 'sigitsetiadi',
    password: hashedPassword,
    role: 'admin',
  }).onConflictDoNothing();

  // Sample articles
  const sampleArticles = [
    {
      title: 'Perekonomian Indonesia Mengalami Pertumbuhan Positif di Q4 2024',
      content: 'Badan Pusat Statistik (BPS) melaporkan bahwa perekonomian Indonesia mengalami pertumbuhan yang menggembirakan di kuartal keempat 2024. Pertumbuhan ekonomi mencapai 5.2% year-on-year, didorong oleh konsumsi rumah tangga yang kuat dan investasi yang terus meningkat. Sektor manufacturing dan jasa menjadi kontributor utama dalam pertumbuhan ini. Menteri Keuangan menyatakan bahwa pencapaian ini merupakan hasil dari kebijakan fiskal yang tepat sasaran dan reformasi struktural yang telah dilakukan pemerintah. Bank Indonesia juga optimis bahwa momentum positif ini akan berlanjut ke tahun 2025 dengan dukungan stabilitas makroekonomi yang terjaga.',
      excerpt: 'BPS laporkan ekonomi Indonesia tumbuh 5.2% di Q4 2024 didorong konsumsi dan investasi yang kuat.',
      category: 'Ekonomi',
      imageUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800',
      source: 'Kompas',
      slug: 'perekonomian-indonesia-tumbuh-positif-q4-2024',
      readTime: 3,
      isBreaking: true,
    },
    {
      title: 'Teknologi AI Terbaru Revolusioner Diluncurkan Perusahaan Lokal',
      content: 'Sebuah startup teknologi asal Indonesia berhasil meluncurkan platform AI revolusioner yang mampu memproses bahasa Indonesia dengan akurasi tinggi. Platform yang dikembangkan selama 3 tahun ini menggunakan deep learning dan natural language processing untuk memahami nuansa bahasa dan budaya Indonesia. CEO perusahaan menjelaskan bahwa teknologi ini dapat diaplikasikan dalam berbagai sektor seperti pendidikan, kesehatan, dan layanan pelanggan. Tim yang terdiri dari 50 engineer dan data scientist ini telah mendapat pengakuan internasional dan investasi dari perusahaan venture capital terkemuka. Produk ini diharapkan dapat meningkatkan daya saing teknologi Indonesia di pasar global.',
      excerpt: 'Startup lokal luncurkan platform AI revolusioner untuk memproses bahasa Indonesia dengan akurasi tinggi.',
      category: 'Teknologi',
      imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
      source: 'Detik',
      slug: 'teknologi-ai-revolusioner-startup-lokal',
      readTime: 4,
      isBreaking: false,
    },
    {
      title: 'Timnas Indonesia Lolos ke Piala Dunia 2026 Setelah 88 Tahun',
      content: 'Sejarah baru tercipta! Timnas Indonesia berhasil meraih tiket ke Piala Dunia 2026 setelah mengalahkan Australia 2-1 dalam laga playoff di Stadion Gelora Bung Karno. Gol kemenangan dicetak oleh Egy Maulana Vikri di menit ke-89 yang membuat seluruh stadion meledak dalam kegembiraan. Pelatih Shin Tae-yong mengungkapkan rasa bangganya atas pencapaian bersejarah ini setelah 88 tahun Indonesia absen dari ajang bergengsi tersebut. Presiden PSSI menyatakan bahwa keberhasilan ini adalah hasil kerja keras semua pihak dalam membangun sepak bola Indonesia. Ribuan suporter memadati jalanan untuk merayakan kemenangan bersejarah ini.',
      excerpt: 'Timnas Indonesia cetak sejarah dengan lolos ke Piala Dunia 2026 setelah kalahkan Australia 2-1.',
      category: 'Olahraga',
      imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800',
      source: 'Bola.com',
      slug: 'timnas-indonesia-lolos-piala-dunia-2026',
      readTime: 5,
      isBreaking: true,
    },
    {
      title: 'Kebijakan Baru Pemerintah untuk Meningkatkan Kesejahteraan Rakyat',
      content: 'Pemerintah Indonesia mengumumkan serangkaian kebijakan baru yang bertujuan untuk meningkatkan kesejahteraan masyarakat di tahun 2025. Program ini mencakup peningkatan bantuan sosial, subsidi kesehatan, dan program pelatihan kerja untuk mengurangi pengangguran. Presiden dalam konferensi pers menyatakan bahwa program ini merupakan prioritas utama pemerintah dan akan dialokasikan anggaran sebesar Rp 150 triliun. Menteri Sosial menjelaskan bahwa program ini akan menjangkau 15 juta keluarga penerima manfaat di seluruh Indonesia. Target pemerintah adalah mengurangi angka kemiskinan menjadi 7% di akhir tahun 2025.',
      excerpt: 'Pemerintah umumkan kebijakan baru senilai Rp 150T untuk tingkatkan kesejahteraan rakyat.',
      category: 'Politik',
      imageUrl: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800',
      source: 'CNN Indonesia',
      slug: 'kebijakan-baru-kesejahteraan-rakyat-2025',
      readTime: 4,
      isBreaking: false,
    },
    {
      title: 'Film Indonesia Raih Penghargaan di Festival Cannes 2025',
      content: 'Industri perfilman Indonesia kembali mengukir prestasi membanggakan di kancah internasional. Film "Senja di Ujung Dunia" karya sutradara muda Indonesia berhasil meraih Palme d\'Or di Festival Film Cannes 2025. Film yang mengangkat cerita tentang kehidupan nelayan di pesisir timur Indonesia ini mendapat standing ovation selama 10 menit dari para juri dan penonton internasional. Sutradara film tersebut mengungkapkan bahwa penghargaan ini adalah bukti bahwa cerita lokal Indonesia memiliki daya tarik universal. Menteri Pendidikan dan Kebudayaan menyatakan bangga atas pencapaian ini dan berjanji akan terus mendukung industri kreatif Indonesia.',
      excerpt: 'Film Indonesia "Senja di Ujung Dunia" raih Palme d\'Or di Festival Cannes 2025.',
      category: 'Hiburan',
      imageUrl: 'https://images.unsplash.com/photo-1489599456549-c47d5c9b80c9?w=800',
      source: 'Variety Indonesia',
      slug: 'film-indonesia-palme-dor-cannes-2025',
      readTime: 3,
      isBreaking: false,
    },
    {
      title: 'Gempa Bumi 7.2 SR Guncang Wilayah Sumatra Barat',
      content: 'Gempa bumi dengan kekuatan 7.2 skala Richter mengguncang wilayah Sumatra Barat pada pukul 14.30 WIB. Pusat gempa berada di kedalaman 10 km dengan episentrum di 50 km barat daya Padang. BMKG mengeluarkan peringatan tsunami untuk wilayah pesisir Sumatra Barat dan sekitarnya. Badan Nasional Penanggulangan Bencana (BNPB) telah mengaktifkan sistem tanggap darurat dan mengerahkan tim SAR untuk melakukan evakuasi. Gubernur Sumatra Barat menyatakan bahwa pemerintah daerah telah menyiapkan posko pengungsian di beberapa lokasi aman. Hingga saat ini belum ada laporan korban jiwa, namun beberapa bangunan dilaporkan mengalami kerusakan.',
      excerpt: 'Gempa 7.2 SR guncang Sumbar, BMKG keluarkan peringatan tsunami untuk wilayah pesisir.',
      category: 'Trending',
      imageUrl: 'https://images.unsplash.com/photo-1564415315949-7a0c4c73aab4?w=800',
      source: 'Antara News',
      slug: 'gempa-72-sr-sumatra-barat-peringatan-tsunami',
      readTime: 4,
      isBreaking: true,
    }
  ];

  for (const article of sampleArticles) {
    await db.insert(articles).values(article).onConflictDoNothing();
  }

  console.log('Sample data seeded!');
}

seedData().catch(console.error);