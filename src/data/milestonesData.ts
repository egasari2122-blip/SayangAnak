import { MilestoneItem } from "../types";

export const DEFAULT_MILESTONES: Omit<MilestoneItem, "completed">[] = [
  // 0-3 Bulan
  {
    id: "m0_1",
    ageCategory: "0-3 Bulan",
    ageMonthsMin: 0,
    ageMonthsMax: 3,
    category: "Motorik Kasar",
    description: "Mengangkat kepala tegak ketika ditengkurapkan diatas kasur.",
    example: "Saat bayi ditengkurapkan, ia dapat mengangkat kepalanya beberapa detik secara mandiri."
  },
  {
    id: "m0_2",
    ageCategory: "0-3 Bulan",
    ageMonthsMin: 0,
    ageMonthsMax: 3,
    category: "Motorik Halus",
    description: "Melihat dan mengikuti gerakan benda atau wajah orang di dekatnya.",
    example: "Ketika Ibu menggerakkan mainan berwarna cerah dari kiri ke kanan dekat matanya, matanya mengikuti gerakan."
  },
  {
    id: "m0_3",
    ageCategory: "0-3 Bulan",
    ageMonthsMin: 0,
    ageMonthsMax: 3,
    category: "Bahasa & Bicara",
    description: "Bereaksi terhadap suara keras dan mengeluarkan suara bergumam kecil.",
    example: "Bayi terkejut atau menoleh saat mendengar suara pintu tertutup keras, dan mengeluarkan suara 'cooing' ('ooo', 'aaa') saat senang."
  },
  {
    id: "m0_4",
    ageCategory: "0-3 Bulan",
    ageMonthsMin: 0,
    ageMonthsMax: 3,
    category: "Sosial & Kemandirian",
    description: "Menatap mata orang tua dan tersenyum responsif.",
    example: "Tersenyum ketika Ibu mengajaknya bercanda atau menyanyikan lagu pelan."
  },

  // 3-6 Bulan
  {
    id: "m3_1",
    ageCategory: "3-6 Bulan",
    ageMonthsMin: 3,
    ageMonthsMax: 6,
    category: "Motorik Kasar",
    description: "Tengkurap dan berbalik secara mandiri dari telentang.",
    example: "Anak berputar membalikkan tubuhnya dari tiduran telentang menjadi tengkurap sendiri."
  },
  {
    id: "m3_2",
    ageCategory: "3-6 Bulan",
    ageMonthsMin: 3,
    ageMonthsMax: 6,
    category: "Motorik Halus",
    description: "Meraih mainan didekatnya dan memegang dengan kedua tangannya.",
    example: "Meraih kerincingan yang diletakkan di dekat genggaman tangannya dan membawanya ke mulut."
  },
  {
    id: "m3_3",
    ageCategory: "3-6 Bulan",
    ageMonthsMin: 3,
    ageMonthsMax: 6,
    category: "Bahasa & Bicara",
    description: "Tertawa keras dan melengking gembira.",
    example: "Tertawa geli hingga mengeluarkan suara terbahak saat diajak bermain cilukba."
  },
  {
    id: "m3_4",
    ageCategory: "3-6 Bulan",
    ageMonthsMin: 3,
    ageMonthsMax: 6,
    category: "Sosial & Kemandirian",
    description: "Memperhatikan wajah baru dan senang bermain dengan ayah ibunya.",
    example: "Merentangkan tangan minta digendong ketika melihat Ibu mendekat."
  },

  // 6-9 Bulan
  {
    id: "m6_1",
    ageCategory: "6-9 Bulan",
    ageMonthsMin: 6,
    ageMonthsMax: 9,
    category: "Motorik Kasar",
    description: "Duduk sendiri tanpa perlu disangga bantal.",
    example: "Anak dapat duduk tegak di lantai berdurasi beberapa menit tanpa ditopang tangan Ibu."
  },
  {
    id: "m6_2",
    ageCategory: "6-9 Bulan",
    ageMonthsMin: 6,
    ageMonthsMax: 9,
    category: "Motorik Halus",
    description: "Memindahkan mainan dari tangan kiri ke tangan kanan.",
    example: "Memegang balok kayu dengan tangan kanan, lalu memindahkannya ke tangan kiri untuk mengambil balok lain."
  },
  {
    id: "m6_3",
    ageCategory: "6-9 Bulan",
    ageMonthsMin: 6,
    ageMonthsMax: 9,
    category: "Bahasa & Bicara",
    description: "Mulai mengoceh suara suku kata ganda (babbling).",
    example: "Mengucapkan repetisi ocehan seperti 'ba-ba-ba', 'ma-ma-ma', 'da-da-da' tanpa makna spesifik."
  },
  {
    id: "m6_4",
    ageCategory: "6-9 Bulan",
    ageMonthsMin: 6,
    ageMonthsMax: 9,
    category: "Sosial & Kemandirian",
    description: "Takut terhadap orang asing yang belum dikenal.",
    example: "Menangis atau menyembunyikan wajah di dada Ibu ketika digendong oleh kerabat yang jarang bertemu."
  },

  // 9-12 Bulan
  {
    id: "m9_1",
    ageCategory: "9-12 Bulan",
    ageMonthsMin: 9,
    ageMonthsMax: 12,
    category: "Motorik Kasar",
    description: "Berdiri sendiri sebentar atau merambat memegang perabot rumah.",
    example: "Berdiri berpegangan pada sofa, menggeser kaki perlahan menyusuri sofa (rambatan)."
  },
  {
    id: "m9_2",
    ageCategory: "9-12 Bulan",
    ageMonthsMin: 9,
    ageMonthsMax: 12,
    category: "Motorik Halus",
    description: "Memegang benda kecil menggunakan ibu jari dan jari telunjuk (penjepit).",
    example: "Memungut serpihan remah makanan lembut dari meja dengan ujung kedua jemari dengan presisi."
  },
  {
    id: "m9_3",
    ageCategory: "9-12 Bulan",
    ageMonthsMin: 9,
    ageMonthsMax: 12,
    category: "Bahasa & Bicara",
    description: "Mengucapkan 1-2 kata bermakna dasar.",
    example: "Menunjuk ayah sambil berkata 'pa-pa' atau menunjuk botol berkata 'mumu/num'."
  },
  {
    id: "m9_4",
    ageCategory: "9-12 Bulan",
    ageMonthsMin: 9,
    ageMonthsMax: 12,
    category: "Sosial & Kemandirian",
    description: "Mengerti perintah sederhana dan membalas lambaian (dadah).",
    example: "Saat Ibu melambaikan tangan sambil berkata 'Dadah Adik', ia ikut menirukan melambaikan tangannya."
  },

  // 12-18 Bulan
  {
    id: "m12_1",
    ageCategory: "12-18 Bulan",
    ageMonthsMin: 12,
    ageMonthsMax: 18,
    category: "Motorik Kasar",
    description: "Berjalan sendiri tanpa jatuh beberapa langkah panjang.",
    example: "Berjalan lancar menyeberangi ruangan tanpa bantuan pegangan tangan."
  },
  {
    id: "m12_2",
    ageCategory: "12-18 Bulan",
    ageMonthsMin: 12,
    ageMonthsMax: 18,
    category: "Motorik Halus",
    description: "Menumpuk 2 hingga 3 buah mainan balok ke atas.",
    example: "Mendirikan bangunan kecil dari balok kayu mainannya tanpa roboh."
  },
  {
    id: "m12_3",
    ageCategory: "12-18 Bulan",
    ageMonthsMin: 12,
    ageMonthsMax: 18,
    category: "Bahasa & Bicara",
    description: "Menunjuk bagian tubuh yang tepat saat ditanyakan Ibu.",
    example: "Saat Ibu bertanya 'Hidung Adik di mana?', anak menunjuk hidungnya sendiri dengan telunjuk."
  },
  {
    id: "m12_4",
    ageCategory: "12-18 Bulan",
    ageMonthsMin: 12,
    ageMonthsMax: 18,
    category: "Sosial & Kemandirian",
    description: "Minum sendiri dari gelas minumannya dengan sedikit tumpah.",
    example: "Memegang 'sippy cup' atau gelas plastik kecil dan meminum airnya dengan mandiri."
  },

  // 18-24 Bulan
  {
    id: "m18_1",
    ageCategory: "18-24 Bulan",
    ageMonthsMin: 18,
    ageMonthsMax: 24,
    category: "Motorik Kasar",
    description: "Berlari kecil dengan mantap dan bisa menendang bola.",
    example: "Mengejar bola mainannya di lantai tanpa terjatuh dan mampu mengayunkan kaki menendang bola tersebut."
  },
  {
    id: "m18_2",
    ageCategory: "18-24 Bulan",
    ageMonthsMin: 18,
    ageMonthsMax: 24,
    category: "Motorik Halus",
    description: "Membalikkan halaman buku satu persatu dan mencoret-coret kertas.",
    example: "Mencoret-coret spidol di atas kertas gambar kosong, meniru coretan garis lurus."
  },
  {
    id: "m18_3",
    ageCategory: "18-24 Bulan",
    ageMonthsMin: 18,
    ageMonthsMax: 24,
    category: "Bahasa & Bicara",
    description: "Merangkai kalimat sederhana berisi minimal 2 kata.",
    example: "Bisa berkata kombinasi subjek+verb/objek, contoh: 'mau susu', 'mama mam', atau 'naik mobil'."
  },
  {
    id: "m18_4",
    ageCategory: "18-24 Bulan",
    ageMonthsMin: 18,
    ageMonthsMax: 24,
    category: "Sosial & Kemandirian",
    description: "Menggunakan sendok makan secara mandiri dan meniru pekerjaan rumah tangga.",
    example: "Menyuap nasi tim ke mulutnya dengan sendok kecil secara independen walau sebagian masih berceceran."
  }
];
