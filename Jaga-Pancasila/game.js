'use strict';

/* =========================================================
   DATA RESMI SILA PANCASILA & LEVEL BENTENG
   ========================================================= */
const SILAS = {
  1: {
    num: 1,
    name: 'Sila ke-1',
    symbol: 'Bintang',
    emoji: '⭐',
    text: 'Ketuhanan Yang Maha Esa',
  },
  2: {
    num: 2,
    name: 'Sila ke-2',
    symbol: 'Rantai',
    emoji: '⛓️',
    text: 'Kemanusiaan yang Adil dan Beradab',
  },
  3: {
    num: 3,
    name: 'Sila ke-3',
    symbol: 'Pohon Beringin',
    emoji: '🌳',
    text: 'Persatuan Indonesia',
  },
  4: {
    num: 4,
    name: 'Sila ke-4',
    symbol: 'Kepala Banteng',
    emoji: '🐂',
    text: 'Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan',
  },
  5: {
    num: 5,
    name: 'Sila ke-5',
    symbol: 'Padi dan Kapas',
    emoji: '🌾',
    text: 'Keadilan Sosial bagi Seluruh Rakyat Indonesia',
  },
};

const MODE_LABELS = {
  sila: 'Mode Sila',
  lambang: 'Mode Lambang',
  kasus: 'Mode Studi Kasus',
  campuran: 'Mode Campuran',
};

const LEVELS = [
  { level: 1, name: 'Pagar Kayu', timeLimit: 12, minCorrect: 0 },
  { level: 2, name: 'Tembok Batu', timeLimit: 10, minCorrect: 5 },
  { level: 3, name: 'Benteng Baja', timeLimit: 8, minCorrect: 10 },
  { level: 4, name: 'Benteng Garuda Emas', timeLimit: 6, minCorrect: 15 },
];

const MAX_LIVES = 3;
const POINTS_PER_CORRECT = 100;
const POPUP_DURATION_MS = 4000;
const LEADERBOARD_KEY = 'penjaga_pancasila_leaderboard_v1';
const PLAYER_NAME_KEY = 'penjaga_pancasila_player_name_v1';

/* =========================================================
   BANK SOAL: 55 SOAL PANCASILA (Sila: 20, Lambang: 15, Kasus: 20)
   Mengacu pada Tap MPR No. I/MPR/2003 & BPIP/Kemendikbud
   ========================================================= */
const QUESTION_BANK = [
  // ---------- MODE SILA: 20 soal (4 per sila) ----------
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Berdoa sesuai keyakinan masing-masing sebelum memulai pelajaran di kelas.',
    answer: 1,
    explanation: 'Berdoa sebelum belajar mencerminkan ketakwaan kepada Tuhan Yang Maha Esa.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Menghargai teman yang berbeda agama saat sedang menjalankan ibadah atau berpuasa.',
    answer: 1,
    explanation: 'Saling menghormati kebebasan beribadah merupakan wujud toleransi antarumat beragama.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Tidak memaksakan suatu agama atau kepercayaan kepada orang lain.',
    answer: 1,
    explanation: 'Keyakinan adalah hubungan pribadi dengan Tuhan sehingga tidak boleh dipaksakan.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Membina kerukunan dan kerja sama antara pemeluk agama dan penganut kepercayaan yang berbeda.',
    answer: 1,
    explanation: 'Menjaga kerukunan antarumat beragama adalah bagian dari butir pengamalan Ketuhanan Yang Maha Esa.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Menolong teman yang jatuh di halaman sekolah tanpa membeda-bedakan latar belakangnya.',
    answer: 2,
    explanation: 'Menolong sesama dengan tulus merupakan wujud saling mencintai dan nilai kemanusiaan.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Tidak membully dan tidak bersikap semena-mena kepada adik kelas maupun teman sebaya.',
    answer: 2,
    explanation: 'Menghindari perundungan menjaga harkat dan martabat setiap manusia secara beradab.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Menggalang donasi kemanusiaan untuk membantu korban bencana alam di daerah lain.',
    answer: 2,
    explanation: 'Gemar melakukan kegiatan kemanusiaan mencerminkan kepedulian dan tenggang rasa.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Berani membela kebenaran dan keadilan ketika melihat teman diperlakukan tidak manusiawi.',
    answer: 2,
    explanation: 'Berani membela kebenaran dan mengakui persamaan derajat adalah inti nilai kemanusiaan.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Cinta produk dalam negeri dan bangga memakai karya buatan pengrajin Indonesia.',
    answer: 3,
    explanation: 'Menggunakan produk lokal menumbuhkan rasa cinta tanah air dan memperkuat persatuan bangsa.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Bangga menjadi Warga Negara Indonesia (WNI) dan menjaga nama baik bangsa.',
    answer: 3,
    explanation: 'Rasa bangga berkebangsaan dan bertanah air Indonesia merupakan wujud pengamalan Persatuan Indonesia.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Menempatkan persatuan dan kepentingan bersama di atas kepentingan pribadi atau golongan.',
    answer: 3,
    explanation: 'Mengutamakan kepentingan bangsa serta rela berkorban menjaga keutuhan negara.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Mengembangkan pergaulan yang rukun dengan teman dari beragam suku atas dasar Bhinneka Tunggal Ika.',
    answer: 3,
    explanation: 'Menghargai keberagaman suku dan budaya memperkokoh persatuan dan kesatuan Indonesia.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Melaksanakan musyawarah untuk memilih ketua kelas dan pengurus OSIS.',
    answer: 4,
    explanation: 'Mengutamakan musyawarah untuk mengambil keputusan bersama adalah inti demokrasi Pancasila.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Menghargai pendapat orang lain saat berdiskusi kelompok meskipun berbeda dengan ide sendiri.',
    answer: 4,
    explanation: 'Menghormati perbedaan pendapat mencerminkan semangat kekeluargaan dalam permusyawaratan.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Tidak memaksakan kehendak pribadi kepada teman saat menentukan keputusan kelas.',
    answer: 4,
    explanation: 'Keputusan bersama dicari dengan akal sehat dan mufakat, bukan paksaan.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Menerima dan melaksanakan hasil keputusan rapat kelas dengan iktikad baik dan tanggung jawab.',
    answer: 4,
    explanation: 'Menjunjung tinggi hasil musyawarah adalah bukti kedewasaan dalam bermasyarakat.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Berbagi bekal dengan teman yang tidak punya agar saling menolong dalam suasana kekeluargaan.',
    answer: 5,
    explanation: 'Berbagi dalam suasana kekeluargaan dan memberi pertolongan kepada sesama mencerminkan keadilan sosial.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Membiasakan hidup hemat, rajin menabung, dan tidak bersikap boros atau bergaya hidup mewah.',
    answer: 5,
    explanation: 'Menghindari pemborosan dan menjaga keseimbangan hidup termasuk pengamalan keadilan sosial.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Bersikap adil kepada semua teman tanpa pilih kasih dan menjaga keseimbangan hak serta kewajiban.',
    answer: 5,
    explanation: 'Sikap adil dan menghormati hak orang lain menjadi dasar terwujudnya keadilan sosial.',
  },
  {
    mode: 'sila',
    tag: 'Pengamalan Sila',
    text: 'Suka bekerja keras dan menghargai hasil karya orang lain yang bermanfaat bagi kemajuan bersama.',
    answer: 5,
    explanation: 'Menghargai karya dan etos kerja keras membantu mewujudkan kesejahteraan yang merata.',
  },

  // ---------- MODE LAMBANG: 15 soal (3 per sila) ----------
  {
    mode: 'lambang',
    tag: 'Tebak Lambang',
    text: 'Lambang ⭐ Bintang emas bersudut lima berlatar belakang hitam mewakili sila ke berapa?',
    answer: 1,
    explanation: 'Bintang emas berlatar hitam merupakan lambang Ketuhanan Yang Maha Esa.',
  },
  {
    mode: 'lambang',
    tag: 'Makna Lambang',
    text: 'Simbol cahaya kerohanian yang berasal dari Tuhan kepada setiap manusia adalah makna lambang sila ke berapa?',
    answer: 1,
    explanation: 'Cahaya dari Bintang melambangkan petunjuk rohani dari Tuhan bagi umat manusia.',
  },
  {
    mode: 'lambang',
    tag: 'Makna Lambang',
    text: 'Latar belakang hitam yang melambangkan warna alam asli ciptaan Tuhan terdapat pada lambang sila ke berapa?',
    answer: 1,
    explanation: 'Latar hitam pada simbol Bintang melambangkan Tuhan sebagai sumber segala sesuatu.',
  },
  {
    mode: 'lambang',
    tag: 'Tebak Lambang',
    text: 'Lambang ⛓️ Rantai emas berlatar belakang merah pada perisai Garuda Pancasila mewakili sila ke berapa?',
    answer: 2,
    explanation: 'Rantai berlatar merah adalah lambang Kemanusiaan yang Adil dan Beradab.',
  },
  {
    mode: 'lambang',
    tag: 'Makna Lambang',
    text: 'Mata rantai berbentuk segi empat (laki-laki) dan lingkaran (perempuan) yang saling berkait adalah makna lambang sila ke berapa?',
    answer: 2,
    explanation: 'Keterkaitan mata rantai melambangkan setiap manusia saling membutuhkan dan bahu-membahu.',
  },
  {
    mode: 'lambang',
    tag: 'Makna Lambang',
    text: 'Sebanyak 17 mata rantai yang sambung-menyambung tidak terputus melambangkan generasi penerus yang turun-temurun. Ini lambang sila ke berapa?',
    answer: 2,
    explanation: 'Hubungan erat antarmanusia yang turun-temurun disimbolkan oleh Rantai.',
  },
  {
    mode: 'lambang',
    tag: 'Tebak Lambang',
    text: 'Lambang 🌳 Pohon Beringin pada perisai Garuda Pancasila mewakili sila ke berapa?',
    answer: 3,
    explanation: 'Pohon Beringin adalah lambang dari Persatuan Indonesia.',
  },
  {
    mode: 'lambang',
    tag: 'Makna Lambang',
    text: 'Simbol pohon besar sebagai tempat berteduh atau berlindung bagi seluruh rakyat Indonesia adalah makna lambang sila ke berapa?',
    answer: 3,
    explanation: 'Semua rakyat Indonesia dapat berteduh dan bersatu di bawah naungan negara Indonesia.',
  },
  {
    mode: 'lambang',
    tag: 'Makna Lambang',
    text: 'Sulur dan akar yang menjalar ke segala arah melambangkan keragaman suku bangsa yang menyatu. Ini makna lambang sila ke berapa?',
    answer: 3,
    explanation: 'Akar dan sulur Pohon Beringin menggambarkan keberagaman yang tetap satu dalam Indonesia.',
  },
  {
    mode: 'lambang',
    tag: 'Tebak Lambang',
    text: 'Lambang 🐂 Kepala Banteng berlatar belakang merah pada perisai Garuda Pancasila mewakili sila ke berapa?',
    answer: 4,
    explanation: 'Kepala Banteng adalah lambang sila keempat tentang kerakyatan dan permusyawaratan.',
  },
  {
    mode: 'lambang',
    tag: 'Makna Lambang',
    text: 'Filosofi hewan sosial yang suka berkumpul seperti orang berdiskusi melahirkan keputusan adalah makna lambang sila ke berapa?',
    answer: 4,
    explanation: 'Kebiasaan banteng berkumpul menjadi filosofi musyawarah untuk mencapai mufakat.',
  },
  {
    mode: 'lambang',
    tag: 'Makna Lambang',
    text: 'Lambang yang juga dimaknai sebagai tenaga rakyat untuk bermusyawarah dan perwakilan adalah sila ke berapa?',
    answer: 4,
    explanation: 'Kepala Banteng menggambarkan kekuatan dan tenaga rakyat dalam kehidupan berdemokrasi.',
  },
  {
    mode: 'lambang',
    tag: 'Tebak Lambang',
    text: 'Lambang 🌾 Padi dan Kapas berlatar belakang putih pada perisai Garuda Pancasila mewakili sila ke berapa?',
    answer: 5,
    explanation: 'Padi dan Kapas adalah lambang Keadilan Sosial bagi Seluruh Rakyat Indonesia.',
  },
  {
    mode: 'lambang',
    tag: 'Makna Lambang',
    text: 'Simbol pangan dan sandang sebagai kebutuhan pokok seluruh rakyat Indonesia adalah makna lambang sila ke berapa?',
    answer: 5,
    explanation: 'Padi melambangkan pangan dan kapas melambangkan sandang demi kemakmuran bersama.',
  },
  {
    mode: 'lambang',
    tag: 'Makna Lambang',
    text: 'Simbol yang menggambarkan kemakmuran dan kesejahteraan yang merata tanpa kesenjangan sosial adalah lambang sila ke berapa?',
    answer: 5,
    explanation: 'Padi dan Kapas mencerminkan tujuan negara menghadirkan kesejahteraan yang adil bagi rakyat.',
  },

  // ---------- MODE STUDI KASUS: 20 soal (4 per sila) ----------
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Sekolah',
    text: 'Saat jam istirahat, Raka ingin mengajak Dito ke kantin, namun Dito sedang bersiap beribadah. Raka memilih menunggu dengan tenang hingga selesai.',
    answer: 1,
    explanation: 'Menunggu dengan tenang memberi kebebasan teman untuk beribadah sesuai keyakinannya.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Rumah',
    text: 'Keluarga Ayu mengecilkan volume televisi dan musik ketika tetangga sebelah rumah sedang melaksanakan acara doa bersama.',
    answer: 1,
    explanation: 'Tindakan itu menjaga ketenangan ibadah dan kerukunan antarumat beragama di lingkungan rumah.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Masyarakat',
    text: 'Pemuda lintas agama di sebuah desa bekerja sama menjaga keamanan saat perayaan hari besar keagamaan masing-masing.',
    answer: 1,
    explanation: 'Kerja sama lintas iman memperkuat toleransi dan kerukunan hidup beragama.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Sekolah',
    text: 'Seorang siswa baru memiliki keyakinan berbeda dari mayoritas teman kelasnya. Semua siswa tetap ramah dan tidak mengejek kepercayaannya.',
    answer: 1,
    explanation: 'Sikap tidak mengejek perbedaan keyakinan mencerminkan penghormatan terhadap kebebasan beragama.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Sekolah',
    text: 'Di grup chat kelas ada yang menyebarkan foto memalukan seorang teman. Nisa segera menegur dan meminta foto itu dihapus.',
    answer: 2,
    explanation: 'Melindungi teman dari perundungan digital menjunjung tinggi martabat kemanusiaan.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Rumah',
    text: 'Tegar rutin membantu kakeknya berjalan dan merawat anggota keluarga yang sedang sakit dengan penuh kesabaran serta tenggang rasa.',
    answer: 2,
    explanation: 'Kasih sayang dan tenggang rasa kepada sesama merupakan cerminan nilai kemanusiaan.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Masyarakat',
    text: 'Relawan pelajar menyalurkan air bersih dan obat-obatan kepada korban banjir tanpa melihat suku maupun agama para korban.',
    answer: 2,
    explanation: 'Aksi kemanusiaan tanpa membeda-bedakan suku atau agama merupakan pengamalan nilai kemanusiaan.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Sekolah',
    text: 'Siswa di kelas bergaul akrab dan saling menghormati tanpa membedakan kondisi ekonomi orang tua maupun warna kulit teman.',
    answer: 2,
    explanation: 'Mengakui persamaan derajat, hak, dan kewajiban setiap manusia merupakan inti kemanusiaan yang adil dan beradab.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Sekolah',
    text: 'Pada pentas seni sekolah, kelas X menampilkan kolaborasi tari daerah dari Sabang sampai Merauke untuk menumbuhkan rasa bangga pada budaya bangsa.',
    answer: 3,
    explanation: 'Mengenal dan melestarikan budaya Nusantara menumbuhkan cinta tanah air dan persatuan.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Rumah',
    text: 'Saat membeli tas dan sepatu sekolah baru, Fira memilih merek lokal buatan pengrajin Indonesia yang berkualitas.',
    answer: 3,
    explanation: 'Memilih produk dalam negeri menunjukkan cinta tanah air dan mendukung perekonomian bangsa.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Masyarakat',
    text: 'Warga dari berbagai suku di perumahan menolak menyebarkan berita hoaks yang berpotensi memecah belah kerukunan lingkungan.',
    answer: 3,
    explanation: 'Menjaga kerukunan di atas keberagaman mencegah perpecahan demi Persatuan Indonesia.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Sekolah',
    text: 'Meskipun berasal dari daerah dan bahasa ibu yang berbeda, siswa tetap memakai bahasa Indonesia saat berkumpul agar komunikasi tetap erat.',
    answer: 3,
    explanation: 'Penggunaan bahasa Indonesia sebagai bahasa pemersatu memperkuat persatuan antarsuku.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Sekolah',
    text: 'Kelas XI SMK ingin menentukan tujuan kunjungan industri. Semua siswa diberi kesempatan menyampaikan usulan lalu diputuskan melalui musyawarah mufakat.',
    answer: 4,
    explanation: 'Menampung usulan dan berunding untuk mencapai mufakat adalah penerapan musyawarah.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Rumah',
    text: 'Sebelum menentukan jadwal dan tempat liburan keluarga, ayah dan ibu mengajak semua anak berdiskusi agar keputusan disepakati bersama.',
    answer: 4,
    explanation: 'Diskusi keluarga dengan semangat kekeluargaan mencerminkan nilai permusyawaratan.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Masyarakat',
    text: 'Warga RT menghadiri pemilihan ketua RT dan sepakat menghormati pemimpin terpilih walaupun berbeda dengan pilihan pribadi.',
    answer: 4,
    explanation: 'Menerima hasil pemilihan secara lapang dada mencerminkan sikap menghormati keputusan bersama.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Sekolah',
    text: 'Saat usulan lomba 17 Agustus dari Andi tidak terpilih dalam rapat OSIS, ia tidak marah dan tetap semangat membantu panitia.',
    answer: 4,
    explanation: 'Melaksanakan keputusan rapat bersama dengan ikhlas merupakan bukti kedewasaan bermusyawarah.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Masyarakat',
    text: 'Setiap Minggu pagi, warga bergotong royong membersihkan selokan dengan suasana kekeluargaan demi kenyamanan lingkungan bersama.',
    answer: 5,
    explanation: 'Sikap dan suasana kekeluargaan serta kegotongroyongan merupakan butir pertama keadilan sosial.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Sekolah',
    text: 'Ketua kelompok membagi porsi tugas presentasi secara adil dan merata agar tidak ada anggota yang terbebani sendirian.',
    answer: 5,
    explanation: 'Pembagian tugas yang adil menjaga keseimbangan antara hak dan kewajiban setiap anggota.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Rumah',
    text: 'Siti selalu mematikan lampu saat tidak digunakan serta menyisihkan uang jajan untuk ditabung demi menghindari sifat boros.',
    answer: 5,
    explanation: 'Sikap hemat dan tidak boros mencerminkan perilaku bertanggung jawab dalam keadilan sosial.',
  },
  {
    mode: 'kasus',
    tag: 'Studi Kasus • Masyarakat',
    text: 'Pemilik bengkel membayar upah pekerjanya tepat waktu sesuai kesepakatan dan tidak memeras tenaga mereka.',
    answer: 5,
    explanation: 'Menghormati hak pekerja dan tidak melakukan pemerasan merupakan wujud keadilan sosial.',
  },
];

/* =========================================================
   WEB AUDIO API SOUND ENGINE (tanpa file eksternal)
   ========================================================= */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playTone(freq, startOffset, duration, type = 'sine', volume = 0.14, slideTo = null) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.unlock();
    this.playTone(540, 0, 0.055, 'triangle', 0.08, 360);
  }

  correct() {
    this.unlock();
    // Nada ceria naik (C5 - E5 - G5) + efek perisai menguat
    this.playTone(523.25, 0, 0.16, 'triangle', 0.14);
    this.playTone(659.25, 0.09, 0.18, 'triangle', 0.14);
    this.playTone(783.99, 0.18, 0.32, 'sine', 0.16);
    // Efek benteng diperkuat (shimmer chord)
    this.playTone(1046.5, 0.22, 0.36, 'sine', 0.08);
  }

  wrong() {
    this.unlock();
    // Bunyi retak/salah turun
    this.playTone(230, 0, 0.18, 'sawtooth', 0.1, 120);
    this.playTone(165, 0.13, 0.26, 'sawtooth', 0.09, 82);
  }

  levelUp() {
    this.unlock();
    // Fanfare heroik benteng naik level
    this.playTone(392.0, 0, 0.14, 'triangle', 0.15);
    this.playTone(523.25, 0.11, 0.14, 'triangle', 0.15);
    this.playTone(659.25, 0.22, 0.16, 'triangle', 0.16);
    this.playTone(783.99, 0.34, 0.28, 'triangle', 0.18);
    this.playTone(1046.5, 0.44, 0.45, 'sine', 0.18);
  }

  tickWarning() {
    this.unlock();
    this.playTone(880, 0, 0.05, 'square', 0.04, 700);
  }

  gameOver(victory) {
    this.unlock();
    if (victory) {
      this.playTone(523.25, 0, 0.16, 'triangle', 0.15);
      this.playTone(659.25, 0.14, 0.16, 'triangle', 0.15);
      this.playTone(783.99, 0.28, 0.18, 'triangle', 0.16);
      this.playTone(1046.5, 0.44, 0.55, 'triangle', 0.18);
    } else {
      this.playTone(329.63, 0, 0.24, 'triangle', 0.14, 293.66);
      this.playTone(293.66, 0.22, 0.24, 'triangle', 0.13, 246.94);
      this.playTone(220.0, 0.44, 0.48, 'sawtooth', 0.08, 130.81);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}

/* =========================================================
   LOCAL STORAGE HELPERS
   ========================================================= */
const Storage = {
  getLeaderboard() {
    try {
      const raw = localStorage.getItem(LEADERBOARD_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveLeaderboard(entries) {
    try {
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries.slice(0, 5)));
    } catch {
      // Abaikan jika browser memblokir localStorage
    }
  },

  clearLeaderboard() {
    try {
      localStorage.removeItem(LEADERBOARD_KEY);
    } catch {
      // noop
    }
  },

  getPlayerName() {
    try {
      return localStorage.getItem(PLAYER_NAME_KEY) || '';
    } catch {
      return '';
    }
  },

  setPlayerName(name) {
    try {
      localStorage.setItem(PLAYER_NAME_KEY, name);
    } catch {
      // noop
    }
  },
};

/* =========================================================
   VISUAL BENTENG SVG (4 LEVEL + RETAKAN DINAMIS)
   ========================================================= */
function buildFortressSVG(level, lives) {
  const crackCount = Math.max(0, MAX_LIVES - lives);

  const flagSVG = (x, topY) => `
    <g>
      <rect x="${x}" y="${topY}" width="3.5" height="28" fill="#4b2e19" />
      <g class="flag-wave">
        <rect x="${x + 3.5}" y="${topY + 1}" width="26" height="8" fill="#c8102e" />
        <rect x="${x + 3.5}" y="${topY + 9}" width="26" height="8" fill="#ffffff" />
      </g>
    </g>
  `;

  let body = '';

  if (level === 1) {
    // Level 1: Pagar Kayu
    const logs = [];
    for (let x = 52; x <= 356; x += 22) {
      if (x >= 178 && x <= 230) continue;
      logs.push(`<path d="M${x} 118 L${x} 64 L${x + 9} 52 L${x + 18} 64 L${x + 18} 118 Z" fill="#8b5a2b" stroke="#4a2c11" stroke-width="2" />`);
    }
    body = `
      <rect x="0" y="116" width="420" height="28" fill="#5c3a1e" />
      <rect x="0" y="114" width="420" height="6" fill="#3f6212" />
      ${flagSVG(208, 12)}
      <rect x="174" y="42" width="72" height="74" rx="4" fill="#a47148" stroke="#4a2c11" stroke-width="2.5" />
      <polygon points="164,44 210,20 256,44" fill="#7c2d12" stroke="#4a2c11" stroke-width="2" />
      ${logs.join('')}
      <rect x="52" y="78" width="316" height="7" fill="#6f4518" stroke="#4a2c11" stroke-width="1.5" />
      <rect x="52" y="99" width="316" height="7" fill="#6f4518" stroke="#4a2c11" stroke-width="1.5" />
      <path d="M188 118 V86 A22 22 0 0 1 232 86 V118 Z" fill="#4a2c11" stroke="#361e09" stroke-width="2.5" />
      <line x1="210" y1="64" x2="210" y2="118" stroke="#2c1706" stroke-width="2" />
    `;
  } else if (level === 2) {
    // Level 2: Tembok Batu
    body = `
      <rect x="0" y="116" width="420" height="28" fill="#3b4252" />
      <rect x="0" y="114" width="420" height="6" fill="#4d7c0f" />
      ${flagSVG(120, 14)}
      ${flagSVG(296, 14)}
      <!-- Menara kiri & kanan -->
      <rect x="86" y="42" width="54" height="76" fill="#94a3b8" stroke="#334155" stroke-width="2.5" />
      <rect x="280" y="42" width="54" height="76" fill="#94a3b8" stroke="#334155" stroke-width="2.5" />
      <!-- Dinding utama -->
      <rect x="132" y="56" width="156" height="62" fill="#cbd5e1" stroke="#334155" stroke-width="2.5" />
      <!-- Gigi benteng -->
      <rect x="84" y="34" width="14" height="10" fill="#64748b" stroke="#334155" stroke-width="1.5" />
      <rect x="106" y="34" width="14" height="10" fill="#64748b" stroke="#334155" stroke-width="1.5" />
      <rect x="128" y="34" width="14" height="10" fill="#64748b" stroke="#334155" stroke-width="1.5" />
      <rect x="278" y="34" width="14" height="10" fill="#64748b" stroke="#334155" stroke-width="1.5" />
      <rect x="300" y="34" width="14" height="10" fill="#64748b" stroke="#334155" stroke-width="1.5" />
      <rect x="322" y="34" width="14" height="10" fill="#64748b" stroke="#334155" stroke-width="1.5" />
      <rect x="150" y="48" width="18" height="9" fill="#94a3b8" stroke="#334155" stroke-width="1.5" />
      <rect x="180" y="48" width="18" height="9" fill="#94a3b8" stroke="#334155" stroke-width="1.5" />
      <rect x="210" y="48" width="18" height="9" fill="#94a3b8" stroke="#334155" stroke-width="1.5" />
      <rect x="240" y="48" width="18" height="9" fill="#94a3b8" stroke="#334155" stroke-width="1.5" />
      <!-- Garis bata -->
      <line x1="132" y1="74" x2="288" y2="74" stroke="#64748b" stroke-width="1.5" />
      <line x1="132" y1="92" x2="288" y2="92" stroke="#64748b" stroke-width="1.5" />
      <!-- Gerbang & obor -->
      <path d="M185 118 V82 A25 25 0 0 1 235 82 V118 Z" fill="#5c3a1e" stroke="#1e293b" stroke-width="3" />
      <circle cx="170" cy="84" r="5" fill="#fb923c" />
      <circle cx="250" cy="84" r="5" fill="#fb923c" />
    `;
  } else if (level === 3) {
    // Level 3: Benteng Baja
    body = `
      <rect x="0" y="116" width="420" height="28" fill="#1e293b" />
      <rect x="0" y="114" width="420" height="5" fill="#38bdf8" opacity="0.55" />
      ${flagSVG(208, 8)}
      <!-- Sayap samping baja -->
      <polygon points="48,118 68,54 128,54 128,118" fill="#475569" stroke="#0f172a" stroke-width="2.5" />
      <polygon points="372,118 352,54 292,54 292,118" fill="#475569" stroke="#0f172a" stroke-width="2.5" />
      <!-- Keep tengah baja -->
      <rect x="118" y="34" width="184" height="84" rx="4" fill="#64748b" stroke="#0f172a" stroke-width="2.5" />
      <rect x="128" y="44" width="164" height="66" rx="3" fill="#94a3b8" stroke="#334155" stroke-width="1.5" />
      <!-- Aksen garis neon biru-emas -->
      <line x1="68" y1="54" x2="118" y2="54" stroke="#f5c542" stroke-width="3" />
      <line x1="302" y1="54" x2="352" y2="54" stroke="#f5c542" stroke-width="3" />
      <!-- Perisai gerbang baja -->
      <path d="M182 118 V76 L210 62 L238 76 V118 Z" fill="#1e293b" stroke="#f5c542" stroke-width="3" />
      <path d="M196 86 L210 78 L224 86 L219 102 L210 107 L201 102 Z" fill="#c8102e" stroke="#f5c542" stroke-width="1.5" />
      <!-- Paku keling -->
      <circle cx="136" cy="52" r="2.5" fill="#1e293b" />
      <circle cx="284" cy="52" r="2.5" fill="#1e293b" />
      <circle cx="136" cy="102" r="2.5" fill="#1e293b" />
      <circle cx="284" cy="102" r="2.5" fill="#1e293b" />
      <rect x="86" y="72" width="12" height="22" rx="2" fill="#38bdf8" opacity="0.7" />
      <rect x="322" y="72" width="12" height="22" rx="2" fill="#38bdf8" opacity="0.7" />
    `;
  } else {
    // Level 4: Benteng Garuda Emas
    body = `
      <!-- Aura emas -->
      <circle cx="210" cy="72" r="68" fill="#f5c542" opacity="0.22" />
      <circle cx="210" cy="72" r="50" fill="#fde047" opacity="0.24" />
      <rect x="0" y="116" width="420" height="28" fill="#451a03" />
      <rect x="0" y="114" width="420" height="5" fill="#f5c542" />
      <!-- Sayap Garuda Emas -->
      <path d="M132 70 Q84 36 32 42 Q64 60 54 70 Q80 72 72 86 Q104 82 132 96 Z" fill="#f5c542" stroke="#92400e" stroke-width="2" />
      <path d="M288 70 Q336 36 388 42 Q356 60 366 70 Q340 72 348 86 Q316 82 288 96 Z" fill="#f5c542" stroke="#92400e" stroke-width="2" />
      ${flagSVG(146, 12)}
      ${flagSVG(270, 12)}
      <!-- Istana Emas-Putih -->
      <rect x="130" y="42" width="160" height="76" rx="4" fill="#fffdf8" stroke="#b45309" stroke-width="2.5" />
      <rect x="150" y="28" width="120" height="90" rx="4" fill="#fde047" stroke="#92400e" stroke-width="2.5" />
      <polygon points="144,30 210,8 276,30" fill="#c8102e" stroke="#f5c542" stroke-width="2.5" />
      <!-- Puncak emas -->
      <circle cx="210" cy="10" r="5" fill="#fef08a" stroke="#92400e" stroke-width="1.5" />
      <!-- Gerbang mulia -->
      <path d="M184 118 V76 A26 26 0 0 1 236 76 V118 Z" fill="#7f1d1d" stroke="#d97706" stroke-width="3" />
      <polygon points="210,66 216,78 229,79 219,88 222,101 210,94 198,101 201,88 191,79 204,78" fill="#fef08a" stroke="#92400e" stroke-width="1.2" />
      <!-- Pilar emas samping -->
      <rect x="134" y="54" width="10" height="64" fill="#f5c542" />
      <rect x="276" y="54" width="10" height="64" fill="#f5c542" />
    `;
  }

  // Retakan sesuai jumlah nyawa yang hilang
  let cracks = '';
  if (crackCount >= 1) {
    cracks += `
      <g stroke="#240307" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M150 56 L160 72 L152 84 L164 102" stroke="#fca5a5" stroke-width="5" opacity="0.55" />
        <path d="M150 56 L160 72 L152 84 L164 102" stroke-width="2.6" />
        <path d="M160 72 L172 78" stroke-width="2" />
      </g>
    `;
  }
  if (crackCount >= 2) {
    cracks += `
      <g stroke="#240307" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M268 48 L256 68 L266 84 L250 110" stroke="#fca5a5" stroke-width="5" opacity="0.6" />
        <path d="M268 48 L256 68 L266 84 L250 110" stroke-width="2.8" />
        <path d="M256 68 L244 74" stroke-width="2" />
      </g>
    `;
  }
  if (crackCount >= 3) {
    cracks += `
      <g stroke="#1a0205" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M210 38 L198 62 L214 78 L200 100 L212 118" stroke="#ef4444" stroke-width="6.5" opacity="0.72" />
        <path d="M210 38 L198 62 L214 78 L200 100 L212 118" stroke-width="3.2" />
        <path d="M198 62 L180 70" stroke-width="2.3" />
        <path d="M214 78 L234 86" stroke-width="2.3" />
      </g>
    `;
  }

  return `
    <svg viewBox="0 0 420 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Benteng Pancasila Level ${level}">
      <!-- Siluet bukit latar -->
      <path d="M0 116 Q80 86 160 116 Q250 82 340 116 Q385 95 420 112 L420 140 L0 140 Z" fill="rgba(45, 7, 13, 0.45)" />
      ${body}
      ${cracks}
    </svg>
  `;
}

/* =========================================================
   UTILITAS ACAK (FISHER-YATES) & FORMAT
   ========================================================= */
function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getLevelInfo(correctCount) {
  let active = LEVELS[0];
  for (const lv of LEVELS) {
    if (correctCount >= lv.minCorrect) active = lv;
  }
  return active;
}

function formatDateID(timestamp) {
  try {
    return new Date(timestamp).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

/* =========================================================
   STATE & REFERENSI DOM
   ========================================================= */
const sound = new SoundEngine();

const state = {
  mode: 'sila',
  questions: [],
  currentIndex: 0,
  score: 0,
  lives: MAX_LIVES,
  correctCount: 0,
  answeredCount: 0,
  currentLevel: 1,
  wrongAnswers: [],
  playerName: 'Penjaga Garuda',
  inGame: false,
  feedbackActive: false,
  lastTickSecond: null,
  lastSavedEntryId: null,
  lastFirstQuestion: '',
  questionTimerId: null,
  questionEndTime: 0,
  questionDurationMs: 12000,
  popupTimerId: null,
  popupEndTime: 0,
};

const dom = {
  screenStart: document.getElementById('screen-start'),
  screenGame: document.getElementById('screen-game'),
  screenGameover: document.getElementById('screen-gameover'),

  playerName: document.getElementById('player-name'),
  modeGrid: document.getElementById('mode-grid'),
  leaderboardList: document.getElementById('leaderboard-list'),
  btnResetLb: document.getElementById('btn-reset-lb'),
  btnMuteStart: document.getElementById('btn-mute-start'),

  btnHome: document.getElementById('btn-home'),
  btnMuteGame: document.getElementById('btn-mute-game'),
  hudScore: document.getElementById('hud-score'),
  hudQuestionNum: document.getElementById('hud-question-num'),
  hudLives: document.getElementById('hud-lives'),
  hudLevelBadge: document.getElementById('hud-level-badge'),
  hudLevelName: document.getElementById('hud-level-name'),
  hudProgressText: document.getElementById('hud-progress-text'),
  hudProgressFill: document.getElementById('hud-progress-fill'),

  fortressStage: document.getElementById('fortress-stage'),
  fortressSvgContainer: document.getElementById('fortress-svg-container'),
  enemyThreat: document.getElementById('enemy-threat'),
  levelupToast: document.getElementById('levelup-toast'),

  timerText: document.getElementById('timer-text'),
  timerBarFill: document.getElementById('timer-bar-fill'),
  questionModeTag: document.getElementById('question-mode-tag'),
  questionText: document.getElementById('question-text'),
  shieldButtons: Array.from(document.querySelectorAll('.shield-btn')),

  feedbackModal: document.getElementById('feedback-modal'),
  feedbackCard: document.getElementById('feedback-card'),
  feedbackIcon: document.getElementById('feedback-icon'),
  feedbackTitle: document.getElementById('feedback-title'),
  feedbackSilaBadge: document.getElementById('feedback-sila-badge'),
  feedbackText: document.getElementById('feedback-text'),
  feedbackTimerFill: document.getElementById('feedback-timer-fill'),
  feedbackTimerText: document.getElementById('feedback-timer-text'),
  btnNextQuestion: document.getElementById('btn-next-question'),

  gameoverBadge: document.getElementById('gameover-badge'),
  gameoverTitle: document.getElementById('gameover-title'),
  gameoverSubtitle: document.getElementById('gameover-subtitle'),
  rankNotice: document.getElementById('rank-notice'),
  statScore: document.getElementById('stat-score'),
  statCorrect: document.getElementById('stat-correct'),
  statAccuracy: document.getElementById('stat-accuracy'),
  statLevel: document.getElementById('stat-level'),
  gameoverNameInput: document.getElementById('gameover-name-input'),
  btnUpdateName: document.getElementById('btn-update-name'),
  wrongList: document.getElementById('wrong-list'),
  btnPlayAgain: document.getElementById('btn-play-again'),
  btnBackStart: document.getElementById('btn-back-start'),
};

/* =========================================================
   FUNGSI TIMER & NAVIGASI LAYAR
   ========================================================= */
function clearAllTimers() {
  if (state.questionTimerId !== null) {
    clearInterval(state.questionTimerId);
    state.questionTimerId = null;
  }
  if (state.popupTimerId !== null) {
    clearInterval(state.popupTimerId);
    state.popupTimerId = null;
  }
}

function showScreen(target) {
  dom.screenStart.classList.remove('active');
  dom.screenGame.classList.remove('active');
  dom.screenGameover.classList.remove('active');
  target.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateMuteButtons() {
  const icon = sound.muted ? '🔇' : '🔊';
  const title = sound.muted ? 'Suara Mati' : 'Suara Aktif';
  dom.btnMuteStart.textContent = icon;
  dom.btnMuteStart.title = title;
  dom.btnMuteGame.textContent = icon;
  dom.btnMuteGame.title = title;
}

/* =========================================================
   LEADERBOARD (LOCAL STORAGE)
   ========================================================= */
function renderLeaderboard() {
  const list = Storage.getLeaderboard();
  dom.leaderboardList.innerHTML = '';

  if (list.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'lb-empty';
    empty.textContent = 'Belum ada skor tersimpan. Jadilah Penjaga Pancasila pertama!';
    dom.leaderboardList.appendChild(empty);
    return;
  }

  list.slice(0, 5).forEach((entry, idx) => {
    const li = document.createElement('li');
    li.className = 'lb-item';

    const rank = document.createElement('span');
    rank.className = 'lb-rank';
    rank.textContent = String(idx + 1);

    const details = document.createElement('div');
    details.className = 'lb-details';

    const nameEl = document.createElement('span');
    nameEl.className = 'lb-name';
    nameEl.textContent = entry.name || 'Penjaga Garuda';

    const subEl = document.createElement('span');
    subEl.className = 'lb-sub';
    const modeLabel = MODE_LABELS[entry.mode] || entry.mode;
    subEl.textContent = `${modeLabel} • Akurasi ${entry.accuracy}% • Lv.${entry.level} • ${formatDateID(entry.date)}`;

    const scoreEl = document.createElement('span');
    scoreEl.className = 'lb-score';
    scoreEl.textContent = `${entry.score} pt`;

    details.appendChild(nameEl);
    details.appendChild(subEl);
    li.appendChild(rank);
    li.appendChild(details);
    li.appendChild(scoreEl);
    dom.leaderboardList.appendChild(li);
  });
}

function recordScoreToLeaderboard(entry) {
  const current = Storage.getLeaderboard();
  current.push(entry);
  current.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return b.date - a.date;
  });
  const top5 = current.slice(0, 5);
  Storage.saveLeaderboard(top5);
  return top5.findIndex((item) => item.id === entry.id); // -1 jika tidak masuk Top 5
}

/* =========================================================
   MEMULAI & MENJALANKAN GAME
   ========================================================= */
function startGame(mode) {
  clearAllTimers();
  sound.click();

  const rawName = dom.playerName.value.trim();
  state.playerName = rawName || 'Penjaga Garuda';
  Storage.setPlayerName(rawName);

  const pool =
    mode === 'campuran'
      ? QUESTION_BANK
      : QUESTION_BANK.filter((q) => q.mode === mode);

  let shuffled = shuffleArray(pool);
  // Pastikan soal pertama berbeda dari sesi sebelumnya bila memungkinkan
  if (shuffled.length > 1 && shuffled[0].text === state.lastFirstQuestion) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }
  state.lastFirstQuestion = shuffled[0]?.text || '';

  state.mode = mode;
  state.questions = shuffled;
  state.currentIndex = 0;
  state.score = 0;
  state.lives = MAX_LIVES;
  state.correctCount = 0;
  state.answeredCount = 0;
  state.currentLevel = 1;
  state.wrongAnswers = [];
  state.inGame = true;
  state.feedbackActive = false;
  state.lastSavedEntryId = null;

  dom.feedbackModal.classList.remove('active');
  dom.levelupToast.classList.remove('show');
  updateHUD();
  renderFortress();
  showScreen(dom.screenGame);
  loadCurrentQuestion();
}

function updateHUD() {
  const lvInfo = getLevelInfo(state.correctCount);
  const nextLv = LEVELS.find((lv) => lv.level === lvInfo.level + 1);

  dom.hudScore.textContent = String(state.score);
  const totalQ = state.questions.length;
  const shownIdx = Math.min(state.currentIndex + 1, totalQ);
  dom.hudQuestionNum.textContent = `${shownIdx}/${totalQ}`;

  const fullHearts = '❤️'.repeat(Math.max(0, state.lives));
  const emptyHearts = '🖤'.repeat(Math.max(0, MAX_LIVES - state.lives));
  dom.hudLives.textContent = fullHearts + emptyHearts;
  dom.hudLives.setAttribute('aria-label', `${state.lives} nyawa tersisa`);

  dom.hudLevelBadge.textContent = `Level ${lvInfo.level}`;
  dom.hudLevelName.textContent = lvInfo.name;

  if (nextLv) {
    const progressInTier = state.correctCount - lvInfo.minCorrect;
    const needed = nextLv.minCorrect - lvInfo.minCorrect;
    const pct = Math.min(100, Math.round((progressInTier / needed) * 100));
    dom.hudProgressFill.style.width = `${pct}%`;
    dom.hudProgressText.textContent = `${progressInTier}/${needed} menuju ${nextLv.name}`;
  } else {
    dom.hudProgressFill.style.width = '100%';
    dom.hudProgressText.textContent = 'Benteng Tertinggi! Pertahankan!';
  }
}

function renderFortress() {
  dom.fortressSvgContainer.innerHTML = buildFortressSVG(state.currentLevel, state.lives);
}

function triggerFortressAnimation(className) {
  dom.fortressStage.classList.remove('fortress-strengthen', 'fortress-damage', 'fortress-levelup');
  // Paksa reflow agar animasi dapat diputar ulang
  void dom.fortressStage.offsetWidth;
  dom.fortressStage.classList.add(className);
}

function showLevelUpToast(levelObj) {
  dom.levelupToast.textContent = `⬆️ NAIK LEVEL ${levelObj.level}: ${levelObj.name}! (${levelObj.timeLimit} dtk/soal)`;
  dom.levelupToast.classList.remove('show');
  void dom.levelupToast.offsetWidth;
  dom.levelupToast.classList.add('show');
}

function resetShieldButtons() {
  dom.shieldButtons.forEach((btn) => {
    btn.disabled = false;
    btn.classList.remove('is-correct', 'is-wrong', 'is-dimmed');
  });
}

function loadCurrentQuestion() {
  if (!state.inGame) return;

  if (state.currentIndex >= state.questions.length || state.lives <= 0) {
    endGame();
    return;
  }

  const q = state.questions[state.currentIndex];
  const lvInfo = getLevelInfo(state.correctCount);
  state.currentLevel = lvInfo.level;
  state.questionDurationMs = lvInfo.timeLimit * 1000;
  state.lastTickSecond = lvInfo.timeLimit;

  dom.questionModeTag.textContent = q.tag;
  dom.questionText.textContent = q.text;
  resetShieldButtons();
  updateHUD();
  startQuestionTimer();
}

function startQuestionTimer() {
  clearAllTimers();
  state.questionEndTime = Date.now() + state.questionDurationMs;
  dom.enemyThreat.classList.remove('urgent');
  dom.timerText.classList.remove('danger');
  dom.timerBarFill.classList.remove('warning', 'danger');
  dom.timerBarFill.style.width = '100%';
  dom.timerText.textContent = `${Math.ceil(state.questionDurationMs / 1000)} dtk`;

  state.questionTimerId = setInterval(() => {
    const remaining = Math.max(0, state.questionEndTime - Date.now());
    const pct = (remaining / state.questionDurationMs) * 100;
    const secLeft = Math.ceil(remaining / 1000);

    dom.timerBarFill.style.width = `${pct}%`;
    dom.timerText.textContent = `${secLeft} dtk`;

    if (pct <= 35) {
      dom.timerBarFill.classList.add('danger');
      dom.timerBarFill.classList.remove('warning');
      dom.timerText.classList.add('danger');
      dom.enemyThreat.classList.add('urgent');
    } else if (pct <= 60) {
      dom.timerBarFill.classList.add('warning');
      dom.timerBarFill.classList.remove('danger');
    }

    if (secLeft <= 3 && secLeft > 0 && secLeft !== state.lastTickSecond) {
      state.lastTickSecond = secLeft;
      sound.tickWarning();
    }

    if (remaining <= 0) {
      clearAllTimers();
      handleAnswer(null, true);
    }
  }, 50);
}

/* =========================================================
   PROSES JAWABAN & POPUP PENJELASAN 4 DETIK
   ========================================================= */
function handleAnswer(chosenSila, isTimeout = false) {
  if (!state.inGame || state.feedbackActive) return;
  clearAllTimers();

  const q = state.questions[state.currentIndex];
  const isCorrect = !isTimeout && Number(chosenSila) === q.answer;
  const silaObj = SILAS[q.answer];

  state.answeredCount += 1;

  // Tandai tombol perisai
  dom.shieldButtons.forEach((btn) => {
    btn.disabled = true;
    const btnSila = Number(btn.dataset.sila);
    if (btnSila === q.answer) {
      btn.classList.add('is-correct');
    } else if (!isTimeout && btnSila === Number(chosenSila)) {
      btn.classList.add('is-wrong');
    } else {
      btn.classList.add('is-dimmed');
    }
  });

  let leveledUpObj = null;

  if (isCorrect) {
    state.score += POINTS_PER_CORRECT;
    state.correctCount += 1;

    const prevLevel = state.currentLevel;
    const nextLvInfo = getLevelInfo(state.correctCount);
    state.currentLevel = nextLvInfo.level;

    renderFortress();
    if (state.currentLevel > prevLevel) {
      leveledUpObj = nextLvInfo;
      sound.levelUp();
      triggerFortressAnimation('fortress-levelup');
      showLevelUpToast(nextLvInfo);
    } else {
      sound.correct();
      triggerFortressAnimation('fortress-strengthen');
    }
  } else {
    state.lives = Math.max(0, state.lives - 1);
    renderFortress();
    sound.wrong();
    triggerFortressAnimation('fortress-damage');

    state.wrongAnswers.push({
      question: q.text,
      correctSila: q.answer,
      explanation: q.explanation,
      reason: isTimeout ? 'Waktu habis' : `Pilihanmu: Sila ke-${chosenSila}`,
    });
  }

  updateHUD();
  openFeedbackPopup(q, silaObj, isCorrect, isTimeout, leveledUpObj);
}

function openFeedbackPopup(q, silaObj, isCorrect, isTimeout, leveledUpObj) {
  state.feedbackActive = true;

  dom.feedbackCard.classList.remove('is-correct', 'is-wrong');
  dom.feedbackCard.classList.add(isCorrect ? 'is-correct' : 'is-wrong');

  if (isCorrect) {
    dom.feedbackIcon.textContent = leveledUpObj ? '🏰' : '✅';
    dom.feedbackTitle.textContent = leveledUpObj
      ? `Benar! Benteng Naik ke Level ${leveledUpObj.level}!`
      : 'Benar! +100 Poin';
  } else if (isTimeout) {
    dom.feedbackIcon.textContent = '⏰';
    dom.feedbackTitle.textContent = 'Waktu Habis! Benteng Retak';
  } else {
    dom.feedbackIcon.textContent = '💥';
    dom.feedbackTitle.textContent = 'Kurang Tepat! Benteng Retak';
  }

  dom.feedbackSilaBadge.textContent = `${silaObj.emoji} ${silaObj.name} • ${silaObj.symbol}`;
  const prefix = isCorrect ? 'Benar!' : isTimeout ? 'Waktu habis!' : 'Kurang tepat!';
  const extraLevelNote = leveledUpObj
    ? ` Benteng kini meningkat menjadi ${leveledUpObj.name} (${leveledUpObj.timeLimit} detik/soal).`
    : '';
  dom.feedbackText.textContent = `${prefix} ${q.explanation} Ini termasuk ${silaObj.name}: ${silaObj.text}, lambangnya ${silaObj.symbol}.${extraLevelNote}`;

  dom.feedbackTimerFill.style.width = '100%';
  dom.feedbackTimerText.textContent = 'Lanjut otomatis dalam 4 dtk';
  dom.feedbackModal.classList.add('active');

  state.popupEndTime = Date.now() + POPUP_DURATION_MS;
  state.popupTimerId = setInterval(() => {
    const remaining = Math.max(0, state.popupEndTime - Date.now());
    const pct = (remaining / POPUP_DURATION_MS) * 100;
    const sec = Math.ceil(remaining / 1000);
    dom.feedbackTimerFill.style.width = `${pct}%`;
    dom.feedbackTimerText.textContent =
      sec > 0 ? `Lanjut otomatis dalam ${sec} dtk` : 'Melanjutkan...';

    if (remaining <= 0) {
      proceedAfterFeedback();
    }
  }, 50);
}

function proceedAfterFeedback() {
  if (!state.feedbackActive) return;
  state.feedbackActive = false;
  clearAllTimers();
  dom.feedbackModal.classList.remove('active');

  if (state.lives <= 0 || state.currentIndex + 1 >= state.questions.length) {
    endGame();
    return;
  }

  state.currentIndex += 1;
  loadCurrentQuestion();
}

/* =========================================================
   GAME OVER & EVALUASI
   ========================================================= */
function endGame() {
  clearAllTimers();
  state.inGame = false;
  state.feedbackActive = false;
  dom.feedbackModal.classList.remove('active');

  const victory = state.lives > 0 && state.currentIndex + 1 >= state.questions.length;
  const accuracy =
    state.answeredCount > 0
      ? Math.round((state.correctCount / state.answeredCount) * 100)
      : 0;
  const lvInfo = getLevelInfo(state.correctCount);

  sound.gameOver(victory);

  if (victory && state.wrongAnswers.length === 0) {
    dom.gameoverBadge.textContent = '👑';
    dom.gameoverTitle.textContent = 'Benteng Terjaga Sempurna!';
    dom.gameoverSubtitle.textContent = `Hebat! Kamu menyelesaikan semua tantangan ${MODE_LABELS[state.mode]} tanpa cela.`;
  } else if (victory) {
    dom.gameoverBadge.textContent = '🏆';
    dom.gameoverTitle.textContent = 'Misi Selesai! Benteng Bertahan!';
    dom.gameoverSubtitle.textContent = `Kamu berhasil menuntaskan ${MODE_LABELS[state.mode]} dengan gagah.`;
  } else {
    dom.gameoverBadge.textContent = '🛡️';
    dom.gameoverTitle.textContent = 'Benteng Runtuh!';
    dom.gameoverSubtitle.textContent = 'Pelajari daftar evaluasi di bawah agar bentengmu makin kuat.';
  }

  dom.statScore.textContent = String(state.score);
  dom.statCorrect.textContent = `${state.correctCount}/${state.answeredCount}`;
  dom.statAccuracy.textContent = `${accuracy}%`;
  dom.statLevel.textContent = `Lv. ${lvInfo.level}`;
  dom.gameoverNameInput.value = state.playerName === 'Penjaga Garuda' ? '' : state.playerName;

  // Simpan skor ke Leaderboard (jika skor > 0)
  dom.rankNotice.classList.add('hidden');
  if (state.score > 0) {
    const entryId = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    state.lastSavedEntryId = entryId;
    const rankIndex = recordScoreToLeaderboard({
      id: entryId,
      name: state.playerName,
      score: state.score,
      correct: state.correctCount,
      accuracy,
      mode: state.mode,
      level: lvInfo.level,
      date: Date.now(),
    });
    if (rankIndex !== -1) {
      dom.rankNotice.textContent = `🎉 Masuk Peringkat #${rankIndex + 1} di 5 Skor Terbaik!`;
      dom.rankNotice.classList.remove('hidden');
    }
  }

  // Render daftar maksimal 5 soal salah
  dom.wrongList.innerHTML = '';
  if (state.wrongAnswers.length === 0) {
    const ok = document.createElement('div');
    ok.className = 'wrong-perfect';
    ok.textContent = '🌟 Luar biasa! Tidak ada satu pun jawaban yang salah pada sesi ini.';
    dom.wrongList.appendChild(ok);
  } else {
    state.wrongAnswers.slice(0, 5).forEach((item, idx) => {
      const sila = SILAS[item.correctSila];
      const card = document.createElement('div');
      card.className = 'wrong-item';

      const qEl = document.createElement('p');
      qEl.className = 'wrong-q';
      qEl.textContent = `${idx + 1}. ${item.question} (${item.reason})`;

      const ansEl = document.createElement('span');
      ansEl.className = 'wrong-ans';
      ansEl.textContent = `Benar: ${sila.emoji} ${sila.name} — ${sila.text} (${sila.symbol})`;

      const expEl = document.createElement('p');
      expEl.className = 'wrong-exp';
      expEl.textContent = item.explanation;

      card.appendChild(qEl);
      card.appendChild(ansEl);
      card.appendChild(expEl);
      dom.wrongList.appendChild(card);
    });
  }

  showScreen(dom.screenGameover);
}

/* =========================================================
   EVENT LISTENERS
   ========================================================= */
function bindEvents() {
  // Pilih mode dari halaman Start
  dom.modeGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.mode-card');
    if (!card) return;
    startGame(card.dataset.mode);
  });

  // Klik perisai Sila 1-5
  dom.shieldButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      handleAnswer(btn.dataset.sila, false);
    });
  });

  // Lewati popup 4 detik lebih cepat
  dom.btnNextQuestion.addEventListener('click', () => {
    sound.click();
    proceedAfterFeedback();
  });

  // Tombol suara
  const toggleMute = () => {
    sound.toggleMute();
    updateMuteButtons();
    if (!sound.muted) sound.click();
  };
  dom.btnMuteStart.addEventListener('click', toggleMute);
  dom.btnMuteGame.addEventListener('click', toggleMute);

  // Kembali ke menu utama dari gameplay
  dom.btnHome.addEventListener('click', () => {
    sound.click();
    clearAllTimers();
    state.inGame = false;
    state.feedbackActive = false;
    dom.feedbackModal.classList.remove('active');
    renderLeaderboard();
    showScreen(dom.screenStart);
  });

  // Reset papan skor
  dom.btnResetLb.addEventListener('click', () => {
    if (confirm('Hapus semua 5 skor terbaik yang tersimpan di perangkat ini?')) {
      Storage.clearLeaderboard();
      renderLeaderboard();
    }
  });

  // Perbarui nama skor terakhir dari layar Game Over
  dom.btnUpdateName.addEventListener('click', () => {
    const newName = dom.gameoverNameInput.value.trim() || 'Penjaga Garuda';
    state.playerName = newName;
    dom.playerName.value = newName === 'Penjaga Garuda' ? '' : newName;
    Storage.setPlayerName(dom.playerName.value);

    if (state.lastSavedEntryId) {
      const list = Storage.getLeaderboard();
      const target = list.find((item) => item.id === state.lastSavedEntryId);
      if (target) {
        target.name = newName;
        Storage.saveLeaderboard(list);
      }
    }
    sound.click();
    dom.btnUpdateName.textContent = 'Tersimpan ✓';
    setTimeout(() => {
      dom.btnUpdateName.textContent = 'Simpan Nama';
    }, 1500);
  });

  // Main Lagi & Kembali ke Menu dari Game Over
  dom.btnPlayAgain.addEventListener('click', () => startGame(state.mode));
  dom.btnBackStart.addEventListener('click', () => {
    sound.click();
    renderLeaderboard();
    showScreen(dom.screenStart);
  });

  // Dukungan keyboard 1-5 (dan Enter/Spasi saat popup terbuka)
  document.addEventListener('keydown', (e) => {
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

    if (state.feedbackActive && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      proceedAfterFeedback();
      return;
    }

    if (state.inGame && !state.feedbackActive && ['1', '2', '3', '4', '5'].includes(e.key)) {
      e.preventDefault();
      handleAnswer(Number(e.key), false);
    }
  });
}

/* =========================================================
   INISIALISASI AWAL
   ========================================================= */
function init() {
  const savedName = Storage.getPlayerName();
  if (savedName) {
    dom.playerName.value = savedName;
  }
  updateMuteButtons();
  renderLeaderboard();
  bindEvents();
}

init();