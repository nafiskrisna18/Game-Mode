(() => {
  'use strict';

  /* ==================== KONSTANTA GAME ==================== */
  const STORAGE_KEY = 'peta_nusantara_leaderboard_v1';
  const QUESTION_TIME_MS = 15000;
  const FACT_POPUP_MS = 4000;
  const MAX_LIVES = 3;
  const POINTS_PER_CORRECT = 100;
  const CORRECT_PER_REGION = 5;

  // Urutan pembukaan 6 wilayah peta setiap 5 jawaban benar
  const REGIONS = [
    { key: 'jawa', name: 'Jawa', x: 268, y: 228 },
    { key: 'sumatera', name: 'Sumatera', x: 112, y: 140 },
    { key: 'kalimantan', name: 'Kalimantan', x: 300, y: 114 },
    { key: 'sulawesi', name: 'Sulawesi', x: 425, y: 148 },
    { key: 'bali_nusa', name: 'Bali & Nusa Tenggara', x: 444, y: 242 },
    { key: 'maluku_papua', name: 'Maluku & Papua', x: 642, y: 158 },
  ];

  const MODE_LABELS = {
    mixed: 'Campuran',
    capital: 'Ibu Kota',
    feature: 'Ciri Khas',
    island: 'Pulau',
  };

  /* ==================== DATA 38 PROVINSI INDONESIA ==================== */
  const PROVINCES = [
    // SUMATERA (10)
    {
      id: 'aceh',
      name: 'Aceh',
      capital: 'Banda Aceh',
      regionKey: 'sumatera',
      islandQuizGroup: 'sumatera',
      islandLabel: 'Pulau Sumatera',
      emoji: '🕌',
      clue: 'Masjid Raya Baiturrahman dan julukan Serambi Mekkah',
      fact: 'Aceh: Ibu kotanya Banda Aceh di ujung barat Pulau Sumatera, terkenal dengan Masjid Raya Baiturrahman dan Tari Saman.',
    },
    {
      id: 'sumut',
      name: 'Sumatera Utara',
      capital: 'Medan',
      regionKey: 'sumatera',
      islandQuizGroup: 'sumatera',
      islandLabel: 'Pulau Sumatera',
      emoji: '🏞️',
      clue: 'Danau Toba dan Pulau Samosir yang luas',
      fact: 'Sumatera Utara: Ibu kotanya Medan di Pulau Sumatera, terkenal dengan Danau Toba yang merupakan danau vulkanik terbesar di Indonesia.',
    },
    {
      id: 'sumbar',
      name: 'Sumatera Barat',
      capital: 'Padang',
      regionKey: 'sumatera',
      islandQuizGroup: 'sumatera',
      islandLabel: 'Pulau Sumatera',
      emoji: '🕰️',
      clue: 'Jam Gadang di Bukittinggi dan Rumah Gadang',
      fact: 'Sumatera Barat: Ibu kotanya Padang di Pulau Sumatera, terkenal dengan Jam Gadang, Rumah Gadang, dan kuliner Rendang.',
    },
    {
      id: 'riau',
      name: 'Riau',
      capital: 'Pekanbaru',
      regionKey: 'sumatera',
      islandQuizGroup: 'sumatera',
      islandLabel: 'Pulau Sumatera',
      emoji: '🏰',
      clue: 'Istana Siak Sri Indrapura dan budaya Melayu pesisir',
      fact: 'Riau: Ibu kotanya Pekanbaru di Pulau Sumatera, dikenal dengan peninggalan Istana Siak Sri Indrapura dan Sungai Siak.',
    },
    {
      id: 'kepri',
      name: 'Kepulauan Riau',
      capital: 'Tanjungpinang',
      regionKey: 'sumatera',
      islandQuizGroup: 'sumatera',
      islandLabel: 'Kepulauan Sumatera',
      emoji: '🌉',
      clue: 'Jembatan Barelang yang menghubungkan Batam, Rempang, dan Galang',
      fact: 'Kepulauan Riau: Ibu kotanya Tanjungpinang, terkenal dengan Jembatan Barelang di Batam yang berada dekat Selat Singapura.',
    },
    {
      id: 'jambi',
      name: 'Jambi',
      capital: 'Jambi',
      regionKey: 'sumatera',
      islandQuizGroup: 'sumatera',
      islandLabel: 'Pulau Sumatera',
      emoji: '🧱',
      clue: 'Kompleks Candi Muaro Jambi dan Danau Kerinci',
      fact: 'Jambi: Ibu kotanya Jambi di Pulau Sumatera, menyimpan kompleks Candi Muaro Jambi yang menjadi salah satu situs candi terluas di Asia Tenggara.',
    },
    {
      id: 'sumsel',
      name: 'Sumatera Selatan',
      capital: 'Palembang',
      regionKey: 'sumatera',
      islandQuizGroup: 'sumatera',
      islandLabel: 'Pulau Sumatera',
      emoji: '🌉',
      clue: 'Jembatan Ampera yang membentang di atas Sungai Musi',
      fact: 'Sumatera Selatan: Ibu kotanya Palembang di Pulau Sumatera, ikonik dengan Jembatan Ampera, Sungai Musi, dan kuliner Pempek.',
    },
    {
      id: 'babel',
      name: 'Kepulauan Bangka Belitung',
      capital: 'Pangkalpinang',
      regionKey: 'sumatera',
      islandQuizGroup: 'sumatera',
      islandLabel: 'Kepulauan Sumatera',
      emoji: '🪨',
      clue: 'Pantai Tanjung Tinggi dengan batu granit raksasa di Pulau Belitung',
      fact: 'Kepulauan Bangka Belitung: Ibu kotanya Pangkalpinang, terkenal dengan Pantai Tanjung Tinggi yang pernah menjadi lokasi film Laskar Pelangi.',
    },
    {
      id: 'bengkulu',
      name: 'Bengkulu',
      capital: 'Bengkulu',
      regionKey: 'sumatera',
      islandQuizGroup: 'sumatera',
      islandLabel: 'Pulau Sumatera',
      emoji: '🌺',
      clue: 'Bunga raksasa Rafflesia arnoldii dan Benteng Marlborough',
      fact: 'Bengkulu: Ibu kotanya Bengkulu di Pulau Sumatera, terkenal sebagai habitat bunga Rafflesia arnoldii dan situs sejarah Benteng Marlborough.',
    },
    {
      id: 'lampung',
      name: 'Lampung',
      capital: 'Bandar Lampung',
      regionKey: 'sumatera',
      islandQuizGroup: 'sumatera',
      islandLabel: 'Pulau Sumatera',
      emoji: '🐘',
      clue: 'Taman Nasional Way Kambas sebagai pusat konservasi gajah Sumatera',
      fact: 'Lampung: Ibu kotanya Bandar Lampung di ujung selatan Pulau Sumatera, terkenal dengan Taman Nasional Way Kambas dan kain Tapis.',
    },

    // JAWA (6)
    {
      id: 'banten',
      name: 'Banten',
      capital: 'Serang',
      regionKey: 'jawa',
      islandQuizGroup: 'jawa',
      islandLabel: 'Pulau Jawa',
      emoji: '🦏',
      clue: 'Taman Nasional Ujung Kulon, habitat terakhir badak Jawa bercula satu',
      fact: 'Banten: Ibu kotanya Serang di ujung barat Pulau Jawa, terkenal dengan Taman Nasional Ujung Kulon yang menjadi Warisan Dunia UNESCO.',
    },
    {
      id: 'jakarta',
      name: 'DKI Jakarta',
      capital: 'Jakarta',
      regionKey: 'jawa',
      islandQuizGroup: 'jawa',
      islandLabel: 'Pulau Jawa',
      emoji: '🗽',
      clue: 'Monumen Nasional (Monas) dan kawasan Kota Tua',
      fact: 'DKI Jakarta: Berpusat di Jakarta di Pulau Jawa, terkenal dengan Monas dan Betawi. Secara hukum, Jakarta masih menjadi ibu kota RI hingga ada Keppres pemindahan ke IKN.',
    },
    {
      id: 'jabar',
      name: 'Jawa Barat',
      capital: 'Bandung',
      regionKey: 'jawa',
      islandQuizGroup: 'jawa',
      islandLabel: 'Pulau Jawa',
      emoji: '🏢',
      clue: 'Gedung Sate dan wisata Kawah Putih di dataran tinggi Parahyangan',
      fact: 'Jawa Barat: Ibu kotanya Bandung di Pulau Jawa, terkenal dengan Gedung Sate, alat musik Angklung, dan julukan Paris van Java.',
    },
    {
      id: 'jateng',
      name: 'Jawa Tengah',
      capital: 'Semarang',
      regionKey: 'jawa',
      islandQuizGroup: 'jawa',
      islandLabel: 'Pulau Jawa',
      emoji: '🛕',
      clue: 'Candi Borobudur yang megah di Kabupaten Magelang',
      fact: 'Jawa Tengah: Ibu kotanya Semarang di Pulau Jawa, memiliki Candi Borobudur (candi Buddha terbesar di dunia) dan Kota Lama Semarang.',
    },
    {
      id: 'diy',
      name: 'DI Yogyakarta',
      capital: 'Yogyakarta',
      regionKey: 'jawa',
      islandQuizGroup: 'jawa',
      islandLabel: 'Pulau Jawa',
      emoji: '👑',
      clue: 'Jalan Malioboro dan Keraton Ngayogyakarta Hadiningrat',
      fact: 'DI Yogyakarta: Ibu kotanya Yogyakarta di Pulau Jawa, terkenal dengan Malioboro, Keraton Yogyakarta, serta status daerah istimewa.',
    },
    {
      id: 'jatim',
      name: 'Jawa Timur',
      capital: 'Surabaya',
      regionKey: 'jawa',
      islandQuizGroup: 'jawa',
      islandLabel: 'Pulau Jawa',
      emoji: '🌋',
      clue: 'Gunung Bromo dan fenomena api biru Kawah Ijen',
      fact: 'Jawa Timur: Ibu kotanya Surabaya di Pulau Jawa, ada Gunung Bromo, Kawah Ijen, dan dijuluki Kota Pahlawan.',
    },

    // BALI & NUSA TENGGARA (3)
    {
      id: 'bali',
      name: 'Bali',
      capital: 'Denpasar',
      regionKey: 'bali_nusa',
      islandQuizGroup: 'bali',
      islandLabel: 'Pulau Bali',
      emoji: '🏖️',
      clue: 'Pantai Kuta, Pura Tanah Lot, dan Tari Kecak',
      fact: 'Bali: Ibu kotanya Denpasar di Pulau Bali, terkenal di dunia dengan Pantai Kuta, Pura Tanah Lot, dan tradisi subak.',
    },
    {
      id: 'ntb',
      name: 'Nusa Tenggara Barat',
      capital: 'Mataram',
      regionKey: 'bali_nusa',
      islandQuizGroup: 'nusa_tenggara',
      islandLabel: 'Kepulauan Nusa Tenggara',
      emoji: '⛰️',
      clue: 'Gunung Rinjani di Pulau Lombok dan wisata Gili Trawangan',
      fact: 'Nusa Tenggara Barat: Ibu kotanya Mataram, mencakup Pulau Lombok dan Sumbawa, terkenal dengan Gunung Rinjani dan Mandalika.',
    },
    {
      id: 'ntt',
      name: 'Nusa Tenggara Timur',
      capital: 'Kupang',
      regionKey: 'bali_nusa',
      islandQuizGroup: 'nusa_tenggara',
      islandLabel: 'Kepulauan Nusa Tenggara',
      emoji: '🦎',
      clue: 'Pulau Komodo dan danau tiga warna Kelimutu',
      fact: 'Nusa Tenggara Timur: Ibu kotanya Kupang, menjadi rumah satwa purba Komodo di Taman Nasional Komodo serta Danau Kelimutu di Flores.',
    },

    // KALIMANTAN (5)
    {
      id: 'kalbar',
      name: 'Kalimantan Barat',
      capital: 'Pontianak',
      regionKey: 'kalimantan',
      islandQuizGroup: 'kalimantan',
      islandLabel: 'Pulau Kalimantan',
      emoji: '🌐',
      clue: 'Tugu Khatulistiwa yang tepat dilalui garis lintang 0 derajat',
      fact: 'Kalimantan Barat: Ibu kotanya Pontianak di Pulau Kalimantan, terkenal dengan Tugu Khatulistiwa dan Sungai Kapuas.',
    },
    {
      id: 'kalteng',
      name: 'Kalimantan Tengah',
      capital: 'Palangka Raya',
      regionKey: 'kalimantan',
      islandQuizGroup: 'kalimantan',
      islandLabel: 'Pulau Kalimantan',
      emoji: '🦧',
      clue: 'Taman Nasional Tanjung Puting yang melindungi orangutan',
      fact: 'Kalimantan Tengah: Ibu kotanya Palangka Raya di Pulau Kalimantan, terkenal dengan Taman Nasional Tanjung Puting sebagai pusat konservasi orangutan.',
    },
    {
      id: 'kalsel',
      name: 'Kalimantan Selatan',
      capital: 'Banjarbaru',
      regionKey: 'kalimantan',
      islandQuizGroup: 'kalimantan',
      islandLabel: 'Pulau Kalimantan',
      emoji: '🛶',
      clue: 'Pasar Terapung Lok Baintan dengan perahu jukung di Sungai Martapura',
      fact: 'Kalimantan Selatan: Ibu kotanya Banjarbaru (ditetapkan lewat UU No. 8 Tahun 2022, menggantikan Banjarmasin), terkenal dengan Pasar Terapung Lok Baintan.',
    },
    {
      id: 'kaltim',
      name: 'Kalimantan Timur',
      capital: 'Samarinda',
      regionKey: 'kalimantan',
      islandQuizGroup: 'kalimantan',
      islandLabel: 'Pulau Kalimantan',
      emoji: '🐢',
      clue: 'Kepulauan Derawan dan habitat penyu hijau di laut biru jernih',
      fact: 'Kalimantan Timur: Ibu kotanya Samarinda di Pulau Kalimantan, terkenal dengan Kepulauan Derawan serta lokasi pembangunan IKN Nusantara.',
    },
    {
      id: 'kaltara',
      name: 'Kalimantan Utara',
      capital: 'Tanjung Selor',
      regionKey: 'kalimantan',
      islandQuizGroup: 'kalimantan',
      islandLabel: 'Pulau Kalimantan',
      emoji: '🌲',
      clue: 'Taman Nasional Kayan Mentarang yang berbatasan langsung dengan Malaysia',
      fact: 'Kalimantan Utara: Ibu kotanya Tanjung Selor di Pulau Kalimantan, merupakan provinsi termuda di Kalimantan dengan hutan hujan Taman Nasional Kayan Mentarang.',
    },

    // SULAWESI (6)
    {
      id: 'sulut',
      name: 'Sulawesi Utara',
      capital: 'Manado',
      regionKey: 'sulawesi',
      islandQuizGroup: 'sulawesi',
      islandLabel: 'Pulau Sulawesi',
      emoji: '🐠',
      clue: 'Taman Nasional Bunaken yang terkenal untuk wisata selam',
      fact: 'Sulawesi Utara: Ibu kotanya Manado di Pulau Sulawesi, terkenal dengan Taman Nasional Bunaken dan kuliner Bubur Tinutuan.',
    },
    {
      id: 'gorontalo',
      name: 'Gorontalo',
      capital: 'Gorontalo',
      regionKey: 'sulawesi',
      islandQuizGroup: 'sulawesi',
      islandLabel: 'Pulau Sulawesi',
      emoji: '🏰',
      clue: 'Benteng Otanaha di perbukitan yang menghadap Danau Limboto',
      fact: 'Gorontalo: Ibu kotanya Gorontalo di Pulau Sulawesi, terkenal dengan Benteng Otanaha yang memiliki 348 anak tangga menuju puncak.',
    },
    {
      id: 'sulteng',
      name: 'Sulawesi Tengah',
      capital: 'Palu',
      regionKey: 'sulawesi',
      islandQuizGroup: 'sulawesi',
      islandLabel: 'Pulau Sulawesi',
      emoji: '🏝️',
      clue: 'Kepulauan Togean di Teluk Tomini yang kaya terumbu karang',
      fact: 'Sulawesi Tengah: Ibu kotanya Palu di Pulau Sulawesi, memiliki Kepulauan Togean di kawasan segitiga terumbu karang dunia.',
    },
    {
      id: 'sulbar',
      name: 'Sulawesi Barat',
      capital: 'Mamuju',
      regionKey: 'sulawesi',
      islandQuizGroup: 'sulawesi',
      islandLabel: 'Pulau Sulawesi',
      emoji: '⛵',
      clue: 'Perahu tradisional Sandeq khas Suku Mandar yang melaju cepat di laut',
      fact: 'Sulawesi Barat: Ibu kotanya Mamuju di Pulau Sulawesi, terkenal dengan tradisi bahari Suku Mandar dan lomba perahu layar Sandeq.',
    },
    {
      id: 'sulsel',
      name: 'Sulawesi Selatan',
      capital: 'Makassar',
      regionKey: 'sulawesi',
      islandQuizGroup: 'sulawesi',
      islandLabel: 'Pulau Sulawesi',
      emoji: '🏠',
      clue: 'Rumah adat Tongkonan di Tana Toraja dan Pantai Losari',
      fact: 'Sulawesi Selatan: Ibu kotanya Makassar di Pulau Sulawesi, ikonik dengan Tana Toraja, Pantai Losari, dan kapal tradisional Pinisi.',
    },
    {
      id: 'sultra',
      name: 'Sulawesi Tenggara',
      capital: 'Kendari',
      regionKey: 'sulawesi',
      islandQuizGroup: 'sulawesi',
      islandLabel: 'Pulau Sulawesi',
      emoji: '🤿',
      clue: 'Taman Nasional Wakatobi yang memiliki empat gugus pulau selam utama',
      fact: 'Sulawesi Tenggara: Ibu kotanya Kendari di Pulau Sulawesi, nama Wakatobi berasal dari pulau Wangi-wangi, Kaledupa, Tomia, dan Binongko.',
    },

    // MALUKU & PAPUA (8)
    {
      id: 'maluku',
      name: 'Maluku',
      capital: 'Ambon',
      regionKey: 'maluku_papua',
      islandQuizGroup: 'maluku',
      islandLabel: 'Kepulauan Maluku',
      emoji: '🌶️',
      clue: 'Pulau bersejarah penghasil pala Banda Neira dan Pantai Ora',
      fact: 'Maluku: Ibu kotanya Ambon di Kepulauan Maluku, terkenal sebagai pusat sejarah rempah dunia di Banda Neira dan keindahan Pantai Ora.',
    },
    {
      id: 'malut',
      name: 'Maluku Utara',
      capital: 'Sofifi',
      regionKey: 'maluku_papua',
      islandQuizGroup: 'maluku',
      islandLabel: 'Kepulauan Maluku',
      emoji: '🏝️',
      clue: 'Pulau Morotai dan jejak sejarah Kesultanan Ternate-Tidore',
      fact: 'Maluku Utara: Ibu kotanya Sofifi di Pulau Halmahera (Kepulauan Maluku), memiliki Pulau Morotai dan warisan cengkih Ternate-Tidore.',
    },
    {
      id: 'pabar',
      name: 'Papua Barat',
      capital: 'Manokwari',
      regionKey: 'maluku_papua',
      islandQuizGroup: 'papua',
      islandLabel: 'Pulau Papua',
      emoji: '🏔️',
      clue: 'Pegunungan Arfak dan Rumah Kaki Seribu milik Suku Arfak',
      fact: 'Papua Barat: Ibu kotanya Manokwari di Pulau Papua, terkenal dengan Pegunungan Arfak dan Rumah Kaki Seribu.',
    },
    {
      id: 'pbd',
      name: 'Papua Barat Daya',
      capital: 'Sorong',
      regionKey: 'maluku_papua',
      islandQuizGroup: 'papua',
      islandLabel: 'Pulau Papua',
      emoji: '🐠',
      clue: 'Kepulauan Raja Ampat dengan keanekaragaman karang dunia',
      fact: 'Papua Barat Daya: Ibu kotanya Sorong di Pulau Papua, merupakan provinsi termuda di Indonesia yang menjadi lokasi Kepulauan Raja Ampat.',
    },
    {
      id: 'papua',
      name: 'Papua',
      capital: 'Jayapura',
      regionKey: 'maluku_papua',
      islandQuizGroup: 'papua',
      islandLabel: 'Pulau Papua',
      emoji: '🌊',
      clue: 'Danau Sentani yang luas di antara perbukitan Jayapura',
      fact: 'Papua: Ibu kotanya Jayapura di Pulau Papua (berada di timur provinsi pemekaran seperti Papua Barat Daya tempat Raja Ampat berada), terkenal dengan Danau Sentani.',
    },
    {
      id: 'papuatengah',
      name: 'Papua Tengah',
      capital: 'Nabire',
      regionKey: 'maluku_papua',
      islandQuizGroup: 'papua',
      islandLabel: 'Pulau Papua',
      emoji: '❄️',
      clue: 'Puncak Jaya (Carstensz Pyramid), titik tertinggi di Indonesia',
      fact: 'Papua Tengah: Ibu kotanya Nabire di Pulau Papua, menjadi lokasi Puncak Jaya setinggi 4.884 mdpl yang dikenal memiliki gletser tropis.',
    },
    {
      id: 'papuapegunungan',
      name: 'Papua Pegunungan',
      capital: 'Jayawijaya (Wamena)',
      regionKey: 'maluku_papua',
      islandQuizGroup: 'papua',
      islandLabel: 'Pulau Papua',
      emoji: '🛖',
      clue: 'Lembah Baliem, rumah adat Honai, dan tradisi Bakar Batu Suku Dani',
      fact: 'Papua Pegunungan: Ibu kotanya berkedudukan di Kabupaten Jayawijaya (pusat pemerintahan di Wamena) di Pulau Papua, terkenal dengan Festival Budaya Lembah Baliem.',
    },
    {
      id: 'papuaselatan',
      name: 'Papua Selatan',
      capital: 'Merauke',
      regionKey: 'maluku_papua',
      islandQuizGroup: 'papua',
      islandLabel: 'Pulau Papua',
      emoji: '🌾',
      clue: 'Taman Nasional Wasur yang dijuluki "Serengeti Papua" di ujung timur RI',
      fact: 'Papua Selatan: Ibu kotanya Merauke di Pulau Papua, memiliki Taman Nasional Wasur dengan hamparan sabana dan lahan basah yang luas.',
    },
  ];

  // 7 soal tambahan kuliner khas (total 45 soal unik ciri khas & campuran)
  const EXTRA_FEATURE_CLUES = [
    {
      provinceId: 'sumbar',
      emoji: '🍲',
      clue: 'kuliner Rendang yang terkenal hingga ke mancanegara',
      answerNote: 'Sumatera Barat (Padang) juga identik dengan kuliner Rendang yang dimasak perlahan bersama santan dan rempah.',
    },
    {
      provinceId: 'sumsel',
      emoji: '🥟',
      clue: 'kuliner Pempek berbahan ikan yang disajikan dengan kuah cuko',
      answerNote: 'Sumatera Selatan (Palembang) terkenal dengan Pempek kapal selam, lenjer, dan kuah cuko asam manis.',
    },
    {
      provinceId: 'diy',
      emoji: '🍛',
      clue: 'kuliner Gudeg berbahan nangka muda bercita rasa manis',
      answerNote: 'DI Yogyakarta (Yogyakarta) terkenal dengan Gudeg nangka muda yang dimasak lama dengan santan dan gula aren.',
    },
    {
      provinceId: 'jatim',
      emoji: '🥣',
      clue: 'kuliner Rawon berkuah hitam dari rempah keluak',
      answerNote: 'Jawa Timur (Surabaya) terkenal dengan Rawon berkuah hitam pekat khas bumbu keluak.',
    },
    {
      provinceId: 'sulsel',
      emoji: '🍜',
      clue: 'kuliner Coto Makassar berkuah kaldu kacang dan rempah',
      answerNote: 'Sulawesi Selatan (Makassar) terkenal dengan Coto Makassar yang disajikan hangat bersama ketupat.',
    },
    {
      provinceId: 'bali',
      emoji: '🍗',
      clue: 'kuliner Ayam Betutu yang dibumbui base genep khas Pulau Dewata',
      answerNote: 'Bali (Denpasar) memiliki hidangan khas Ayam Betutu yang kaya rempah Nusantara.',
    },
    {
      provinceId: 'jakarta',
      emoji: '🍳',
      clue: 'kuliner Kerak Telor khas masyarakat Betawi berbahan beras ketan',
      answerNote: 'DKI Jakarta terkenal dengan Kerak Telor dari ketan putih, telur, ebi, dan serundeng kelapa.',
    },
  ];

  const PROVINCE_MAP = Object.fromEntries(PROVINCES.map((p) => [p.id, p]));

  /* ==================== WEB AUDIO API SOUND ENGINE ==================== */
  const Sound = (() => {
    let ctx = null;
    let enabled = true;

    function ensureContext() {
      if (!enabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    function playTone(freq, duration, startOffset = 0, type = 'triangle', volume = 0.14) {
      const audio = ensureContext();
      if (!audio) return;
      const now = audio.currentTime + startOffset;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      isEnabled: () => enabled,
      toggle: () => {
        enabled = !enabled;
        return enabled;
      },
      unlock: () => ensureContext(),
      click: () => playTone(540, 0.07, 0, 'sine', 0.08),
      correct: () => {
        playTone(523.25, 0.13, 0.0, 'triangle', 0.15);
        playTone(659.25, 0.14, 0.1, 'triangle', 0.15);
        playTone(783.99, 0.24, 0.2, 'triangle', 0.17);
      },
      wrong: () => {
        playTone(260, 0.18, 0.0, 'sawtooth', 0.1);
        playTone(195, 0.28, 0.14, 'sawtooth', 0.11);
      },
      unlockRegion: () => {
        playTone(523.25, 0.12, 0.0, 'triangle', 0.16);
        playTone(659.25, 0.12, 0.11, 'triangle', 0.16);
        playTone(783.99, 0.14, 0.22, 'triangle', 0.17);
        playTone(1046.5, 0.36, 0.34, 'triangle', 0.19);
      },
      tick: () => playTone(880, 0.05, 0, 'sine', 0.05),
      gameOver: () => {
        playTone(392.0, 0.18, 0.0, 'triangle', 0.13);
        playTone(349.23, 0.18, 0.18, 'triangle', 0.13);
        playTone(329.63, 0.22, 0.36, 'triangle', 0.13);
        playTone(261.63, 0.42, 0.56, 'triangle', 0.14);
      },
    };
  })();

  /* ==================== UTILITAS ==================== */
  function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /* ==================== GENERATOR BANK SOAL ==================== */
  function makeCapitalQuestion(prov) {
    const distractors = shuffle(
      PROVINCES.filter((p) => p.id !== prov.id && p.capital !== prov.capital)
    )
      .slice(0, 3)
      .map((p) => p.capital);

    return {
      categoryLabel: 'Ibu Kota',
      emoji: prov.emoji,
      questionText: `Ibu kota Provinsi ${prov.name} adalah?`,
      options: shuffle([prov.capital, ...distractors]),
      correctAnswer: prov.capital,
      province: prov,
      factText: prov.fact,
      hideLocationHint: false,
    };
  }

  function makeFeatureQuestion(prov, customClue = null, customEmoji = null, customFact = null) {
    const distractors = shuffle(PROVINCES.filter((p) => p.id !== prov.id))
      .slice(0, 3)
      .map((p) => p.name);

    const clueText = customClue || prov.clue;
    return {
      categoryLabel: 'Ciri Khas',
      emoji: customEmoji || prov.emoji,
      questionText: `Provinsi ini terkenal dengan ${clueText}. Provinsi apa?`,
      options: shuffle([prov.name, ...distractors]),
      correctAnswer: prov.name,
      province: prov,
      factText: customFact || prov.fact,
      hideLocationHint: false,
    };
  }

  function makeIslandQuestion(prov) {
    // Pastikan 3 pengecoh berasal dari gugus pulau berbeda agar hanya ada 1 jawaban benar
    const distractors = shuffle(
      PROVINCES.filter((p) => p.islandQuizGroup !== prov.islandQuizGroup)
    )
      .slice(0, 3)
      .map((p) => p.name);

    return {
      categoryLabel: 'Pulau',
      emoji: '🏝️',
      questionText: `Manakah provinsi yang berada di ${prov.islandLabel}?`,
      options: shuffle([prov.name, ...distractors]),
      correctAnswer: prov.name,
      province: prov,
      factText: prov.fact,
      hideLocationHint: true,
    };
  }

  function buildQuestionDeck(mode) {
    let deck = [];

    if (mode === 'capital') {
      deck = PROVINCES.map((p) => makeCapitalQuestion(p));
    } else if (mode === 'feature') {
      const base = PROVINCES.map((p) => makeFeatureQuestion(p));
      const extras = EXTRA_FEATURE_CLUES.map((item) => {
        const prov = PROVINCE_MAP[item.provinceId];
        return makeFeatureQuestion(prov, item.clue, item.emoji, item.answerNote);
      });
      deck = [...base, ...extras];
    } else if (mode === 'island') {
      deck = PROVINCES.map((p) => makeIslandQuestion(p));
    } else {
      // Mode Campuran: seluruh 38 provinsi (acak jenis soalnya) + 7 soal bonus = 45 soal unik
      const types = ['capital', 'feature', 'island'];
      const base = shuffle(PROVINCES).map((prov, idx) => {
        const t = types[idx % types.length];
        if (t === 'capital') return makeCapitalQuestion(prov);
        if (t === 'feature') return makeFeatureQuestion(prov);
        return makeIslandQuestion(prov);
      });
      const extras = EXTRA_FEATURE_CLUES.map((item) => {
        const prov = PROVINCE_MAP[item.provinceId];
        return makeFeatureQuestion(prov, item.clue, item.emoji, item.answerNote);
      });
      deck = [...base, ...extras];
    }

    return shuffle(deck);
  }

  /* ==================== LEADERBOARD LOCALSTORAGE ==================== */
  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLeaderboardScore(entry) {
    const list = loadLeaderboard();
    list.push(entry);
    list.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return b.timestamp - a.timestamp;
    });
    const top5 = list.slice(0, 5);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(top5));
    } catch {
      // Abaikan bila storage penuh atau dibatasi
    }
    return top5.some((item) => item.timestamp === entry.timestamp);
  }

  function clearLeaderboard() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Abaikan
    }
    renderLeaderboard();
  }

  /* ==================== REFERENSI DOM ==================== */
  const dom = {
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    soundIcon: document.getElementById('soundIcon'),
    screens: {
      start: document.getElementById('startScreen'),
      game: document.getElementById('gameScreen'),
      gameover: document.getElementById('gameOverScreen'),
    },
    playerNameInput: document.getElementById('playerNameInput'),
    modeCards: document.querySelectorAll('.mode-card'),
    startBtn: document.getElementById('startBtn'),
    resetLeaderboardBtn: document.getElementById('resetLeaderboardBtn'),
    leaderboardList: document.getElementById('leaderboardList'),

    scoreDisplay: document.getElementById('scoreDisplay'),
    livesDisplay: document.getElementById('livesDisplay'),
    mapProgressDisplay: document.getElementById('mapProgressDisplay'),
    nextUnlockText: document.getElementById('nextUnlockText'),
    quitBtn: document.getElementById('quitBtn'),
    regionChips: document.getElementById('regionChips'),
    planeSprite: document.getElementById('planeSprite'),
    targetPing: document.getElementById('targetPing'),

    timerBar: document.getElementById('timerBar'),
    timerText: document.getElementById('timerText'),
    questionCategory: document.getElementById('questionCategory'),
    questionCounter: document.getElementById('questionCounter'),
    questionEmoji: document.getElementById('questionEmoji'),
    questionText: document.getElementById('questionText'),
    optionBtns: Array.from(document.querySelectorAll('.option-btn')),

    factModal: document.getElementById('factModal'),
    factStatusBadge: document.getElementById('factStatusBadge'),
    unlockBanner: document.getElementById('unlockBanner'),
    factEmoji: document.getElementById('factEmoji'),
    factStatusTitle: document.getElementById('factStatusTitle'),
    factAnswerLine: document.getElementById('factAnswerLine'),
    factText: document.getElementById('factText'),
    factProgressBar: document.getElementById('factProgressBar'),
    factCountdown: document.getElementById('factCountdown'),
    nextQuestionBtn: document.getElementById('nextQuestionBtn'),

    gameOverEmoji: document.getElementById('gameOverEmoji'),
    gameOverTitle: document.getElementById('gameOverTitle'),
    gameOverSubtitle: document.getElementById('gameOverSubtitle'),
    newRecordBadge: document.getElementById('newRecordBadge'),
    finalScore: document.getElementById('finalScore'),
    finalCorrect: document.getElementById('finalCorrect'),
    finalAccuracy: document.getElementById('finalAccuracy'),
    finalRegions: document.getElementById('finalRegions'),
    wrongList: document.getElementById('wrongList'),
    playAgainBtn: document.getElementById('playAgainBtn'),
    homeBtn: document.getElementById('homeBtn'),
  };

  /* ==================== STATE GAME ==================== */
  const state = {
    mode: 'mixed',
    screen: 'start',
    playerName: 'Penjelajah',
    deck: [],
    currentIndex: 0,
    score: 0,
    lives: MAX_LIVES,
    correctCount: 0,
    answeredCount: 0,
    unlockedRegions: 0,
    wrongAnswers: [],
    locked: false,
    questionInterval: null,
    questionDeadline: 0,
    lastTickSecond: 15,
    popupInterval: null,
    popupDeadline: 0,
  };

  /* ==================== RENDER UI ==================== */
  function showScreen(name) {
    state.screen = name;
    Object.entries(dom.screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderLeaderboard() {
    const list = loadLeaderboard();
    if (!list.length) {
      dom.leaderboardList.innerHTML =
        '<li class="lb-empty">Belum ada skor tersimpan. Jadilah penjelajah pertama!</li>';
      return;
    }
    const medals = ['🥇', '🥈', '🥉', '#4', '#5'];
    dom.leaderboardList.innerHTML = list
      .map(
        (item, idx) => `
      <li class="lb-item">
        <span class="lb-rank">${medals[idx] || idx + 1}</span>
        <div>
          <span class="lb-player">${escapeHtml(item.name || 'Penjelajah')}</span>
          <span class="lb-meta">${escapeHtml(MODE_LABELS[item.mode] || item.mode)} • Akurasi ${item.accuracy}% • ${item.regions}/6 wilayah</span>
        </div>
        <span class="lb-score">${item.score}</span>
      </li>
    `
      )
      .join('');
  }

  function renderMap() {
    REGIONS.forEach((reg, idx) => {
      const el = document.getElementById(`region-${reg.key}`);
      const isUnlocked = idx < state.unlockedRegions;
      if (el) {
        el.classList.toggle('unlocked', isUnlocked);
        el.classList.toggle('locked', !isUnlocked);
      }
    });

    dom.regionChips.innerHTML = REGIONS.map(
      (reg, idx) => `
      <span class="region-chip ${idx < state.unlockedRegions ? 'unlocked' : ''}">
        ${idx < state.unlockedRegions ? '✓ ' : ''}${reg.name}
      </span>
    `
    ).join('');

    dom.mapProgressDisplay.textContent = `${state.unlockedRegions}/${REGIONS.length}`;

    if (state.unlockedRegions >= REGIONS.length) {
      dom.nextUnlockText.innerHTML = '🌟 <strong>Semua 6 wilayah Nusantara telah terbuka!</strong>';
    } else {
      const nextReg = REGIONS[state.unlockedRegions];
      const remainder = state.correctCount % CORRECT_PER_REGION;
      const needed = CORRECT_PER_REGION - remainder;
      dom.nextUnlockText.innerHTML = `${needed} jawaban benar lagi untuk membuka <strong>${nextReg.name}</strong>`;
    }
  }

  function renderHud() {
    dom.scoreDisplay.textContent = state.score;
    const hearts = '❤️'.repeat(Math.max(0, state.lives)) + '🖤'.repeat(Math.max(0, MAX_LIVES - state.lives));
    dom.livesDisplay.textContent = hearts;
    renderMap();
  }

  function movePlane(x, y, animationClass = '') {
    dom.planeSprite.setAttribute('transform', `translate(${x}, ${y})`);
    dom.planeSprite.classList.remove('crashing', 'boosting');
    if (animationClass) {
      // Trigger reflow agar animasi dapat diputar ulang
      void dom.planeSprite.offsetWidth;
      dom.planeSprite.classList.add(animationClass);
    }
  }

  function showTargetPing(regionKey) {
    const reg = REGIONS.find((r) => r.key === regionKey);
    if (!reg) return;
    dom.targetPing.setAttribute('cx', reg.x);
    dom.targetPing.setAttribute('cy', reg.y);
    dom.targetPing.classList.remove('hidden');
  }

  function hideTargetPing() {
    dom.targetPing.classList.add('hidden');
  }

  /* ==================== TIMER MANAGEMENT ==================== */
  function clearTimers() {
    if (state.questionInterval) {
      clearInterval(state.questionInterval);
      state.questionInterval = null;
    }
    if (state.popupInterval) {
      clearInterval(state.popupInterval);
      state.popupInterval = null;
    }
  }

  function startQuestionTimer() {
    if (state.questionInterval) clearInterval(state.questionInterval);
    state.questionDeadline = Date.now() + QUESTION_TIME_MS;
    state.lastTickSecond = 15;
    updateTimerVisual(QUESTION_TIME_MS);

    state.questionInterval = setInterval(() => {
      const remaining = Math.max(0, state.questionDeadline - Date.now());
      updateTimerVisual(remaining);

      const sec = Math.ceil(remaining / 1000);
      if (sec <= 4 && sec >= 1 && sec < state.lastTickSecond) {
        state.lastTickSecond = sec;
        Sound.tick();
      }

      if (remaining <= 0) {
        clearInterval(state.questionInterval);
        state.questionInterval = null;
        handleTimeout();
      }
    }, 80);
  }

  function updateTimerVisual(remainingMs) {
    const pct = Math.max(0, Math.min(100, (remainingMs / QUESTION_TIME_MS) * 100));
    const sec = Math.ceil(remainingMs / 1000);
    dom.timerBar.style.width = `${pct}%`;
    dom.timerText.textContent = `${sec} dtk`;

    const isWarning = sec <= 8 && sec > 4;
    const isDanger = sec <= 4;
    dom.timerBar.classList.toggle('warning', isWarning);
    dom.timerBar.classList.toggle('danger', isDanger);
    dom.timerText.classList.toggle('danger', isDanger);
  }

  /* ==================== LOGIKA GAMEPLAY ==================== */
  function startGame() {
    Sound.unlock();
    Sound.click();
    clearTimers();

    const rawName = dom.playerNameInput.value.trim();
    state.playerName = rawName || 'Penjelajah';
    state.deck = buildQuestionDeck(state.mode);
    state.currentIndex = 0;
    state.score = 0;
    state.lives = MAX_LIVES;
    state.correctCount = 0;
    state.answeredCount = 0;
    state.unlockedRegions = 0;
    state.wrongAnswers = [];
    state.locked = false;

    dom.factModal.classList.add('hidden');
    hideTargetPing();
    renderHud();
    showScreen('game');
    loadCurrentQuestion();
  }

  function loadCurrentQuestion() {
    if (state.lives <= 0 || state.currentIndex >= state.deck.length) {
      finishGame();
      return;
    }

    state.locked = false;
    hideTargetPing();
    dom.factModal.classList.add('hidden');

    const q = state.deck[state.currentIndex];
    dom.questionCategory.textContent = q.categoryLabel;
    dom.questionCounter.textContent = `Soal ${state.currentIndex + 1}/${state.deck.length}`;
    dom.questionEmoji.textContent = q.emoji;
    dom.questionText.textContent = q.questionText;

    // Pindahkan pesawat: pada Mode Pulau terbang di tengah laut agar tidak membocorkan lokasi jawaban
    if (q.hideLocationHint) {
      movePlane(390, 82);
    } else {
      const reg = REGIONS.find((r) => r.key === q.province.regionKey);
      if (reg) {
        movePlane(reg.x, Math.max(46, reg.y - 26));
      }
    }

    dom.optionBtns.forEach((btn, idx) => {
      btn.disabled = false;
      btn.classList.remove('correct', 'wrong');
      btn.querySelector('.opt-text').textContent = q.options[idx];
    });

    startQuestionTimer();
  }

  function handleAnswer(selectedIndex) {
    if (state.locked || state.screen !== 'playing' && state.screen !== 'game') return;
    state.locked = true;
    clearTimers();

    const q = state.deck[state.currentIndex];
    const selectedText = q.options[selectedIndex];
    const isCorrect = selectedText === q.correctAnswer;
    state.answeredCount++;

    dom.optionBtns.forEach((btn, idx) => {
      btn.disabled = true;
      if (q.options[idx] === q.correctAnswer) {
        btn.classList.add('correct');
      } else if (idx === selectedIndex && !isCorrect) {
        btn.classList.add('wrong');
      }
    });

    let newlyUnlockedRegion = null;

    if (isCorrect) {
      state.score += POINTS_PER_CORRECT;
      state.correctCount++;
      const targetRegionCount = Math.min(
        REGIONS.length,
        Math.floor(state.correctCount / CORRECT_PER_REGION)
      );
      if (targetRegionCount > state.unlockedRegions) {
        newlyUnlockedRegion = REGIONS[state.unlockedRegions];
        state.unlockedRegions = targetRegionCount;
        Sound.unlockRegion();
      } else {
        Sound.correct();
      }
      const reg = REGIONS.find((r) => r.key === q.province.regionKey);
      if (reg) movePlane(reg.x, reg.y - 12, 'boosting');
    } else {
      state.lives--;
      state.wrongAnswers.push({
        question: q.questionText,
        userAnswer: selectedText,
        correctAnswer: q.correctAnswer,
        reason: 'wrong',
      });
      Sound.wrong();
      const reg = REGIONS.find((r) => r.key === q.province.regionKey);
      if (reg) movePlane(reg.x, reg.y + 8, 'crashing');
    }

    showTargetPing(q.province.regionKey);
    renderHud();
    showFactPopup({ isCorrect, isTimeout: false, question: q, newlyUnlockedRegion });
  }

  function handleTimeout() {
    if (state.locked || state.screen !== 'game') return;
    state.locked = true;
    clearTimers();

    const q = state.deck[state.currentIndex];
    state.answeredCount++;
    state.lives--;
    state.wrongAnswers.push({
      question: q.questionText,
      userAnswer: 'Waktu habis',
      correctAnswer: q.correctAnswer,
      reason: 'timeout',
    });

    dom.optionBtns.forEach((btn, idx) => {
      btn.disabled = true;
      if (q.options[idx] === q.correctAnswer) {
        btn.classList.add('correct');
      }
    });

    Sound.wrong();
    const reg = REGIONS.find((r) => r.key === q.province.regionKey);
    if (reg) movePlane(reg.x, reg.y + 14, 'crashing');
    showTargetPing(q.province.regionKey);
    renderHud();
    showFactPopup({ isCorrect: false, isTimeout: true, question: q, newlyUnlockedRegion: null });
  }

  function showFactPopup({ isCorrect, isTimeout, question, newlyUnlockedRegion }) {
    dom.factStatusBadge.className = `fact-status ${isCorrect ? 'correct' : 'wrong'}`;
    if (isCorrect) {
      dom.factStatusBadge.textContent = `✅ BENAR! +${POINTS_PER_CORRECT} Poin`;
    } else if (isTimeout) {
      dom.factStatusBadge.textContent = '⏱️ WAKTU HABIS! -1 Nyawa';
    } else {
      dom.factStatusBadge.textContent = '❌ KURANG TEPAT! -1 Nyawa';
    }

    if (newlyUnlockedRegion) {
      dom.unlockBanner.textContent = `🎉 Wilayah Baru Terbuka: ${newlyUnlockedRegion.name}!`;
      dom.unlockBanner.classList.remove('hidden');
    } else {
      dom.unlockBanner.classList.add('hidden');
    }

    dom.factEmoji.textContent = question.province.emoji;
    dom.factStatusTitle.textContent = question.province.name;
    dom.factAnswerLine.innerHTML = `Jawaban benar: <strong>${escapeHtml(question.correctAnswer)}</strong>`;
    dom.factText.textContent = question.factText;

    dom.factModal.classList.remove('hidden');
    state.popupDeadline = Date.now() + FACT_POPUP_MS;
    dom.factProgressBar.style.width = '100%';
    dom.factCountdown.textContent = '4';

    if (state.popupInterval) clearInterval(state.popupInterval);
    state.popupInterval = setInterval(() => {
      const remaining = Math.max(0, state.popupDeadline - Date.now());
      const pct = (remaining / FACT_POPUP_MS) * 100;
      dom.factProgressBar.style.width = `${pct}%`;
      dom.factCountdown.textContent = Math.max(1, Math.ceil(remaining / 1000));
      if (remaining <= 0) {
        advanceFromPopup();
      }
    }, 80);
  }

  function advanceFromPopup() {
    if (state.popupInterval) {
      clearInterval(state.popupInterval);
      state.popupInterval = null;
    }
    dom.factModal.classList.add('hidden');
    state.currentIndex++;

    if (state.lives <= 0 || state.currentIndex >= state.deck.length) {
      finishGame();
    } else {
      loadCurrentQuestion();
    }
  }

  function finishGame() {
    clearTimers();
    dom.factModal.classList.add('hidden');

    const accuracy =
      state.answeredCount > 0 ? Math.round((state.correctCount / state.answeredCount) * 100) : 0;
    const completedAll = state.lives > 0 && state.currentIndex >= state.deck.length;

    dom.gameOverEmoji.textContent = completedAll ? '🏆' : '🛬';
    dom.gameOverTitle.textContent = completedAll ? 'Nusantara Terjelajahi!' : 'Ekspedisi Berakhir!';
    dom.gameOverSubtitle.textContent = completedAll
      ? `Hebat, ${state.playerName}! Kamu menuntaskan semua soal mode ${MODE_LABELS[state.mode]}.`
      : `Bagus, ${state.playerName}! Terus berlatih agar seluruh peta Indonesia terbuka.`;

    dom.finalScore.textContent = state.score;
    dom.finalCorrect.textContent = `${state.correctCount}/${state.answeredCount}`;
    dom.finalAccuracy.textContent = `${accuracy}%`;
    dom.finalRegions.textContent = `${state.unlockedRegions}/${REGIONS.length}`;

    // Simpan ke leaderboard hanya jika ada jawaban terjawab & skor > 0
    let madeTop5 = false;
    if (state.score > 0) {
      madeTop5 = saveLeaderboardScore({
        name: state.playerName,
        score: state.score,
        correct: state.correctCount,
        accuracy,
        regions: state.unlockedRegions,
        mode: state.mode,
        timestamp: Date.now(),
      });
    }
    dom.newRecordBadge.classList.toggle('hidden', !madeTop5);

    // Tampilkan maksimal 5 soal salah beserta jawaban benar
    if (state.wrongAnswers.length === 0) {
      dom.wrongList.innerHTML =
        '<li class="wrong-perfect">Sempurna! Tidak ada jawaban yang salah pada perjalanan ini.</li>';
    } else {
      const sample = state.wrongAnswers.slice(0, 5);
      dom.wrongList.innerHTML = sample
        .map(
          (item, i) => `
        <li class="wrong-item">
          <span class="wrong-q">${i + 1}. ${escapeHtml(item.question)}</span>
          <span class="wrong-a">Jawabanmu: ${escapeHtml(item.userAnswer)} • Benar: <strong>${escapeHtml(item.correctAnswer)}</strong></span>
        </li>
      `
        )
        .join('');
    }

    Sound.gameOver();
    renderLeaderboard();
    showScreen('gameover');
  }

  /* ==================== EVENT LISTENERS ==================== */
  dom.soundToggleBtn.addEventListener('click', () => {
    const on = Sound.toggle();
    dom.soundIcon.textContent = on ? '🔊' : '🔇';
    if (on) Sound.click();
  });

  dom.modeCards.forEach((card) => {
    card.addEventListener('click', () => {
      Sound.unlock();
      Sound.click();
      state.mode = card.dataset.mode;
      dom.modeCards.forEach((c) => c.classList.toggle('selected', c === card));
    });
  });

  dom.startBtn.addEventListener('click', startGame);
  dom.playAgainBtn.addEventListener('click', startGame);

  dom.homeBtn.addEventListener('click', () => {
    Sound.click();
    clearTimers();
    renderLeaderboard();
    showScreen('start');
  });

  dom.quitBtn.addEventListener('click', () => {
    Sound.click();
    clearTimers();
    dom.factModal.classList.add('hidden');
    renderLeaderboard();
    showScreen('start');
  });

  dom.resetLeaderboardBtn.addEventListener('click', () => {
    if (confirm('Hapus semua data Top 5 Penjelajah dari browser ini?')) {
      Sound.click();
      clearLeaderboard();
    }
  });

  dom.optionBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => handleAnswer(idx));
  });

  dom.nextQuestionBtn.addEventListener('click', () => {
    Sound.click();
    advanceFromPopup();
  });

  // Dukungan shortcut keyboard 1-2-3-4 & Enter/Space saat popup fakta
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') {
      if (e.key === 'Enter' && state.screen === 'start') {
        startGame();
      }
      return;
    }

    if (state.screen !== 'game') return;

    const popupVisible = !dom.factModal.classList.contains('hidden');
    if (popupVisible) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        Sound.click();
        advanceFromPopup();
      }
      return;
    }

    if (!state.locked && ['1', '2', '3', '4'].includes(e.key)) {
      e.preventDefault();
      handleAnswer(Number(e.key) - 1);
    }
  });

  /* ==================== INISIALISASI ==================== */
  renderLeaderboard();
  renderMap();
})();