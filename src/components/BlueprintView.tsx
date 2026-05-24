import React, { useState } from "react";
import { Database, Bell, LayoutGrid, Award, Copy, Check, ChevronDown, ChevronUp } from "lucide-react";

export default function BlueprintView() {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>("db");

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(id);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const dbSchemaCode = `// 1. Tabel users
{
  id: "str"        // Primary Key (Auth UID)
  nama: "str"      // Nama orang tua / ibu
  email: "str"     // Alamat email
  no_telp: "str"   // Untuk WhatsApp/SMS reminder
  created_at: "timestamp"
}

// 2. Tabel anak
{
  id: "str"        // Primary Key
  user_id: "str"   // Foreign Key -> users.id
  nama: "str"      // Nama panggilan anak
  tanggal_lahir: "date" // Untuk perhitungan usia dinamis
  jenis_kelamin: "str"  // "Laki-laki" | "Perempuan"
  foto_url: "str"  // Optional avatar
  created_at: "timestamp"
}

// 3. Tabel jadwal_imunisasi
{
  id: "str"        // Primary Key
  anak_id: "str"   // Foreign Key -> anak.id
  nama_vaksin: "str" // Contoh: "BCG", "DPT-HB-Hib 1"
  usia_rekomendasi_bulan: "int" // Contoh: 2 (usia rekomendasi 2 bulan)
  jenis_vaksin: "str"  // "Wajib" | "Opsional"
  tanggal_jadwal: "date" // Tanggal lahir + (usia_rekomendasi * 30.43 hari)
  status: "str"    // "Belum" | "Sudah"
  tanggal_diberikan: "date" // Tanggal realisasi disuntik
  lokasi: "str"    // Nama bidan/rumah sakit (optional)
  notes: "str"     // Efek samping / catatan dokter
}

// 4. Tabel riwayat_pertumbuhan
{
  id: "str"        // Primary Key
  anak_id: "str"   // Foreign Key -> anak.id
  tanggal_ukur: "date"
  usia_bulan: "int"
  berat_badan_kg: "float" // Input Berat Badan (BB)
  tinggi_badan_cm: "float" // Input Tinggi Badan (TB)
  lingkar_kepala_cm: "float" // Optional
  status_gizi: "str"     // Kalkulasi otomatis / Output AI
  is_verified_posyandu: "boolean" // Flag kevalidan data
}`;

  const notificationLogicCode = `/**
 * LOGIKA GENERASI JADWAL DAN NOTIFIKASI REMINDER (SERVERLESS/CRON JOB)
 * 
 * Langkah 1: Saat User mendaftarkan anak baru (Trigger on anak.create)
 * - Ambil tanggal_lahir anak.
 * - Iterasi daftar vaksin wajib/opsional dari template referensi IDAI.
 * - Hitung tanggal_jadwal dinamis: 
 *   targetDate = birthDate.addMonths(vaksin.usia_rekomendasi_bulan)
 * - Bulk insert records ke tabel 'jadwal_imunisasi' dengan status = "Belum".
 * 
 * Langkah 2: Cron Job Harian (Setiap Pukul 07:00 WIB)
 * - Script berjalan setiap pagi menyaring tabel 'jadwal_imunisasi'.
 * - Kriteria Query filter:
 *   WHERE status == "Belum"
 *   AND (tanggal_jadwal - TODAY) IN (7 hari, 1 hari, 0 hari/Hari-H)
 * 
 * Langkah 3: Pengiriman Pesan (Push Notification / WhatsApp API Gateway)
 * - Dapatkan user_id dari anak terkait untuk mengambil no_telp / push token.
 * - Kirim template pesan ramah Ibu Muda. Contoh teks di bawah:
 */

function generateNotificationMessage(parentName, childName, vaccineName, daysRemaining) {
  if (daysRemaining === 7) {
    return \`Halo Ibu \${parentName}! Pengingat 1 Minggu: Si Kecil \${childName} dijadwalkan menerima imunisasi \${vaccineName} minggu depan. Yuk persiapkan kondisinya agar tetap sehat dan fit. 🌸\`;
  } else if (daysRemaining === 1) {
    return \`Bund, besok adalah jadwal imunisasi \${vaccineName} untuk adik \${childName}. Jangan lupa bawa Buku KIA (buku pink) ke Posyandu atau Dokter Anak terdekat ya! Tetap semangat mendampingi tumbuh kembang adik. 👶✨\`;
  } else if (daysRemaining === 0) {
    return \`Hari ini Hari Imunisasi! 📍 Jadwal \${vaccineName} adik \${childName} jatuh pada hari ini. Pastikan si kecil cukup tidur sebelum berangkat ya, Bun! Semoga sehat selalu.\`;
  }
}`;

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8" id="blueprint-doc-section">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <span className="bg-rose-50 text-rose-600 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
            Dokumentasi MVP & PM Blueprint
          </span>
          <h2 className="text-2xl font-bold text-gray-900 mt-2 font-sans tracking-tight">
            Panduan Developer & Blueprint Sistem
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Skema siap pakai, logika reminder, rekomendasi no-code, dan alur mom-friendly untuk peluncuran MVP kilat.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => copyToClipboard(dbSchemaCode + "\n\n" + notificationLogicCode, "all")}
            className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition duration-200 shadow-sm cursor-pointer"
          >
            {copiedSection === "all" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedSection === "all" ? "Tersalin!" : "Salin Semua Kode"}
          </button>
        </div>
      </div>

      {/* Accordion List */}
      <div className="space-y-4">
        {/* SECTION 1: DATABASE STRUCTURE */}
        <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-2xs">
          <button
            onClick={() => setExpandedSection(expandedSection === "db" ? null : "db")}
            className="w-full text-left bg-gray-50 hover:bg-gray-100/50 p-4 flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm md:text-base">1. Arsitektur & Skema Database Efisien</h3>
                <p className="text-xs text-gray-500">Mendukung relasi User, Anak, Imunisasi, dan Riwayat Pertumbuhan.</p>
              </div>
            </div>
            {expandedSection === "db" ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>

          {expandedSection === "db" && (
            <div className="p-4 md:p-6 bg-white border-t border-gray-100">
              <div className="mb-4">
                <p className="text-sm text-gray-600 leading-relaxed">
                  Untuk MVP, skema database ini dirancang sangat fit dan ramping untuk diimplementasikan baik di relational database (seperti <strong>PostgreSQL/SQLite</strong>) maupun NoSQL Document database (seperti <strong>Google Cloud Firestore / Firebase</strong>).
                </p>
              </div>
              <div className="relative">
                <button
                  onClick={() => copyToClipboard(dbSchemaCode, "db-code")}
                  className="absolute right-3 top-3 p-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-lg shadow-2xs transition cursor-pointer"
                  title="Salin Skema"
                >
                  {copiedSection === "db-code" ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
                <pre className="text-xs font-mono bg-gray-950 text-gray-100 p-4 rounded-xl overflow-x-auto leading-relaxed max-h-96">
                  {dbSchemaCode}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 2: REMINDER LOGIC */}
        <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-2xs">
          <button
            onClick={() => setExpandedSection(expandedSection === "reminder" ? null : "reminder")}
            className="w-full text-left bg-gray-50 hover:bg-gray-100/50 p-4 flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm md:text-base">2. Logika Sistem Pengingat & Reminder</h3>
                <p className="text-xs text-gray-500">Algoritma otomatisasi jadwal imunisasi H-7, H-1, dan Hari-H lahir anak.</p>
              </div>
            </div>
            {expandedSection === "reminder" ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>

          {expandedSection === "reminder" && (
            <div className="p-4 md:p-6 bg-white border-t border-gray-100">
              <div className="mb-4 text-sm text-gray-600 leading-relaxed">
                <p className="mb-2">
                  Sistem pengingat didasarkan pada <strong>Tanggal Lahir Anak</strong>. Agar performa pengingat hemat daya dan optimal, hindari menghitung jadwal secara <i>live</i> setiap waktu. Jadwal mati di-generate 1x saat profil anak disimpan, lalu dipicu menggunakan scheduler / cron job harian.
                </p>
                <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg text-amber-800 text-xs mt-2 leading-relaxed">
                  <strong>✨ Pro Tip Lokalisasi Indonesia:</strong> Sebagian besar Ibu di Indonesia menggunakan <strong>WhatsApp</strong> secara aktif daripada email atau push notification aplikasi yang sering dimatikan. Integrasikan dengan WA Gateaway API (seperti Fonnte, Wablas, atau Twilio) untuk keberhasilan respons hingga 98%.
                </div>
              </div>
              <div className="relative">
                <button
                  onClick={() => copyToClipboard(notificationLogicCode, "notif-code")}
                  className="absolute right-3 top-3 p-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-lg shadow-2xs transition cursor-pointer"
                  title="Salin Logika"
                >
                  {copiedSection === "notif-code" ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
                <pre className="text-xs font-mono bg-gray-950 text-gray-100 p-4 rounded-xl overflow-x-auto leading-relaxed max-h-96">
                  {notificationLogicCode}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 3: RECOMMENDATIONS NO-CODE TOOLS */}
        <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-2xs">
          <button
            onClick={() => setExpandedSection(expandedSection === "nocode" ? null : "nocode")}
            className="w-full text-left bg-gray-50 hover:bg-gray-100/50 p-4 flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                <LayoutGrid className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm md:text-base">3. Rekomendasi No-Code Platform (Peluncuran Cepat)</h3>
                <p className="text-xs text-gray-500">Pilihan teknologi terbaik untuk pemula membangun MVP tanpa menulis kode rumit.</p>
              </div>
            </div>
            {expandedSection === "nocode" ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>

          {expandedSection === "nocode" && (
            <div className="p-4 md:p-6 bg-white border-t border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-emerald-50 bg-emerald-50/20 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-md uppercase">Paling Direkomendasikan</span>
                    <h4 className="font-bold text-gray-900 text-base">Glide Apps</h4>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    <strong>Sangat cocok untuk pemula mutlak!</strong> Anda bisa membuat aplikasi berdasar Google Sheets atau Glide Table.
                  </p>
                  <ul className="text-xs text-gray-500 mt-2 space-y-1.5 list-disc pl-4">
                    <li>Database otomatis terintegrasi dari Excel / Google Sheets</li>
                    <li>UI yang sangat rapi dan ramah sentuhan (mobile-friendly) secara instan</li>
                    <li>Sistem login sudah siap pakai</li>
                    <li>Mudah mengintegrasikan webhook notifikasi</li>
                  </ul>
                </div>

                <div className="border border-indigo-50 bg-indigo-50/20 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold text-indigo-700 bg-indigo-100/80 px-2.5 py-1 rounded-md uppercase">Jika Ingin Custom Tinggi</span>
                    <h4 className="font-bold text-gray-900 text-base">FlutterFlow</h4>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    <strong>Cocok jika Anda ingin mengunggah ke Google Play Store!</strong> Menghasilkan aplikasi native berkemampuan tinggi.
                  </p>
                  <ul className="text-xs text-gray-500 mt-2 space-y-1.5 list-disc pl-4">
                    <li>Visual UI builder dengan drag & drop pixel-perfect</li>
                    <li>Terintegrasi luar biasa dengan Firebase (Auth, Database, Cloud Functions)</li>
                    <li>Mendukung ekspor source code Flutter (Dart)</li>
                    <li>Sangat kaya fitur kustomisasi animasi</li>
                  </ul>
                </div>

                <div className="border border-amber-50 bg-amber-50/20 p-4 rounded-2xl">
                  <div className="mb-2">
                    <span className="text-xs font-bold text-amber-700 bg-amber-100/80 px-2.5 py-1 rounded-md uppercase">Alternatif</span>
                    <h4 className="font-bold text-gray-900 text-base mt-1">Adalo</h4>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Platform no-code visual yang sangat intuitif dengan database relational bawaan. Bisa langsung publish ke Android & iOS dengan mudah, meskipun terbatas pada penanganan logika kompleks.
                  </p>
                </div>

                <div className="border border-purple-50 bg-purple-50/20 p-4 rounded-2xl">
                  <div className="mb-2">
                    <span className="text-xs font-bold text-purple-700 bg-purple-100/80 px-2.5 py-1 rounded-md uppercase">Lengkap untuk Web-Native</span>
                    <h4 className="font-bold text-gray-900 text-base mt-1">Bubble.io</h4>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Rajanya no-code untuk aplikasi web fungsional yang kompleks. Memiliki mesin logika / workflow super kuat, namun kurva pembelajarannya sedikit lebih curam dibanding Glide.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 4: USER FLOW */}
        <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-2xs">
          <button
            onClick={() => setExpandedSection(expandedSection === "userflow" ? null : "userflow")}
            className="w-full text-left bg-gray-50 hover:bg-gray-100/50 p-4 flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm md:text-base">4. Alur Pengguna (Mom-Friendly User Flow)</h3>
                <p className="text-xs text-gray-500">Alur navigasi paling ringkas agar Ibu muda tidak kewalahan saat pertama membuka.</p>
              </div>
            </div>
            {expandedSection === "userflow" ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>

          {expandedSection === "userflow" && (
            <div className="p-4 md:p-6 bg-white border-t border-gray-100">
              <div className="space-y-4">
                <p className="text-sm text-gray-600 leading-relaxed">
                  Prinsip utama desain bagi ibu muda: <strong>No Friction, Warm Experience.</strong> Hindari form pendaftaran panjang di awal. Biarkan mereka langsung mengisi data anak, baru kemudian berikan value instan berupa jadwal dinamis.
                </p>

                <div className="relative pl-6 border-l-2 border-rose-500 space-y-4 text-xs md:text-sm">
                  {/* STEP 1 */}
                  <div className="relative">
                    <span className="absolute -left-[31px] top-1 w-4 h-4 bg-rose-500 text-white rounded-full flex items-center justify-center font-bold text-[9px]">1</span>
                    <h5 className="font-bold text-gray-950">Tahap Onboarding Cepat (First-time user)</h5>
                    <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">
                      Ibu membuka aplikasi → Ditampilkan ilustrasi bersahabat → Cukup masukkan 3 info utama anak: <strong>Nama Panggilan</strong>, <strong>Tanggal Lahir</strong>, dan <strong>Jenis Kelamin</strong>.
                    </p>
                  </div>
                  {/* STEP 2 */}
                  <div className="relative">
                    <span className="absolute -left-[31px] top-1 w-4 h-4 bg-rose-500 text-white rounded-full flex items-center justify-center font-bold text-[9px]">2</span>
                    <h5 className="font-bold text-gray-950">Value Instan (Homepage / Dashboard Utama)</h5>
                    <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">
                      Layar utama langsung menyajikan usia anak saat ini (misal: "Hari ini adik Bumi berusia 5 bulan 12 hari") dan <strong>1 Vaksin Terdekat yang Harus Dipersiapkan</strong> agar Ibu langsung tahu prioritas tindakan.
                    </p>
                  </div>
                  {/* STEP 3 */}
                  <div className="relative">
                    <span className="absolute -left-[31px] top-1 w-4 h-4 bg-rose-500 text-white rounded-full flex items-center justify-center font-bold text-[9px]">3</span>
                    <h5 className="font-bold text-gray-950">Eksplorasi Modul Utama (Tab Navigasi Sederhana - Maks 3 Tab)</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-2">
                      <div className="p-2.5 rounded-xl bg-rose-50/50 border border-rose-100/20 text-xs">
                        <span className="font-semibold text-rose-700 block">💉 Imunisasi</span>
                        Daftar timeline BCG/DPT/MR, checklist centang hijau, petunjuk ringkas manfaat setiap vaksin.
                      </div>
                      <div className="p-2.5 rounded-xl bg-blue-50/50 border border-blue-100/20 text-xs">
                        <span className="font-semibold text-blue-700 block font-sans">📈 Pertumbuhan (BB/TB)</span>
                        Kolom input angka BB (kg) dan TB (cm) bulanan. Tombol analisis cepat memberikan status kurva Kemenkes/WHO.
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-100/20 text-xs">
                        <span className="font-semibold text-emerald-700 block">🌟 Milestone</span>
                        Kumpulan list kemampuan sesuai klaster usia terkini anak untuk dicentang mandiri sewaktu bermain bersama anak.
                      </div>
                    </div>
                  </div>
                  {/* STEP 4 */}
                  <div className="relative">
                    <span className="absolute -left-[31px] top-1 w-4 h-4 bg-rose-500 text-white rounded-full flex items-center justify-center font-bold text-[9px]">4</span>
                    <h5 className="font-bold text-gray-950">Sistem Pengingat (Background Active Service)</h5>
                    <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">
                      Sewaktu-waktu H-7 dan H-1 dari jadwal vaksinasi, Ibu menerima pesan WhatsApp santun dengan nama panggilannya, memastikan tingkat kehadiran imunisasi dasar anak tetap 100%.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
