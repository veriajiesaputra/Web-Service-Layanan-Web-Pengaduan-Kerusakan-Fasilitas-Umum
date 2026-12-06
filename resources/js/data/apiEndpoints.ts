export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export type ApiCategoryKey =
  | 'all'
  | 'auth'
  | 'reports'
  | 'dispatches'
  | 'community'
  | 'external';

export interface ApiCategoryMeta {
  key: ApiCategoryKey;
  label: string;
  icon: string;
  desc: string;
}

export interface ApiParam {
  name: string;
  in: 'path' | 'query' | 'header';
  type: string;
  required: boolean;
  defaultValue?: string;
  description: string;
}

export interface ApiResponseExample {
  status: number;
  label: string;
  body: unknown;
}

export interface ApiEndpoint {
  id: string;
  category: Exclude<ApiCategoryKey, 'all'>;
  method: HttpMethod;
  path: string;
  title: string;
  summary: string;
  badges?: string[];
  params?: ApiParam[];
  requestBody?: Record<string, unknown>;
  responses: ApiResponseExample[];
  businessNote?: string;
}

export const API_CATEGORIES: ApiCategoryMeta[] = [
  {
    key: 'all',
    label: 'Semua Endpoint',
    icon: 'apps',
    desc: 'Lihat seluruh 26 endpoint RESTful Desa Kepunduhan',
  },
  {
    key: 'auth',
    label: 'Autentikasi & Warga',
    icon: 'verified_user',
    desc: 'Login NIK, registrasi warga 16-digit, profil /me & logout',
  },
  {
    key: 'reports',
    label: 'Laporan Pengaduan',
    icon: 'assignment',
    desc: 'CRUD laporan fasilitas, filter dusun, status & statistik',
  },
  {
    key: 'dispatches',
    label: 'Disposisi & Regu',
    icon: 'engineering',
    desc: 'Penugasan satgas transaksional, lock 409 & status regu',
  },
  {
    key: 'community',
    label: 'Kategori & Komunitas',
    icon: 'forum',
    desc: 'Kategori sarpras, upvote dukungan, komentar & kontak darurat',
  },
  {
    key: 'external',
    label: 'Wilayah & Eksternal',
    icon: 'public',
    desc: 'Geocoding Nominatim, pencarian wilayah & cache TTL 60m',
  },
];

export const API_ENDPOINTS: ApiEndpoint[] = [
  // =========================================================
  // 1. AUTENTIKASI & WARGA (5 endpoints)
  // =========================================================
  {
    id: 'auth-login',
    category: 'auth',
    method: 'POST',
    path: '/v1/auth/login',
    title: 'Login Warga (NIK / Nomor HP)',
    summary:
      'Mengautentikasi warga Desa Kepunduhan menggunakan NIK 16-digit atau nomor HP terdaftar dan mengembalikan Bearer token beserta profil akun.',
    badges: ['Auth', 'CitizenResource'],
    requestBody: {
      nik: '3328012005010001',
      password: '123456',
    },
    responses: [
      {
        status: 200,
        label: '200 OK — Login Berhasil',
        body: {
          success: true,
          status: 'success',
          message: 'Berhasil masuk sebagai warga desa',
          token: 'cit_token_a1b2c3d4e5f6',
          data: {
            id: 'cit-001',
            nik: '3328012005010001',
            name: 'Siti Rahmawati',
            phone: '0812-3456-7890',
            dusun: 'Dusun Krajan',
            rtRw: 'RT 03 / RW 02',
            role: 'Warga RT 02',
          },
        },
      },
      {
        status: 401,
        label: '401 Unauthorized — Kredensial Salah',
        body: {
          success: false,
          message:
            'NIK / Nomor HP tidak terdaftar atau kata sandi tidak cocok. Silakan daftar akun baru atau gunakan akun demo.',
        },
      },
      {
        status: 422,
        label: '422 Unprocessable Content — Input Kosong',
        body: {
          message: 'NIK atau Nomor HP wajib diisi.',
          errors: {
            nik: ['NIK atau Nomor HP wajib diisi.'],
          },
        },
      },
    ],
    businessNote:
      'Akun demo siap uji: NIK 3328012005010001 s.d. 3328012005010005 dengan kata sandi default 123456.',
  },
  {
    id: 'auth-register',
    category: 'auth',
    method: 'POST',
    path: '/v1/auth/register',
    title: 'Registrasi Akun Warga Baru',
    summary:
      'Mendaftarkan warga baru dengan validasi ketat NIK 16-digit numerik (REGEX 0-9), nama lengkap, nomor WhatsApp, dan dusun domisili.',
    badges: ['201 Created', 'NIK 16-Digit'],
    requestBody: {
      nik: '3328090102900099',
      name: 'Ahmad Subagyo',
      phone: '081234567899',
      dusun: 'Dusun Beringin (Krajan)',
      rtRw: 'RT 02 / RW 01',
      password: 'secret123',
    },
    responses: [
      {
        status: 201,
        label: '201 Created — Pendaftaran Berhasil',
        body: {
          success: true,
          message: 'Pendaftaran warga berhasil!',
          user: {
            id: 'cit-006',
            nik: '3328090102900099',
            name: 'Ahmad Subagyo',
            phone: '081234567899',
            dusun: 'Dusun Beringin (Krajan)',
            rtRw: 'RT 02 / RW 01',
          },
        },
      },
      {
        status: 422,
        label: '422 Unprocessable Content — Format NIK Salah / Duplikat',
        body: {
          message: 'NIK harus berjumlah tepat 16 digit angka.',
          errors: {
            nik: ['NIK harus berjumlah tepat 16 digit angka.'],
          },
        },
      },
    ],
    businessNote:
      'Jika mencoba ulang di Live Tester dengan NIK yang sudah terdaftar, sistem akan menolak dengan status 422. Ubah 4 digit akhir NIK untuk registrasi baru.',
  },
  {
    id: 'auth-me-get',
    category: 'auth',
    method: 'GET',
    path: '/v1/me',
    title: 'Ambil Profil Warga Aktif (/me)',
    summary:
      'Mengambil detail profil warga berdasarkan parameter query nik, phone, atau header X-Citizen-Phone.',
    params: [
      {
        name: 'nik',
        in: 'query',
        type: 'string',
        required: false,
        defaultValue: '3328012005010001',
        description: 'NIK 16 digit warga yang dicari.',
      },
      {
        name: 'phone',
        in: 'query',
        type: 'string',
        required: false,
        defaultValue: '',
        description: 'Alternatif pencarian menggunakan nomor HP warga.',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK — Profil Ditemukan',
        body: {
          success: true,
          user: {
            id: 'cit-001',
            nik: '3328012005010001',
            name: 'Siti Rahmawati',
            phone: '0812-3456-7890',
            dusun: 'Dusun Krajan',
            rtRw: 'RT 03 / RW 02',
          },
        },
      },
    ],
  },
  {
    id: 'auth-me-patch',
    category: 'auth',
    method: 'PATCH',
    path: '/v1/me',
    title: 'Perbarui Profil Warga Aktif',
    summary:
      'Memperbarui informasi kontak nomor telepon, dusun, serta RT/RW domisili warga aktif.',
    requestBody: {
      phone: '0812-3456-7890',
      dusun: 'Dusun Beringin (Krajan)',
      rtRw: 'RT 03 / RW 02',
    },
    responses: [
      {
        status: 200,
        label: '200 OK — Profil Diperbarui',
        body: {
          status: 'success',
          message: 'Profil akun berhasil diperbarui.',
          data: {
            id: 14,
            name: 'Budi Santoso',
            phone: '0812-3456-7890',
            dusun: 'Dusun Beringin (Krajan)',
            rtRw: 'RT 03 / RW 02',
          },
        },
      },
    ],
  },
  {
    id: 'auth-logout',
    category: 'auth',
    method: 'POST',
    path: '/v1/auth/logout',
    title: 'Logout Sesi Warga',
    summary:
      'Mengakhiri sesi autentikasi aktif dan mengembalikan status standar 204 No Content tanpa body.',
    badges: ['204 No Content'],
    responses: [
      {
        status: 204,
        label: '204 No Content — Sesi Diakhiri',
        body: null,
      },
    ],
  },

  // =========================================================
  // 2. LAPORAN PENGADUAN (6 endpoints)
  // =========================================================
  {
    id: 'reports-index',
    category: 'reports',
    method: 'GET',
    path: '/v1/reports',
    title: 'Daftar Laporan Pengaduan (Filter & Sort)',
    summary:
      'Mengambil daftar pengaduan fasilitas umum Desa Kepunduhan beserta dukungan filter status, kategori, dusun, pencarian teks, dan pengurutan.',
    badges: ['Filter Multi-Param', 'ReportResource'],
    params: [
      {
        name: 'status',
        in: 'query',
        type: 'string',
        required: false,
        defaultValue: '',
        description: 'Filter status tiket: Menunggu, Proses, Selesai, atau Ditolak.',
      },
      {
        name: 'category',
        in: 'query',
        type: 'string',
        required: false,
        defaultValue: '',
        description: 'Filter kategori: jalan, irigasi, penerangan, kebersihan, fasilitas, taman.',
      },
      {
        name: 'dusun',
        in: 'query',
        type: 'string',
        required: false,
        defaultValue: '',
        description: 'Nama dusun (contoh: Dusun Beringin (Krajan) atau Dusun Kepunduhan Timur).',
      },
      {
        name: 'search',
        in: 'query',
        type: 'string',
        required: false,
        defaultValue: '',
        description: 'Kata kunci judul, lokasi, atau nomor tiket.',
      },
      {
        name: 'sort',
        in: 'query',
        type: 'string',
        required: false,
        defaultValue: 'terbaru',
        description: 'Urutan data: terbaru atau populer (upvotes terbanyak).',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK — Koleksi Laporan',
        body: [
          {
            id: '#LAP-0412',
            title: 'Jalan Paving Berlubang Depan SDN Kepunduhan 01',
            category: 'jalan',
            status: 'Proses',
            priority: 'Tinggi',
            dusun: 'Dusun Beringin (Krajan)',
            upvotes: 24,
          },
        ],
      },
    ],
  },
  {
    id: 'reports-store',
    category: 'reports',
    method: 'POST',
    path: '/v1/reports',
    title: 'Buat Laporan Pengaduan Baru',
    summary:
      'Mengirimkan laporan kerusakan fasilitas umum baru. Sistem otomatis menghasilkan nomor tiket unik #LAP-XXXX dan menyertakan header Location.',
    badges: ['201 + Location', 'FormRequest'],
    params: [
      {
        name: 'X-Citizen-Phone',
        in: 'header',
        type: 'string',
        required: false,
        defaultValue: '0812-3456-7890',
        description: 'Identitas nomor HP pelapor bila tidak dikirim pada payload JSON.',
      },
    ],
    requestBody: {
      title: 'Lampu PJU Padam Depan Balai Desa Kepunduhan',
      category: 'penerangan',
      description:
        'Lampu penerangan jalan umum mati total sejak 3 malam terakhir sehingga jalan gelap saat warga melintas malam hari.',
      dusun: 'Dusun Beringin (Krajan)',
      rtRw: 'RT 02 / RW 01',
      location: 'Jl. Beringin No. 12, Dusun Krajan',
      priority: 'Sedang',
      reporterName: 'Budi Santoso',
      reporterPhone: '0812-1111-2222',
      isAnonymous: false,
    },
    responses: [
      {
        status: 201,
        label: '201 Created — Tiket Dibuat (+ Header Location)',
        body: {
          id: '#LAP-0842',
          title: 'Lampu PJU Padam Depan Balai Desa Kepunduhan',
          category: 'penerangan',
          status: 'Menunggu',
          priority: 'Sedang',
          dusun: 'Dusun Beringin (Krajan)',
          upvotes: 0,
        },
      },
      {
        status: 422,
        label: '422 Unprocessable Content — Field Wajib Kosong',
        body: {
          message: 'Judul laporan kerusakan wajib diisi.',
          errors: {
            title: ['Judul laporan kerusakan wajib diisi.'],
            category: ['Kategori fasilitas publik wajib dipilih.'],
          },
        },
      },
    ],
    businessNote:
      'Field wajib sesuai StoreReportRequest: title, category, dan description. Status awal tiket baru selalu Menunggu.',
  },
  {
    id: 'reports-show',
    category: 'reports',
    method: 'GET',
    path: '/v1/reports/{id}',
    title: 'Detail Tunggal Laporan Pengaduan',
    summary:
      'Mengambil detail lengkap satu tiket pengaduan beserta timeline progres, daftar komentar, koordinat GIS, dan foto dokumentasi.',
    badges: ['404 Handling'],
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        defaultValue: 'LAP-0412',
        description:
          'ID tiket laporan (contoh: LAP-0412; otomatis dinormalisasi menjadi #LAP-0412 di backend). Uji LAP-9999 untuk melihat error 404.',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK — Detail Laporan',
        body: {
          id: '#LAP-0412',
          title: 'Jalan Paving Berlubang Depan SDN Kepunduhan 01',
          category: 'jalan',
          status: 'Proses',
          priority: 'Tinggi',
          dusun: 'Dusun Beringin (Krajan)',
          assignedTeam: 'Regu Bina Marga & Jalan',
          upvotes: 24,
        },
      },
      {
        status: 404,
        label: '404 Not Found — Tiket Tidak Ditemukan',
        body: {
          message: 'Laporan tidak ditemukan',
        },
      },
    ],
  },
  {
    id: 'reports-patch',
    category: 'reports',
    method: 'PATCH',
    path: '/v1/reports/{id}',
    title: 'Perbarui Data / Status Laporan',
    summary:
      'Mengubah judul, deskripsi, kategori, prioritas, atau status tiket. Membutuhkan kepemilikan pelapor (X-Citizen-Phone) atau hak admin desa (X-Admin-Role: admin).',
    badges: ['Owner / Admin Check'],
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        defaultValue: 'LAP-0412',
        description: 'ID tiket yang akan diperbarui (contoh: LAP-0412).',
      },
      {
        name: 'X-Admin-Role',
        in: 'header',
        type: 'string',
        required: false,
        defaultValue: 'admin',
        description: 'Set ke admin untuk izin modifikasi perangkat desa.',
      },
    ],
    requestBody: {
      priority: 'Tinggi',
      notes: 'Material paving blok sudah tiba di lokasi perbaikan.',
    },
    responses: [
      {
        status: 200,
        label: '200 OK — Laporan Diperbarui',
        body: {
          id: '#LAP-0412',
          priority: 'Tinggi',
          notes: 'Material paving blok sudah tiba di lokasi perbaikan.',
        },
      },
      {
        status: 403,
        label: '403 Forbidden — Bukan Pemilik / Admin',
        body: {
          message: 'Anda tidak memiliki izin untuk mengubah laporan ini.',
        },
      },
    ],
  },
  {
    id: 'reports-delete',
    category: 'reports',
    method: 'DELETE',
    path: '/v1/reports/{id}',
    title: 'Hapus Laporan Pengaduan',
    summary:
      'Menghapus laporan pengaduan dari basis data desa. Dilindungi validasi kepemilikan pelapor atau otoritas admin desa.',
    badges: ['Owner / Admin Check'],
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        defaultValue: 'LAP-9999',
        description:
          'ID tiket yang ingin dihapus (default diset ke LAP-9999 agar uji coba tidak langsung menghapus data utama #LAP-0412).',
      },
      {
        name: 'X-Admin-Role',
        in: 'header',
        type: 'string',
        required: false,
        defaultValue: 'admin',
        description: 'Role admin desa untuk penghapusan administratif.',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK — Berhasil Dihapus',
        body: {
          message: 'Laporan berhasil dihapus.',
          id: 'LAP-9999',
        },
      },
      {
        status: 404,
        label: '404 Not Found — Tiket Tidak Ditemukan',
        body: {
          message: 'Laporan tidak ditemukan',
        },
      },
    ],
  },
  {
    id: 'reports-stats',
    category: 'reports',
    method: 'GET',
    path: '/reports/stats',
    title: 'Statistik Ringkasan Laporan Desa',
    summary:
      'Menghasilkan agregasi real-time jumlah pengaduan masuk, sedang diproses, selesai ditangani, serta rincian per kategori.',
    params: [],
    responses: [
      {
        status: 200,
        label: '200 OK — Ringkasan Statistik',
        body: {
          total: 12,
          menunggu: 4,
          proses: 5,
          selesai: 3,
          tingkatPenyelesaian: '25%',
        },
      },
    ],
  },

  // =========================================================
  // 3. DISPOSISI & REGU LAPANGAN (4 endpoints)
  // =========================================================
  {
    id: 'dispatches-store',
    category: 'dispatches',
    method: 'POST',
    path: '/v1/reports/{id}/dispatches',
    title: 'Disposisi Regu Satgas (Transaksional)',
    summary:
      'Memverifikasi pengaduan dan menugaskan regu satgas desa menggunakan DB::transaction. Menolak disposisi ganda dengan status 409 Conflict jika tiket tidak lagi berstatus Menunggu.',
    badges: ['DB::transaction', '409 Conflict'],
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        defaultValue: 'LAP-0413',
        description:
          'ID tiket pengaduan. Gunakan tiket berstatus Menunggu untuk sukses atau LAP-0412 (sudah Proses) untuk memicu 409 Conflict.',
      },
    ],
    requestBody: {
      assignedTeam: 'Regu Bina Marga & Jalan',
      status: 'Proses',
      priority: 'Tinggi',
      notes: 'Regu satgas segera melakukan penanganan di lokasi aduan.',
    },
    responses: [
      {
        status: 200,
        label: '200 OK — Disposisi Berhasil Dicatat',
        body: {
          id: '#LAP-0413',
          status: 'Proses',
          assignedTeam: 'Regu Bina Marga & Jalan',
          priority: 'Tinggi',
        },
      },
      {
        status: 409,
        label: '409 Conflict — Aturan Bisnis Disposisi Ganda',
        body: {
          type: 'https://desa-kepunduhan.id/errors/report-conflict',
          title: 'Konflik Aturan Bisnis Pengaduan',
          status: 409,
          detail:
            'Laporan #LAP-0412 sudah berstatus Proses sehingga tidak dapat didisposisi ulang.',
        },
      },
    ],
    businessNote:
      'Operasi atomik mengunci baris laporan, memperbarui status menjadi Proses, mencatat entri pada tabel dispatches, dan menambahkan tiket ke regu terkait.',
  },
  {
    id: 'dispatches-show',
    category: 'dispatches',
    method: 'GET',
    path: '/v1/reports/{id}/dispatches',
    title: 'Riwayat Disposisi Tiket',
    summary:
      'Mengambil informasi penugasan regu lapangan dan waktu disposisi untuk nomor tiket tertentu.',
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        defaultValue: 'LAP-0412',
        description: 'Nomor tiket laporan pengaduan.',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK — Data Disposisi',
        body: {
          status: 'success',
          data: {
            report_id: 'LAP-0412',
            team_id: 1,
            team_name: 'Regu Bina Marga & Jalan',
            officer_name: 'Kaur Pelayanan Desa',
            status: 'deployed',
            dispatched_at: '2026-12-06T07:50:00Z',
          },
        },
      },
    ],
  },
  {
    id: 'teams-index',
    category: 'dispatches',
    method: 'GET',
    path: '/v1/teams',
    title: 'Daftar Regu Satgas Lapangan',
    summary:
      'Menampilkan 4 regu teknis operasional Desa Kepunduhan beserta koordinator, armada, jumlah personel aktif, dan tiket yang sedang ditangani.',
    badges: ['TeamResource'],
    responses: [
      {
        status: 200,
        label: '200 OK — Daftar Regu',
        body: [
          {
            id: 'team-bm',
            code: 'BM-01',
            name: 'Regu Bina Marga & Jalan',
            division: 'Infrastruktur Jalan',
            leader: 'Bapak Slamet Riyadi',
            activeMembers: 6,
            status: 'Bertugas',
          },
        ],
      },
    ],
  },
  {
    id: 'teams-patch',
    category: 'dispatches',
    method: 'PATCH',
    path: '/v1/teams/{id}',
    title: 'Update Status Operasional Regu',
    summary:
      'Memperbarui status kesiapan regu lapangan (Siaga, Bertugas, Istirahat), posisi saat ini, atau jumlah anggota aktif.',
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        defaultValue: 'team-bm',
        description: 'ID regu: team-bm, team-ta, team-pju, atau team-kth.',
      },
    ],
    requestBody: {
      status: 'Siaga',
      currentLocation: 'Balai Desa Kepunduhan',
      activeMembers: 6,
    },
    responses: [
      {
        status: 200,
        label: '200 OK — Status Regu Diperbarui',
        body: {
          id: 'team-bm',
          name: 'Regu Bina Marga & Jalan',
          status: 'Siaga',
          currentLocation: 'Balai Desa Kepunduhan',
          activeMembers: 6,
        },
      },
      {
        status: 404,
        label: '404 Not Found — Regu Tidak Ditemukan',
        body: {
          message: 'Regu tidak ditemukan',
        },
      },
    ],
  },

  // =========================================================
  // 4. KATEGORI & KOMUNITAS (8 endpoints)
  // =========================================================
  {
    id: 'categories-index',
    category: 'community',
    method: 'GET',
    path: '/v1/categories',
    title: 'Daftar Kategori Fasilitas Umum',
    summary:
      'Mengembalikan 6 master kategori pengaduan fasilitas desa beserta ikon Material Symbols resmi.',
    responses: [
      {
        status: 200,
        label: '200 OK — Master Kategori',
        body: {
          status: 'success',
          data: [
            { id: 1, name: 'Jalan & Jembatan', slug: 'jalan', icon: 'add_road' },
            { id: 2, name: 'Tata Air & Irigasi', slug: 'irigasi', icon: 'water_damage' },
          ],
        },
      },
    ],
  },
  {
    id: 'categories-store',
    category: 'community',
    method: 'POST',
    path: '/v1/categories',
    title: 'Tambah Kategori Fasilitas Baru',
    summary: 'Menambahkan kategori fasilitas umum baru melalui input name dan slug.',
    badges: ['201 Created'],
    requestBody: {
      name: 'Drainase Lingkungan',
      slug: 'drainase',
    },
    responses: [
      {
        status: 201,
        label: '201 Created — Kategori Tersimpan',
        body: {
          status: 'success',
          message: 'Kategori fasilitas berhasil ditambahkan.',
          data: {
            id: 42,
            name: 'Drainase Lingkungan',
            slug: 'drainase',
          },
        },
      },
    ],
  },
  {
    id: 'reports-upvote',
    category: 'community',
    method: 'POST',
    path: '/v1/reports/{id}/upvotes',
    title: 'Toggle Dukungan Warga (Upvote)',
    summary:
      'Menambah atau membatalkan dukungan prioritas warga terhadap suatu laporan pengaduan secara real-time.',
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        defaultValue: 'LAP-0412',
        description: 'ID tiket laporan yang didukung.',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK — Jumlah Dukungan Diperbarui',
        body: {
          id: '#LAP-0412',
          upvotes: 25,
          hasUpvoted: true,
        },
      },
    ],
  },
  {
    id: 'reports-comments-index',
    category: 'community',
    method: 'GET',
    path: '/v1/reports/{id}/comments',
    title: 'Daftar Komentar Warga pada Tiket',
    summary: 'Mengambil seluruh komentar warga maupun tanggapan perangkat desa pada tiket.',
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        defaultValue: 'LAP-0412',
        description: 'ID tiket pengaduan.',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK — Daftar Komentar',
        body: [
          {
            id: 'c_1',
            author: 'Budi Santoso',
            role: 'Warga Dusun Krajan',
            text: 'Mohon diprioritaskan karena dilalui anak sekolah setiap pagi.',
            time: '2 jam lalu',
          },
        ],
      },
    ],
  },
  {
    id: 'reports-comments-store',
    category: 'community',
    method: 'POST',
    path: '/v1/reports/{id}/comments',
    title: 'Kirim Komentar Warga pada Tiket',
    summary:
      'Menambahkan komentar diskusi atau pembaruan lapangan ke dalam tiket pengaduan tertentu.',
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        defaultValue: 'LAP-0412',
        description: 'ID tiket pengaduan tujuan.',
      },
    ],
    requestBody: {
      author: 'Budi Santoso',
      role: 'Warga Dusun Beringin',
      text: 'Mohon segera diperbaiki, jalan ini akses utama siswa SDN Kepunduhan.',
    },
    responses: [
      {
        status: 200,
        label: '200 OK — Komentar Ditambahkan',
        body: {
          id: '#LAP-0412',
          comments: [
            {
              id: 'c_new',
              author: 'Budi Santoso',
              role: 'Warga Dusun Beringin',
              text: 'Mohon segera diperbaiki, jalan ini akses utama siswa SDN Kepunduhan.',
            },
          ],
        },
      },
      {
        status: 422,
        label: '422 Unprocessable Content — Pesan Kosong',
        body: {
          message: 'Pesan komentar wajib diisi.',
          errors: {
            text: ['Pesan komentar wajib diisi.'],
          },
        },
      },
    ],
  },
  {
    id: 'daily-notes-index',
    category: 'community',
    method: 'GET',
    path: '/v1/daily-notes',
    title: 'Daftar Catatan Harian Balai Desa',
    summary:
      'Mengambil log catatan operasional harian dari perangkat desa dan koordinator satgas.',
    badges: ['DailyNoteResource'],
    responses: [
      {
        status: 200,
        label: '200 OK — Catatan Harian',
        body: [
          {
            id: 'note-1',
            author: 'Kaur Pelayanan',
            text: 'Koordinasi gotong royong pembersihan saluran irigasi Blok Sawah Kidul.',
            createdAt: '2026-12-06 08:30:00',
          },
        ],
      },
    ],
  },
  {
    id: 'daily-notes-store',
    category: 'community',
    method: 'POST',
    path: '/v1/daily-notes',
    title: 'Tambah Catatan Harian Operasional',
    summary: 'Mencatat ringkasan kegiatan atau instruksi kerja harian perangkat desa.',
    badges: ['201 Created'],
    requestBody: {
      text: 'Pengecekan titik lampu PJU Dusun Kepunduhan Timur selesai dilaksanakan.',
      author: 'Kaur Pelayanan Desa',
    },
    responses: [
      {
        status: 201,
        label: '201 Created — Catatan Tersimpan',
        body: {
          id: 'note-6',
          author: 'Kaur Pelayanan Desa',
          text: 'Pengecekan titik lampu PJU Dusun Kepunduhan Timur selesai dilaksanakan.',
        },
      },
    ],
  },
  {
    id: 'emergency-contacts-index',
    category: 'community',
    method: 'GET',
    path: '/v1/emergency-contacts',
    title: 'Daftar Kontak Darurat Desa (24 Jam)',
    summary:
      'Menampilkan daftar kontak siaga bencana, Bhabinkamtibmas, Babinsa Kramat, dan ambulans Desa Kepunduhan.',
    badges: ['EmergencyContactResource'],
    responses: [
      {
        status: 200,
        label: '200 OK — Kontak Darurat',
        body: [
          {
            title: 'Posko Siaga Bencana Desa Kepunduhan',
            phone: '(0283) 555-0199',
            role: 'Tanggap Darurat 24 Jam',
          },
        ],
      },
    ],
  },

  // =========================================================
  // 5. WILAYAH & INTEGRASI EKSTERNAL (3 endpoints)
  // =========================================================
  {
    id: 'external-geocode',
    category: 'external',
    method: 'GET',
    path: '/v1/external/geocode',
    title: 'Reverse Geocoding Nominatim + Fallback',
    summary:
      'Mengonversi koordinat lintang/bujur kejadian menjadi alamat administratif melalui OpenStreetMap Nominatim (timeout 5s, Cache 60 menit) dengan fail-open ke registry lokal Desa Kepunduhan.',
    badges: ['Cache 60m', 'Fail-Open Fallback'],
    params: [
      {
        name: 'lat',
        in: 'query',
        type: 'string',
        required: false,
        defaultValue: '-6.8797',
        description: 'Latitude titik kejadian (default Balai Desa Kepunduhan: -6.8797).',
      },
      {
        name: 'lon',
        in: 'query',
        type: 'string',
        required: false,
        defaultValue: '109.1835',
        description: 'Longitude titik kejadian (default: 109.1835).',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK — Alamat Live atau Fallback Presisi',
        body: {
          status: 'fallback',
          source: 'Local Geographic Registry (Desa Kepunduhan)',
          data: {
            display_name:
              'Desa Kepunduhan, Kecamatan Kramat, Kabupaten Tegal, Jawa Tengah, 52181, Indonesia',
            postcode: '52181',
          },
        },
      },
    ],
  },
  {
    id: 'regions-search',
    category: 'external',
    method: 'GET',
    path: '/regions/search',
    title: 'Pencarian Wilayah & Kode Pos',
    summary:
      'Mencari nama kecamatan/desa dan kode pos melalui RajaOngkir dengan fallback otomatis Kabupaten Tegal (52411) saat layanan eksternal tidak terjangkau.',
    badges: ['Cache 60m', 'Fallback Tegal'],
    params: [
      {
        name: 'q',
        in: 'query',
        type: 'string',
        required: false,
        defaultValue: 'Slawi',
        description: 'Nama kecamatan atau kota tujuan pencarian.',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK — Hasil Wilayah',
        body: {
          meta: { message: 'Fallback local region', code: 200, status: 'fallback' },
          data: [
            {
              id: 99999,
              label: 'SLAWI, KABUPATEN TEGAL, JAWA TENGAH, 52411',
              province_name: 'JAWA TENGAH',
              city_name: 'TEGAL',
              zip_code: '52411',
            },
          ],
        },
      },
    ],
  },
  {
    id: 'regions-provinces',
    category: 'external',
    method: 'GET',
    path: '/regions/provinces',
    title: 'Daftar Provinsi Indonesia (Cached)',
    summary:
      'Mengambil master daftar provinsi dari layanan wilayah eksternal yang di-cache selama 60 menit.',
    badges: ['Cache 60m'],
    responses: [
      {
        status: 200,
        label: '200 OK — Daftar Provinsi',
        body: {
          meta: { code: 200, status: 'success' },
          data: [{ id: 10, name: 'JAWA TENGAH' }],
        },
      },
    ],
  },
];

export const HTTP_STATUS_REFERENCE = [
  {
    code: '200',
    title: 'OK — Permintaan Sukses',
    tone: 'emerald' as const,
    desc: 'Permintaan GET, PATCH, atau aksi toggle berhasil diproses dan mengembalikan payload JSON sesuai Resource.',
  },
  {
    code: '201',
    title: 'Created — Resource Terbentuk',
    tone: 'emerald' as const,
    desc: 'Resource baru (aduan warga, registrasi, kategori, catatan) berhasil dibuat dan menyertakan header Location.',
  },
  {
    code: '204',
    title: 'No Content — Sesi Diakhiri',
    tone: 'slate' as const,
    desc: 'Operasi berhasil tanpa memerlukan badan respon JSON, digunakan pada endpoint POST /v1/auth/logout.',
  },
  {
    code: '404',
    title: 'Not Found — Data Tidak Ada',
    tone: 'amber' as const,
    desc: 'ID tiket pengaduan atau ID regu satgas tidak ditemukan di database dengan format JSON standar.',
  },
  {
    code: '409',
    title: 'Conflict — Pelanggaran Aturan Bisnis',
    tone: 'amber' as const,
    desc: 'Disposisi ulang pada pengaduan yang sudah berjalan (status selain Menunggu) ditolak demi menjaga integritas data.',
  },
  {
    code: '422',
    title: 'Unprocessable Content — Validasi Gagal',
    tone: 'rose' as const,
    desc: 'Validasi FormRequest gagal (misalnya NIK bukan 16 digit atau judul/kategori laporan dikosongkan).',
  },
];
