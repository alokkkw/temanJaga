export interface Article {
  id: string;
  emoji: string;
  title: string;
  desc: string;
  tag: string;
  tagColor: string;
  category: 'Penipuan' | 'Keamanan' | 'Tips';
  details: {
    explanation: string;
    whyDanger: string;
    steps: {
      title: string;
      desc: string;
    }[];
    checklist: string[];
  };
}

export const EDUCATION_ARTICLES: Article[] = [
  {
    id: 'apk-courier',
    emoji: '📦',
    title: 'Modus Penipuan Kurir Paket (File .APK)',
    desc: 'Penipu mengirimkan file berakhiran ".apk" yang menyamar sebagai foto paket di WhatsApp. Jangan klik!',
    tag: 'Sangat Bahaya',
    tagColor: 'bg-red-100 text-red-600 border border-red-200',
    category: 'Penipuan',
    details: {
      explanation: 'Penipu berpura-pura menjadi kurir paket (dari J&T, JNE, Pos, dll.) mengirim pesan WhatsApp berisi lampiran file berakhiran ".apk" (misalnya: "Foto_Paket_J&T.apk"). File ini sebenarnya bukan foto, melainkan virus atau aplikasi penyadap yang dirancang khusus untuk memata-matai HP Anda.',
      whyDanger: 'Jika file ".apk" ini diklik dan dipasang (di-install), aplikasi siluman tersebut dapat membaca seluruh isi SMS di HP Anda. Penipu bisa mencuri kode SMS OTP (One-Time Password) dari mobile banking atau dompet digital Anda, lalu menguras isi tabungan Anda dari jarak jauh.',
      steps: [
        {
          title: 'Jangan Sekali-kali Mengklik Berkas .APK',
          desc: 'Kurir resmi tidak pernah mengirimkan file berakhiran ".apk" kepada pelanggan. Foto paket biasanya dikirim langsung dalam bentuk gambar biasa (bukan dokumen).'
        },
        {
          title: 'Gunakan Aplikasi Marketplace Resmi',
          desc: 'Selalu cek status pengiriman paket Anda secara mandiri melalui aplikasi tempat Anda berbelanja (seperti Tokopedia, Shopee, Lazada) atau melalui situs web resmi jasa ekspedisi.'
        },
        {
          title: 'Matikan Izin Pemasangan dari Sumber Tak Dikenal',
          desc: 'Masuk ke Pengaturan HP Anda, matikan izin "Install dari Sumber Tidak Dikenal" (Install Unknown Apps) untuk mencegah HP meng-install virus secara otomatis.'
        }
      ],
      checklist: [
        'Saya paham bahwa kurir asli tidak pernah mengirimkan berkas .apk',
        'Saya akan langsung menghapus pesan mencurigakan berisi file dokumen tak dikenal',
        'Saya mengerti bahaya membagikan isi SMS kepada aplikasi tidak resmi'
      ]
    }
  },
  {
    id: 'whatsapp-security',
    emoji: '💬',
    title: 'Keamanan Akun WhatsApp (Verifikasi 2 Langkah)',
    desc: 'Amankan akun WhatsApp Anda dari pembajakan dengan mengaktifkan fitur pin pengunci 6 angka.',
    tag: 'Tips Keamanan',
    tagColor: 'bg-blue-100 text-blue-600 border border-blue-200',
    category: 'Keamanan',
    details: {
      explanation: 'Verifikasi Dua Langkah adalah pengaman tambahan berupa kode PIN 6 angka rahasia yang Anda buat sendiri. Kegunaannya adalah untuk mengunci akun WhatsApp sehingga ponsel lain tidak bisa mendaftarkan nomor telepon Anda tanpa memasukkan nomor PIN ini.',
      whyDanger: 'Jika fitur ini tidak diaktifkan, penetas atau penipu bisa mengambil alih akun WhatsApp Anda jika mereka berhasil merebut kode OTP Anda (misalnya lewat penipuan telepon). Begitu dibajak, penipu akan mengirim pesan pinjam uang atau menipu anggota keluarga Anda menggunakan nama Anda.',
      steps: [
        {
          title: 'Buka Pengaturan Akun WhatsApp',
          desc: 'Buka aplikasi WhatsApp, ketuk tanda titik tiga di pojok kanan atas, lalu pilih "Setelan" (Settings).'
        },
        {
          title: 'Masuk ke Menu Verifikasi Dua Langkah',
          desc: 'Pilih "Akun" -> pilih "Verifikasi dua langkah" (Two-step verification).'
        },
        {
          title: 'Aktifkan dan Buat Pin 6 Angka',
          desc: 'Ketuk "Nyalakan" (Turn On), masukkan 6 digit angka rahasia yang mudah Anda ingat tetapi sulit ditebak orang lain. Jangan buat PIN seperti 123456 atau tanggal lahir.'
        }
      ],
      checklist: [
        'Saya sudah mengaktifkan Verifikasi Dua Langkah di WhatsApp saya',
        'Saya sudah mencatat PIN 6 angka di tempat aman dan tidak memberi tahu siapa pun',
        'Saya tahu bahwa WhatsApp resmi tidak pernah meminta kode PIN lewat chat atau panggilan'
      ]
    }
  },
  {
    id: 'strong-passwords',
    emoji: '🔑',
    title: 'Tips Membuat Password yang Kuat & Aman',
    desc: 'Hindari menggunakan tanggal lahir atau nama sebagai password. Gunakan kombinasi kata unik.',
    tag: 'Edu Dasar',
    tagColor: 'bg-indigo-100 text-indigo-600 border border-indigo-200',
    category: 'Tips',
    details: {
      explanation: 'Password atau kata sandi adalah kunci digital rumah Anda. Menggunakan password yang terlalu sederhana seperti tanggal lahir, nomor HP, atau nama panggilan membuat kunci rumah Anda sangat mudah diduplikasi atau ditebak oleh penipu.',
      whyDanger: 'Apabila kata sandi akun penting Anda (seperti email, media sosial, atau dompet digital) berhasil ditebak, penipu dapat mengambil kontrol penuh, mengunci Anda keluar dari akun Anda, dan menyamar sebagai Anda untuk menipu rekan kerja maupun keluarga.',
      steps: [
        {
          title: 'Hindari Memakai Info Pribadi',
          desc: 'Jangan sekali-kali menggunakan nama lengkap, tanggal lahir, nama anak, nomor plat motor, atau nomor HP sebagai password.'
        },
        {
          title: 'Gunakan Rumus Kalimat Singkat',
          desc: 'Pilihlah kalimat pendek yang sering Anda ingat, kemudian ambil huruf pertamanya saja lalu campur dengan angka/simbol. Misal: "Saya Makan Bakso 2 Mangkok!" menjadi "SmB2M!" yang sangat aman namun mudah Anda ingat.'
        },
        {
          title: 'Bedakan Password Akun Keuangan',
          desc: 'Jangan samakan password media sosial biasa (Facebook/TikTok) dengan kata sandi email utama dan mobile banking Anda.'
        }
      ],
      checklist: [
        'Saya tidak menggunakan tanggal lahir sendiri sebagai password lagi',
        'Saya menggunakan kombinasi huruf besar, huruf kecil, angka, dan simbol',
        'Saya membedakan antar-kata sandi penting dengan akun media sosial kasual'
      ]
    }
  },
  {
    id: 'lottery-scams',
    emoji: '🎁',
    title: 'Waspada Penipuan Undian Berhadiah',
    desc: 'Abaikan pesan SMS atau Whatsapp yang menyatakan Anda memenangkan hadiah ratusan juta rupiah.',
    tag: 'Sangat Bahaya',
    tagColor: 'bg-red-100 text-red-600 border border-red-200',
    category: 'Penipuan',
    details: {
      explanation: 'Penipuan bermodus "Selamat, Anda memenangkan undian dari Shopee/Kredivo/Telkomsel" biasanya masuk melalui SMS massal atau pesan WhatsApp dari nomor asing. Mereka menyertakan tautan situs palsu dan menjanjikan hadiah mobil atau uang tunai puluhan juta rupiah.',
      whyDanger: 'Tujuan utama penipu adalah memaksa Anda mentransfer uang terlebih dahulu dengan kedok "biaya transfer antar-bank", "pajak hadiah 10%", atau "uang administrasi pencairan nominal". Begitu dikirim, uang Anda langsung amblas dan penipu akan memblokir nomor telepon Anda.',
      steps: [
        {
          title: 'Cek Logika Pengirim',
          desc: 'Sebuah perusahaan besar tidak pernah membagikan pengumuman undian menggunakan nomor GSM pribadi biasa (seperti 0812-xxxx-xxxx) atau blog gratisan (seperti ".blogspot.com" atau ".wordpress.com").'
        },
        {
          title: 'Jangan Mau Transfer Uang di Muka',
          desc: 'Pemenang undian resmi dari instansi tepercaya tidak pernah dimintai uang tebusan di muka. Biaya pajak biasanya akan dipotong langsung dari nilai hadiah atau ditanggung penyelenggara.'
        },
        {
          title: 'Hubungi Kontak Resmi Perusahaan',
          desc: 'Jika ragu, langsung cari nomor telepon Call Center resmi perusahaan terkait melalui situs resminya (bukan nomor telepon yang ada di isi pesan SMS/penipu).'
        }
      ],
      checklist: [
        'Saya mengerti bahwa instansi besar tidak mengumumkan undian lewat nomor seluler biasa',
        'Saya berjanji tidak akan pernah mentransfer uang "pajak undian" kepada siapa pun',
        'Saya akan langsung menghapus SMS undian mencurigakan'
      ]
    }
  },
  {
    id: 'anti-hoax',
    emoji: '🌐',
    title: 'Saring Sebelum Sharing: Atasi Berita Bohong',
    desc: 'Langkah mudah memilah mana kabar asli dan berita palsu di grup chat keluarga.',
    tag: 'Edu Dasar',
    tagColor: 'bg-green-100 text-green-600 border border-green-200',
    category: 'Tips',
    details: {
      explanation: 'Berita bohong (Hoax) kerap kali dibuat secara heboh dengan isu kesehatan gratis, pengumuman darurat, atau gosip politik demi memancing emosi pembaca (ketakutan, marah, sedih). Tujuannya agar pesan diteruskan berkali-kali secara gratis oleh penerima.',
      whyDanger: 'Menelan dan menyebarkan berita palsu dapat membahayakan keselamatan atau kesehatan (misalnya obat palsu berbahaya), memicu kecemasan berlebih di kalangan keluarga, serta merusak hubungan baik antar teman atau kerabat.',
      steps: [
        {
          title: 'Amati Judul dan Gaya Bahasa',
          desc: 'Berita palsu sering kali memakai judul yang bombastis, memicu kepanikan, memakai huruf kapital berlebih, serta diakhiri kalimat perintah "Bantu Viralkan!" atau "Sebarkan ke semua grup!".'
        },
        {
          title: 'Teliti Sumber Tautan atau Informasi',
          desc: 'Pastikan informasi tersebut dimuat pula di media berita terkemuka tanah air (seperti Kompas, Detik, Tempo, dll.). Bila info tersebut hanya beredar berantai di grup WA, patut diwaspadai.'
        },
        {
          title: 'Gunakan Portal Cek Fakta Resmi',
          desc: 'Gunakan situs web pencari klarifikasi terpercaya seperti turnbackhoax.id atau kolom cek fakta Kementerian Kominfo RI apabila ragu akan kebenarannya.'
        }
      ],
      checklist: [
        'Saya akan menahan diri untuk tidak membagikan berita yang belum terbukti kebenarannya',
        'Saya selalu memeriksa apakah media berita resmi lainnya memberitakan info yang sama',
        'Saya paham pentingnya bersikap tenang sewaktu membaca kabar mengejutkan'
      ]
    }
  },
  {
    id: 'phishing-links',
    emoji: '🎣',
    title: 'Awas Bahaya Tautan Palsu (Phishing)',
    desc: 'Kenali tanda-tanda alamat situs palsu yang meniru bank atau badan bantuan sosial resmi.',
    tag: 'Sangat Bahaya',
    tagColor: 'bg-red-100 text-red-600 border border-red-200',
    category: 'Penipuan',
    details: {
      explanation: 'Phishing adalah taktik mengelabui korban untuk mengisi data penting (seperti password, PIN, nomor kartu kredit, kode OTP) melalui halaman situs web tiruan yang dibuat persis seperti situs asli milik bank terkemuka, akun BPJS, atau situs pemerintah.',
      whyDanger: 'Sekali Anda lengah dan mengetikkan info kredensial perbankan Anda di situs palsu tersebut, penipu langsung mendapatkan sandi rahasia Anda dan dapat menggunakannya seketika untuk bertransaksi atas nama Anda tanpa hambatan.',
      steps: [
        {
          title: 'Periksa Alamat Website (URL) Secara Seksama',
          desc: 'Perhatikan baik-baik tulisan di kotak alamat internet browser Anda. Penipu sering memakai nama mirip seperti "klikbca-aman.com" alih-alih alamat yang asli "klikbca.com".'
        },
        {
          title: 'Hukum Emas: Simpan PIN dan OTP Anda sendiri',
          desc: 'Ingat baik-baik, bank atau pihak mana pun tidak berhak meminta atau menyediakan formulir pengisian data PIN, Password, serta nomor OTP Anda.'
        },
        {
          title: 'Jangan Mengisi Formulir Beruntun',
          desc: 'Bila suatu website mendesak Anda mengisi nomor kartu ATM beserta nomor PIN dan masa berlakunya secara beriringan, segera tinggalkan situs web tersebut!'
        }
      ],
      checklist: [
        'Saya tidak akan mengetikkan PIN/sandi di situs web luar yang datang dari SMS atau media sosial',
        'Saya akan memelototi keaslian teks alamat (URL) situs web perbankan',
        'Saya tahu bank resmi tidak pernah menawarkan link isi OTP demi pengamanan akun'
      ]
    }
  },
  {
    id: 'telephone-scams',
    emoji: '📞',
    title: 'Modus Begal Rekening Melalui Telepon Palsu',
    desc: 'Penipu menelepon mengaku sebagai staf layanan pelanggan resmi bank. Pahami triknya!',
    tag: 'Penting',
    tagColor: 'bg-orange-100 text-orange-600 border border-orange-200',
    category: 'Tips',
    details: {
      explanation: 'Penipu berpura-pura menjadi agen atau pegawai layanan bank (Customer Service) menghubungi Anda langsung lewat telepon biasa maupun panggilan suara WhatsApp. Mereka membawa kabar bohong seperti "rekening ATM Anda dibekukan", "terjadi kenaikan drastis biaya administrasi bulanan sebesar Rp150.000", atau "tercatat adanya transaksi ilegal".',
      whyDanger: 'Dalam kepanikan Anda, si penipu berlagak ingin menolong Anda dengan menanyakan data sensitif (seperti angka kartu ATM, PIN, atau 6 digit SMS OTP) untuk membatalkan tagihan palsu tersebut. Jika Anda berikan, tabungan Anda seketika dipindahkan.',
      steps: [
        {
          title: 'Tetap Tenang dan Jangan Panik',
          desc: 'Penipu memanfaatkan aspek psikologis agar Anda terburu-buru mengambil keputusan. Tarik napas dalam-dalam dan dengarkan informasi secara logis.'
        },
        {
          title: 'Matikan Telepon Sepihak Seketika',
          desc: 'Jika Anda mencium gelagat aneh seperti diminta menyebutkan PIN atau kode OTP, segera matikan sambungan telepon tersebut secara sepihak. Itu adalah hak mutlak Anda.'
        },
        {
          title: 'Validasi Melalui Call Center Resmi',
          desc: 'Hubungi langsung nomor Call Center bank Anda yang tertera resmi di bagian belakang kartu debit fisik ATM Anda (bukan nomor HP telepon penelepon tadi) untuk menanyakan kebenaran isu tersebut.'
        }
      ],
      checklist: [
        'Saya mengerti bahwa pegawai bank dilarang keras menanyakan kode OTP atau PIN nasabah',
        'Saya berani mematikan telepon sepihak apabila penelepon mendesak meminta data rahasia',
        'Saya mengerti bahwa nomor resmi bank tidak menggunakan nomor telepon seluler pribadi biasa'
      ]
    }
  }
];
