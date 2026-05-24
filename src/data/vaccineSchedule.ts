import { ImmunizationRecord } from "../types";

export const DEFAULT_VACCINES: Omit<ImmunizationRecord, "id" | "status">[] = [
  {
    name: "Hepatitis B (HB-0)",
    ageMonths: 0,
    type: "wajib",
    notes: "Diberikan dalam waktu kurang dari 24 jam setelah bayi lahir. Mencegah penularan Hepatitis B dari ibu ke bayi.",
    diseasePrevented: "Hepatitis B (Kerusakan Hati)"
  },
  {
    name: "BCG",
    ageMonths: 1,
    type: "wajib",
    notes: "Mencegah tuberkulosis (TBC) berat seperti meningitis TBC dan miler TBC.",
    diseasePrevented: "Tuberkulosis (TBC)"
  },
  {
    name: "Polio 1 / OPV 1",
    ageMonths: 1,
    type: "wajib",
    notes: "Pemberian vaksin polio tetes pertama untuk kekebalan usus terhadap virus polio liar.",
    diseasePrevented: "Polio (Kelumpuhan Anak)"
  },
  {
    name: "DPT-HB-Hib 1",
    ageMonths: 2,
    type: "wajib",
    notes: "Pemberian vaksin kombinasi (Pentavalen) pertama untuk mencegah 5 penyakit sekaligus.",
    diseasePrevented: "Difteri, Pertusis (Batuk Rejan), Tetanus, Hepatitis B, Meningitis & Pneumonia disebabkan Hib"
  },
  {
    name: "Polio 2 / OPV 2",
    ageMonths: 2,
    type: "wajib",
    notes: "Suntikan/tetesan polio dosis kedua bersamaan dengan vaksin DPT pertama.",
    diseasePrevented: "Polio (Kelumpuhan Anak)"
  },
  {
    name: "PCV 1",
    ageMonths: 2,
    type: "wajib",
    notes: "Melindungi dari infeksi bakteri pneumokokus penyebab pneumonia, meningitis, dan sepsis.",
    diseasePrevented: "Pneumonia (Paru-Paru Basah) & Meningitis"
  },
  {
    name: "Rotavirus 1",
    ageMonths: 2,
    type: "opsional",
    notes: "Melindungi bayi dari penyakit diare akut akibat infeksi Rotavirus.",
    diseasePrevented: "Diare Parah akibat Rotavirus"
  },
  {
    name: "DPT-HB-Hib 2",
    ageMonths: 3,
    type: "wajib",
    notes: "Pemberian vaksin kombinasi Pentavalen dosis kedua untuk melanjutkan proteksi.",
    diseasePrevented: "Difteri, Pertusis, Tetanus, Hepatitis B, Hib"
  },
  {
    name: "Polio 3 / OPV 3",
    ageMonths: 3,
    type: "wajib",
    notes: "Polio tetes ketiga bersamaan dengan DPT dosis kedua.",
    diseasePrevented: "Polio (Kelumpuhan Anak)"
  },
  {
    name: "Rotavirus 2",
    ageMonths: 3,
    type: "opsional",
    notes: "Dosis kedua vaksin rotavirus tetes. Penting untuk mematuhi usia sebelum 6 bulan.",
    diseasePrevented: "Diare Parah akibat Rotavirus"
  },
  {
    name: "DPT-HB-Hib 3",
    ageMonths: 4,
    type: "wajib",
    notes: "Dosis ketiga atau terakhir seri imunisasi dasar DPT-HB-Hib.",
    diseasePrevented: "Difteri, Pertusis, Tetanus, Hepatitis B, Hib"
  },
  {
    name: "Polio 4 / OPV 4",
    ageMonths: 4,
    type: "wajib",
    notes: "Imunisasi dasar polio tetes dosis keempat.",
    diseasePrevented: "Polio (Kelumpuhan Anak)"
  },
  {
    name: "IPV 1 (Polio Suntik)",
    ageMonths: 4,
    type: "wajib",
    notes: "Imunisasi polio kombinasi tipe suntik (IPV) untuk melengkapi proteksi polio tetes.",
    diseasePrevented: "Polio (Kelumpuhan Anak)"
  },
  {
    name: "PCV 2",
    ageMonths: 4,
    type: "wajib",
    notes: "Dosis kedua imunisasi PCV rutin untuk bayi.",
    diseasePrevented: "Pneumonia & Meningitis Pneumokokus"
  },
  {
    name: "Rotavirus 3",
    ageMonths: 4,
    type: "opsional",
    notes: "Dosis ketiga hanya jika menggunakan jenis vaksin Pentavalen RV5.",
    diseasePrevented: "Diare Parah akibat Rotavirus"
  },
  {
    name: "Influenza 1",
    ageMonths: 6,
    type: "opsional",
    notes: "Vaksin influenza dapat diberikan mulai usia 6 bulan, diulang setiap tahun.",
    diseasePrevented: "Influenza Berat & Komplikasi Radang Paru"
  },
  {
    name: "MR 1 (Campak & Rubella)",
    ageMonths: 9,
    type: "wajib",
    notes: "Sangat penting untuk mencegah campak berbahaya dan sindrom kongenital rubella.",
    diseasePrevented: "Campak (Morbili) & Rubella (Campak Jerman)"
  },
  {
    name: "Japanese Encephalitis (JE)",
    ageMonths: 10,
    type: "opsional",
    notes: "Dianjurkan untuk daerah endemis (seperti Bali, Kalbar, dll). Melindungi dari radang otak akibat virus JE.",
    diseasePrevented: "Radang Otak (Ensefalitis)"
  },
  {
    name: "PCV 3 (Booster)",
    ageMonths: 12,
    type: "wajib",
    notes: "Dosis penguat (booster) setelah seri dasar usia 2 dan 4 bulan.",
    diseasePrevented: "Pneumonia & Radang Otak Bakteri"
  },
  {
    name: "Varisela",
    ageMonths: 12,
    type: "opsional",
    notes: "Mencegah penyakit cacar air berat pada anak usia di atas 1 tahun.",
    diseasePrevented: "Cacar Air (Varicella)"
  },
  {
    name: "MMR (Measles, Mumps, Rubella)",
    ageMonths: 15,
    type: "opsional",
    notes: "Diberikan pada usia 15 bulan apabila belum mendapatkan vaksin MR pada usia 12 bulan.",
    diseasePrevented: "Gondongan, Campak, Rubella"
  },
  {
    name: "Hepatitis A 1",
    ageMonths: 12,
    type: "opsional",
    notes: "Diberikan mulai usia 1 tahun sebanyak 2 dosis dengan interval 6 s.d. 12 bulan.",
    diseasePrevented: "Hepatitis A (Infeksi Hati Akut)"
  },
  {
    name: "DPT-HB-Hib Booster (Dosis 4)",
    ageMonths: 18,
    type: "wajib",
    notes: "Booster imunisasi lanjutan untuk memperpanjang daya tahan kekebalan tubuh.",
    diseasePrevented: "Difteri, Pertusis, Tetanus, Hepatitis B, Hib"
  },
  {
    name: "MR 2 (Booster)",
    ageMonths: 18,
    type: "wajib",
    notes: "Booster Campak Rubella lanjutan untuk memastikan kekebalan jangka panjang.",
    diseasePrevented: "Campak & Rubella"
  }
];
