/* =========================================================
   CYBER DEFENDER - Jaga Sistem dari Hacker
   Game edukasi Informatika SMK Kelas 10 (Vanilla JS)
   ========================================================= */

const STORAGE_KEYS = {
  leaderboard: "cyber_defender_leaderboard_v1",
  muted: "cyber_defender_muted_v1",
};

const MAX_LIVES = 3;
const POINTS_PER_CORRECT = 100;
const CORRECT_PER_LEVEL = 5;
const FEEDBACK_DURATION_MS = 4000;

/* Level pertahanan + batas waktu tiap level (semakin cepat) */
const DEFENSE_LEVELS = [
  { level: 1, name: "Firewall", timeSec: 10.0 },
  { level: 2, name: "Antivirus", timeSec: 8.5 },
  { level: 3, name: "Enkripsi", timeSec: 7.0 },
  { level: 4, name: "Master Cyber", timeSec: 5.5 },
];

const MODE_LABELS = {
  mudah: "MUDAH",
  sedang: "SEDANG",
  sulit: "SULIT",
};

const KEY_TO_ACTION = {
  "1": "BLOKIR",
  "2": "IZINKAN",
  "3": "LAPORKAN",
  "4": "PERKUAT",
};

/* =========================================================
   BANK SOAL: 44 SKENARIO NYATA KEAMANAN SIBER
   - Mudah  : 16 soal (id 1-16)
   - Sedang : 30 soal (Mudah + id 17-30)
   - Sulit  : 44 soal (Semua: id 1-44)
   Aturan aksi agar adil & jelas bagi siswa:
   - BLOKIR   = Tolak ancaman / akses / file berbahaya aktif
   - IZINKAN  = Aktivitas sah, resmi, dan aman
   - LAPORKAN = Phishing / penipuan / social engineering
   - PERKUAT  = Celah keamanan akun, sistem, atau backup data
   ========================================================= */
const SCENARIO_BANK = [
  // ---------- MODE MUDAH (16 soal: Phishing & Password) ----------
  {
    id: 1,
    tier: "mudah",
    icon: "🏦",
    channel: "EMAIL",
    timeLabel: "Baru saja",
    sender: "cs@b4nk-aman-id.xyz",
    title: "Akun Bank Akan Diblokir 24 Jam!",
    message: "Yth. Nasabah, segera verifikasi nomor kartu, PIN, dan password Anda lewat tautan darurat agar rekening tidak dibekukan.",
    attachment: "https://b4nk-aman-id.xyz/login-pin",
    answer: "LAPORKAN",
    explanation: "Domain tiruan dan ancaman pemblokiran adalah ciri phishing; laporkan agar email penipuan ini segera diblokir massal.",
  },
  {
    id: 2,
    tier: "mudah",
    icon: "🎁",
    channel: "EMAIL",
    timeLabel: "2 menit lalu",
    sender: "promo@hadiah-kilat.top",
    title: "Selamat! Kamu Menang Hadiah Rp10 Juta",
    message: "Nomor dan email kamu terpilih sebagai pemenang undian nasional. Klik link klaim sekarang dan masukkan data rekeningmu!",
    attachment: "https://klaim-hadiah-kilat.top/cek",
    answer: "LAPORKAN",
    explanation: "Undian tak dikenal yang meminta data pribadi lewat tautan aneh adalah phishing; jangan diklik dan segera laporkan.",
  },
  {
    id: 3,
    tier: "mudah",
    icon: "📩",
    channel: "EMAIL",
    timeLabel: "4 menit lalu",
    sender: "security@g00gle-verify.net",
    title: "Reset Password Akunmu Sekarang",
    message: "Kami mendeteksi aktivitas aneh. Klik tombol berikut lalu ketik password lama dan password baru untuk konfirmasi kepemilikan.",
    attachment: "https://g00gle-verify.net/reset",
    answer: "LAPORKAN",
    explanation: "Perhatikan ejaan palsu 'g00gle-verify.net'; tautan reset password palsu harus dilaporkan sebagai upaya phishing.",
  },
  {
    id: 4,
    tier: "mudah",
    icon: "💬",
    channel: "WHATSAPP",
    timeLabel: "Baru saja",
    sender: "+62 899-7712-0041 (Tak Dikenal)",
    title: "Admin E-Wallet Meminta Kode OTP",
    message: "Halo Kak, kami dari pusat mendeteksi gangguan saldo. Tolong bacakan 6 digit kode OTP yang baru masuk lewat SMS sekarang ya.",
    attachment: "",
    answer: "LAPORKAN",
    explanation: "Jangan pernah bagikan kode OTP kepada siapa pun, termasuk yang mengaku admin atau CS; segera laporkan nomor tersebut.",
  },
  {
    id: 5,
    tier: "mudah",
    icon: "🔑",
    channel: "AUDIT AKUN",
    timeLabel: "Hari ini",
    sender: "sistem-audit@portal-smk.local",
    title: "Password Akun Masih '12345'",
    message: "Hasil pemeriksaan keamanan mendeteksi password akun portal belajarmu hanya 5 angka berurutan tanpa huruf kapital maupun simbol.",
    attachment: "",
    answer: "PERKUAT",
    explanation: "Password lemah seperti '12345' mudah ditebak hacker dalam hitungan detik; segera perkuat dengan kombinasi panjang dan unik.",
  },
  {
    id: 6,
    tier: "mudah",
    icon: "🧩",
    channel: "AUDIT AKUN",
    timeLabel: "Hari ini",
    sender: "password-checker@localhost",
    title: "Satu Password untuk Semua Akun",
    message: "Email utama, media sosial, akun game, dan portal nilai sekolahmu memakai satu password yang sama persis: 'rpl2026'.",
    attachment: "",
    answer: "PERKUAT",
    explanation: "Memakai password sama membuat satu kebocoran membahayakan semua akun; perkuat dengan password berbeda di tiap layanan.",
  },
  {
    id: 7,
    tier: "mudah",
    icon: "🛡️",
    channel: "PENGATURAN AKUN",
    timeLabel: "5 menit lalu",
    sender: "keamanan@akun-belajar.id",
    title: "Verifikasi 2 Langkah (2FA) Belum Aktif",
    message: "Akun email administrasi kelas hanya dilindungi password saja tanpa kode OTP aplikasi atau kunci keamanan tambahan.",
    attachment: "",
    answer: "PERKUAT",
    explanation: "Mengaktifkan 2FA memperkuat akun sehingga hacker tetap tidak bisa masuk meski berhasil mencuri password.",
  },
  {
    id: 8,
    tier: "mudah",
    icon: "📝",
    channel: "LAB KOMPUTER",
    timeLabel: "10 menit lalu",
    sender: "Observasi Ruang Lab 2",
    title: "Password Ditempel di Pinggir Monitor",
    message: "Password login WiFi dan akun operator lab ditulis pada kertas sticky note lalu ditempel terbuka di samping layar komputer.",
    attachment: "",
    answer: "PERKUAT",
    explanation: "Password yang ditempel di tempat umum rawan difoto dan disalahgunakan; perkuat dengan menyimpannya di password manager.",
  },
  {
    id: 9,
    tier: "mudah",
    icon: "🚨",
    channel: "BROWSER",
    timeLabel: "Baru saja",
    sender: "web-alert-99.info",
    title: "Pop-up Palsu: HP Kamu Kena 9 Virus!",
    message: "PERINGATAN DARURAT! Perangkat Anda terinfeksi 9 virus kritis! Unduh dan pasang aplikasi pembersih di bawah sebelum data hilang.",
    attachment: "Ultra_Cleaner_Free.apk",
    answer: "BLOKIR",
    explanation: "Pop-up ancaman virus yang memaksa unduh file APK tak dikenal adalah jebakan malware; segera blokir dan tutup halaman.",
  },
  {
    id: 10,
    tier: "mudah",
    icon: "🌐",
    channel: "FIREWALL LOG",
    timeLabel: "Baru saja",
    sender: "IP Asing: 185.220.101.44",
    title: "150 Percobaan Tebak Password (Brute Force)",
    message: "Server portal sekolah mencatat 150 upaya login gagal beruntun ke akun admin dalam 1 menit dari satu alamat IP luar negeri.",
    attachment: "",
    answer: "BLOKIR",
    explanation: "Percobaan login beruntun dalam jumlah besar adalah serangan brute force; segera blokir IP penyerang di firewall.",
  },
  {
    id: 11,
    tier: "mudah",
    icon: "🔒",
    channel: "NOTIFIKASI LOGIN",
    timeLabel: "Baru saja",
    sender: "IP Asing: 91.198.174.12 (Tak Dikenal)",
    title: "Permintaan Login dari Luar Negeri",
    message: "Seseorang mencoba masuk ke akun media sosialmu dari perangkat tak dikenal di luar negeri saat kamu sedang berada di kelas.",
    attachment: "",
    answer: "BLOKIR",
    explanation: "Tolak dan blokir setiap percobaan login dari perangkat atau lokasi asing yang tidak kamu kenali.",
  },
  {
    id: 12,
    tier: "mudah",
    icon: "🏫",
    channel: "EMAIL",
    timeLabel: "3 menit lalu",
    sender: "kurikulum@smkcontoh.sch.id",
    title: "Jadwal PTS Semester Ganjil 2026",
    message: "Kepada siswa kelas 10, jadwal PTS sudah terbit di mading sekolah dan portal akademik resmi. Email ini tidak meminta data login.",
    attachment: "",
    answer: "IZINKAN",
    explanation: "Pengirim berasal dari domain resmi '.sch.id' tanpa tautan mencurigakan maupun permintaan data sensitif, sehingga aman diizinkan.",
  },
  {
    id: 13,
    tier: "mudah",
    icon: "📱",
    channel: "NOTIFIKASI SISTEM",
    timeLabel: "1 menit lalu",
    sender: "Google Account Security",
    title: "Login Berhasil dari Laptop Milikmu",
    message: "Kamu baru saja login ke Google Drive di laptop kelas milikmu menggunakan browser Chrome dengan persetujuan kode 2FA.",
    attachment: "",
    answer: "IZINKAN",
    explanation: "Aktivitas login yang dilakukan sendiri pada perangkat tepercaya dengan 2FA terverifikasi adalah normal dan aman diizinkan.",
  },
  {
    id: 14,
    tier: "mudah",
    icon: "🔐",
    channel: "BROWSER",
    timeLabel: "Baru saja",
    sender: "belajar.kemdikbud.go.id",
    title: "Akses Portal Belajar Resmi HTTPS",
    message: "Siswa membuka situs resmi pemerintah dengan domain '.go.id' dan sertifikat HTTPS aktif (ikon gembok valid) untuk mengunduh modul.",
    attachment: "https://belajar.kemdikbud.go.id",
    answer: "IZINKAN",
    explanation: "Domain resmi '.go.id' dengan koneksi HTTPS terenkripsi valid aman untuk diakses.",
  },
  {
    id: 15,
    tier: "mudah",
    icon: "💸",
    channel: "WHATSAPP",
    timeLabel: "6 menit lalu",
    sender: "+62 812-3044-9981",
    title: "Lowongan Kerja Paruh Waktu Deposit",
    message: "Kerja mudah dari rumah gaji Rp500rb/hari! Cukup like video lalu transfer deposit Rp50rb melalui link berikut untuk mencairkan komisi.",
    attachment: "https://komisi-mudah-cepat.shop",
    answer: "LAPORKAN",
    explanation: "Modus kerja mudah yang meminta transfer deposit adalah penipuan online; jangan kirim uang dan laporkan nomor pelaku.",
  },
  {
    id: 16,
    tier: "mudah",
    icon: "🧾",
    channel: "NOTIFIKASI RESMI",
    timeLabel: "8 menit lalu",
    sender: "no-reply@e-wallet-resmi.co.id",
    title: "Struk Pembayaran Paket Data Kamu",
    message: "Pembelian paket data Rp25.000 yang baru kamu lakukan telah berhasil. Tidak ada tautan login atau permintaan PIN pada pesan ini.",
    attachment: "",
    answer: "IZINKAN",
    explanation: "Notifikasi bukti transaksi resmi sesuai aktivitasmu sendiri tanpa tautan mencurigakan aman untuk diizinkan.",
  },

  // ---------- MODE SEDANG (+14 soal = 30 total: Malware & WiFi Publik) ----------
  {
    id: 17,
    tier: "sedang",
    icon: "🎮",
    channel: "DISCORD / CHAT",
    timeLabel: "Baru saja",
    sender: "user_anonim_99",
    title: "File Game Cheat Gratis (.exe)",
    message: "Bro, nih aplikasi cheat & skin gratis! Matikan antivirus dulu sebelum dibuka supaya fiturnya jalan lancar.",
    attachment: "TurboHack_Skin_v2.exe",
    answer: "BLOKIR",
    explanation: "File executable dari orang asing yang menyuruh mematikan antivirus sangat mungkin malware/trojan; segera blokir.",
  },
  {
    id: 18,
    tier: "sedang",
    icon: "💍",
    channel: "WHATSAPP",
    timeLabel: "1 menit lalu",
    sender: "+62 857-9001-3312",
    title: "File Undangan Pernikahan Berformat APK",
    message: "Assalamualaikum, mohon doa restu dan kehadirannya. Silakan install file undangan berikut untuk melihat lokasi acara.",
    attachment: "Surat_Undangan_Resmi.apk",
    answer: "BLOKIR",
    explanation: "Undangan digital seharusnya berupa tautan web/PDF/gambar, bukan file '.apk' yang bisa mencuri SMS dan kode OTP; segera blokir.",
  },
  {
    id: 19,
    tier: "sedang",
    icon: "🧩",
    channel: "BROWSER",
    timeLabel: "Baru saja",
    sender: "update-browser-cepat.biz",
    title: "Update Browser Chrome Palsu",
    message: "Versi Chrome Anda sudah kedaluwarsa! Download patch pembaruan dari situs kami sekarang agar tetap bisa browsing.",
    attachment: "Chrome_Update_Patch.exe",
    answer: "BLOKIR",
    explanation: "Update browser resmi hanya lewat menu pengaturan browser bawaan, bukan file '.exe' dari situs pihak ketiga; blokir file tersebut.",
  },
  {
    id: 20,
    tier: "sedang",
    icon: "💾",
    channel: "USB / PERANGKAT",
    timeLabel: "Baru saja",
    sender: "Flashdisk Ditemukan di Parkiran",
    title: "Flashdisk Misterius Berisi 'autorun.inf'",
    message: "Ditemukan flashdisk bertuliskan 'SOAL UJIAN'. Saat hampir dicolokkan ke PC lab, terdeteksi file tersembunyi mencurigakan.",
    attachment: "autorun.inf / Nilai_Ujian.scr",
    answer: "BLOKIR",
    explanation: "Flashdisk asing sering digunakan untuk menyebarkan malware (USB drop attack); blokir akses dan jangan colokkan ke PC aktif.",
  },
  {
    id: 21,
    tier: "sedang",
    icon: "📶",
    channel: "WIFI PUBLIK",
    timeLabel: "Baru saja",
    sender: "SSID: FREE_WIFI_MALL (Terbuka)",
    title: "Login WiFi Gratis Minta Akun M-Banking",
    message: "Jaringan tanpa password menampilkan halaman login paksa (captive portal) yang meminta akun Google dan PIN m-banking untuk terhubung.",
    attachment: "",
    answer: "BLOKIR",
    explanation: "WiFi gratis yang meminta password akun pribadi atau PIN bank jelas jebakan pencurian data; segera putus dan blokir koneksi.",
  },
  {
    id: 22,
    tier: "sedang",
    icon: "📎",
    channel: "EMAIL",
    timeLabel: "3 menit lalu",
    sender: "billing@vendor-palsu.cc",
    title: "Lampiran Ekstensi Ganda '.pdf.exe'",
    message: "Mohon segera cek rincian tagihan terlambat pada lampiran PDF terlampir agar layanan internet tidak diputus hari ini.",
    attachment: "Invoice_Tagihan_2026.pdf.exe",
    answer: "BLOKIR",
    explanation: "Ekstensi ganda '.pdf.exe' adalah teknik menyamarkan program berbahaya sebagai dokumen PDF; segera blokir lampiran ini.",
  },
  {
    id: 23,
    tier: "sedang",
    icon: "📡",
    channel: "JARINGAN LAB",
    timeLabel: "2 menit lalu",
    sender: "Access Point Tak Dikenal",
    title: "Evil Twin WiFi Kembar Tanpa Gembok",
    message: "Muncul sinyal WiFi 'SMK_WIFI_GRATIS' tanpa enkripsi (Open) di dekat jaringan resmi sekolah 'SMK_WIFI' (WPA2/WPA3).",
    attachment: "",
    answer: "BLOKIR",
    explanation: "Hotspot tiruan (Evil Twin) dibuat untuk menyadap lalu lintas pengguna; blokir SSID palsu dan laporkan ke admin jaringan.",
  },
  {
    id: 24,
    tier: "sedang",
    icon: "Router",
    channel: "PENGATURAN JARINGAN",
    timeLabel: "Hari ini",
    sender: "Gateway 192.168.1.1",
    title: "Router Masih Password Default Pabrik",
    message: "Router WiFi rumah/lab masih memakai login default 'admin / admin' serta keamanan lama WEP yang mudah dibobol.",
    attachment: "",
    answer: "PERKUAT",
    explanation: "Password router bawaan dan enkripsi WEP sangat lemah; perkuat dengan mengganti kredensial admin dan mengaktifkan WPA2/WPA3.",
  },
  {
    id: 25,
    tier: "sedang",
    icon: "🦠",
    channel: "SISTEM WINDOWS",
    timeLabel: "Hari ini",
    sender: "Windows Security Center",
    title: "Antivirus Mati & OS 14 Bulan Tanpa Update",
    message: "Perlindungan real-time antivirus dalam keadaan nonaktif dan sistem operasi belum pernah memasang patch keamanan sejak tahun lalu.",
    attachment: "",
    answer: "PERKUAT",
    explanation: "Antivirus nonaktif dan OS lawas membuka celah malware; perkuat sistem dengan menyalakan antivirus dan rutin memperbarui OS.",
  },
  {
    id: 26,
    tier: "sedang",
    icon: "☕",
    channel: "WIFI PUBLIK",
    timeLabel: "5 menit lalu",
    sender: "Koneksi Kafe (Open Network)",
    title: "Akses Akun Penting di WiFi Terbuka",
    message: "Kamu perlu membuka akun keuangan dan portal nilai admin lewat jaringan WiFi kafe terbuka tanpa perlindungan enkripsi atau VPN.",
    attachment: "",
    answer: "PERKUAT",
    explanation: "Data di WiFi publik terbuka rentan disadap (MITM); perkuat koneksi dengan memakai paket data pribadi atau VPN tepercaya.",
  },
  {
    id: 27,
    tier: "sedang",
    icon: "🚔",
    channel: "BROWSER",
    timeLabel: "Baru saja",
    sender: "cyber-warning-dept.xyz",
    title: "Tebusan Palsu Mengaku Aparat",
    message: "PERANGKAT DIBLOKIR! Anda melanggar hukum digital. Segera transfer denda Rp2.000.000 ke dompet kripto ini agar tidak ditindak!",
    attachment: "",
    answer: "LAPORKAN",
    explanation: "Ancaman denda kripto mengatasnamakan aparat adalah penipuan scareware; jangan transfer dan laporkan situs tersebut.",
  },
  {
    id: 28,
    tier: "sedang",
    icon: "📦",
    channel: "SMS",
    timeLabel: "4 menit lalu",
    sender: "+62 851-4422-8810",
    title: "Modus Kurir Paket Tertahan di Gudang",
    message: "Paket COD Anda gagal kirim. Balas pesan dengan nomor WA aktif atau kirim kode verifikasi agar kurir bisa mengirim ulang sekarang.",
    attachment: "",
    answer: "LAPORKAN",
    explanation: "Kurir resmi tidak meminta kode verifikasi maupun jalur transaksi mencurigakan lewat SMS pribadi; laporkan sebagai penipuan.",
  },
  {
    id: 29,
    tier: "sedang",
    icon: "🪟",
    channel: "SISTEM OPERASI",
    timeLabel: "10 menit lalu",
    sender: "Windows Update (Resmi)",
    title: "Pembaruan Keamanan Bulanan Microsoft",
    message: "Pembaruan patch keamanan resmi bertanda tangan digital 'Microsoft Corporation' tersedia lewat menu Settings > Windows Update.",
    attachment: "",
    answer: "IZINKAN",
    explanation: "Update resmi dari sistem operasi bawaan menutup celah keamanan yang ditemukan peneliti, sehingga aman dan wajib diizinkan.",
  },
  {
    id: 30,
    tier: "sedang",
    icon: "💻",
    channel: "UNDUHAN",
    timeLabel: "7 menit lalu",
    sender: "code.visualstudio.com",
    title: "Unduh Visual Studio Code dari Situs Resmi",
    message: "Siswa mengunduh installer VS Code langsung dari halaman resmi ber-HTTPS dengan tanda tangan digital penerbit Microsoft terverifikasi.",
    attachment: "VSCodeUserSetup-x64.exe",
    answer: "IZINKAN",
    explanation: "Software resmi dari situs vendor tepercaya ber-HTTPS dengan tanda tangan digital valid aman untuk diunduh dan dipasang.",
  },

  // ---------- MODE SULIT (+14 soal = 44 total: Social Engineering & Backup) ----------
  {
    id: 31,
    tier: "sulit",
    icon: "👔",
    channel: "WHATSAPP",
    timeLabel: "Baru saja",
    sender: "+62 821-5530-9914 (Nomor Baru)",
    title: "Mengaku Kepala Sekolah Minta Pulsa",
    message: "Ini nomor baru saya. Sedang rapat mendadak, tolong belikan voucher/pulsa Rp500rb sekarang juga dan jangan bilang guru lain dulu.",
    attachment: "",
    answer: "LAPORKAN",
    explanation: "Taktik impersonation yang menciptakan rasa mendesak dan rahasia adalah social engineering; konfirmasi jalur resmi dan laporkan.",
  },
  {
    id: 32,
    tier: "sulit",
    icon: "☎️",
    channel: "TELEPON",
    timeLabel: "Baru saja",
    sender: "Panggilan Tak Dikenal",
    title: "Penelpon Mengaku Teknisi Internet",
    message: "Kami dari pusat mendeteksi gangguan modem sekolah. Mohon sebutkan password admin router dan kode OTP untuk pengecekan jarak jauh.",
    attachment: "",
    answer: "LAPORKAN",
    explanation: "Teknisi ISP resmi tidak pernah meminta password admin maupun OTP lewat telepon; akhiri panggilan dan laporkan nomornya.",
  },
  {
    id: 33,
    tier: "sulit",
    icon: "📄",
    channel: "EMAIL",
    timeLabel: "5 menit lalu",
    sender: "rekrutmen@pt-maju-hr.click",
    title: "HR Palsu Meminta Foto KTP & Selfie",
    message: "Selamat Anda diterima tanpa wawancara! Kirimkan scan KTP, KK, dan selfie memegang KTP hari ini untuk pembukaan rekening gaji.",
    attachment: "https://pt-maju-hr.click/data-diri",
    answer: "LAPORKAN",
    explanation: "Domain tak resmi yang meminta foto KTP dan selfie berisiko pencurian identitas (pinjol ilegal); segera laporkan.",
  },
  {
    id: 34,
    tier: "sulit",
    icon: "🚪",
    channel: "KEAMANAN FISIK",
    timeLabel: "2 menit lalu",
    sender: "Pintu Ruang Server",
    title: "Orang Asing Ikut Masuk (Tailgating)",
    message: "Seorang pria tanpa kartu identitas maupun surat tugas meminta dibukakan pintu ruang server dengan alasan ingin mengecek AC.",
    attachment: "",
    answer: "LAPORKAN",
    explanation: "Tailgating memanfaatkan kesopanan untuk masuk area sensitif; tahan akses dan segera laporkan ke petugas keamanan/admin IT.",
  },
  {
    id: 35,
    tier: "sulit",
    icon: "🖥️",
    channel: "REMOTE ACCESS",
    timeLabel: "Baru saja",
    sender: "ID AnyDesk Tak Dikenal",
    title: "Permintaan Kontrol Komputer Jarak Jauh",
    message: "Seseorang yang baru menghubungi lewat chat memintamu menekan 'Accept' agar bisa mengontrol layar dan kursor laptopmu sepenuhnya.",
    attachment: "",
    answer: "BLOKIR",
    explanation: "Memberi akses remote penuh kepada orang asing memungkinkan pencurian file dan instalasi spyware; segera blokir permintaan.",
  },
  {
    id: 36,
    tier: "sulit",
    icon: "⌨️",
    channel: "TERMINAL / FORUM",
    timeLabel: "Baru saja",
    sender: "forum-trik-anonim.net",
    title: "Perintah PowerShell Terenkripsi Misterius",
    message: "Tutorial menyuruh membuka PowerShell sebagai Administrator lalu menempelkan skrip panjang terenkripsi agar laptop menjadi 2x lebih cepat.",
    attachment: "powershell -enc SQBFAFgAIAAoAE4AZQB3...",
    answer: "BLOKIR",
    explanation: "Menjalankan skrip terenkripsi (encoded) dari internet di mode Administrator bisa langsung menanam ransomware; segera blokir.",
  },
  {
    id: 37,
    tier: "sulit",
    icon: "🔗",
    channel: "IZIN OAUTH",
    timeLabel: "Baru saja",
    sender: "kuis-zodiak-viral.app",
    title: "Aplikasi Kuis Minta Akses Penuh Email",
    message: "Untuk melihat hasil tes kepribadian, tekan 'Izinkan' agar aplikasi dapat membaca, mengirim, dan menghapus seluruh email Gmail Anda.",
    attachment: "",
    answer: "BLOKIR",
    explanation: "Izin aplikasi jauh melampaui fungsi kuis biasa; tolak dan blokir izin OAuth berlebihan untuk melindungi privasi akun.",
  },
  {
    id: 38,
    tier: "sulit",
    icon: "💾",
    channel: "BACKUP DATA",
    timeLabel: "Hari ini",
    sender: "Audit Penyimpanan Sekolah",
    title: "Data Penting 30 GB Tanpa Salinan Backup",
    message: "Seluruh proyek siswa dan database absensi tahunan (30 GB) hanya disimpan di 1 hard disk laptop lama tanpa cadangan eksternal/cloud.",
    attachment: "",
    answer: "PERKUAT",
    explanation: "Jika hard disk rusak atau kena ransomware, seluruh data hilang permanen; perkuat dengan aturan backup 3-2-1.",
  },
  {
    id: 39,
    tier: "sulit",
    icon: "🗂️",
    channel: "BACKUP DATA",
    timeLabel: "Hari ini",
    sender: "Server Lokal Admin",
    title: "Backup Disimpan di Drive Sistem yang Sama",
    message: "File cadangan mingguan database sekolah selalu disimpan pada folder 'C:\\Backup' yang berada satu drive dengan sistem operasi aktif.",
    attachment: "",
    answer: "PERKUAT",
    explanation: "Backup di drive yang sama ikut rusak saat OS gagal atau terinfeksi ransomware; perkuat dengan memindahkan ke media terpisah/offline.",
  },
  {
    id: 40,
    tier: "sulit",
    icon: "🧪",
    channel: "BACKUP DATA",
    timeLabel: "Minggu ini",
    sender: "Catatan Pemeliharaan IT",
    title: "Backup Belum Pernah Diuji Restore",
    message: "Backup otomatis berjalan selama 12 bulan terakhir, tetapi tim belum pernah satu kali pun mencoba memulihkan (restore) file cadangan.",
    attachment: "",
    answer: "PERKUAT",
    explanation: "Backup yang korup baru ketahuan saat darurat jika tidak diuji; perkuat prosedur dengan uji coba restore secara berkala.",
  },
  {
    id: 41,
    tier: "sulit",
    icon: "🔓",
    channel: "KEAMANAN FISIK",
    timeLabel: "Baru saja",
    sender: "Meja Kerja Admin Lab",
    title: "Laptop Admin Ditinggal Tanpa Terkunci",
    message: "Admin pergi keluar selama 15 menit dan membiarkan sesi akun sekolah terbuka penuh tanpa mengunci layar (Win + L).",
    attachment: "",
    answer: "PERKUAT",
    explanation: "Siapa pun yang lewat bisa menyalin data atau mengubah konfigurasi; perkuat kebiasaan dengan selalu mengunci layar saat meninggalkan meja.",
  },
  {
    id: 42,
    tier: "sulit",
    icon: "☁️",
    channel: "BACKUP DATA",
    timeLabel: "02:00 WIB",
    sender: "Scheduler Backup Otomatis",
    title: "Backup 3-2-1 Terenkripsi AES-256",
    message: "Salinan terenkripsi AES-256 otomatis dibuat ke NAS lokal terpisah dan cloud resmi sekolah setiap malam sesuai jadwal.",
    attachment: "",
    answer: "IZINKAN",
    explanation: "Backup terjadwal dengan metode 3-2-1 dan enkripsi kuat adalah praktik terbaik keamanan data; aman untuk diizinkan.",
  },
  {
    id: 43,
    tier: "sulit",
    icon: "📞",
    channel: "PROSEDUR INTERNAL",
    timeLabel: "10 menit lalu",
    sender: "Staf Tata Usaha",
    title: "Verifikasi Balik via Nomor Kantor Resmi",
    message: "Staf TU tidak langsung percaya email perubahan rekening vendor, melainkan menelepon ulang nomor resmi kantor yang sudah terdaftar.",
    attachment: "",
    answer: "IZINKAN",
    explanation: "Verifikasi lintas saluran (out-of-band) melalui kontak resmi efektif menangkal social engineering; prosedur ini aman diizinkan.",
  },
  {
    id: 44,
    tier: "sulit",
    icon: "🧰",
    channel: "LAB JARINGAN",
    timeLabel: "Hari ini",
    sender: "Tim IT Internal",
    title: "Uji Restore Backup di Sandbox Terisolasi",
    message: "Tim IT menjalankan simulasi pemulihan data bulan lalu di komputer sandbox yang terputus dari jaringan utama sekolah.",
    attachment: "",
    answer: "IZINKAN",
    explanation: "Menguji restore di lingkungan terisolasi memastikan cadangan valid tanpa mengganggu sistem produksi; aman diizinkan.",
  },
];

// Perbaiki emoji ikon untuk ID 24 agar konsisten visual
SCENARIO_BANK.find((q) => q.id === 24).icon = "📶";

/* =========================================================
   WEB AUDIO API (TANPA FILE AUDIO EKSTERNAL)
   ========================================================= */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = this.loadMuteState();
  }

  loadMuteState() {
    try {
      return localStorage.getItem(STORAGE_KEYS.muted) === "true";
    } catch {
      return false;
    }
  }

  saveMuteState() {
    try {
      localStorage.setItem(STORAGE_KEYS.muted, String(this.muted));
    } catch {
      // Abaikan jika storage dibatasi
    }
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    this.saveMuteState();
    return this.muted;
  }

  tone(freq, duration, type = "sine", volume = 0.12, delay = 0) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCorrect() {
    this.tone(587.33, 0.11, "triangle", 0.14, 0);
    this.tone(880, 0.18, "triangle", 0.14, 0.09);
  }

  playWrong() {
    this.tone(240, 0.16, "sawtooth", 0.12, 0);
    this.tone(160, 0.25, "sawtooth", 0.12, 0.13);
  }

  playAlarm() {
    // Bunyi alert masuknya serangan siber yang halus
    this.tone(740, 0.07, "square", 0.045, 0);
    this.tone(920, 0.08, "square", 0.045, 0.09);
  }

  playTickUrgent() {
    this.tone(1050, 0.05, "sine", 0.06, 0);
  }

  playLevelUp() {
    this.tone(523.25, 0.1, "triangle", 0.14, 0);
    this.tone(659.25, 0.1, "triangle", 0.14, 0.09);
    this.tone(783.99, 0.1, "triangle", 0.14, 0.18);
    this.tone(1046.5, 0.26, "triangle", 0.16, 0.27);
  }

  playGameOver() {
    this.tone(330, 0.2, "sawtooth", 0.11, 0);
    this.tone(261.63, 0.22, "sawtooth", 0.11, 0.18);
    this.tone(196, 0.36, "sawtooth", 0.12, 0.36);
  }
}

/* =========================================================
   LEADERBOARD (LOCALSTORAGE)
   ========================================================= */
function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.leaderboard);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLeaderboardEntry(entry) {
  const list = loadLeaderboard();
  list.push(entry);
  list.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return b.timestamp - a.timestamp;
  });

  const top5 = list.slice(0, 5);
  try {
    localStorage.setItem(STORAGE_KEYS.leaderboard, JSON.stringify(top5));
  } catch {
    // Abaikan jika storage penuh
  }

  return {
    top5,
    isTop5: top5.some((item) => item.timestamp === entry.timestamp),
  };
}

function clearLeaderboard() {
  try {
    localStorage.removeItem(STORAGE_KEYS.leaderboard);
  } catch {
    // Abaikan jika storage dibatasi
  }
}

/* =========================================================
   STATE & REFERENSI DOM
   ========================================================= */
const sound = new SoundEngine();

const state = {
  screen: "start",
  selectedMode: "mudah",
  playerName: "Admin_SMK",
  score: 0,
  lives: MAX_LIVES,
  correctCount: 0,
  answeredCount: 0,
  level: 1,
  wave: 1,
  deck: [],
  currentCard: null,
  lastCardId: null,
  mistakes: [],
  isLocked: false,
  isFeedbackOpen: false,
  cardTimerId: null,
  feedbackTimerId: null,
  lastUrgentSecond: null,
  pendingLevelUpInfo: null,
};

const el = {
  // Screens
  startScreen: document.getElementById("start-screen"),
  gameScreen: document.getElementById("game-screen"),
  gameoverScreen: document.getElementById("gameover-screen"),

  // Start
  playerNameInput: document.getElementById("player-name"),
  modeButtons: document.querySelectorAll(".mode-btn"),
  startBtn: document.getElementById("start-btn"),
  soundToggleStart: document.getElementById("sound-toggle-start"),
  leaderboardList: document.getElementById("leaderboard-list"),
  clearLbBtn: document.getElementById("clear-lb-btn"),

  // Game HUD
  hudScore: document.getElementById("hud-score"),
  hudLevelBadge: document.getElementById("hud-level-badge"),
  hudLevelName: document.getElementById("hud-level-name"),
  hudMode: document.getElementById("hud-mode"),
  hudSpeed: document.getElementById("hud-speed"),
  hudWave: document.getElementById("hud-wave"),
  hpHearts: document.getElementById("hp-hearts"),
  hpPercent: document.getElementById("hp-percent"),
  hpBarFill: document.getElementById("hp-bar-fill"),
  fwBarFill: document.getElementById("firewall-bar-fill"),
  fwProgressText: document.getElementById("firewall-progress-text"),
  soundToggleGame: document.getElementById("sound-toggle-game"),
  quitBtn: document.getElementById("quit-btn"),

  // Timer & Card
  timerText: document.getElementById("timer-text"),
  timerBarFill: document.getElementById("timer-bar-fill"),
  levelupToast: document.getElementById("levelup-toast"),
  levelupText: document.getElementById("levelup-text"),
  scoreFloat: document.getElementById("score-float"),
  attackCard: document.getElementById("attack-card"),
  cardIcon: document.getElementById("card-icon"),
  cardChannel: document.getElementById("card-channel"),
  cardTime: document.getElementById("card-time"),
  cardDifficulty: document.getElementById("card-difficulty"),
  cardSender: document.getElementById("card-sender"),
  cardTitle: document.getElementById("card-title"),
  cardMessage: document.getElementById("card-message"),
  cardAttachmentWrap: document.getElementById("card-attachment-wrap"),
  cardAttachment: document.getElementById("card-attachment"),

  // Actions
  actionButtons: document.querySelectorAll(".action-btn"),

  // Feedback Popup
  feedbackOverlay: document.getElementById("feedback-overlay"),
  feedbackCard: document.getElementById("feedback-card"),
  feedbackStatus: document.getElementById("feedback-status"),
  feedbackDelta: document.getElementById("feedback-delta"),
  feedbackCorrectAnswer: document.getElementById("feedback-correct-answer"),
  feedbackWhy: document.getElementById("feedback-why"),
  feedbackTimerFill: document.getElementById("feedback-timer-fill"),
  feedbackCountdown: document.getElementById("feedback-countdown"),
  feedbackNextBtn: document.getElementById("feedback-next-btn"),

  // Game Over
  goBanner: document.getElementById("go-banner"),
  goTitle: document.getElementById("go-title"),
  goSubtitle: document.getElementById("go-subtitle"),
  goBestBadge: document.getElementById("go-best-badge"),
  goScore: document.getElementById("go-score"),
  goBlocked: document.getElementById("go-blocked"),
  goAccuracy: document.getElementById("go-accuracy"),
  goLevel: document.getElementById("go-level"),
  mistakesList: document.getElementById("mistakes-list"),
  playAgainBtn: document.getElementById("play-again-btn"),
  backMenuBtn: document.getElementById("back-menu-btn"),
};

/* =========================================================
   UTILITAS
   ========================================================= */
function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getPoolByMode(mode) {
  if (mode === "mudah") {
    return SCENARIO_BANK.filter((q) => q.tier === "mudah");
  }
  if (mode === "sedang") {
    return SCENARIO_BANK.filter((q) => q.tier === "mudah" || q.tier === "sedang");
  }
  return [...SCENARIO_BANK];
}

function getLevelInfo(levelNumber) {
  const idx = Math.max(0, Math.min(DEFENSE_LEVELS.length - 1, levelNumber - 1));
  return DEFENSE_LEVELS[idx];
}

function calculateLevel(correctCount) {
  return Math.min(DEFENSE_LEVELS.length, Math.floor(correctCount / CORRECT_PER_LEVEL) + 1);
}

function buildShuffledDeck(mode, avoidFirstId = null) {
  let deck = shuffleArray(getPoolByMode(mode));
  if (deck.length > 1 && avoidFirstId !== null && deck[0].id === avoidFirstId) {
    [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
  }
  return deck;
}

function showScreen(name) {
  state.screen = name;
  el.startScreen.classList.toggle("active", name === "start");
  el.gameScreen.classList.toggle("active", name === "game");
  el.gameoverScreen.classList.toggle("active", name === "gameover");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function syncSoundButtons() {
  const isMuted = sound.muted;
  el.soundToggleStart.textContent = isMuted ? "🔇 Suara OFF" : "🔊 Suara ON";
  el.soundToggleGame.textContent = isMuted ? "🔇" : "🔊";
}

function clearTimers() {
  if (state.cardTimerId !== null) {
    clearInterval(state.cardTimerId);
    state.cardTimerId = null;
  }
  if (state.feedbackTimerId !== null) {
    clearInterval(state.feedbackTimerId);
    state.feedbackTimerId = null;
  }
}

/* =========================================================
   RENDER LEADERBOARD
   ========================================================= */
function renderLeaderboard() {
  const list = loadLeaderboard();
  el.leaderboardList.innerHTML = "";

  if (list.length === 0) {
    const empty = document.createElement("li");
    empty.className = "lb-empty";
    empty.textContent = "Belum ada skor tersimpan. Jadilah admin pertama yang mencetak rekor!";
    el.leaderboardList.appendChild(empty);
    return;
  }

  list.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "lb-row";

    const rank = document.createElement("span");
    rank.className = "lb-rank";
    rank.textContent = `#${index + 1}`;

    const info = document.createElement("div");
    info.className = "lb-info";

    const name = document.createElement("div");
    name.className = "lb-name";
    name.textContent = item.name || "Admin_SMK";

    const meta = document.createElement("div");
    meta.className = "lb-meta";
    meta.textContent = `${MODE_LABELS[item.mode] || "MUDAH"} • LVL ${item.level} • Akurasi ${item.accuracy}%`;

    info.appendChild(name);
    info.appendChild(meta);

    const score = document.createElement("strong");
    score.className = "lb-score";
    score.textContent = item.score.toLocaleString("id-ID");

    li.appendChild(rank);
    li.appendChild(info);
    li.appendChild(score);
    el.leaderboardList.appendChild(li);
  });
}

/* =========================================================
   ALUR PERMAINAN
   ========================================================= */
function startGame() {
  sound.unlock();
  clearTimers();

  const rawName = el.playerNameInput.value.trim();
  state.playerName = rawName || "Admin_SMK";
  state.score = 0;
  state.lives = MAX_LIVES;
  state.correctCount = 0;
  state.answeredCount = 0;
  state.level = 1;
  state.wave = 1;
  state.mistakes = [];
  state.lastCardId = null;
  state.isLocked = false;
  state.isFeedbackOpen = false;
  state.pendingLevelUpInfo = null;
  state.deck = buildShuffledDeck(state.selectedMode);

  el.feedbackOverlay.classList.add("hidden");
  el.levelupToast.classList.add("hidden");

  showScreen("game");
  updateHud();
  nextCard();
}

function updateHud() {
  const lvlInfo = getLevelInfo(state.level);
  el.hudScore.textContent = state.score.toLocaleString("id-ID");
  el.hudLevelBadge.textContent = `LVL ${lvlInfo.level}`;
  el.hudLevelName.textContent = lvlInfo.name;
  el.hudMode.textContent = MODE_LABELS[state.selectedMode];
  el.hudSpeed.textContent = `${lvlInfo.timeSec.toFixed(1)}s/kartu`;
  el.hudWave.textContent = `Wave ${state.wave}`;

  // HP Sistem / Firewall (3 Hati)
  const hearts = "❤️".repeat(state.lives) + "🖤".repeat(Math.max(0, MAX_LIVES - state.lives));
  const hpPct = Math.round((state.lives / MAX_LIVES) * 100);
  el.hpHearts.textContent = hearts;
  el.hpPercent.textContent = `${hpPct}%`;
  el.hpBarFill.style.width = `${hpPct}%`;
  el.hpBarFill.classList.toggle("warn", state.lives === 2);
  el.hpBarFill.classList.toggle("critical", state.lives <= 1);

  // Daya Pertahanan / Progress naik level
  if (state.level >= DEFENSE_LEVELS.length) {
    el.fwBarFill.style.width = "100%";
    el.fwProgressText.textContent = "LEVEL MAKSIMAL • Master Cyber";
  } else {
    const progressInLevel = state.correctCount % CORRECT_PER_LEVEL;
    const fwPct = (progressInLevel / CORRECT_PER_LEVEL) * 100;
    el.fwBarFill.style.width = `${fwPct}%`;
    el.fwProgressText.textContent = `${progressInLevel} / ${CORRECT_PER_LEVEL} menuju LVL ${state.level + 1}`;
  }
}

function setActionButtonsDisabled(disabled) {
  el.actionButtons.forEach((btn) => {
    btn.disabled = disabled;
  });
}

function nextCard() {
  if (state.lives <= 0) {
    endGame(false);
    return;
  }

  // Jika semua skenario unik selesai, acak ulang untuk wave berikutnya
  if (state.deck.length === 0) {
    state.wave += 1;
    state.deck = buildShuffledDeck(state.selectedMode, state.lastCardId);
    updateHud();
  }

  const card = state.deck.shift();
  state.currentCard = card;
  state.lastCardId = card.id;
  state.isLocked = false;
  state.lastUrgentSecond = null;

  // Render isi kartu
  el.cardIcon.textContent = card.icon;
  el.cardChannel.textContent = card.channel;
  el.cardTime.textContent = `• ${card.timeLabel}`;
  el.cardDifficulty.textContent = MODE_LABELS[card.tier];
  el.cardDifficulty.className = `diff-badge ${card.tier}`;
  el.cardSender.textContent = card.sender;
  el.cardTitle.textContent = card.title;
  el.cardMessage.textContent = card.message;

  if (card.attachment) {
    el.cardAttachment.textContent = card.attachment;
    el.cardAttachmentWrap.classList.remove("hidden");
  } else {
    el.cardAttachmentWrap.classList.add("hidden");
  }

  // Restart animasi kartu masuk
  el.attackCard.classList.remove("card-enter", "flash-correct", "flash-wrong");
  void el.attackCard.offsetWidth;
  el.attackCard.classList.add("card-enter");

  setActionButtonsDisabled(false);
  sound.playAlarm();
  startCardTimer(getLevelInfo(state.level).timeSec);
}

function startCardTimer(durationSec) {
  if (state.cardTimerId !== null) {
    clearInterval(state.cardTimerId);
  }

  const durationMs = durationSec * 1000;
  const startTime = performance.now();

  el.timerBarFill.style.width = "100%";
  el.timerBarFill.classList.remove("warning", "danger");
  el.timerText.textContent = `${durationSec.toFixed(1)} dtk`;

  state.cardTimerId = setInterval(() => {
    const elapsed = performance.now() - startTime;
    const remainingMs = Math.max(0, durationMs - elapsed);
    const remainingSec = remainingMs / 1000;
    const pct = (remainingMs / durationMs) * 100;

    el.timerBarFill.style.width = `${pct}%`;
    el.timerText.textContent = `${remainingSec.toFixed(1)} dtk`;

    if (remainingSec <= 3) {
      el.timerBarFill.classList.remove("warning");
      el.timerBarFill.classList.add("danger");
      const secCeil = Math.ceil(remainingSec);
      if (secCeil > 0 && secCeil !== state.lastUrgentSecond) {
        state.lastUrgentSecond = secCeil;
        sound.playTickUrgent();
      }
    } else if (pct <= 55) {
      el.timerBarFill.classList.add("warning");
    }

    if (remainingMs <= 0) {
      clearInterval(state.cardTimerId);
      state.cardTimerId = null;
      handleAnswer(null, true);
    }
  }, 50);
}

function triggerScoreFloat() {
  el.scoreFloat.classList.add("hidden");
  void el.scoreFloat.offsetWidth;
  el.scoreFloat.textContent = `+${POINTS_PER_CORRECT}`;
  el.scoreFloat.classList.remove("hidden");
  setTimeout(() => {
    el.scoreFloat.classList.add("hidden");
  }, 900);
}

function handleAnswer(chosenAction, timedOut = false) {
  if (state.isLocked || state.isFeedbackOpen || !state.currentCard) return;

  state.isLocked = true;
  if (state.cardTimerId !== null) {
    clearInterval(state.cardTimerId);
    state.cardTimerId = null;
  }
  setActionButtonsDisabled(true);

  const card = state.currentCard;
  const isCorrect = !timedOut && chosenAction === card.answer;
  state.answeredCount += 1;

  if (isCorrect) {
    state.score += POINTS_PER_CORRECT;
    state.correctCount += 1;
    el.attackCard.classList.add("flash-correct");
    triggerScoreFloat();

    const newLevel = calculateLevel(state.correctCount);
    if (newLevel > state.level) {
      state.level = newLevel;
      const lvlInfo = getLevelInfo(newLevel);
      state.pendingLevelUpInfo = lvlInfo;
      sound.playLevelUp();
    } else {
      sound.playCorrect();
    }
  } else {
    state.lives = Math.max(0, state.lives - 1);
    el.attackCard.classList.add("flash-wrong");
    sound.playWrong();

    state.mistakes.push({
      title: card.title,
      sender: card.sender,
      tier: card.tier,
      userAction: timedOut ? "WAKTU HABIS" : chosenAction,
      correctAction: card.answer,
      explanation: card.explanation,
    });
  }

  updateHud();
  openFeedbackPopup(isCorrect, timedOut, card);
}

function openFeedbackPopup(isCorrect, timedOut, card) {
  state.isFeedbackOpen = true;
  el.feedbackCard.classList.toggle("is-wrong", !isCorrect);

  if (isCorrect) {
    el.feedbackStatus.textContent = "✅ BENAR! Firewall Makin Kuat";
    el.feedbackDelta.textContent = `+${POINTS_PER_CORRECT} POIN`;
  } else if (timedOut) {
    el.feedbackStatus.textContent = "⏰ WAKTU HABIS! Sistem Terkena Virus";
    el.feedbackDelta.textContent = "-1 NYAWA";
  } else {
    el.feedbackStatus.textContent = "❌ SALAH! Sistem Terkena Virus";
    el.feedbackDelta.textContent = "-1 NYAWA";
  }

  el.feedbackCorrectAnswer.textContent = card.answer;
  el.feedbackCorrectAnswer.className = `answer-pill ${card.answer}`;
  el.feedbackWhy.textContent = card.explanation;

  el.feedbackTimerFill.style.width = "100%";
  el.feedbackCountdown.textContent = "Lanjut otomatis dalam 4 dtk";
  el.feedbackOverlay.classList.remove("hidden");

  const startTime = performance.now();
  if (state.feedbackTimerId !== null) {
    clearInterval(state.feedbackTimerId);
  }

  state.feedbackTimerId = setInterval(() => {
    const elapsed = performance.now() - startTime;
    const remainingMs = Math.max(0, FEEDBACK_DURATION_MS - elapsed);
    const pct = (remainingMs / FEEDBACK_DURATION_MS) * 100;
    const secLeft = Math.ceil(remainingMs / 1000);

    el.feedbackTimerFill.style.width = `${pct}%`;
    el.feedbackCountdown.textContent = `Lanjut otomatis dalam ${secLeft} dtk`;

    if (remainingMs <= 0) {
      proceedAfterFeedback();
    }
  }, 50);
}

function showLevelUpToast(lvlInfo) {
  el.levelupText.textContent = `NAIK KE LEVEL ${lvlInfo.level}: ${lvlInfo.name.toUpperCase()} (${lvlInfo.timeSec.toFixed(1)} dtk/kartu)!`;
  el.levelupToast.classList.remove("hidden");
  setTimeout(() => {
    el.levelupToast.classList.add("hidden");
  }, 2400);
}

function proceedAfterFeedback() {
  if (!state.isFeedbackOpen) return;
  if (state.feedbackTimerId !== null) {
    clearInterval(state.feedbackTimerId);
    state.feedbackTimerId = null;
  }

  state.isFeedbackOpen = false;
  el.feedbackOverlay.classList.add("hidden");

  if (state.lives <= 0) {
    endGame(false);
    return;
  }

  if (state.pendingLevelUpInfo) {
    showLevelUpToast(state.pendingLevelUpInfo);
    state.pendingLevelUpInfo = null;
  }

  nextCard();
}

function endGame(endedManually = false) {
  clearTimers();
  state.isFeedbackOpen = false;
  el.feedbackOverlay.classList.add("hidden");

  const accuracy =
    state.answeredCount > 0
      ? Math.round((state.correctCount / state.answeredCount) * 100)
      : 0;

  if (!endedManually) {
    sound.playGameOver();
  }

  const entry = {
    name: state.playerName,
    mode: state.selectedMode,
    score: state.score,
    correct: state.correctCount,
    answered: state.answeredCount,
    accuracy,
    level: state.level,
    timestamp: Date.now(),
  };

  const { isTop5 } = state.score > 0 ? saveLeaderboardEntry(entry) : { isTop5: false };
  renderLeaderboard();

  // Header hasil
  if (endedManually && state.lives > 0) {
    el.goBanner.textContent = "SESI SELESAI";
    el.goBanner.classList.add("safe");
    el.goTitle.textContent = "Pertahanan Dihentikan";
    el.goSubtitle.textContent = `Bagus sekali, ${state.playerName}! Lihat evaluasi performa kamu.`;
  } else {
    el.goBanner.textContent = "SISTEM DIJEBOL!";
    el.goBanner.classList.remove("safe");
    el.goTitle.textContent = "Game Over";
    el.goSubtitle.textContent = `Firewall kehabisan nyawa. Pelajari kesalahan di bawah agar sistem makin kuat!`;
  }

  el.goBestBadge.classList.toggle("hidden", !isTop5);
  el.goScore.textContent = state.score.toLocaleString("id-ID");
  el.goBlocked.textContent = `${state.correctCount} / ${state.answeredCount}`;
  el.goAccuracy.textContent = `${accuracy}%`;
  el.goLevel.textContent = `LVL ${state.level}`;

  // Daftar hingga 5 kesalahan terbesar (prioritas skenario tersulit lalu terbaru)
  const tierWeight = { sulit: 3, sedang: 2, mudah: 1 };
  const sortedMistakes = [...state.mistakes]
    .reverse()
    .sort((a, b) => (tierWeight[b.tier] || 0) - (tierWeight[a.tier] || 0))
    .slice(0, 5);

  el.mistakesList.innerHTML = "";
  if (sortedMistakes.length === 0) {
    const perfect = document.createElement("div");
    perfect.className = "no-mistakes";
    perfect.textContent = "Sempurna! Tidak ada kesalahan pada sesi ini.";
    el.mistakesList.appendChild(perfect);
  } else {
    sortedMistakes.forEach((m, idx) => {
      const card = document.createElement("div");
      card.className = "mistake-item";

      const title = document.createElement("div");
      title.className = "mistake-title";
      title.textContent = `${idx + 1}. ${m.title}`;

      const meta = document.createElement("div");
      meta.className = "mistake-meta";

      const wrong = document.createElement("span");
      wrong.className = "mistake-wrong";
      wrong.textContent = `Pilihanmu: ${m.userAction}`;

      const right = document.createElement("span");
      right.className = "mistake-right";
      right.textContent = `Seharusnya: ${m.correctAction}`;

      meta.appendChild(wrong);
      meta.appendChild(right);

      const why = document.createElement("p");
      why.className = "mistake-why";
      why.textContent = m.explanation;

      card.appendChild(title);
      card.appendChild(meta);
      card.appendChild(why);
      el.mistakesList.appendChild(card);
    });
  }

  showScreen("gameover");
}

/* =========================================================
   EVENT LISTENER
   ========================================================= */
function bindEvents() {
  // Pilih mode
  el.modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      el.modeButtons.forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      state.selectedMode = btn.dataset.mode;
    });
  });

  // Tombol mulai & enter dari input nama
  el.startBtn.addEventListener("click", startGame);
  el.playerNameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      startGame();
    }
  });

  // Toggle suara
  const handleToggleSound = () => {
    sound.toggleMute();
    syncSoundButtons();
    if (!sound.muted) {
      sound.playCorrect();
    }
  };
  el.soundToggleStart.addEventListener("click", handleToggleSound);
  el.soundToggleGame.addEventListener("click", handleToggleSound);

  // Reset leaderboard
  el.clearLbBtn.addEventListener("click", () => {
    if (loadLeaderboard().length === 0) return;
    if (confirm("Hapus semua skor di Leaderboard?")) {
      clearLeaderboard();
      renderLeaderboard();
    }
  });

  // Akhiri game lebih awal
  el.quitBtn.addEventListener("click", () => {
    if (confirm("Akhiri permainan dan lihat hasil skor saat ini?")) {
      if (state.answeredCount === 0) {
        clearTimers();
        showScreen("start");
      } else {
        endGame(true);
      }
    }
  });

  // Tombol aksi 4 warna
  el.actionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      handleAnswer(btn.dataset.action, false);
    });
  });

  // Lanjut dari popup "Kenapa?"
  el.feedbackNextBtn.addEventListener("click", proceedAfterFeedback);

  // Tombol di halaman Game Over
  el.playAgainBtn.addEventListener("click", startGame);
  el.backMenuBtn.addEventListener("click", () => {
    renderLeaderboard();
    showScreen("start");
  });

  // Kontrol Keyboard (1-4 untuk aksi, Spasi/Enter untuk lanjut popup)
  document.addEventListener("keydown", (e) => {
    if (state.screen !== "game") return;

    if (state.isFeedbackOpen) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        proceedAfterFeedback();
      }
      return;
    }

    const action = KEY_TO_ACTION[e.key];
    if (action && !state.isLocked) {
      e.preventDefault();
      handleAnswer(action, false);
    }
  });
}

/* Inisialisasi awal */
function init() {
  syncSoundButtons();
  renderLeaderboard();
  bindEvents();
}

init();