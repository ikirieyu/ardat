// Mock data for development - replace with Supabase queries in production

export type EventStatus = "upcoming" | "completed" | "ongoing";

export const mockEvents: Array<{
  id: string;
  title: string;
  slug: string;
  category: string;
  date: string;
  location: string;
  description: string;
  image: string;
  poster: string;
  status: EventStatus;
  participants: number;
  prize: string | null;
}> = [
  {
    id: "1",
    title: "Turnamen Futsal ARDAT 2025",
    slug: "turnamen-futsal-ardat-2025",
    category: "Turnamen",
    date: "2025-06-15",
    location: "Lapangan Futsal Maju Jaya",
    description: "Turnamen futsal tahunan ARDAT yang mempertemukan tim-tim terbaik dari seluruh wilayah. Dipenuhi semangat sportivitas dan kebersamaan.",
    image: "/images/event-futsal.jpg",
    poster: "/images/poster-futsal.jpg",
    status: "upcoming",
    participants: 16,
    prize: "Rp 5.000.000",
  },
  {
    id: "2",
    title: "Halal Bihalal 1446 H",
    slug: "halal-bihalal-1446h",
    category: "Sosial",
    date: "2025-04-20",
    location: "Balai Warga RT 05",
    description: "Momen penuh kehangatan untuk saling memaafkan dan mempererat tali silaturahmi antar warga dan anggota ARDAT.",
    image: "/images/event-halbi.jpg",
    poster: "/images/poster-halbi.jpg",
    status: "completed",
    participants: 200,
    prize: null,
  },
  {
    id: "3",
    title: "Bakti Sosial Ramadan 2025",
    slug: "bakti-sosial-ramadan-2025",
    category: "Sosial",
    date: "2025-03-25",
    location: "Wilayah RT 04-08",
    description: "Kegiatan berbagi kebaikan di bulan Ramadan: pembagian takjil, sembako, dan santunan anak yatim.",
    image: "/images/event-baksos.jpg",
    poster: "/images/poster-baksos.jpg",
    status: "completed",
    participants: 50,
    prize: null,
  },
  {
    id: "4",
    title: "Turnamen Voli Hari Kemerdekaan",
    slug: "turnamen-voli-kemerdekaan-2025",
    category: "Turnamen",
    date: "2025-08-17",
    location: "Lapangan Voli RW 03",
    description: "Memperingati HUT RI ke-80 dengan semangat olahraga dan kompetisi sehat antar RT.",
    image: "/images/event-voli.jpg",
    poster: "/images/poster-voli.jpg",
    status: "upcoming",
    participants: 12,
    prize: "Rp 2.500.000",
  },
];

export const mockNews = [
  {
    id: "1",
    title: "ARDAT Raih Penghargaan Organisasi Pemuda Terbaik 2024",
    slug: "ardat-penghargaan-pemuda-terbaik-2024",
    excerpt: "Berkat berbagai kegiatan positif sepanjang tahun, ARDAT berhasil meraih penghargaan bergengsi dari Kelurahan.",
    content: `<p>Karang Taruna ARDAT kembali menorehkan prestasi membanggakan. Setelah serangkaian penilaian dari Kelurahan, ARDAT ditetapkan sebagai <strong>Organisasi Pemuda Terbaik 2024</strong>.</p><p>Penghargaan ini diraih berkat konsistensi ARDAT dalam menyelenggarakan berbagai program yang berdampak positif bagi masyarakat dari Kedusunan Daracana dan Kedusunan Tugujaya.</p><h2>Proses Penilaian</h2><p>Beberapa aspek yang dinilai:</p><ul><li>Frekuensi dan kualitas kegiatan</li><li>Keterlibatan pemuda dalam setiap program</li><li>Dampak sosial bagi warga</li><li>Tata kelola organisasi</li></ul><p>Ketua ARDAT mengungkapkan, <em>"Ini keberhasilan seluruh anggota dan warga yang selalu mendukung setiap kegiatan kami."</em></p>`,
    category: "Prestasi",
    date: "2025-01-15",
    author: "Admin ARDAT",
    image: "/images/news-penghargaan.jpg",
    tags: ["prestasi", "penghargaan", "2024"],
  },
  {
    id: "2",
    title: "Sukses! 200 Warga Hadiri Halal Bihalal ARDAT 2025",
    slug: "sukses-halal-bihalal-ardat-2025",
    excerpt: "Acara halal bihalal tahun ini berlangsung meriah dengan kehadiran lebih dari 200 warga. Penuh tawa dan kehangatan.",
    content: `<p>Karang Taruna ARDAT sukses menggelar <strong>Halal Bihalal 1446 H</strong> yang dihadiri lebih dari 200 warga dari Kedusunan Daracana dan Kedusunan Tugujaya.</p><h2>Rangkaian Acara</h2><ul><li>Pembukaan dan sambutan dari tokoh masyarakat</li><li>Tausiyah dan tanya jawab keagamaan</li><li>Sesi foto bersama seluruh peserta</li><li>Makan siang bersama dengan menu khas daerah</li></ul><p>Semangat kebersamaan ARDAT terus terjaga dari generasi ke generasi.</p>`,
    category: "Kegiatan",
    date: "2025-04-22",
    author: "Admin ARDAT",
    image: "/images/news-halbi.jpg",
    tags: ["halal bihalal", "silaturahmi", "2025"],
  },
  {
    id: "3",
    title: "Pendaftaran Turnamen Futsal ARDAT 2025 Dibuka!",
    slug: "pendaftaran-turnamen-futsal-2025",
    excerpt: "Daftarkan tim terbaikmu sekarang! Turnamen futsal tahunan ARDAT resmi membuka pendaftaran mulai 1 Mei 2025.",
    content: `<p>Karang Taruna ARDAT mengumumkan <strong>Turnamen Futsal ARDAT 2025</strong> resmi membuka pendaftaran mulai <strong>1 Mei 2025</strong>.</p><h2>Informasi Pendaftaran</h2><ul><li><strong>Pendaftaran:</strong> 1 - 31 Mei 2025</li><li><strong>Pelaksanaan:</strong> 15 Juni 2025</li><li><strong>Lokasi:</strong> Lapangan Futsal Maju Jaya</li><li><strong>Biaya:</strong> Rp 150.000 / tim</li><li><strong>Kapasitas:</strong> 16 tim</li></ul><h2>Hadiah Total Rp 5.000.000</h2><ul><li>Juara 1: Rp 3.000.000 + Trofi</li><li>Juara 2: Rp 1.500.000 + Trofi</li><li>Juara 3: Rp 500.000 + Trofi</li></ul>`,
    category: "Pengumuman",
    date: "2025-05-01",
    author: "Admin ARDAT",
    image: "/images/news-futsal.jpg",
    tags: ["turnamen", "futsal", "pendaftaran"],
  },
];

export const mockGallery = [
  { id: "1", title: "Momen Halal Bihalal 2025", category: "Sosial", uploadDate: "2025-04-22", image: "/images/gallery-1.jpg" },
  { id: "2", title: "Turnamen Futsal 2024", category: "Turnamen", uploadDate: "2024-07-10", image: "/images/gallery-2.jpg" },
  { id: "3", title: "Bakti Sosial Ramadan", category: "Sosial", uploadDate: "2025-03-28", image: "/images/gallery-3.jpg" },
  { id: "4", title: "Pembukaan Turnamen Voli", category: "Turnamen", uploadDate: "2024-08-17", image: "/images/gallery-4.jpg" },
  { id: "5", title: "Rapat Pengurus 2025", category: "Internal", uploadDate: "2025-01-10", image: "/images/gallery-5.jpg" },
  { id: "6", title: "Juara 1 Turnamen RT Cup", category: "Turnamen", uploadDate: "2024-09-20", image: "/images/gallery-6.jpg" },
];

export const mockOrgStructure = [
  { id: "1", name: "Ahmad Fauzi", position: "Ketua", dusun: "Daracana", period: "2024-2026", photo: "", level: 1 },
  { id: "2", name: "Budi Santoso", position: "Wakil Ketua", dusun: "Tugujaya", period: "2024-2026", photo: "", level: 2 },
  { id: "3", name: "Citra Dewi", position: "Sekretaris I", dusun: "Daracana", period: "2024-2026", photo: "", level: 2 },
  { id: "4", name: "Dimas Prasetyo", position: "Bendahara", dusun: "Tugujaya", period: "2024-2026", photo: "", level: 2 },
  { id: "5", name: "Eka Saputra", position: "Ketua Divisi Olahraga", dusun: "Daracana", period: "2024-2026", photo: "", level: 3 },
  { id: "6", name: "Fitri Handayani", position: "Ketua Divisi Sosial", dusun: "Tugujaya", period: "2024-2026", photo: "", level: 3 },
];

export const stats = [
  { label: "Anggota Aktif", value: "150+", icon: "👥" },
  { label: "Kegiatan Per Tahun", value: "12+", icon: "🏆" },
  { label: "Tahun Berdiri", value: "2015", icon: "⭐" },
  { label: "Warga Terbantu", value: "500+", icon: "🤝" },
];

export const mockSettings = {
  maintenanceMode: false,
  orgPhotoStyle: "rounded" as "rounded" | "square",
  orgPeriod: "2024–2026",
  header: {
    title: "ARDAT",
    logo: "", // Will fallback to default if empty
    slogan: "Pemuda Aktif, Komunitas Solid",
  },
  footer: {
    socials: [
      { id: "1", platform: "Instagram", url: "https://instagram.com/ardat", icon: "Instagram" },
      { id: "2", platform: "Facebook", url: "https://facebook.com/ardat", icon: "Facebook" },
      { id: "3", platform: "Youtube", url: "https://youtube.com/@ardat", icon: "Youtube" },
    ]
  },
  contact: {
    phone: "+62 813-1446-2025",
    email: "ardat@gmail.com",
    address: "Jl. Gusureba, RT 30 RW 02, Tuguputara, Kedusunan Daracana",
    mapUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126907.03960309997!2d106.73695922336214!3d-6.284000305018615!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f14eceb67ebd%3A0xc0fb19572bcf1b70!2sJakarta%20Selatan%2C%20Kota%20Jakarta%20Selatan%2C%20Daerah%20Khusus%20Ibukota%20Jakarta!5e0!3m2!1sid!2sid!4v1700000000000!5m2!1sid!2sid",
  },
  security: {
    ssl: true,
    waf: true,
    twoFactor: false,
    autoBackup: true,
    loginProtection: true,
    monitoring: true,
  },
  finance: {
    showOnWebsite: true,
    showDetailedTransactions: false,
    publicPeriodId: "", // Default to latest period
    allowedCategories: ["event", "konsumsi", "operasional", "perlengkapan", "lainnya"]
  },
  orgLevels: [
    { level: 1, label: "Ketua Umum" },
    { level: 2, label: "Pengurus Inti" },
    { level: 3, label: "Divisi" },
  ],
  galleryCategories: [
    { id: "1", name: "Turnamen" }, { id: "2", name: "Sosial" },
    { id: "3", name: "Internal" }, { id: "4", name: "Kegiatan Umum" },
  ],
  eventCategories: [
    { id: "1", name: "Turnamen" }, { id: "2", name: "Sosial" },
    { id: "3", name: "Internal" }
  ],
  memberSortOrder: [] as string[],
  memberGroups: {} as Record<string, string>,
  memberRTs: {} as Record<string, string>,
  orgPositions: [
    { id: "1", title: "Ketua", level: 1, group: "Umum", sort_order: 0 },
    { id: "2", title: "Wakil Ketua", level: 2, group: "Umum", sort_order: 0 },
    { id: "3", title: "Sekretaris I", level: 2, group: "Umum", sort_order: 1 },
    { id: "4", title: "Bendahara", level: 2, group: "Umum", sort_order: 2 },
    { id: "5", title: "Kordinator Seksi Olahraga", level: 3, group: "Seksi Olahraga", sort_order: 0 },
    { id: "6", title: "Anggota Seksi Olahraga", level: 3, group: "Seksi Olahraga", sort_order: 1 },
  ],
  siteStats: [
    { label: "Anggota", value: "150+", icon: "👥" },
    { label: "Kegiatan", value: "24", icon: "📅" },
    { label: "Prestasi", value: "12", icon: "🏆" },
    { label: "Kepuasan", value: "98%", icon: "❤️" },
  ],
  aboutContent: {
    heroTitle: "Mengenal ARDAT Lebih Dekat",
    heroDescription: "ARDAT bukan sekadar nama. Ini adalah semangat, kebersamaan, dan tekad para pemuda untuk menciptakan perubahan nyata.",
    heroImage: "https://images.unsplash.com/photo-1541339907198-e08756ebafe3?auto=format&fit=crop&q=80",
    historyTitle: "Perjalanan Panjang",
    historyDescription1: "ARDAT lahir dari keprihatinan sekelompok pemuda yang melihat kurangnya wadah positif bagi generasi muda di lingkungan mereka. Pada tahun 2015, dengan modal semangat dan kebersamaan, ARDAT resmi berdiri.",
    historyDescription2: "Berawal dari turnamen kecil-kecilan dan kumpul bersama, kini ARDAT telah berkembang menjadi organisasi yang dipercaya oleh ratusan warga. Setiap kegiatan yang kami lakukan selalu berangkat dari satu nilai: kebersamaan.",
    historyImage: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80",
    vision: "Menjadi organisasi kepemudaan yang aktif, solid, dan berdampak positif bagi masyarakat.",
    missions: [
      "Mempererat tali silaturahmi antar warga melalui kegiatan yang bermakna",
      "Menumbuhkan semangat olahraga dan sportivitas di kalangan pemuda",
      "Mendorong kepedulian sosial and kontribusi nyata bagi masyarakat",
      "Mencetak pemuda yang berkarakter, kreatif, dan bertanggung jawab",
    ],
    timeline: [
      { year: "2015", event: "ARDAT berdiri dengan 20 anggota perdana" },
      { year: "2017", event: "Turnamen futsal pertama berhasil digelar, 8 tim berpartisipasi" },
      { year: "2019", event: "Ekspansi ke kegiatan sosial: bakti sosial pertama" },
      { year: "2021", event: "Bertahan dan berinovasi di masa pandemi dengan kegiatan digital" },
      { year: "2023", event: "150+ anggota aktif, 12 program tahunan" },
      { year: "2024", event: "Penghargaan Organisasi Pemuda Terbaik dari Kelurahan" },
    ]
  },
  homeContent: {
    heroTitle: "Pemuda Aktif, Komunitas Solid",
    heroSubtitle: "ARDAT adalah wadah pemuda yang membangun kebersamaan, sportivitas, dan kepedulian sosial. Bersama kita lebih kuat.",
    heroImage: "https://images.unsplash.com/photo-1541339907198-e08756ebafe3?auto=format&fit=crop&q=80",
    homeAboutTitle: "Lebih dari sekadar organisasi",
    homeAboutDescription1: "ARDAT (nama penuh komunitas) berdiri sejak 2015 sebagai wadah para pemuda untuk berkreasi, berolahraga, dan saling peduli satu sama lain. Kami percaya bahwa pemuda yang aktif adalah fondasi komunitas yang kuat.",
    homeAboutDescription2: "Dengan lebih dari 150 anggota aktif dan berbagai program tahunan, ARDAT terus hadir sebagai katalisator perubahan positif di lingkungan kita.",
    features: [
      { title: "Olahraga", description: "Turnamen futsal, voli, dan badminton setiap tahun", icon: "Trophy" },
      { title: "Sosial", description: "Bakti sosial, santunan, dan kegiatan kemasyarakatan", icon: "Heart" },
      { title: "Budaya", description: "Peringatan hari besar dan silaturahmi warga", icon: "Star" },
      { title: "Pengembangan", description: "Pelatihan, workshop, dan pemberdayaan anggota", icon: "Lightbulb" }
    ]
  },
  footerContent: {
    footerText:
      "Organisasi pemuda yang aktif, solid, dan berdampak. Membangun komunitas melalui kegiatan positif, sosial, dan olahraga.",
    address: "Jl. Gusureba, RT 30 RW 02, Tuguputara, Kedusunan Daracana",
    phone: "+62 813-1446-2025",
    email: "ardat@gmail.com",
    mapUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126907.03960309997!2d106.73695922336214!3d-6.284000305018615!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f14eceb67ebd%3A0xc0fb19572bcf1b70!2sJakarta%20Selatan%2C%20Kota%20Jakarta%20Selatan%2C%20Daerah%20Khusus%20Ibukota%20Jakarta!5e0!3m2!1sid!2sid!4v1700000000000!5m2!1sid!2sid",
    socials: [
      { id: "1", platform: "Instagram", url: "https://instagram.com/ardat", icon: "Instagram" },
      { id: "2", platform: "Facebook", url: "https://facebook.com/ardat", icon: "Facebook" },
      { id: "3", platform: "Youtube", url: "https://youtube.com/@ardat", icon: "Youtube" },
    ]
  }
};

export const financeCategories = [
  { value: "iuran", label: "Iuran Warga" },
  { value: "sponsor", label: "Sponsor" },
  { value: "pengeluaran", label: "Pengeluaran" },
] as const;

