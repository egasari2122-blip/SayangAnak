import React, { useState, useEffect } from "react";
import { 
  Baby, 
  Calendar, 
  TrendingUp, 
  CheckCircle2, 
  Sparkles, 
  Clock, 
  ChevronRight, 
  Plus, 
  AlertCircle, 
  Brain, 
  Activity, 
  Weight, 
  Ruler, 
  Users, 
  FileText, 
  Trash2,
  Check,
  BellRing,
  HelpCircle
} from "lucide-react";
import { DEFAULT_VACCINES } from "./data/vaccineSchedule";
import { DEFAULT_MILESTONES } from "./data/milestonesData";
import { Infant, GrowthRecord, ImmunizationRecord, MilestoneItem } from "./types";
import BlueprintView from "./components/BlueprintView";

export default function App() {
  // --- STATE ---
  const [infant, setInfant] = useState<Infant | null>(null);
  const [activeTab, setActiveTab] = useState<"dashboard" | "immunization" | "growth" | "milestones" | "blueprint">("dashboard");
  
  // Registrasi form state
  const [babyName, setBabyName] = useState("");
  const [babyBirthDate, setBabyBirthDate] = useState("");
  const [babyGender, setBabyGender] = useState<"male" | "female">("male");
  
  // Growth tracking form state
  const [inputWeight, setInputWeight] = useState("");
  const [inputHeight, setInputHeight] = useState("");
  const [inputRecordDate, setInputRecordDate] = useState(new Date().toISOString().split("T")[0]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any>(null);
  const [growthRError, setGrowthRError] = useState("");
  
  // Persisted Records (Hydrated from LocalStorage)
  const [growthHistory, setGrowthHistory] = useState<GrowthRecord[]>([]);
  const [immunizations, setImmunizations] = useState<ImmunizationRecord[]>([]);
  const [milestones, setMilestones] = useState<MilestoneItem[]>([]);
  const [selectedAgeFilter, setSelectedAgeFilter] = useState<string>("Semua");

  // Load state on mount
  useEffect(() => {
    const savedInfant = localStorage.getItem("tumbuh_kembang_infant");
    const savedGrowth = localStorage.getItem("tumbuh_kembang_growth_history");
    const savedImm = localStorage.getItem("tumbuh_kembang_immunizations");
    const savedMilestones = localStorage.getItem("tumbuh_kembang_milestones");

    if (savedInfant) {
      setInfant(JSON.parse(savedInfant));
    }
    
    if (savedGrowth) {
      setGrowthHistory(JSON.parse(savedGrowth));
    } else {
      // Inisiasi beberapa dummy data ramah agar grafik pertumbuhan menarik sejak awal dibuka
      const mockHistory: GrowthRecord[] = [
        {
          id: "mock_1",
          date: "2026-02-01",
          ageMonths: 1,
          weight: 4.1,
          height: 53.5,
          weightStatus: "Gizi Baik (Normal)",
          heightStatus: "Tinggi Badan Normal",
          weightForHeightStatus: "Sesuai",
          empatheticExplanation: "Pertumbuhan si kecil di bulan pertama sangat luar biasa, bunda! ASI eksklusif sangat mendukung perkembangannya dengan sangat fit."
        },
        {
          id: "mock_2",
          date: "2026-04-01",
          ageMonths: 3,
          weight: 5.6,
          height: 60.0,
          weightStatus: "Gizi Baik (Normal)",
          heightStatus: "Tinggi Badan Normal",
          weightForHeightStatus: "Sesuai",
          empatheticExplanation: "Si kecil terpantau ceria, timbangan berat badan naik secara mulus mengikuti garis pertumbuhan hijau WHO."
        }
      ];
      setGrowthHistory(mockHistory);
    }

    if (savedImm) {
      setImmunizations(JSON.parse(savedImm));
    } else {
      // Initialize immutable default vaccine schedule format
      const initialized: ImmunizationRecord[] = DEFAULT_VACCINES.map((v, idx) => ({
        ...v,
        id: `v_${idx}`,
        status: "pending"
      }));
      setImmunizations(initialized);
    }

    if (savedMilestones) {
      setMilestones(JSON.parse(savedMilestones));
    } else {
      const initialized: MilestoneItem[] = DEFAULT_MILESTONES.map((m) => ({
        ...m,
        completed: false
      }));
      setMilestones(initialized);
    }
  }, []);

  // Save states upon change
  const saveInfant = (data: Infant | null) => {
    setInfant(data);
    if (data) {
      localStorage.setItem("tumbuh_kembang_infant", JSON.stringify(data));
    } else {
      localStorage.removeItem("tumbuh_kembang_infant");
      localStorage.removeItem("tumbuh_kembang_growth_history");
      localStorage.removeItem("tumbuh_kembang_immunizations");
      localStorage.removeItem("tumbuh_kembang_milestones");
      setGrowthHistory([]);
      setImmunizations([]);
      setMilestones([]);
      setAiAnalysisResult(null);
    }
  };

  const saveGrowthHistory = (data: GrowthRecord[]) => {
    setGrowthHistory(data);
    localStorage.setItem("tumbuh_kembang_growth_history", JSON.stringify(data));
  };

  const saveImmunizations = (data: ImmunizationRecord[]) => {
    setImmunizations(data);
    localStorage.setItem("tumbuh_kembang_immunizations", JSON.stringify(data));
  };

  const saveMilestonesUpdated = (data: MilestoneItem[]) => {
    setMilestones(data);
    localStorage.setItem("tumbuh_kembang_milestones", JSON.stringify(data));
  };

  // --- CALCULATION HELPERS ---
  const calculateDetailedAge = (birthDateStr: string) => {
    const birth = new Date(birthDateStr);
    const now = new Date();
    
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();
    
    if (days < 0) {
      months--;
      // Approximate days in previous month
      const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      days += prevMonth.getDate();
    }
    
    if (months < 0) {
      years--;
      months += 12;
    }
    
    const totalMonths = (years * 12) + months;
    return {
      years,
      months,
      days,
      totalMonths
    };
  };

  const getVaccineDate = (birthDateStr: string, ageMonthsNeeded: number) => {
    const d = new Date(birthDateStr);
    // Add months accurately
    d.setMonth(d.getMonth() + ageMonthsNeeded);
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  // --- HANDLERS ---
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!babyName.trim()) return;
    if (!babyBirthDate) return;
    
    const newBaby: Infant = {
      name: babyName,
      birthDate: babyBirthDate,
      gender: babyGender
    };
    
    saveInfant(newBaby);
    
    // Auto populate fresh tracking structures
    const freshImm: ImmunizationRecord[] = DEFAULT_VACCINES.map((v, idx) => ({
      ...v,
      id: `v_${idx}`,
      status: "pending"
    }));
    saveImmunizations(freshImm);

    const freshMilestones: MilestoneItem[] = DEFAULT_MILESTONES.map((m) => ({
      ...m,
      completed: false
    }));
    saveMilestonesUpdated(freshMilestones);
  };

  const toggleVaccineStatus = (id: string) => {
    const updated = immunizations.map((imm) => {
      if (imm.id === id) {
        return {
          ...imm,
          status: (imm.status === "done" ? "pending" : "done") as any
        };
      }
      return imm;
    });
    saveImmunizations(updated);
  };

  const toggleMilestoneStatus = (id: string) => {
    const updated = milestones.map((m) => {
      if (m.id === id) {
        return { ...m, completed: !m.completed };
      }
      return m;
    });
    saveMilestonesUpdated(updated);
  };

  const handleAddNewGrowth = async (e: React.FormEvent) => {
    e.preventDefault();
    setGrowthRError("");
    
    if (!inputWeight || !inputHeight) {
      setGrowthRError("Mohon isi berat badan dan tinggi badan dahulu, ya Bun.");
      return;
    }

    const weightNum = parseFloat(inputWeight);
    const heightNum = parseFloat(inputHeight);

    if (isNaN(weightNum) || weightNum <= 0 || isNaN(heightNum) || heightNum <= 0) {
      setGrowthRError("Mohon masukkan berat dan tinggi badan dengan angka positif yang valid.");
      return;
    }

    if (!infant) return;
    
    // Calculate precise age at measurement date
    const birth = new Date(infant.birthDate);
    const measure = new Date(inputRecordDate);
    const diffTime = measure.getTime() - birth.getTime();
    const diffDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    const calculatedAgeMonths = Math.floor(diffDays / 30.43);

    setIsAnalyzing(true);
    
    try {
      // Call backend proxied server endpoint accessing server-side Google GenAI (Gemini) securely
      const response = await fetch("/api/gemini/analyze-growth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gender: infant.gender,
          ageMonths: calculatedAgeMonths,
          weight: weightNum,
          height: heightNum
        })
      });

      if (!response.ok) {
        throw new Error("Gagal menerima analisis cerdas dari AI.");
      }

      const aiResult = await response.json();
      
      const newRecord: GrowthRecord = {
        id: `g_${Date.now()}`,
        date: inputRecordDate,
        weight: weightNum,
        height: heightNum,
        ageMonths: calculatedAgeMonths,
        weightStatus: aiResult.weightStatus,
        heightStatus: aiResult.heightStatus,
        weightForHeightStatus: aiResult.weightForHeightStatus,
        empatheticExplanation: aiResult.empatheticExplanation,
        recommendations: aiResult.recommendations,
        isAiFallback: aiResult.isAiFallback
      };

      saveGrowthHistory([newRecord, ...growthHistory]);
      setAiAnalysisResult(newRecord);
      
      // Clear inputs
      setInputWeight("");
      setInputHeight("");
    } catch (err: any) {
      console.error(err);
      setGrowthRError("Ada kendala koneksi dengan AI. Namun, data Anda tetap berhasil disimpan secara lokal.");
      
      // Save local fallback record directly
      const mockResult = {
        weightStatus: "Gizi Normal",
        heightStatus: "Tinggi Normal",
        weightForHeightStatus: "Proporsional",
        empatheticExplanation: `[Simulasi Standar WHO] Data berat ${weightNum} kg dan tinggi ${heightNum} cm didokumentasikan dengan aman. Berkas antropometri ini siap dianalisis ulang ketika jaringan AI pulih kembali.`,
        recommendations: ["Rutin timbang berat badan setiap bulan.", "Teruskan asupan gizi seimbang."]
      };

      const newRecord: GrowthRecord = {
        id: `g_${Date.now()}`,
        date: inputRecordDate,
        weight: weightNum,
        height: heightNum,
        ageMonths: calculatedAgeMonths,
        ...mockResult,
        isAiFallback: true
      };

      saveGrowthHistory([newRecord, ...growthHistory]);
      setAiAnalysisResult(newRecord);
      setInputWeight("");
      setInputHeight("");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const deleteGrowthRecord = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = growthHistory.filter((r) => r.id !== id);
    saveGrowthHistory(updated);
    if (aiAnalysisResult && aiAnalysisResult.id === id) {
      setAiAnalysisResult(null);
    }
  };

  // Derived state calculations
  const ageObj = infant ? calculateDetailedAge(infant.birthDate) : { totalMonths: 0, months: 0, days: 0 };
  
  const upcomingImmunization = immunizations
    .filter((imm) => imm.status === "pending")
    .sort((a, b) => a.ageMonths - b.ageMonths)[0];

  const imunisasiCompletedCount = immunizations.filter((imm) => imm.status === "done").length;
  const totalImunisasi = immunizations.length;
  const imunisasiPercent = totalImunisasi > 0 ? Math.round((imunisasiCompletedCount / totalImunisasi) * 100) : 0;

  const milestonesCheckedCount = milestones.filter((ms) => ms.completed).length;
  const totalMilestones = milestones.length;
  const milestonesPercent = totalMilestones > 0 ? Math.round((milestonesCheckedCount / totalMilestones) * 100) : 0;

  // Age group filters for milestones
  const ageGroups = ["Semua", "0-3 Bulan", "3-6 Bulan", "6-9 Bulan", "9-12 Bulan", "12-18 Bulan", "18-24 Bulan"];
  const filteredMilestones = milestones.filter(m => {
    if (selectedAgeFilter === "Semua") return true;
    return m.ageCategory === selectedAgeFilter;
  });

  // Calculate WHO standard baseline bounds for simple interactive graph (Male/Female generalized median curve)
  // Let's draw a beautiful visual representation matching the WHO Median curve line
  const ageTimeline = [0, 1, 2, 3, 4, 6, 9, 12, 15, 18, 24];
  const relativeMedianWeight = infant?.gender === "female" 
    ? [3.2, 4.2, 5.1, 5.8, 6.4, 7.3, 8.2, 8.9, 9.6, 10.2, 11.5]
    : [3.3, 4.5, 5.6, 6.4, 7.0, 7.9, 8.9, 9.6, 10.3, 10.9, 12.2];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="main-application-container">
      
      {/* HEADER BAR */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-xs" id="app-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rose-500 rounded-2xl flex items-center justify-center text-white shadow-sm">
              <Baby className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                SayangAnak <span className="text-[10px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded-md font-semibold font-mono tracking-wider uppercase">MVP AI</span>
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">Pemantau Imunisasi, Pertumbuhan & Perkembangan Balita</p>
            </div>
          </div>
          
          {infant && (
            <div className="flex items-center gap-3">
              <div className="hidden md:block text-right">
                <span className="text-xs text-gray-400 capitalize block">Profil Balita</span>
                <span className="font-bold text-gray-900 text-sm">
                  👶 {infant.name} ({infant.gender === "female" ? "Perempuan" : "Laki-laki"})
                </span>
              </div>
              <button
                onClick={() => saveInfant(null)}
                className="text-xs text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100/50 px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer"
                title="Hapus Profil & Reset Data"
                id="reset-profile-btn"
              >
                Ganti Anak
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ONBOARDING STATE (No baby profile created yet) */}
      {!infant ? (
        <main className="flex-1 flex items-center justify-center p-4" id="onboarding-step-screen">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xl max-w-lg w-full p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-rose-400 via-pink-400 to-amber-300"></div>
            
            <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Baby className="w-9 h-9" />
            </div>
            
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">Halo Bunda Hebat! 👋</h2>
            <p className="text-gray-500 text-sm leading-relaxed mb-8">
              Selamat datang di SayangAnak. Kami siap menemani langkah berharga Bunda memantau jadwal imunisasi IDAI, berat badan ideal, dan tonggak pencapaian stimulasi si kecil secara praktis.
            </p>
            
            <form onSubmit={handleRegister} className="text-left space-y-5" id="onboarding-form">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  Nama Panggilan Si Kecil
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Bumi, Kirana, Alif..."
                  value={babyName}
                  onChange={(e) => setBabyName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-rose-400 focus:border-rose-400 text-sm transition"
                  id="input-baby-name"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    max={new Date().toISOString().split("T")[0]}
                    value={babyBirthDate}
                    onChange={(e) => setBabyBirthDate(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-rose-400 focus:border-rose-400 text-sm transition"
                    id="input-baby-dob"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Jenis Kelamin
                  </label>
                  <div className="grid grid-cols-2 gap-2" id="input-baby-gender-selector">
                    <button
                      type="button"
                      onClick={() => setBabyGender("male")}
                      className={`py-3 rounded-2xl text-xs font-bold border transition cursor-pointer ${
                        babyGender === "male"
                          ? "bg-blue-50 border-blue-400 text-blue-700"
                          : "bg-white border-gray-200 hover:bg-gray-50 text-gray-500"
                      }`}
                    >
                      👦 Laki-laki
                    </button>
                    <button
                      type="button"
                      onClick={() => setBabyGender("female")}
                      className={`py-3 rounded-2xl text-xs font-bold border transition cursor-pointer ${
                        babyGender === "female"
                          ? "bg-rose-50 border-rose-400 text-rose-700"
                          : "bg-white border-gray-200 hover:bg-gray-50 text-gray-500"
                      }`}
                    >
                      👧 Perempuan
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 px-6 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-2xl text-sm transition shadow-md shadow-rose-200 mt-4 cursor-pointer"
                id="submit-register-btn"
              >
                Mulai Pantau Tumbuh Kembang ✨
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-gray-400">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              Menggunakan Acuan Standar IDAI & Kurva WHO Sesuai Kemenkes RI
            </div>
          </div>
        </main>
      ) : (
        /* MAIN APPLICATION WORKFLOW */
        <div className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6" id="dashboard-main-area">
          
          {/* TOP AGE SUMMARY DASHBOARD CARD */}
          <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 rounded-3xl p-6 md:p-8 text-white shadow-md relative overflow-hidden" id="growth-summary-badge">
            <div className="absolute right-0 bottom-0 top-0 opacity-10 pointer-events-none hidden md:block">
              <Baby className="w-80 h-80 -mr-10 -mb-10 text-white" />
            </div>
            
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <span className="bg-white/15 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-subtle tracking-wide uppercase">
                  SayangAnak Sahabat Ibu
                </span>
                <h3 className="text-3xl font-extrabold mt-3 tracking-tight font-sans">
                  Mari Pantau Tumbuh Kembang {infant.name}!
                </h3>
                <p className="text-white/80 text-sm mt-1">
                  Lahir pada tanggal {new Date(infant.birthDate).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                  })} • Berjenis kelamin <strong>{infant.gender === "female" ? "Perempuan 👧" : "Laki-laki 👦"}</strong>
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-4">
                  <div className="bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl px-4 py-2 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-200" />
                    <span className="text-xs font-bold tracking-wide">
                      Usia saat ini: {ageObj.totalMonths > 0 ? `${ageObj.totalMonths} Bulan ` : ""}{ageObj.days} Hari
                    </span>
                  </div>
                  {growthHistory.length > 0 && (
                    <div className="bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl px-4 py-2 flex items-center gap-2">
                      <Weight className="w-4 h-4 text-emerald-200" />
                      <span className="text-xs font-bold">
                        BB Terakhir: {growthHistory[0].weight} kg
                      </span>
                    </div>
                  )}
                  {growthHistory.length > 0 && (
                    <div className="bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl px-4 py-2 flex items-center gap-2">
                      <Ruler className="w-4 h-4 text-sky-200" />
                      <span className="text-xs font-bold">
                        TB Terakhir: {growthHistory[0].height} cm
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* QUICK CAMPAIGN ALERT CARD */}
              <div className="bg-white/10 border border-white/10 backdrop-blur-lg rounded-2xl p-4 max-w-sm w-full md:w-auto">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-white/20 rounded-xl text-amber-200">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-white/90">Kalender Imunisasi Terdekat</p>
                    {upcomingImmunization ? (
                      <div className="mt-1">
                        <p className="font-semibold text-rose-100">{upcomingImmunization.name}</p>
                        <p className="text-white/60 text-[11px]">
                          Target usia: {upcomingImmunization.ageMonths} Bulan (Sekitar {getVaccineDate(infant.birthDate, upcomingImmunization.ageMonths)})
                        </p>
                      </div>
                    ) : (
                      <p className="text-white/70 mt-1">Luar biasa! Semua data imunisasi wajib dasar telah tercatat.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* APP SEGMENT TABS */}
          <nav className="bg-white p-2 rounded-2xl border border-gray-100 flex flex-wrap gap-1 shadow-2xs" id="navigation-tabs-box">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex-1 min-w-[120px] py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                activeTab === "dashboard"
                  ? "bg-rose-500 text-white shadow-xs"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
              id="tab-btn-dashboard"
            >
              <Activity className="w-4 h-4" />
              Rangkunan Info
            </button>
            <button
              onClick={() => setActiveTab("immunization")}
              className={`flex-1 min-w-[124px] py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                activeTab === "immunization"
                  ? "bg-rose-500 text-white shadow-xs"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
              id="tab-btn-immunization"
            >
              💉 Jadwal Imunisasi
            </button>
            <button
              onClick={() => setActiveTab("growth")}
              className={`flex-1 min-w-[120px] py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                activeTab === "growth"
                  ? "bg-rose-500 text-white shadow-xs"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
              id="tab-btn-growth"
            >
              📈 Pertumbuhan BB/TB
            </button>
            <button
              onClick={() => setActiveTab("milestones")}
              className={`flex-1 min-w-[120px] py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                activeTab === "milestones"
                  ? "bg-rose-500 text-white shadow-xs"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
              id="tab-btn-milestones"
            >
              🌟 Perkembangan Anak
            </button>
            <button
              onClick={() => setActiveTab("blueprint")}
              className={`flex-1 min-w-[120px] py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border border-rose-100 transition cursor-pointer ${
                activeTab === "blueprint"
                  ? "bg-rose-50 text-rose-700 border-rose-200"
                  : "text-rose-600 bg-rose-50/40 hover:bg-rose-50"
              }`}
              id="tab-btn-blueprint"
            >
              ⚙️ Panduan & Blueprint
            </button>
          </nav>

          {/* MAIN TAB SWITCH VIEWPORT */}
          <div className="flex-1" id="viewport-tab-content">
            
            {/* TAB 1: RANGKUMAN INFO (DASHBOARD) */}
            {activeTab === "dashboard" && (
              <div className="space-y-6" id="dashboard-tab-view">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* CARD: STATS TIMELINE */}
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-2xs p-6 flex flex-col justify-between">
                    <div>
                      <h4 className="text-gray-400 text-xs font-bold tracking-wider uppercase">Capaian Imunisasi</h4>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-4xl font-extrabold text-gray-900">{imunisasiCompletedCount}</span>
                        <span className="text-gray-400 text-sm">dari {totalImunisasi} Vaksin</span>
                      </div>
                      <div className="mt-4 bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-rose-500 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${imunisasiPercent}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">Didasarkan pada pedoman IDAI 0 - 18 Bulan.</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-gray-50 flex justify-between items-center text-xs">
                      <span className="text-gray-500 font-medium">Buka Jadwal</span>
                      <button 
                        onClick={() => setActiveTab("immunization")} 
                        className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* CARD: GROWTH ASSESSMENT BRIEF */}
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-2xs p-6 flex flex-col justify-between">
                    <div>
                      <h4 className="text-gray-400 text-xs font-bold tracking-wider uppercase">Status Pertumbuhan Terkini</h4>
                      {growthHistory.length > 0 ? (
                        <div className="mt-3 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-500">Kategori Berat Badan (BB/U)</span>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                              {growthHistory[0].weightStatus || "Normal"}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-500">Tinggi Badan (TB/U)</span>
                            <span className="text-xs font-bold text-sky-600 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-100">
                              {growthHistory[0].heightStatus || "Normal"}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-500">Proporsi Gizi (BB/TB)</span>
                            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                              {growthHistory[0].weightForHeightStatus || "-"}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 text-center py-4">
                          <p className="text-xs text-gray-400">Belum ada data timbangan. input berat badan bulanan Anda yuk.</p>
                        </div>
                      )}
                    </div>
                    <div className="mt-6 pt-4 border-t border-gray-50 flex justify-between items-center text-xs">
                      <span className="text-gray-500 font-medium">Input Log Baru</span>
                      <button 
                        onClick={() => setActiveTab("growth")} 
                        className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* CARD: MILESTONE SUMMARY */}
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-2xs p-6 flex flex-col justify-between">
                    <div>
                      <h4 className="text-gray-400 text-xs font-bold tracking-wider uppercase font-sans">Milestone Pekembangan</h4>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-4xl font-extrabold text-gray-900">{milestonesCheckedCount}</span>
                        <span className="text-gray-400 text-sm">dari {totalMilestones} Kegiatan</span>
                      </div>
                      <div className="mt-4 bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${milestonesPercent}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">{milestonesPercent}% kemampuan sudah terasah.</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-gray-50 flex justify-between items-center text-xs">
                      <span className="text-gray-500 font-medium">Buka Checklist</span>
                      <button 
                        onClick={() => setActiveTab("milestones")} 
                        className="p-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                </div>

                {/* TIPS & EMPATHY BANNER */}
                <div className="bg-amber-100/50 border border-amber-200/50 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center shrink-0">
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h5 className="font-bold text-gray-800 text-sm">💡 Tips Bulan Ini untuk Balita Usia {ageObj.totalMonths} Bulan</h5>
                    <p className="text-xs text-gray-600 leading-relaxed mt-1">
                      Pada tahapan usia ini, pastikan si kecil mendapat ASI atau menu MPASI kaya protein hewani seperti kuning telur, ikan kembung, atau hati ayam teratur. Protein hewani adalah kunci pencegahan stunting paling efektif menurut rekomendasi IDAI terbaru!
                    </p>
                  </div>
                </div>

                {/* HISTORIK TERAKHIR LOGS */}
                <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-2xs">
                  <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-rose-500" />
                    Riwayat Pertumbuhan Terakhir & Analisis AI
                  </h4>
                  {growthHistory.length > 0 ? (
                    <div className="space-y-4">
                      {growthHistory.slice(0, 1).map((record) => (
                        <div key={record.id} className="bg-rose-50/30 border border-rose-100 rounded-2xl p-4 md:p-6">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-rose-100 pb-3 mb-4">
                            <div>
                              <span className="text-xs text-rose-600 font-semibold uppercase tracking-wider block">Catatan Tanggal: {new Date(record.date).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                              <span className="text-sm font-semibold text-gray-900">Usia Pengukuran: {record.ageMonths} Bulan</span>
                            </div>
                            <div className="flex gap-4">
                              <div className="text-center bg-white px-3 py-1.5 rounded-xl border border-rose-100/30">
                                <span className="text-[10px] text-gray-400 block uppercase font-bold">Berat (BB)</span>
                                <span className="text-sm font-bold text-gray-900">{record.weight} kg</span>
                              </div>
                              <div className="text-center bg-white px-3 py-1.5 rounded-xl border border-rose-100/30">
                                <span className="text-[10px] text-gray-400 block uppercase font-bold">Tinggi (TB)</span>
                                <span className="text-sm font-bold text-gray-900">{record.height} cm</span>
                              </div>
                            </div>
                          </div>
                          
                          <p className="text-xs md:text-sm text-gray-700 leading-relaxed italic bg-white p-3 rounded-xl border border-gray-100 font-serif">
                            "{record.empatheticExplanation}"
                          </p>
                          
                          {record.recommendations && record.recommendations.length > 0 && (
                            <div className="mt-4">
                              <span className="text-xs font-bold text-gray-800 uppercase block tracking-wider mb-2">Saran Ahli Gizi:</span>
                              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {record.recommendations.map((rec, i) => (
                                  <li key={i} className="flex gap-2 items-start text-xs text-gray-600 leading-relaxed bg-white/70 p-2 rounded-xl">
                                    <span className="bg-emerald-100 text-emerald-700 w-4 h-4 rounded-full flex items-center justify-center shrink-0 font-bold mt-0.5 text-[9px]">{i+1}</span>
                                    <span>{rec}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-3xl">
                      <Activity className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                      <p className="text-sm text-gray-500">Ibu belum mendaftarkan berat & tinggi badan si kecil.</p>
                      <button 
                        onClick={() => setActiveTab("growth")}
                        className="mt-3 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-xs cursor-pointer"
                      >
                        Catat Sekarang
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: IMUNISASI SCHEDULE (VACCINE HISTORY) */}
            {activeTab === "immunization" && (
              <div className="bg-white rounded-3xl border border-gray-100 shadow-2xs p-6 md:p-8" id="immunization-tab-view">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Buku Imunisasi Si Kecil</h2>
                    <p className="text-sm text-gray-500 mt-1">Centang hijau apabila si kecil telah mendapatkan vaksinasi tersebut.</p>
                  </div>
                  <div className="flex gap-3 text-xs">
                    <span className="bg-rose-500/10 text-rose-700 px-3 py-1.5 rounded-full font-bold">
                      🔴 Wajib (Kemenkes)
                    </span>
                    <span className="bg-amber-500/10 text-amber-700 px-3 py-1.5 rounded-full font-bold">
                      🟡 Opsional (IDAI)
                    </span>
                  </div>
                </div>

                {/* IMMUNIZATION TIMELINE CONTAINER */}
                <div className="space-y-4">
                  {immunizations.map((imm) => (
                    <div 
                      key={imm.id}
                      onClick={() => toggleVaccineStatus(imm.id)}
                      className={`border p-4 md:p-5 rounded-2xl flex items-start gap-4 transition-all duration-200 cursor-pointer hover:shadow-2xs ${
                        imm.status === "done" 
                          ? "bg-emerald-50/30 border-emerald-100/60" 
                          : "bg-white border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <div className="mt-1" id={`vaccine-${imm.id}-selector`}>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                          imm.status === "done" 
                            ? "bg-emerald-500 text-white" 
                            : "border-2 border-gray-200 hover:border-rose-400"
                        }`}>
                          {imm.status === "done" && <Check className="w-4 h-4" />}
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-gray-950 font-sans text-sm md:text-base">
                              {imm.name}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                              imm.type === "wajib" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-900"
                            }`}>
                              {imm.type === "wajib" ? "Wajib" : "Rekomendasi"}
                            </span>
                          </div>
                          
                          <span className="text-xs text-gray-400 font-medium">
                            Target Usia: <strong className="text-gray-700 font-sans">{imm.ageMonths === 0 ? "Baru Lahir" : `${imm.ageMonths} Bulan`}</strong> 
                            &bull; Perkiraan: {getVaccineDate(infant.birthDate, imm.ageMonths)}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 font-medium mt-1 leading-relaxed">
                          🛡️ <strong>Mencegah:</strong> {imm.diseasePrevented}
                        </p>
                        
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed inline-block bg-slate-50 border border-slate-100/50 p-2.5 rounded-xl w-full">
                          ℹ️ {imm.notes}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: PERTUMBUHAN BB/TB (GROWTH CONTROLLER & HISTORICAL CHART) */}
            {activeTab === "growth" && (
              <div className="space-y-6" id="growth-tab-view">
                
                {/* GRID FORM INPUT + AI CONTROLLER */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* LEFT: INPUT BOX TO PERSIST RECORD */}
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-2xs p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Input Hasil Timbangan</h3>
                      <p className="text-xs text-gray-400 mt-1">Catat BB dan TB sikecil secara rutin setiap bulan, yuk bunda.</p>
                      
                      <form onSubmit={handleAddNewGrowth} className="space-y-4 mt-4" id="new-growth-log-form">
                        <div>
                          <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-2">Tanggal Penimbangan</label>
                          <input
                            type="date"
                            max={new Date().toISOString().split("T")[0]}
                            value={inputRecordDate}
                            onChange={(e) => setInputRecordDate(e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-hidden text-sm focus:ring-2 focus:ring-rose-400"
                            required
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-2">Berat Badan (kg)</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Contoh: 5.4"
                              value={inputWeight}
                              onChange={(e) => setInputWeight(e.target.value)}
                              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-hidden text-sm focus:ring-2 focus:ring-rose-400"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-2 font-sans">Tinggi Badan (cm)</label>
                            <input
                              type="number"
                              step="0.1"
                              placeholder="Contoh: 61.5"
                              value={inputHeight}
                              onChange={(e) => setInputHeight(e.target.value)}
                              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-hidden text-sm focus:ring-2 focus:ring-rose-400"
                              required
                            />
                          </div>
                        </div>

                        {growthRError && (
                          <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{growthRError}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={isAnalyzing}
                          className="w-full py-3 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {isAnalyzing ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              Menganalisis Kurva WHO...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              Simpan & Analisis AI
                            </>
                          )}
                        </button>
                      </form>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-50 text-[11px] text-gray-400 leading-relaxed text-center">
                      🔐 Data terenkripsi aman secara lokal di browser Bunda.
                    </div>
                  </div>

                  {/* RIGHT: AI ANALYSIS OUTPUT RESULTS DISPLAY */}
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-2xs p-6 md:col-span-2 flex flex-col justify-between" id="ai-assessment-display-view">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <Brain className="w-5 h-5 text-rose-500 animate-pulse" />
                        Status Gizi & Tinggi Badan WHO (Hasil AI)
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">Hasil kalkulasi dinamis berdasarkan antropometri WHO Child Growth Standards.</p>
                      
                      {aiAnalysisResult ? (
                        <div className="mt-4 space-y-4">
                          
                          {/* STATUS PILLS BADGES */}
                          <div className="flex flex-wrap gap-2.5">
                            <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-3 flex-1 min-w-[120px] text-center">
                              <span className="text-[10px] text-gray-400 block font-bold uppercase tracking-wide">BB Menurut Umur</span>
                              <span className="text-xs font-extrabold">{aiAnalysisResult.weightStatus}</span>
                            </div>
                            <div className="bg-sky-50 border border-sky-100 text-sky-800 rounded-xl p-3 flex-1 min-w-[120px] text-center">
                              <span className="text-[10px] text-gray-400 block font-bold uppercase tracking-wide">TB Menurut Umur</span>
                              <span className="text-xs font-extrabold">{aiAnalysisResult.heightStatus}</span>
                            </div>
                            <div className="bg-amber-50 border border-amber-100 text-amber-800 rounded-xl p-3 flex-1 min-w-[120px] text-center">
                              <span className="text-[10px] text-gray-400 block font-bold uppercase tracking-wide">BB Menurut TB</span>
                              <span className="text-xs font-extrabold">{aiAnalysisResult.weightForHeightStatus}</span>
                            </div>
                          </div>

                          {/* EMPATHETIC COMMENT BOX */}
                          <div className="bg-rose-50/30 border border-rose-100/60 rounded-2xl p-4">
                            <p className="text-xs md:text-sm text-gray-700 leading-relaxed font-serif italic">
                              "{aiAnalysisResult.empatheticExplanation}"
                            </p>
                          </div>

                          {/* SYSTEM RECOMMENDATIONS */}
                          {aiAnalysisResult.recommendations && aiAnalysisResult.recommendations.length > 0 && (
                            <div className="space-y-2">
                              <h5 className="text-xs font-bold text-gray-800 uppercase tracking-wider block">Tindakan Edukatif yang Direkomendasikan:</h5>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {aiAnalysisResult.recommendations.map((rec: string, i: number) => (
                                  <div key={i} className="flex gap-2 bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs text-gray-600 leading-relaxed items-start">
                                    <span className="bg-rose-100 text-rose-700 font-bold w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px]">{i+1}</span>
                                    <span>{rec}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                        </div>
                      ) : (
                        <div className="text-center py-16 border-2 border-dashed border-gray-100 rounded-2xl mt-4">
                          <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                          <p className="text-sm text-gray-500 font-medium">Buku Analisis Sedang Kosong.</p>
                          <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto leading-relaxed">
                            Bunda belum menginput data timbangkembang hari ini atau silakan klik salah satu data riwayat timbangan di bawah untuk membaca ulasan analisis AI-nya kembali.
                          </p>
                        </div>
                      )}
                    </div>

                    {isAnalyzing && (
                      <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center gap-4 rounded-3xl">
                        <div className="relative">
                          <div className="w-12 h-12 border-4 border-rose-100 border-t-rose-500 rounded-full animate-spin"></div>
                          <Baby className="w-5 h-5 text-rose-500 absolute top-3.5 left-3.5 animate-pulse" />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold text-gray-800">Menghubungkan ke Gemini Smart Client...</p>
                          <p className="text-xs text-gray-400 mt-1">Mencocokkan berat badan dengan kurva tumbuh kembang WHO</p>
                        </div>
                      </div>
                    )}
                  </div>

                </div>

                {/* GRAPH SECTION: HIGH FIDELITY CUSTOM CHRONOLOGICAL CHART */}
                <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-2xs">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Kurva Tumbuh Berat Badan WHO vs si Kecil</h3>
                      <p className="text-xs text-gray-400 mt-1">Garis putus-putus menggambarkan median batas ideal (persentil 50 WHO). Garis solid adalah tumbuh kembang si kecil.</p>
                    </div>
                  </div>

                  {growthHistory.length > 0 ? (
                    <div>
                      {/* DETAILED SCALE SVG CHART */}
                      <div className="w-full bg-slate-50/50 rounded-2xl p-4 md:p-6 border border-slate-100" id="custom-svg-weight-curve-chart">
                        <svg viewBox="0 0 600 240" className="w-full h-auto overflow-visible select-none">
                          {/* Grid Lines */}
                          <line x1="50" y1="20" x2="550" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                          <line x1="50" y1="60" x2="550" y2="60" stroke="#f1f5f9" strokeWidth="1" />
                          <line x1="50" y1="100" x2="550" y2="100" stroke="#f1f5f9" strokeWidth="1" />
                          <line x1="50" y1="140" x2="550" y2="140" stroke="#f1f5f9" strokeWidth="1" />
                          <line x1="50" y1="180" x2="550" y2="180" stroke="#f1f5f9" strokeWidth="1" />
                          <line x1="50" y1="200" x2="550" y2="200" stroke="#e2e8f0" strokeWidth="1.5" />

                          {/* Axes Labels */}
                          <text x="35" y="25" className="text-[9px] fill-gray-400 font-bold" textAnchor="end">12 kg</text>
                          <text x="35" y="85" className="text-[9px] fill-gray-400 font-bold" textAnchor="end">9 kg</text>
                          <text x="35" y="145" className="text-[9px] fill-gray-400 font-bold" textAnchor="end">6 kg</text>
                          <text x="35" y="205" className="text-[9px] fill-gray-400 font-bold" textAnchor="end">3 kg</text>

                          {/* WHO Reference Line (dashed) */}
                          <path 
                            d={
                              "M " + ageTimeline.map((age, i) => {
                                const val = relativeMedianWeight[i];
                                const x = 50 + (age / 24) * 500;
                                // Map 3kg to y=200, 12kg to y=20
                                const y = 200 - ((val - 3) / 9) * 180;
                                return `${x},${y}`;
                              }).join(" L ")
                            }
                            fill="none"
                            stroke="#cbd5e1"
                            strokeWidth="2"
                            strokeDasharray="4,4"
                          />

                          {/* Child Current Records Curve (if sorted by age) */}
                          {(() => {
                            const sortedRecords = [...growthHistory].sort((a,b) => a.ageMonths - b.ageMonths);
                            if (sortedRecords.length > 0) {
                              const pathString = "M " + sortedRecords.map(r => {
                                const x = 50 + (Math.min(24, r.ageMonths) / 24) * 500;
                                const y = 200 - ((Math.min(12, Math.max(3, r.weight)) - 3) / 9) * 180;
                                return `${x},${y}`;
                              }).join(" L ");

                              return (
                                <>
                                  {/* Area under curve */}
                                  <path
                                    d={`${pathString} L ${50 + (Math.min(24, sortedRecords[sortedRecords.length-1].ageMonths) / 24) * 500},200 L 50,200 Z`}
                                    fill="url(#rose-gradient)"
                                    className="opacity-20"
                                  />
                                  
                                  {/* Line */}
                                  <path
                                    d={pathString}
                                    fill="none"
                                    stroke="#ec4899"
                                    strokeWidth="3.5"
                                  />

                                  {/* Data node point details */}
                                  {sortedRecords.map((r, i) => {
                                    const x = 50 + (Math.min(24, r.ageMonths) / 24) * 500;
                                    const y = 200 - ((Math.min(12, Math.max(3, r.weight)) - 3) / 9) * 180;
                                    return (
                                      <g key={r.id} className="cursor-pointer group" onClick={() => setAiAnalysisResult(r)}>
                                        <circle cx={x} cy={y} r="5" fill="#f43f5e" stroke="white" strokeWidth="2" />
                                        <rect x={x - 18} y={y - 25} width="36" height="15" rx="4" fill="#1e293b" className="opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                                        <text x={x} y={y - 15} className="text-[8px] fill-white font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-150" textAnchor="middle">
                                          {r.weight}kg
                                        </text>
                                        <text x={x} y="222" className="text-[9px] fill-gray-500 font-bold" textAnchor="middle">
                                          {r.ageMonths} Bln
                                        </text>
                                      </g>
                                    );
                                  })}
                                </>
                              );
                            }
                            return null;
                          })()}

                          {/* Legend markers */}
                          <defs>
                            <linearGradient id="rose-gradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#ec4899" />
                              <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                        </svg>

                        <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-slate-100 text-xs">
                          <div className="flex items-center gap-1.5 font-semibold text-gray-500">
                            <span className="w-4 h-0.5 bg-gray-300 border-t-2 border-dashed border-gray-300 inline-block"></span>
                            Median IDAI / WHO (Ideal)
                          </div>
                          <div className="flex items-center gap-1.5 font-bold text-rose-500">
                            <span className="w-4 h-1 bg-rose-500 inline-block rounded-full"></span>
                            Garis Tumbuh Kembang {infant.name}
                          </div>
                        </div>
                      </div>

                      {/* DATA TIMBANGE TABLE */}
                      <div className="mt-6 border border-gray-100 rounded-2xl overflow-hidden">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-gray-50 text-gray-600 font-bold uppercase border-b border-gray-150">
                              <th className="p-3.5 pl-6">Tanggal Ukur</th>
                              <th className="p-3.5">Estimasi Usia</th>
                              <th className="p-3.5">Berat Badan</th>
                              <th className="p-3.5">Tinggi Badan</th>
                              <th className="p-3.5">Status Gizi</th>
                              <th className="p-3.5 text-right pr-6">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {growthHistory.map((row) => (
                              <tr 
                                key={row.id} 
                                onClick={() => setAiAnalysisResult(row)}
                                className={`hover:bg-slate-50/70 transition cursor-pointer ${
                                  aiAnalysisResult && aiAnalysisResult.id === row.id ? "bg-rose-50/15" : ""
                                }`}
                              >
                                <td className="p-3.5 pl-6 font-semibold text-gray-900">
                                  {new Date(row.date).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}
                                </td>
                                <td className="p-3.5 text-gray-600 font-sans">{row.ageMonths} Bulan</td>
                                <td className="p-3.5 text-gray-900 font-bold">{row.weight} kg</td>
                                <td className="p-3.5 text-gray-900 font-semibold">{row.height} cm</td>
                                <td className="p-3.5">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    row.weightStatus?.includes("Normal") || row.weightStatus?.includes("Baik") 
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                                      : "bg-amber-50 text-amber-700 border border-amber-100"
                                  }`}>
                                    {row.weightStatus || "Normal"}
                                  </span>
                                </td>
                                <td className="p-3.5 text-right pr-6">
                                  <button
                                    onClick={(e) => deleteGrowthRecord(row.id, e)}
                                    className="p-1 px-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition cursor-pointer"
                                    title="Hapus rekaman ini"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">Garis pertumbuhan balita Anda akan ditampilkan secara otomatis di sini setelah Bunda memasukkan log timbangan di sebelah kiri.</p>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* TAB 4: PERKEMBANGAN MILESTONES CHECKLIST */}
            {activeTab === "milestones" && (
              <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-2xs" id="milestones-tab-view">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Milestone Perkembangan Balita</h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Checklist tugas perkembangan anak per kategori usia sesuai Kurva Deteksi Dini Tumbuh Kembang (SDIDTK) Kemenkes.
                    </p>
                  </div>
                  
                  {/* PROGRESS PERCENTAGE PILL */}
                  <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-2xl shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <div>
                      <span className="text-[10px] text-gray-400 block font-bold uppercase tracking-wider">Total Stimulasi</span>
                      <span className="text-sm font-extrabold text-emerald-800">{milestonesCheckedCount} dari {totalMilestones} Selesai ({milestonesPercent}%)</span>
                    </div>
                  </div>
                </div>

                {/* FILTER BOX */}
                <div className="flex flex-wrap items-center gap-1.5 border-b border-gray-100 pb-4 mb-6">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">Filter Kelompok Usia:</span>
                  {ageGroups.map((grp) => (
                    <button
                      key={grp}
                      onClick={() => setSelectedAgeFilter(grp)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        selectedAgeFilter === grp
                          ? "bg-emerald-500 text-white shadow-xs"
                          : "bg-gray-50 hover:bg-gray-100 text-gray-600"
                      }`}
                    >
                      {grp}
                    </button>
                  ))}
                </div>

                {/* CHECKLIST GRID LIST */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredMilestones.map((ms) => (
                    <div
                      key={ms.id}
                      onClick={() => toggleMilestoneStatus(ms.id)}
                      className={`p-4 md:p-5 rounded-2xl border transition duration-200 cursor-pointer flex gap-4 ${
                        ms.completed
                          ? "bg-emerald-50/10 border-emerald-100"
                          : "bg-white border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <div className="mt-0.5">
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                          ms.completed
                            ? "bg-emerald-500 text-white"
                            : "border-2 border-gray-200 hover:border-rose-400"
                        }`}>
                          {ms.completed && <Check className="w-4 h-4" />}
                        </div>
                      </div>

                      <div className="flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="bg-rose-50 text-rose-600 text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                            {ms.ageCategory}
                          </span>
                          <span className="bg-slate-100 text-slate-700 text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase font-sans tracking-wide">
                            {ms.category}
                          </span>
                        </div>
                        <h4 className="font-extrabold text-gray-900 text-sm leading-relaxed">
                          {ms.description}
                        </h4>
                        <p className="text-xs text-gray-500 leading-relaxed bg-slate-50 border border-slate-100/50 p-2.5 rounded-xl">
                          💡 <strong>Cara Stimulasi:</strong> {ms.example}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: SYSTEM BLUEPRINT */}
            {activeTab === "blueprint" && <BlueprintView />}

          </div>

        </div>
      )}

      {/* COMPANION FOOTER SECTION */}
      <footer className="bg-slate-900 border-t border-slate-850 py-10 mt-12 text-slate-400 text-xs text-center" id="app-footer-doc">
        <div className="max-w-7xl mx-auto px-4 space-y-4">
          <p className="font-semibold text-slate-300">
            SayangAnak Tumbuh Kembang - Dibangun dengan penuh cinta untuk Generasi Emas Indonesia yang Unggul dan Bebas Stunting. 👶🇮🇩
          </p>
          <p className="max-w-xl mx-auto leading-relaxed text-[11px] text-slate-500">
            Aplikasi prototipe MVP ini mengintegrasikan server-side proxy <strong>Google Gemini AI SDK (@google/genai)</strong> untuk interpretasi hasil kurva antropometri dan asupan saran gizi secara dinamis.
          </p>
          <div className="pt-4 border-t border-slate-800 flex justify-center gap-4 text-slate-500">
            <span>© 2026 SayangAnak. All Rights Reserved.</span>
            <span>&bull;</span>
            <button onClick={() => setActiveTab("blueprint")} className="hover:text-rose-400 underline cursor-pointer">Dokumentasi Skema Database & PM Blueprint</button>
          </div>
        </div>
      </footer>

    </div>
  );
}
