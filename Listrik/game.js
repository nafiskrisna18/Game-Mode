/* =========================================================================
   PETUALANGAN LISTRIK - Nyalakan Kota Lagi
   Pure Vanilla JavaScript + Web Audio API + localStorage Leaderboard
   ========================================================================= */

const QUESTION_TIME = 15; // detik per soal
const FEEDBACK_DURATION = 4000; // 4 detik popup penjelasan
const MAX_LIVES = 3;
const TOTAL_BUILDINGS = 10;
const POINTS_PER_CORRECT = 100;
const LB_STORAGE_KEY = "petualangan_listrik_lb_v1";

const MODE_LABELS = {
  ohm: "Hukum Ohm",
  rangkaian: "Rangkaian",
  hemat: "Hemat Energi",
  campuran: "Campuran",
};

const CITY_LEVELS = [
  { level: 1, minCorrect: 0, name: "Desa Gelap" },
  { level: 2, minCorrect: 5, name: "Kota Kecil" },
  { level: 3, minCorrect: 10, name: "Kota Besar" },
  { level: 4, minCorrect: 15, name: "Kota Metropolitan" },
];

// =========================================================================
// BANK SOAL: 48 Soal Nyata & Terverifikasi (16 Hukum Ohm, 16 Rangkaian, 16 Hemat Energi)
// =========================================================================
const QUESTION_BANK = [
  // -------------------- HUKUM OHM (16 soal) --------------------
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Hitung kuat arus listrik (I) yang mengalir pada rangkaian!",
    formula: "V = 12 Volt  |  R = 4 Ohm  |  I = ?",
    options: ["2 A", "3 A", "4 A", "6 A"],
    answer: "3 A",
    explanation:
      "I = V / R = 12 / 4 = 3 Ampere. Makin besar tegangan, makin besar arus jika hambatannya tetap.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Sebuah lampu jalan dipasang pada tegangan 24 V dengan hambatan 6 Ω. Berapa arusnya?",
    formula: "V = 24 V  |  R = 6 Ω  →  I = ?",
    options: ["2 A", "3 A", "4 A", "8 A"],
    answer: "4 A",
    explanation:
      "I = V / R = 24 / 6 = 4 Ampere. Kuat arus berbanding lurus dengan tegangan dan berbanding terbalik dengan hambatan.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Baterai 9 V dihubungkan ke resistor 3 Ω. Tentukan besar kuat arus listriknya!",
    formula: "V = 9 V  |  R = 3 Ω  →  I = ?",
    options: ["1 A", "3 A", "6 A", "27 A"],
    answer: "3 A",
    explanation:
      "I = V / R = 9 / 3 = 3 Ampere. Jangan mengalikan V dan R saat mencari arus.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Pemanas listrik bertegangan 220 V memiliki hambatan 44 Ω. Berapa kuat arus yang mengalir?",
    formula: "V = 220 V  |  R = 44 Ω  →  I = ?",
    options: ["2 A", "4 A", "5 A", "10 A"],
    answer: "5 A",
    explanation:
      "I = V / R = 220 / 44 = 5 Ampere. Cek kembali: 5 A × 44 Ω = 220 V.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Tentukan besar arus listrik pada adaptor 15 V jika beban memiliki hambatan 5 Ω.",
    formula: "V = 15 V  |  R = 5 Ω  →  I = ?",
    options: ["3 A", "5 A", "10 A", "20 A"],
    answer: "3 A",
    explanation:
      "I = V / R = 15 / 5 = 3 Ampere.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Sebuah rangkaian memakai sumber 6 V dan resistor 12 Ω. Hitung kuat arus listriknya!",
    formula: "V = 6 V  |  R = 12 Ω  →  I = ?",
    options: ["0,5 A", "1 A", "2 A", "18 A"],
    answer: "0,5 A",
    explanation:
      "I = V / R = 6 / 12 = 0,5 Ampere. Jika hambatan lebih besar dari tegangan (dalam satuan Ω dan V), nilai arus kurang dari 1 A.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Hitung tegangan listrik (V) yang dibutuhkan agar arus 2 A mengalir melalui hambatan 5 Ω!",
    formula: "I = 2 A  |  R = 5 Ω  →  V = ?",
    options: ["2,5 V", "7 V", "10 V", "15 V"],
    answer: "10 V",
    explanation:
      "V = I × R = 2 × 5 = 10 Volt. Tegangan adalah hasil kali kuat arus dengan hambatan.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Sebuah resistor 8 Ω dialiri arus sebesar 3 A. Berapa tegangan pada ujung-ujung resistor?",
    formula: "I = 3 A  |  R = 8 Ω  →  V = ?",
    options: ["11 V", "16 V", "24 V", "32 V"],
    answer: "24 V",
    explanation:
      "V = I × R = 3 × 8 = 24 Volt. Makin besar hambatan yang dilalui arus sama, makin besar tegangan yang dibutuhkan.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Rangkaian LED menarik arus 0,5 A dengan hambatan total 20 Ω. Hitung tegangannya!",
    formula: "I = 0,5 A  |  R = 20 Ω  →  V = ?",
    options: ["5 V", "10 V", "20,5 V", "40 V"],
    answer: "10 V",
    explanation:
      "V = I × R = 0,5 × 20 = 10 Volt.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Alat listrik berhambatan 15 Ω dialiri arus 4 A. Berapa tegangan sumbernya?",
    formula: "I = 4 A  |  R = 15 Ω  →  V = ?",
    options: ["19 V", "30 V", "45 V", "60 V"],
    answer: "60 V",
    explanation:
      "V = I × R = 4 × 15 = 60 Volt.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Hitung tegangan (V) jika arus sebesar 1,5 A melewati beban berhambatan 8 Ω!",
    formula: "I = 1,5 A  |  R = 8 Ω  →  V = ?",
    options: ["6 V", "9,5 V", "12 V", "16 V"],
    answer: "12 V",
    explanation:
      "V = I × R = 1,5 × 8 = 12 Volt.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Sebuah komponen diberi tegangan 20 V dan mengalir arus 4 A. Berapa hambatannya (R)?",
    formula: "V = 20 V  |  I = 4 A  →  R = ?",
    options: ["4 Ω", "5 Ω", "16 Ω", "80 Ω"],
    answer: "5 Ω",
    explanation:
      "R = V / I = 20 / 4 = 5 Ohm.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Tentukan nilai hambatan sebuah alat yang menarik arus 6 A pada tegangan 36 V!",
    formula: "V = 36 V  |  I = 6 A  →  R = ?",
    options: ["6 Ω", "12 Ω", "30 Ω", "42 Ω"],
    answer: "6 Ω",
    explanation:
      "R = V / I = 36 / 6 = 6 Ohm.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Lampu 12 V dialiri arus 0,4 A. Berapakah hambatan lampu tersebut?",
    formula: "V = 12 V  |  I = 0,4 A  →  R = ?",
    options: ["4,8 Ω", "12,4 Ω", "30 Ω", "48 Ω"],
    answer: "30 Ω",
    explanation:
      "R = V / I = 12 / 0,4 = 120 / 4 = 30 Ohm.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Hitung nilai resistor jika tegangan terukur 18 V dan arus listrik 2 A.",
    formula: "V = 18 V  |  I = 2 A  →  R = ?",
    options: ["6 Ω", "9 Ω", "16 Ω", "36 Ω"],
    answer: "9 Ω",
    explanation:
      "R = V / I = 18 / 2 = 9 Ohm.",
  },
  {
    category: "ohm",
    categoryLabel: "Hukum Ohm",
    question: "Jika hambatan (R) dibuat tetap lalu tegangan (V) diperbesar 2 kali lipat, maka kuat arus (I) akan...",
    formula: "I = V / R  (R tetap, V → 2V)",
    options: [
      "Menjadi setengahnya",
      "Tetap sama",
      "Menjadi 2 kali lebih besar",
      "Menjadi 4 kali lebih besar",
    ],
    answer: "Menjadi 2 kali lebih besar",
    explanation:
      "Karena I = V / R, kuat arus berbanding lurus dengan tegangan. Saat V naik 2× dan R tetap, I ikut naik 2×.",
  },

  // -------------------- RANGKAIAN SERI & PARALEL (16 soal) --------------------
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Dua resistor dirangkai SERI dengan R1 = 2 Ω dan R2 = 3 Ω. Berapa hambatan totalnya?",
    formula: "Seri: R total = R1 + R2  |  2 Ω + 3 Ω",
    options: ["1,2 Ω", "2,5 Ω", "5 Ω", "6 Ω"],
    answer: "5 Ω",
    explanation:
      "Pada rangkaian seri, hambatan langsung dijumlahkan: R total = R1 + R2 = 2 + 3 = 5 Ohm.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Tiga resistor dirangkai SERI: R1 = 4 Ω, R2 = 6 Ω, dan R3 = 5 Ω. Hitung R total!",
    formula: "Seri: R total = 4 Ω + 6 Ω + 5 Ω",
    options: ["10 Ω", "15 Ω", "20 Ω", "120 Ω"],
    answer: "15 Ω",
    explanation:
      "R total seri = R1 + R2 + R3 = 4 + 6 + 5 = 15 Ohm. Hambatan total seri selalu lebih besar dari hambatan terbesarnya.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Hitung hambatan pengganti dua resistor 10 Ω dan 15 Ω yang disusun SERI!",
    formula: "Seri: R total = 10 Ω + 15 Ω",
    options: ["6 Ω", "12,5 Ω", "25 Ω", "150 Ω"],
    answer: "25 Ω",
    explanation:
      "R total = 10 + 15 = 25 Ohm. Nilai 6 Ω adalah hasil jika keduanya dirangkai paralel.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Tiga buah resistor identik masing-masing 6 Ω disusun SERI. Berapa R total?",
    formula: "Seri: 6 Ω + 6 Ω + 6 Ω",
    options: ["2 Ω", "6 Ω", "12 Ω", "18 Ω"],
    answer: "18 Ω",
    explanation:
      "Untuk n resistor identik seri: R total = n × R = 3 × 6 = 18 Ohm.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Resistor 3 Ω, 5 Ω, dan 4 Ω dihubungkan berurutan (SERI). Berapa hambatan totalnya?",
    formula: "Seri: 3 Ω + 5 Ω + 4 Ω",
    options: ["7 Ω", "10 Ω", "12 Ω", "60 Ω"],
    answer: "12 Ω",
    explanation:
      "R total = 3 + 5 + 4 = 12 Ohm.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Dua resistor 2 Ω dan 2 Ω dipasang PARALEL. Hitung hambatan totalnya!",
    formula: "Paralel: 1/R = 1/2 + 1/2",
    options: ["0,5 Ω", "1 Ω", "2 Ω", "4 Ω"],
    answer: "1 Ω",
    explanation:
      "1/R = 1/2 + 1/2 = 2/2 = 1, sehingga R total = 1 Ohm.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Dua resistor 6 Ω dipasang PARALEL. Berapakah hambatan penggantinya?",
    formula: "Paralel: 1/R = 1/6 + 1/6",
    options: ["3 Ω", "6 Ω", "12 Ω", "36 Ω"],
    answer: "3 Ω",
    explanation:
      "1/R = 2/6 = 1/3, sehingga R total = 3 Ohm. Rumus cepat 2 resistor sama paralel: R/2 = 6/2 = 3 Ω.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Hitung hambatan total dua resistor identik 4 Ω yang dirangkai PARALEL!",
    formula: "Paralel: 1/R = 1/4 + 1/4",
    options: ["1 Ω", "2 Ω", "4 Ω", "8 Ω"],
    answer: "2 Ω",
    explanation:
      "1/R = 1/4 + 1/4 = 2/4 = 1/2, maka R total = 2 Ohm.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Resistor R1 = 6 Ω dan R2 = 3 Ω dipasang PARALEL. Berapa hambatan totalnya?",
    formula: "Paralel: 1/R = 1/6 + 1/3",
    options: ["2 Ω", "4,5 Ω", "9 Ω", "18 Ω"],
    answer: "2 Ω",
    explanation:
      "1/R = 1/6 + 2/6 = 3/6 = 1/2, sehingga R total = 2 Ohm. Perhatikan R total lebih kecil dari 3 Ω.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Hitung R total untuk resistor 12 Ω dan 4 Ω yang dirangkai PARALEL!",
    formula: "Paralel: 1/R = 1/12 + 1/4",
    options: ["2 Ω", "3 Ω", "8 Ω", "16 Ω"],
    answer: "3 Ω",
    explanation:
      "1/R = 1/12 + 3/12 = 4/12 = 1/3, jadi R total = 3 Ohm.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Dua lampu masing-masing berhambatan 10 Ω dipasang PARALEL. Hitung hambatan total!",
    formula: "Paralel: 1/R = 1/10 + 1/10",
    options: ["2 Ω", "5 Ω", "10 Ω", "20 Ω"],
    answer: "5 Ω",
    explanation:
      "1/R = 2/10 = 1/5, jadi R total = 5 Ohm (atau 10 / 2 = 5 Ohm).",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Tiga resistor identik masing-masing 9 Ω dipasang PARALEL. Berapa R totalnya?",
    formula: "Paralel: 1/R = 1/9 + 1/9 + 1/9",
    options: ["3 Ω", "6 Ω", "9 Ω", "27 Ω"],
    answer: "3 Ω",
    explanation:
      "1/R = 3/9 = 1/3, maka R total = 3 Ohm. Rumus cepat n resistor sama paralel: R/n = 9/3 = 3 Ω.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "R1 = 4 Ω dan R2 = 4 Ω dipasang paralel, lalu diserikan dengan R3 = 3 Ω. Hitung R total!",
    formula: "Campuran: (4 Ω // 4 Ω) + 3 Ω",
    options: ["5 Ω", "7 Ω", "10 Ω", "11 Ω"],
    answer: "5 Ω",
    explanation:
      "Hitung bagian paralel dulu: 4 Ω // 4 Ω = 2 Ω. Lalu jumlahkan seri: 2 + 3 = 5 Ohm.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "R1 = 2 Ω dan R2 = 4 Ω dirangkai SERI pada sumber 12 V. Berapa kuat arus totalnya?",
    formula: "R seri = 2 Ω + 4 Ω  |  V = 12 V  →  I = ?",
    options: ["1 A", "2 A", "4 A", "6 A"],
    answer: "2 A",
    explanation:
      "Cari R total dulu: R seri = 2 + 4 = 6 Ω. Lalu gunakan Hukum Ohm: I = V / R = 12 / 6 = 2 Ampere.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Agar lampu lain di rumah tetap menyala ketika satu lampu putus, instalasi harus memakai...",
    formula: "Prinsip Instalasi Rumah",
    options: [
      "Rangkaian seri",
      "Rangkaian paralel",
      "Rangkaian terbuka",
      "Rangkaian hubung singkat",
    ],
    answer: "Rangkaian paralel",
    explanation:
      "Rangkaian paralel memiliki banyak cabang jalur arus. Jika satu lampu putus, cabang lain tetap terhubung ke sumber tegangan.",
  },
  {
    category: "rangkaian",
    categoryLabel: "Rangkaian",
    question: "Pernyataan manakah yang BENAR tentang rangkaian seri?",
    formula: "Karakteristik Rangkaian Seri",
    options: [
      "Arus listrik yang melewati tiap resistor sama besar",
      "Hambatan total lebih kecil dari hambatan terkecil",
      "Tegangan tiap resistor selalu sama walaupun R berbeda",
      "Jika satu lampu putus, lampu lain tetap menyala",
    ],
    answer: "Arus listrik yang melewati tiap resistor sama besar",
    explanation:
      "Dalam rangkaian seri hanya ada satu lintasan arus sehingga kuat arus (I) sama di setiap resistor, sedangkan tegangan terbagi sesuai nilai R.",
  },

  // -------------------- HEMAT ENERGI (16 soal) --------------------
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Jenis lampu manakah yang paling hemat listrik untuk kecerahan setara di rumah maupun jalan kota?",
    formula: "Efisiensi Cahaya per Watt",
    options: ["Lampu pijar (bohlam)", "Lampu LED", "Lampu halogen", "Lampu merkuri"],
    answer: "Lampu LED",
    explanation:
      "Lampu LED mengubah sebagian besar energi listrik menjadi cahaya dengan jauh lebih sedikit panas terbuang dibanding lampu pijar atau halogen.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Kebiasaan paling tepat untuk menghemat listrik pada siang hari yang cerah adalah...",
    formula: "Manajemen Penerangan",
    options: [
      "Menyalakan semua lampu agar terlihat mewah",
      "Mematikan lampu dan membuka gorden jendela",
      "Menyalakan lampu dengan dimmer sedang",
      "Membiarkan lampu teras menyala 24 jam",
    ],
    answer: "Mematikan lampu dan membuka gorden jendela",
    explanation:
      "Memanfaatkan cahaya matahari alami mengurangi jam pakai lampu secara drastis tanpa mengorbankan kenyamanan.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Apa yang sebaiknya dilakukan terhadap charger HP yang sudah selesai digunakan?",
    formula: "Pencegahan Daya Siaga",
    options: [
      "Biarkan saja karena tidak ada arus sama sekali",
      "Cabut charger untuk menghindari daya siaga (standby)",
      "Tutup kepala charger dengan kain",
      "Sambungkan ke kabel rol agar lebih hemat",
    ],
    answer: "Cabut charger untuk menghindari daya siaga (standby)",
    explanation:
      "Charger yang tetap menancap di stopkontak masih menarik sedikit arus siaga (vampire power) dan berisiko memicu panas berlebih.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Kisaran suhu AC yang disarankan agar ruangan tetap sejuk sekaligus hemat energi adalah...",
    formula: "Pengaturan Suhu AC Efisien",
    options: [
      "16°C terus-menerus",
      "18°C dengan jendela terbuka",
      "24°C - 26°C",
      "20°C dengan kipas pemanas menyala",
    ],
    answer: "24°C - 26°C",
    explanation:
      "Menyetel AC di kisaran 24°C–26°C mengurangi kerja berat kompresor sehingga konsumsi listrik jauh lebih rendah dibanding suhu 16°C.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Manakah kebiasaan paling hemat listrik saat menyetrika pakaian?",
    formula: "Efisiensi Alat Pemanas",
    options: [
      "Menyetrika satu baju setiap kali butuh",
      "Mengumpulkan pakaian dan menyetrika sekaligus",
      "Memakai suhu maksimum untuk semua jenis kain",
      "Menyalakan setrika sejak 30 menit sebelumnya",
    ],
    answer: "Mengumpulkan pakaian dan menyetrika sekaligus",
    explanation:
      "Menyetrika sekaligus mencegah pemborosan energi akibat pemanasan ulang elemen setrika dari kondisi dingin berulang kali.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Lampu LED 10 Watt menyala selama 5 jam. Berapa energi listrik yang digunakan?",
    formula: "W = P × t  |  10 W × 5 jam",
    options: ["15 Wh", "30 Wh", "50 Wh", "100 Wh"],
    answer: "50 Wh",
    explanation:
      "Energi listrik W = P × t = 10 Watt × 5 jam = 50 Wh (0,05 kWh).",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Lampu pijar 60 Watt menyala selama 5 jam. Berapa energi listrik yang terpakai?",
    formula: "W = P × t  |  60 W × 5 jam",
    options: ["65 Wh", "150 Wh", "300 Wh", "600 Wh"],
    answer: "300 Wh",
    explanation:
      "W = P × t = 60 Watt × 5 jam = 300 Wh — enam kali lebih boros daripada LED 10 Watt untuk durasi yang sama.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Mengganti lampu pijar 60 W ke LED 10 W selama 10 jam dapat menghemat energi sebesar...",
    formula: "ΔW = (60 W − 10 W) × 10 jam",
    options: [
      "50 Wh (0,05 kWh)",
      "100 Wh (0,1 kWh)",
      "500 Wh (0,5 kWh)",
      "600 Wh (0,6 kWh)",
    ],
    answer: "500 Wh (0,5 kWh)",
    explanation:
      "Selisih daya = 60 − 10 = 50 Watt. Dalam 10 jam: 50 × 10 = 500 Wh atau 0,5 kWh yang berhasil dihemat.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Kebiasaan penggunaan kulkas berikut yang paling hemat listrik adalah...",
    formula: "Efisiensi Pendingin",
    options: [
      "Memasukkan panci panas langsung ke kulkas",
      "Membuka pintu kulkas lama sambil memilih minum",
      "Tidak memasukkan makanan panas dan menutup rapat pintu",
      "Meletakkan kulkas tepat di samping kompor",
    ],
    answer: "Tidak memasukkan makanan panas dan menutup rapat pintu",
    explanation:
      "Makanan panas memaksa kompresor kulkas bekerja ekstra keras untuk membuang kalor sehingga listrik melonjak.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Peralatan rumah tangga manakah yang umumnya mengonsumsi daya listrik paling besar?",
    formula: "Perbandingan Daya Listrik (Watt)",
    options: [
      "Charger HP",
      "Jam dinding baterai",
      "AC atau pemanas air listrik (water heater)",
      "Lampu tidur LED 3 Watt",
    ],
    answer: "AC atau pemanas air listrik (water heater)",
    explanation:
      "Alat yang menghasilkan dingin/panas besar (kompresor AC atau elemen pemanas) memerlukan daya ratusan hingga ribuan Watt.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Arti satuan 1 kWh (kilowatt-jam) pada meteran listrik rumah adalah...",
    formula: "1 kWh = 1 kW × 1 jam",
    options: [
      "100 Watt selama 1 menit",
      "1.000 Watt selama 1 jam",
      "1.000 Watt selama 1 hari",
      "10.000 Watt selama 1 detik",
    ],
    answer: "1.000 Watt selama 1 jam",
    explanation:
      "Awalan 'kilo' berarti 1.000. Jadi 1 kWh sama dengan penggunaan daya 1.000 Watt selama 1 jam.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Peralatan 500 Watt dipakai 4 jam. Jika tarif Rp1.500/kWh, berapa biaya listriknya?",
    formula: "W = (500 × 4) / 1.000 = 2 kWh  |  Biaya = ?",
    options: ["Rp1.500", "Rp2.000", "Rp3.000", "Rp6.000"],
    answer: "Rp3.000",
    explanation:
      "Energi = 500 W × 4 jam = 2.000 Wh = 2 kWh. Biaya = 2 kWh × Rp1.500 = Rp3.000.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Tindakan paling tepat saat meninggalkan ruang kelas atau kantor untuk istirahat panjang adalah...",
    formula: "Disiplin Hemat Energi",
    options: [
      "Membiarkan proyektor di mode standby layar biru",
      "Mematikan lampu, proyektor, dan kipas/AC",
      "Menyalakan kipas supaya ruangan tidak panas",
      "Menaikkan volume speaker agar tidak sunyi",
    ],
    answer: "Mematikan lampu, proyektor, dan kipas/AC",
    explanation:
      "Mematikan peralatan yang tidak dipakai langsung menghentikan pemakaian energi sia-sia dan memperpanjang umur alat.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Energi terbarukan yang paling cocok dipasang di atap gedung kota untuk menghemat listrik PLN adalah...",
    formula: "Energi Ramah Lingkungan",
    options: [
      "Memasang generator diesel dalam ruangan",
      "Memasang panel surya (PLTS atap)",
      "Menumpuk baterai bekas di gudang",
      "Memperbesar diameter kabel lampu",
    ],
    answer: "Memasang panel surya (PLTS atap)",
    explanation:
      "Panel surya mengubah cahaya matahari langsung menjadi listrik bersih dan bebas emisi saat beroperasi.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Cara menggunakan mesin cuci agar lebih hemat listrik dan air adalah...",
    formula: "Efisiensi Operasional",
    options: [
      "Mencuci 2 lembar baju setiap hari",
      "Mencuci saat muatan penuh sesuai kapasitas mesin",
      "Selalu memakai siklus air panas penuh",
      "Membilas ulang sampai 5 kali tiap cucian",
    ],
    answer: "Mencuci saat muatan penuh sesuai kapasitas mesin",
    explanation:
      "Mencuci sesuai kapasitas optimal menurunkan frekuensi siklus motor dan pemakaian air.",
  },
  {
    category: "hemat",
    categoryLabel: "Hemat Energi",
    question: "Sebuah lampu kota bekerja pada tegangan 220 V dengan arus 0,5 A. Berapa daya listriknya (P)?",
    formula: "P = V × I  |  220 V × 0,5 A",
    options: ["110 Watt", "220 Watt", "330 Watt", "440 Watt"],
    answer: "110 Watt",
    explanation:
      "Daya listrik P = V × I = 220 × 0,5 = 110 Watt. Makin besar daya alat, makin cepat energi (kWh) terpakai.",
  },
];

// =========================================================================
// AUDIO ENGINE (WEB AUDIO API — TANPA FILE EKSTERNAL)
// =========================================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicEnabled = true;
    this.musicTimer = null;
    this.musicStep = 0;
    this.isMusicPlaying = false;
    this.masterMusicGain = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterMusicGain = this.ctx.createGain();
      this.masterMusicGain.gain.value = this.musicEnabled ? 0.11 : 0;
      this.masterMusicGain.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (this.masterMusicGain && this.ctx) {
      this.masterMusicGain.gain.setTargetAtTime(enabled ? 0.11 : 0, this.ctx.currentTime, 0.04);
    }
    if (!enabled) {
      this.stopMusic();
    } else if (state.screen === "game") {
      this.startMusic();
    }
  }

  // Efek "cetrek" saklar listrik saat lampu gedung menyala
  playSwitchClick() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Noise burst pendek menyerupai bunyi mekanik saklar
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.035);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

    noise.connect(filter).connect(gain).connect(this.ctx.destination);
    noise.start(now);

    // Body thump ringan
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.035);
    oscGain.gain.setValueAtTime(0.28, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(oscGain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  playCorrect() {
    if (!this.ctx) return;
    this.playSwitchClick();
    const now = this.ctx.currentTime + 0.04;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      gain.gain.setValueAtTime(0.0001, now + i * 0.065);
      gain.gain.linearRampToValueAtTime(0.18, now + i * 0.065 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.24);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.26);
    });
  }

  playWrong() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.34);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.34);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(filter).connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  playLevelUp() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + 0.16;
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.16, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.36);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.38);
    });
  }

  playGameOver(isWin) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const seq = isWin ? [523.25, 659.25, 783.99, 1046.5] : [261.63, 233.08, 196.0, 146.83];
    seq.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isWin ? "triangle" : "sawtooth";
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.14, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.36);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.38);
    });
  }

  // Musik latar synth kota malam sederhana (loop 120 BPM)
  startMusic() {
    if (!this.musicEnabled || !this.ctx || this.isMusicPlaying) return;
    this.isMusicPlaying = true;

    const bassPattern = [110, 110, 146.83, 146.83, 130.81, 130.81, 98.0, 123.47];
    const arpPattern = [
      220, 261.63, 329.63, 440,
      293.66, 349.23, 440, 587.33,
      261.63, 329.63, 392.0, 523.25,
      196.0, 246.94, 293.66, 392.0,
    ];

    const playStep = () => {
      if (!this.isMusicPlaying || !this.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const idx = this.musicStep % arpPattern.length;

      // Arpeggio lembut
      const arpOsc = this.ctx.createOscillator();
      const arpGain = this.ctx.createGain();
      arpOsc.type = "sine";
      arpOsc.frequency.setValueAtTime(arpPattern[idx], now);
      arpGain.gain.setValueAtTime(0.001, now);
      arpGain.gain.linearRampToValueAtTime(0.28, now + 0.02);
      arpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      arpOsc.connect(arpGain).connect(this.masterMusicGain);
      arpOsc.start(now);
      arpOsc.stop(now + 0.26);

      // Bass tiap 2 step
      if (this.musicStep % 2 === 0) {
        const bIdx = Math.floor(this.musicStep / 2) % bassPattern.length;
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = "triangle";
        bassOsc.frequency.setValueAtTime(bassPattern[bIdx], now);
        bassGain.gain.setValueAtTime(0.001, now);
        bassGain.gain.linearRampToValueAtTime(0.36, now + 0.02);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        bassOsc.connect(bassGain).connect(this.masterMusicGain);
        bassOsc.start(now);
        bassOsc.stop(now + 0.45);
      }

      this.musicStep++;
    };

    playStep();
    this.musicTimer = setInterval(playStep, 260);
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

const audio = new SoundEngine();

// =========================================================================
// STATE & DOM REFERENSI
// =========================================================================
const state = {
  screen: "start",
  selectedMode: "ohm",
  playerName: "Teknisi",
  questions: [],
  currentIndex: 0,
  score: 0,
  lives: MAX_LIVES,
  litBuildings: 0,
  correctCount: 0,
  answeredCount: 0,
  maxLevel: 1,
  currentLevel: 1,
  wrongAnswers: [],
  locked: false,
  timerInterval: null,
  timerEndTime: 0,
  feedbackInterval: null,
  feedbackTimeout: null,
  feedbackEndTime: 0,
};

const el = {
  startScreen: document.getElementById("start-screen"),
  gameScreen: document.getElementById("game-screen"),
  gameoverScreen: document.getElementById("gameover-screen"),
  playerName: document.getElementById("player-name"),
  modeCards: document.querySelectorAll(".mode-card"),
  btnStart: document.getElementById("btn-start"),
  btnMusicStart: document.getElementById("btn-music-start"),
  leaderboardList: document.getElementById("leaderboard-list"),

  hudScore: document.getElementById("hud-score"),
  hudLives: document.getElementById("hud-lives"),
  btnMusicGame: document.getElementById("btn-music-game"),
  btnExit: document.getElementById("btn-exit"),

  cityViewport: document.getElementById("city-viewport"),
  cityLevelBadge: document.getElementById("city-level-badge"),
  cityStatusHint: document.getElementById("city-status-hint"),
  cityBuildings: document.getElementById("city-buildings"),
  cityProgressFill: document.getElementById("city-progress-fill"),
  cityProgressText: document.getElementById("city-progress-text"),

  timerWrap: document.getElementById("timer-wrap"),
  timerText: document.getElementById("timer-text"),
  timerBarFill: document.getElementById("timer-bar-fill"),

  questionCard: document.getElementById("question-card"),
  qCounter: document.getElementById("q-counter"),
  qCategory: document.getElementById("q-category"),
  qText: document.getElementById("q-text"),
  qFormula: document.getElementById("q-formula"),
  answersGrid: document.getElementById("answers-grid"),

  feedbackOverlay: document.getElementById("feedback-overlay"),
  feedbackCard: document.getElementById("feedback-card"),
  feedbackIcon: document.getElementById("feedback-icon"),
  feedbackTitle: document.getElementById("feedback-title"),
  feedbackPoints: document.getElementById("feedback-points"),
  feedbackCorrectRow: document.getElementById("feedback-correct-row"),
  feedbackCorrectAns: document.getElementById("feedback-correct-ans"),
  feedbackExplanation: document.getElementById("feedback-explanation"),
  feedbackTimerFill: document.getElementById("feedback-timer-fill"),
  btnNextNow: document.getElementById("btn-next-now"),

  gameoverIcon: document.getElementById("gameover-icon"),
  gameoverTitle: document.getElementById("gameover-title"),
  gameoverSubtitle: document.getElementById("gameover-subtitle"),
  goLbNotice: document.getElementById("go-lb-notice"),
  goScore: document.getElementById("go-score"),
  goCorrect: document.getElementById("go-correct"),
  goAccuracy: document.getElementById("go-accuracy"),
  goLevel: document.getElementById("go-level"),
  wrongReviewTitle: document.getElementById("wrong-review-title"),
  wrongReviewList: document.getElementById("wrong-review-list"),
  btnReplay: document.getElementById("btn-replay"),
  btnHome: document.getElementById("btn-home"),
};

// =========================================================================
// UTILITAS
// =========================================================================
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function getCityLevel(correctCount) {
  let info = CITY_LEVELS[0];
  for (const lvl of CITY_LEVELS) {
    if (correctCount >= lvl.minCorrect) info = lvl;
  }
  return info;
}

// =========================================================================
// LEADERBOARD (localStorage Top 5)
// =========================================================================
function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(LB_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveToLeaderboard(entry) {
  const list = loadLeaderboard();
  list.push(entry);
  list.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return b.ts - a.ts;
  });
  const top5 = list.slice(0, 5);
  try {
    localStorage.setItem(LB_STORAGE_KEY, JSON.stringify(top5));
  } catch {
    // Abaikan jika penyimpanan diblokir browser
  }
  return top5.some((item) => item.ts === entry.ts);
}

function renderLeaderboard() {
  const list = loadLeaderboard();
  if (list.length === 0) {
    el.leaderboardList.innerHTML =
      '<div class="lb-empty">Belum ada skor tersimpan. Jadilah teknisi pertama yang menyalakan kota!</div>';
    return;
  }

  const medals = ["🥇", "🥈", "🥉", "#4", "#5"];
  el.leaderboardList.innerHTML = list
    .map(
      (item, idx) => `
      <div class="lb-row">
        <div class="lb-rank">${medals[idx] || idx + 1}</div>
        <div class="lb-info">
          <div class="lb-name">${escapeHtml(item.name)}</div>
          <div class="lb-meta">${escapeHtml(item.modeLabel)} • ${item.accuracy}% akurasi • ${escapeHtml(item.levelName)}</div>
        </div>
        <div class="lb-score">${item.score}</div>
      </div>
    `
    )
    .join("");
}

// =========================================================================
// BANGUNAN KOTA (10 Gedung)
// =========================================================================
function initCityBuildings() {
  const specs = [
    { h: 52, cols: 2, rows: 4, antenna: false },
    { h: 74, cols: 2, rows: 6, antenna: true },
    { h: 60, cols: 3, rows: 4, antenna: false },
    { h: 92, cols: 3, rows: 7, antenna: true },
    { h: 68, cols: 2, rows: 5, antenna: false },
    { h: 100, cols: 3, rows: 8, antenna: true },
    { h: 64, cols: 2, rows: 5, antenna: false },
    { h: 86, cols: 3, rows: 6, antenna: false },
    { h: 72, cols: 2, rows: 5, antenna: true },
    { h: 56, cols: 2, rows: 4, antenna: false },
  ];

  el.cityBuildings.innerHTML = "";
  specs.forEach((b, idx) => {
    const div = document.createElement("div");
    div.className = "building" + (b.antenna ? " has-antenna" : "");
    div.dataset.index = String(idx);
    div.style.height = `${b.h}%`;
    div.style.gridTemplateColumns = `repeat(${b.cols}, 1fr)`;

    const totalWins = b.cols * b.rows;
    for (let w = 0; w < totalWins; w++) {
      const win = document.createElement("span");
      win.className = "win" + ((w + idx) % 3 === 0 ? " cyan" : "");
      win.style.transitionDelay = `${(totalWins - w) * 18}ms`;
      div.appendChild(win);
    }
    el.cityBuildings.appendChild(div);
  });
}

function updateCityVisual(action = "sync") {
  const levelInfo = getCityLevel(state.correctCount);
  state.currentLevel = levelInfo.level;
  if (levelInfo.level > state.maxLevel) {
    state.maxLevel = levelInfo.level;
  }

  // Perbarui kelas tingkat kecerahan & level kota
  el.cityViewport.className = `city-viewport level-${levelInfo.level} brightness-${state.litBuildings}`;

  if (action === "correct") {
    void el.cityViewport.offsetWidth;
    el.cityViewport.classList.add("city-flash-on");
  } else if (action === "wrong") {
    void el.cityViewport.offsetWidth;
    el.cityViewport.classList.add("city-flash-off");
  }

  el.cityLevelBadge.textContent = `Lv. ${levelInfo.level} • ${levelInfo.name}`;
  el.cityStatusHint.textContent =
    state.litBuildings >= TOTAL_BUILDINGS
      ? "✨ Semua gedung menyala!"
      : `${state.litBuildings}/10 gedung aktif`;

  const pct = Math.min(100, (state.litBuildings / TOTAL_BUILDINGS) * 100);
  el.cityProgressFill.style.width = `${pct}%`;
  el.cityProgressText.textContent = `Progress Kota: ${state.litBuildings} / ${TOTAL_BUILDINGS}`;

  const buildings = el.cityBuildings.querySelectorAll(".building");
  buildings.forEach((b, idx) => {
    const shouldBeLit = idx < state.litBuildings;
    const wasLit = b.classList.contains("lit");
    b.classList.toggle("lit", shouldBeLit);
    b.classList.remove("flicker-on", "flicker-off");

    if (action === "correct" && shouldBeLit && !wasLit) {
      void b.offsetWidth;
      b.classList.add("flicker-on");
    } else if (action === "wrong" && !shouldBeLit && wasLit) {
      void b.offsetWidth;
      b.classList.add("flicker-off");
    }
  });
}

// =========================================================================
// HUD & NAVIGASI LAYAR
// =========================================================================
function switchScreen(name) {
  state.screen = name;
  el.startScreen.classList.toggle("active", name === "start");
  el.gameScreen.classList.toggle("active", name === "game");
  el.gameoverScreen.classList.toggle("active", name === "gameover");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateMusicButtons() {
  const on = audio.musicEnabled;
  el.btnMusicStart.textContent = on ? "🎵 Musik: ON" : "🔇 Musik: OFF";
  el.btnMusicStart.setAttribute("aria-pressed", String(on));
  el.btnMusicGame.textContent = on ? "🔊" : "🔇";
}

function renderLives() {
  let html = "";
  for (let i = 0; i < MAX_LIVES; i++) {
    const cls = i < state.lives ? "battery-icon full" : "battery-icon empty";
    html += `<span class="${cls}" aria-hidden="true"><span class="battery-fill"></span></span>`;
  }
  el.hudLives.innerHTML = html;
  el.hudLives.setAttribute("aria-label", `Sisa ${state.lives} dari ${MAX_LIVES} baterai`);
}

function updateHUD() {
  el.hudScore.textContent = state.score;
  renderLives();
}

// =========================================================================
// PERSIAPAN SOAL
// =========================================================================
function buildQuestionDeck(mode) {
  if (mode === "campuran") {
    const ohm = shuffleArray(QUESTION_BANK.filter((q) => q.category === "ohm")).slice(0, 7);
    const rkg = shuffleArray(QUESTION_BANK.filter((q) => q.category === "rangkaian")).slice(0, 7);
    const hmt = shuffleArray(QUESTION_BANK.filter((q) => q.category === "hemat")).slice(0, 6);
    return shuffleArray([...ohm, ...rkg, ...hmt]);
  }
  return shuffleArray(QUESTION_BANK.filter((q) => q.category === mode));
}

// =========================================================================
// LOGIKA UTAMA GAME
// =========================================================================
function clearTimers() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  if (state.feedbackInterval) {
    clearInterval(state.feedbackInterval);
    state.feedbackInterval = null;
  }
  if (state.feedbackTimeout) {
    clearTimeout(state.feedbackTimeout);
    state.feedbackTimeout = null;
  }
}

function startGame() {
  clearTimers();
  audio.init();
  audio.playSwitchClick();
  if (audio.musicEnabled) {
    audio.startMusic();
  }

  const inputName = el.playerName.value.trim();
  state.playerName = inputName || "Teknisi";
  state.questions = buildQuestionDeck(state.selectedMode);
  state.currentIndex = 0;
  state.score = 0;
  state.lives = MAX_LIVES;
  state.litBuildings = 0;
  state.correctCount = 0;
  state.answeredCount = 0;
  state.maxLevel = 1;
  state.currentLevel = 1;
  state.wrongAnswers = [];
  state.locked = false;

  el.feedbackOverlay.classList.add("hidden");
  updateHUD();
  updateCityVisual("sync");
  switchScreen("game");
  showQuestion();
}

function showQuestion() {
  clearTimers();
  el.feedbackOverlay.classList.add("hidden");

  if (state.currentIndex >= state.questions.length || state.lives <= 0) {
    finishGame();
    return;
  }

  state.locked = false;
  const q = state.questions[state.currentIndex];
  const shuffledOptions = shuffleArray(q.options);

  el.qCounter.textContent = `Soal ${state.currentIndex + 1} / ${state.questions.length}`;
  el.qCategory.textContent = q.categoryLabel;
  el.qText.textContent = q.question;
  el.qFormula.textContent = q.formula;

  const hasLongOption = shuffledOptions.some((opt) => opt.length > 18);
  el.answersGrid.classList.toggle("long-options", hasLongOption);
  el.answersGrid.innerHTML = "";

  shuffledOptions.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "answer-btn";
    btn.dataset.option = optText;
    btn.innerHTML = `
      <span class="key-badge">${idx + 1}</span>
      <span class="ans-label">${escapeHtml(optText)}</span>
    `;
    btn.addEventListener("click", () => handleAnswer(optText, btn));
    el.answersGrid.appendChild(btn);
  });

  startQuestionTimer();
}

function startQuestionTimer() {
  const totalMs = QUESTION_TIME * 1000;
  state.timerEndTime = Date.now() + totalMs;

  const updateBar = () => {
    const remainingMs = Math.max(0, state.timerEndTime - Date.now());
    const remainingSec = Math.ceil(remainingMs / 1000);
    const pct = (remainingMs / totalMs) * 100;

    el.timerBarFill.style.width = `${pct}%`;
    el.timerText.textContent = `${remainingSec} dtk`;

    el.timerWrap.classList.remove("warning", "danger");
    if (remainingSec <= 5) {
      el.timerWrap.classList.add("danger");
    } else if (remainingSec <= 9) {
      el.timerWrap.classList.add("warning");
    }

    if (remainingMs <= 0) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
      handleTimeout();
    }
  };

  updateBar();
  state.timerInterval = setInterval(updateBar, 60);
}

function lockButtonsAndReveal(correctAnswer, chosenBtn = null) {
  const buttons = el.answersGrid.querySelectorAll(".answer-btn");
  buttons.forEach((btn) => {
    btn.disabled = true;
    if (btn.dataset.option === correctAnswer) {
      btn.classList.add("correct");
    } else if (btn === chosenBtn) {
      btn.classList.add("wrong");
    }
  });
}

function handleAnswer(selectedOption, clickedBtn) {
  if (state.locked) return;
  state.locked = true;
  clearInterval(state.timerInterval);
  state.timerInterval = null;

  const q = state.questions[state.currentIndex];
  const isCorrect = selectedOption === q.answer;
  state.answeredCount++;

  lockButtonsAndReveal(q.answer, clickedBtn);

  if (isCorrect) {
    const prevLevel = state.currentLevel;
    state.score += POINTS_PER_CORRECT;
    state.correctCount++;
    state.litBuildings = Math.min(TOTAL_BUILDINGS, state.litBuildings + 1);
    updateHUD();
    updateCityVisual("correct");
    audio.playCorrect();

    let levelUpMsg = "";
    if (state.currentLevel > prevLevel) {
      const lvlInfo = getCityLevel(state.correctCount);
      levelUpMsg = ` • 🎉 Naik ke Lv.${lvlInfo.level} ${lvlInfo.name}!`;
      audio.playLevelUp();
    }

    showFeedbackPopup({
      isCorrect: true,
      title: "Benar!",
      pointsText: `+${POINTS_PER_CORRECT} Poin • 1 Gedung Menyala${levelUpMsg}`,
      correctAnswer: q.answer,
      explanation: `Benar! ${q.explanation}`,
    });
  } else {
    state.lives = Math.max(0, state.lives - 1);
    state.litBuildings = Math.max(0, state.litBuildings - 1);
    state.wrongAnswers.push({
      question: q.question,
      formula: q.formula,
      userAnswer: selectedOption,
      correctAnswer: q.answer,
      explanation: q.explanation,
    });
    updateHUD();
    updateCityVisual("wrong");
    triggerCardShake();
    audio.playWrong();

    showFeedbackPopup({
      isCorrect: false,
      title: "Kurang Tepat!",
      pointsText: `−1 Baterai • Sisa ${state.lives} Nyawa`,
      correctAnswer: q.answer,
      explanation: q.explanation,
    });
  }
}

function handleTimeout() {
  if (state.locked) return;
  state.locked = true;

  const q = state.questions[state.currentIndex];
  state.answeredCount++;
  state.lives = Math.max(0, state.lives - 1);
  state.litBuildings = Math.max(0, state.litBuildings - 1);
  state.wrongAnswers.push({
    question: q.question,
    formula: q.formula,
    userAnswer: "Waktu habis (tidak terjawab)",
    correctAnswer: q.answer,
    explanation: q.explanation,
  });

  lockButtonsAndReveal(q.answer, null);
  updateHUD();
  updateCityVisual("wrong");
  triggerCardShake();
  audio.playWrong();

  showFeedbackPopup({
    isCorrect: false,
    title: "Waktu Habis!",
    pointsText: `Baterai drop • −1 Nyawa (Sisa ${state.lives})`,
    correctAnswer: q.answer,
    explanation: q.explanation,
  });
}

function triggerCardShake() {
  el.questionCard.classList.remove("shake");
  void el.questionCard.offsetWidth;
  el.questionCard.classList.add("shake");
}

function showFeedbackPopup({ isCorrect, title, pointsText, correctAnswer, explanation }) {
  el.feedbackCard.classList.toggle("is-wrong", !isCorrect);
  el.feedbackIcon.textContent = isCorrect ? "💡" : "⚠️";
  el.feedbackTitle.textContent = title;
  el.feedbackPoints.textContent = pointsText;
  el.feedbackCorrectAns.textContent = correctAnswer;
  el.feedbackExplanation.textContent = explanation;
  el.feedbackOverlay.classList.remove("hidden");

  state.feedbackEndTime = Date.now() + FEEDBACK_DURATION;
  el.feedbackTimerFill.style.width = "100%";

  state.feedbackInterval = setInterval(() => {
    const rem = Math.max(0, state.feedbackEndTime - Date.now());
    el.feedbackTimerFill.style.width = `${(rem / FEEDBACK_DURATION) * 100}%`;
  }, 50);

  state.feedbackTimeout = setTimeout(() => {
    proceedAfterFeedback();
  }, FEEDBACK_DURATION);
}

function proceedAfterFeedback() {
  clearTimers();
  el.feedbackOverlay.classList.add("hidden");
  state.currentIndex++;
  if (state.lives <= 0 || state.currentIndex >= state.questions.length) {
    finishGame();
  } else {
    showQuestion();
  }
}

function finishGame() {
  clearTimers();
  audio.stopMusic();

  const isWin = state.lives > 0;
  audio.playGameOver(isWin);

  const accuracy =
    state.answeredCount > 0 ? Math.round((state.correctCount / state.answeredCount) * 100) : 0;
  const highestLevel = CITY_LEVELS.find((l) => l.level === state.maxLevel) || CITY_LEVELS[0];

  el.gameoverIcon.textContent = isWin ? "🏙️" : "🔌";
  el.gameoverTitle.textContent = isWin
    ? "Misi Selesai! Kota Kembali Terang!"
    : "Blackout! Baterai Habis";
  el.gameoverSubtitle.textContent = `Teknisi ${state.playerName} • Mode ${MODE_LABELS[state.selectedMode]}`;

  el.goScore.textContent = state.score;
  el.goCorrect.textContent = `${state.correctCount} / ${state.answeredCount}`;
  el.goAccuracy.textContent = `${accuracy}%`;
  el.goLevel.textContent = `Lv.${highestLevel.level} ${highestLevel.name}`;

  const enteredTop5 = saveToLeaderboard({
    ts: Date.now(),
    name: state.playerName,
    modeLabel: MODE_LABELS[state.selectedMode],
    score: state.score,
    accuracy,
    levelName: highestLevel.name,
  });
  el.goLbNotice.classList.toggle("hidden", !enteredTop5 || state.score === 0);

  renderWrongReview();
  renderLeaderboard();
  switchScreen("gameover");
}

function renderWrongReview() {
  const list = state.wrongAnswers.slice(0, 5);
  if (list.length === 0) {
    el.wrongReviewTitle.textContent = "📚 Evaluasi Jawaban";
    el.wrongReviewList.innerHTML =
      '<div class="review-perfect">🌟 Sempurna! Tidak ada satu pun jawaban yang salah!</div>';
    return;
  }

  el.wrongReviewTitle.textContent = `📚 Evaluasi Soal yang Salah (${list.length} soal)`;
  el.wrongReviewList.innerHTML = list
    .map(
      (item, idx) => `
      <div class="review-item">
        <div class="review-q">${idx + 1}. ${escapeHtml(item.question)}</div>
        <div class="review-formula">${escapeHtml(item.formula)}</div>
        <div class="review-ans">
          Jawabanmu: <span class="bad">${escapeHtml(item.userAnswer)}</span> •
          Benar: <span class="good">${escapeHtml(item.correctAnswer)}</span>
        </div>
        <div class="review-exp">💡 ${escapeHtml(item.explanation)}</div>
      </div>
    `
    )
    .join("");
}

function exitToHome() {
  clearTimers();
  audio.stopMusic();
  el.feedbackOverlay.classList.add("hidden");
  renderLeaderboard();
  switchScreen("start");
}

// =========================================================================
// EVENT LISTENERS
// =========================================================================
el.modeCards.forEach((card) => {
  card.addEventListener("click", () => {
    state.selectedMode = card.dataset.mode;
    el.modeCards.forEach((c) => {
      const selected = c === card;
      c.classList.toggle("selected", selected);
      c.setAttribute("aria-checked", String(selected));
    });
  });
});

el.btnStart.addEventListener("click", startGame);
el.btnReplay.addEventListener("click", startGame);
el.btnHome.addEventListener("click", exitToHome);
el.btnExit.addEventListener("click", exitToHome);
el.btnNextNow.addEventListener("click", proceedAfterFeedback);

el.btnMusicStart.addEventListener("click", () => {
  audio.setMusicEnabled(!audio.musicEnabled);
  updateMusicButtons();
});

el.btnMusicGame.addEventListener("click", () => {
  audio.init();
  audio.setMusicEnabled(!audio.musicEnabled);
  updateMusicButtons();
});

// Kontrol Keyboard: 1-2-3-4 untuk menjawab, Enter/Spasi untuk lanjut popup
document.addEventListener("keydown", (e) => {
  if (state.screen !== "game") return;
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;

  const isPopupOpen = !el.feedbackOverlay.classList.contains("hidden");
  if (isPopupOpen) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      proceedAfterFeedback();
    }
    return;
  }

  if (["1", "2", "3", "4"].includes(e.key) && !state.locked) {
    const idx = Number(e.key) - 1;
    const buttons = el.answersGrid.querySelectorAll(".answer-btn");
    const targetBtn = buttons[idx];
    if (targetBtn && !targetBtn.disabled) {
      targetBtn.click();
    }
  }
});

// =========================================================================
// INISIALISASI AWAL
// =========================================================================
initCityBuildings();
updateMusicButtons();
renderLeaderboard();