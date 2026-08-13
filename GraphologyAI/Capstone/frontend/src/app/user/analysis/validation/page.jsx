"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { analysisApi } from "@/api/analysis";
import { enneagramDetails } from "@/constants/enneagramDetails";
import { CheckCircle, Activity, Brain, MessageSquare, Menu, FileText, Target, User, Search, Smile, Compass, Navigation, Fingerprint, BadgeCheck, ArrowUpFromLine, ArrowRightLeft, PersonStanding, Accessibility, AlertCircle } from "lucide-react";
import LandingNavbar from "@/components/landing/LandingNavbar";
import LandingFooter from "@/components/landing/LandingFooter";

// ==============================================================================
// FLOW-1 [DEFINISI SOAL]: BANK DATA SOAL VALIDASI ENNEAGRAM
// ==============================================================================
// Setiap pertanyaan dikaitkan dengan kelompok Triad dan Tipe Enneagram tertentu.
// Ini digunakan untuk memetakan kepribadian pengguna berdasarkan kuesioner.
const questions = [
  // GUT TRIAD (Body / Instinctive) - Berhubungan dengan Tipe 1, 8, dan 9
  { id: 1, triad: "Gut", type: "Tipe 1", text: "Saya selalu memikirkan cara untuk melakukan sesuatu dengan lebih baik dari sebelumnya." },
  { id: 2, triad: "Gut", type: "Tipe 1", text: "Saya seorang perfeksionis yang selalu ingin segala sesuatu berjalan sempurna." },
  { id: 3, triad: "Gut", type: "Tipe 1", text: "Saya cenderung mengkritik orang yang tidak mau bertanggung jawab atas kehidupannya sendiri." },
  { id: 4, triad: "Gut", type: "Tipe 1", text: "Saya sering merasa perlu mengerjakan ulang pekerjaan orang lain agar hasilnya lebih baik." },
  { id: 5, triad: "Gut", type: "Tipe 8", text: "Secara alamiah, saya tampil sebagai pemimpin." },
  { id: 6, triad: "Gut", type: "Tipe 8", text: "Saya tidak menyukai orang yang kurang kompeten." },
  { id: 7, triad: "Gut", type: "Tipe 8", text: "Saya tidak suka diatur, dikendalikan, atau dibatasi oleh orang lain." },
  { id: 8, triad: "Gut", type: "Tipe 8", text: "Saya merasa memiliki tanggung jawab besar untuk melindungi orang-orang yang saya sayangi." },
  { id: 9, triad: "Gut", type: "Tipe 9", text: "Saya termasuk orang yang mudah menerima kondisi dan menyesuaikan diri." },
  { id: 10, triad: "Gut", type: "Tipe 9", text: "Ketika orang-orang di sekitar saya terlibat perdebatan, saya cenderung memilih menjauh." },
  { id: 11, triad: "Gut", type: "Tipe 9", text: "Saya cenderung mengikuti keinginan orang lain demi menjaga keharmonisan dan menghindari konflik." },
  { id: 12, triad: "Gut", type: "Tipe 9", text: "Saya sering merasa kesulitan mengungkapkan secara terbuka apa yang sebenarnya saya inginkan." },

  // HEART TRIAD (Heart / Feeling) - Berhubungan dengan Tipe 2, 3, dan 4
  { id: 13, triad: "Heart", type: "Tipe 2", text: "Hubungan saya dengan orang lain adalah hal yang paling utama dalam kehidupan saya." },
  { id: 14, triad: "Heart", type: "Tipe 2", text: "Saya merasa sulit untuk menolak permintaan orang lain." },
  { id: 15, triad: "Heart", type: "Tipe 2", text: "Saya merasa sangat puas ketika berhasil membantu orang lain mencapai tujuan mereka." },
  { id: 16, triad: "Heart", type: "Tipe 2", text: "Orang-orang di sekitar saya cenderung merasa nyaman menceritakan rahasia mereka kepada saya." },
  { id: 17, triad: "Heart", type: "Tipe 3", text: "Saya menempatkan pekerjaan sebagai prioritas." },
  { id: 18, triad: "Heart", type: "Tipe 3", text: "Saya selalu berusaha untuk bekerja secara efisien." },
  { id: 19, triad: "Heart", type: "Tipe 3", text: "Saya berinisiatif mengambil peran pemimpin ketika situasi membutuhkannya." },
  { id: 20, triad: "Heart", type: "Tipe 3", text: "Saya suka terlihat menonjol dari orang lain." },
  { id: 21, triad: "Heart", type: "Tipe 4", text: "Saya menikmati pahit getirnya kehidupan." },
  { id: 22, triad: "Heart", type: "Tipe 4", text: "Saya mengkhayal sedang jatuh cinta." },
  { id: 23, triad: "Heart", type: "Tipe 4", text: "Saya mudah tersentuh oleh cerita-cerita." },
  { id: 24, triad: "Heart", type: "Tipe 4", text: "Saya mudah terpesona oleh keindahan alam." },

  // HEAD TRIAD (Head / Thinking) - Berhubungan dengan Tipe 5, 6, dan 7
  { id: 25, triad: "Head", type: "Tipe 5", text: "Saya menghabiskan banyak waktu sendirian untuk menekuni hobi dan minat pribadi saya." },
  { id: 26, triad: "Head", type: "Tipe 5", text: "Saya sangat suka memahami cara kerja sesuatu secara mendalam dan mendetail." },
  { id: 27, triad: "Head", type: "Tipe 5", text: "Saya sering menghabiskan begitu banyak waktu merencanakan sesuatu sampai tidak memiliki cukup energi untuk melaksanakannya." },
  { id: 28, triad: "Head", type: "Tipe 5", text: "Saya sering merasa seperti orang luar saat berada di situasi sosial." },
  { id: 29, triad: "Head", type: "Tipe 6", text: "Saya cenderung meminta masukan atau pendapat orang lain terlebih dahulu sebelum mengambil keputusan." },
  { id: 30, triad: "Head", type: "Tipe 6", text: "Saya sangat setia kepada orang-orang yang sudah saya percayai." },
  { id: 31, triad: "Head", type: "Tipe 6", text: "Saya sering memikirkan kemungkinan skenario terburuk yang bisa terjadi." },
  { id: 32, triad: "Head", type: "Tipe 6", text: "Saya cenderung mempertanyakan otoritas, namun tetap membutuhkan bimbingan yang jelas." },
  { id: 33, triad: "Head", type: "Tipe 7", text: "Saya mampu berbicara dengan siapa saja tentang berbagai topik tanpa kehabisan bahan obrolan." },
  { id: 34, triad: "Head", type: "Tipe 7", text: "Cara pandang saya yang unik sering membantu menghibur dan membangkitkan semangat orang lain." },
  { id: 35, triad: "Head", type: "Tipe 7", text: "Saya selalu bersemangat mencari pengalaman dan petualangan baru." },
  { id: 36, triad: "Head", type: "Tipe 7", text: "Saya cenderung menghindari emosi negatif dengan cara menyibukkan diri." },
];

/**
 * FLOW-3 [PEMETAAN TRIAD]: Fungsi pembantu untuk memetakan nama Tipe Enneagram hasil deteksi AI
 * menjadi nama kelompok Triad kepribadian yang relevan (Gut / Heart / Head).
 * Alur:
 * 1. Mengambil nomor tipe dari string (misal "Tipe 5" -> 5).
 * 2. Tipe 2, 3, 4 masuk kelompok Heart Triad.
 * 3. Tipe 5, 6, 7 masuk kelompok Head Triad.
 * 4. Tipe 1, 8, 9 masuk kelompok Gut Triad.
 */
const getTriadFromEnneagram = (enneagramType) => {
  if (!enneagramType) return "Head";
  // Menghilangkan semua karakter non-angka untuk menyisakan nomor tipe (misal: "Tipe 5" -> 5)
  const number = Number(enneagramType.replace(/[^0-9]/g, ""));
  if (isNaN(number) || number === 0) return "Head";
  if ([2, 3, 4].includes(number)) return "Heart"; // Triad Perasaan (Feeling)
  if ([5, 6, 7].includes(number)) return "Head";  // Triad Pemikiran (Thinking)
  return "Gut";                                   // Triad Insting/Tubuh (Instinctive)
};

function ValidationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const analysisId = searchParams?.get("analysisId");

  // State untuk menyimpan tipe analisis (misal: "Tipe 5")
  const [analysisType, setAnalysisType] = useState("Tipe 5");
  // State untuk menyimpan kelompok Triad (misal: "Head", "Heart", "Gut")
  const [analysisTriad, setAnalysisTriad] = useState("Head");
  // State untuk menangani error pencarian data analisis
  const [analysisError, setAnalysisError] = useState("");
  // State array untuk menampung jawaban pengguna (skor 1-5) dari kuesioner
  const [answers, setAnswers] = useState(Array(12).fill(null));
  // State indeks pertanyaan kuesioner aktif
  const [index, setIndex] = useState(0);
  // State loading saat proses penyimpanan hasil kuis
  const [loading, setLoading] = useState(false);
  // State untuk menandai apakah validasi kuesioner selesai disimpan
  const [saved, setSaved] = useState(false);
  // State untuk menampung detail data analisis dari API backend
  const [analysisData, setAnalysisData] = useState(null);
  // State untuk menampung pesan error validasi input kuis
  const [error, setError] = useState("");

  // FLOW-4 [FILTER SOAL]: Memfilter soal kuis agar hanya menampilkan pertanyaan yang setriad dengan tipe prediksi AI.
  // Alur: Mengurangi jumlah soal dari 36 soal menjadi hanya 12 soal yang relevan dengan Triad hasil deteksi AI pengguna.
  const filteredQuestions = useMemo(() => {
    if (!analysisTriad) {
      return questions;
    }
    return questions.filter((question) => question.triad === analysisTriad);
  }, [analysisTriad]);

  // Menentukan pertanyaan kuis aktif saat ini
  const current = filteredQuestions[index] || questions[0];
  // Menghitung persentase progress pengisian kuis
  const progress = Math.round(((index + 1) / filteredQuestions.length) * 100);

  // FLOW-5 [PENGHITUNGAN SKOR TRIAD]: Menghitung akumulasi skor total per kategori Triad dari jawaban yang dipilih pengguna.
  // Alur: Setiap jawaban skor 1-5 akan dijumlahkan per kelompok Triad (Gut, Heart, Head).
  const triadScores = useMemo(() => {
    return filteredQuestions.reduce(
      (acc, q, idx) => {
        const score = Number(answers[idx]) || 0;
        acc[q.triad] += score;
        return acc;
      },
      { Gut: 0, Heart: 0, Head: 0 }
    );
  }, [answers, filteredQuestions]);

  // Menentukan kelompok Triad terkuat berdasarkan skor tertinggi untuk ditampilkan di UI.
  const strongestTriad = useMemo(() => {
    const entries = Object.entries(triadScores);
    const maxScore = Math.max(...entries.map(([_, score]) => score));
    return entries.filter(([_, score]) => score === maxScore).map(([triad]) => triad).join(" / ");
  }, [triadScores]);

  // FLOW-2 [LOAD DATA AWAL]: Hook efek samping untuk memuat detail analisis tulisan tangan ketika halaman validasi dibuka.
  // Alur:
  // 1. Mengambil `analysisId` dari parameter URL.
  // 2. Memanggil API backend untuk mendapatkan hasil prediksi grafologi (`predictedType`).
  // 3. Menghitung Triad prediksi awal menggunakan `getTriadFromEnneagram` dan menyimpannya di state `analysisTriad`.
  // 4. Inisialisasi array state `answers` dengan nilai null sebanyak jumlah pertanyaan terfilter.
  useEffect(() => {
    const testType = searchParams?.get("testType");
    
    // Jika halaman dibuka dalam mode testing tipe tertentu tanpa ID analisis
    if (testType) {
      const triad = getTriadFromEnneagram(testType);
      setAnalysisType(testType);
      setAnalysisTriad(triad);
      const baseQuestions = questions.filter((question) => question.triad === triad);
      setAnswers(Array(baseQuestions.length).fill(null));
      setIndex(0);
      return;
    }

    if (!analysisId) {
      setAnalysisError("Analysis ID tidak ditemukan. Silakan kembali ke halaman hasil untuk memulai validasi ulang.");
      return;
    }

    // Fungsi asinkronus untuk mengambil detail analisis dari API backend
    const fetchAnalysis = async () => {
      try {
        const analysis = await analysisApi.getDetail(analysisId);
        setAnalysisData(analysis);
        const ennType = analysis.predictedType || analysis.enneagramType || analysis.type || "Tipe 5";
        const triad = getTriadFromEnneagram(ennType);
        setAnalysisType(ennType);
        setAnalysisTriad(triad);

        const baseQuestions = questions.filter((question) => question.triad === triad);
        setAnswers(Array(baseQuestions.length).fill(null));
        setIndex(0);
      } catch (err) {
        setAnalysisError("Gagal memuat data analisis. Pastikan kamu membuka validasi dari halaman hasil.");
      }
    };

    fetchAnalysis();
  }, [analysisId, searchParams]);

  // Fungsi untuk menyimpan pilihan skor jawaban pengguna pada indeks soal tertentu
  const handleSelect = (score) => {
    const copy = [...answers];
    copy[index] = score;
    setAnswers(copy);
  };

  // Fungsi untuk melangkah ke pertanyaan berikutnya
  const next = () => {
    if (index < filteredQuestions.length - 1) setIndex(index + 1);
  };

  // Fungsi untuk kembali ke pertanyaan sebelumnya
  const prev = () => {
    if (index > 0) setIndex(index - 1);
  };

  // FLOW-6 [SUBMIT JAWABAN]: Fungsi penanganan saat pengguna menekan tombol "Selesai dan Simpan".
  // Alur:
  // 1. Validasi memastikan semua pertanyaan terjawab.
  // 2. Mengirimkan data `triadScores` (skor per Triad), `answers` (array semua jawaban), `enneagramType`, dan `analysisTriad` ke Backend API.
  // 3. Menyimpan hasil sukses ke DB dan mengubah status `saved` menjadi true untuk menampilkan hasil visualisasi final.
  const handleFinish = async () => {
    // Memastikan tidak ada soal yang terlewat tanpa dijawab
    if (answers.some((answer) => answer === null)) {
      setError("Silakan jawab semua pertanyaan sebelum menyelesaikan validasi.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // Mengirimkan hasil jawaban kuis dan skor triad ke database backend Express
      await analysisApi.saveValidationResult(analysisId, {
        triadScores,
        answers,
        enneagramType: analysisType,
        triad: analysisTriad,
      });
    } catch (err) {
      console.warn("Save skipped:", err?.message);
    } finally {
      setLoading(false);
      setSaved(true); // Mengubah status menjadi tersimpan untuk memicu tampilan hasil final
    }
  };

  if (saved) {
    const fallbackType = analysisType || "Tipe 5";
    const detail = enneagramDetails[fallbackType] || enneagramDetails["Tipe 5"];
    const accuracy = analysisData?.confidence || 98;

    const defaultFeaturesMap = {
      "Tipe 1": [
        { icon: Search, title: "Kerapian = Terstruktur", desc: "Kerapian yang konsisten dan baseline lurus menunjukkan kedisiplinan dan kebutuhan akan keteraturan." },
        { icon: ArrowUpFromLine, title: "Tekanan = Kuat & Konsisten", desc: "Tekanan yang kuat mencerminkan prinsip teguh dan komitmen tinggi terhadap standar kualitas." },
        { icon: ArrowRightLeft, title: "Spasi = Teratur & Proporsional", desc: "Spasi proporsional menandakan pemikiran yang terorganisir dan kejelasan visi." }
      ],
      "Tipe 2": [
        { icon: Search, title: "Bentuk Huruf = Membulat", desc: "Huruf yang membulat mencerminkan kehangatan, keramahan, dan empati yang tinggi." },
        { icon: ArrowUpFromLine, title: "Kemiringan = Ke Kanan", desc: "Kemiringan ke kanan menunjukkan orientasi kuat pada orang lain dan keinginan berinteraksi." },
        { icon: ArrowRightLeft, title: "Spasi Antar Kata = Dekat", desc: "Jarak dekat mencerminkan kebutuhan akan kedekatan emosional dan hubungan personal." }
      ],
      "Tipe 3": [
        { icon: Search, title: "Kecepatan = Dinamis", desc: "Kecepatan menulis yang cepat menunjukkan energi tinggi, ambisi, dan fokus pencapaian." },
        { icon: ArrowUpFromLine, title: "Huruf Tengah = Dominan", desc: "Zona tengah yang menonjol mencerminkan fokus pada masa kini dan kebutuhan tampil baik." },
        { icon: ArrowRightLeft, title: "Tekanan = Stabil & Kuat", desc: "Tekanan kuat memperlihatkan dorongan kompetitif dan tekad bulat untuk sukses." }
      ],
      "Tipe 4": [
        { icon: Search, title: "Gaya Tulisan = Sangat Khas", desc: "Gaya yang unik mencerminkan kebutuhan mendalam akan identitas diri yang autentik." },
        { icon: ArrowUpFromLine, title: "Variasi Huruf = Ekspresif", desc: "Variasi ukuran menunjukkan kekayaan dunia batin dan fluktuasi emosi yang mendalam." },
        { icon: ArrowRightLeft, title: "Tanda Tangan = Orisinil", desc: "Bentuk ekspresif menandakan keinginan tampil berbeda dan dihargai atas keunikannya." }
      ],
      "Tipe 5": [
        { icon: Search, title: "Huruf Kecil = Fokus Tajam", desc: "Tulisan kecil menunjukkan konsentrasi tinggi dan perhatian terhadap detail yang sangat spesifik." },
        { icon: ArrowUpFromLine, title: "Kemiringan Tegak = Logis", desc: "Garis vertikal yang stabil mencerminkan kemandirian emosional dan pengambilan keputusan berbasis data." },
        { icon: ArrowRightLeft, title: "Spasi Lebar = Butuh Privasi", desc: "Jarak antar kata yang konsisten menandakan kamu menghargai ruang pribadi dan waktu untuk refleksi." }
      ],
      "Tipe 6": [
        { icon: Search, title: "Garis Dasar = Fluktuatif", desc: "Baseline yang sedikit naik turun mencerminkan kehati-hatian dan antisipasi terhadap risiko." },
        { icon: ArrowUpFromLine, title: "Tulisan = Rapat & Cermat", desc: "Spasi berdekatan menunjukkan kebutuhan akan keamanan dan dukungan dari lingkungan." },
        { icon: ArrowRightLeft, title: "Tekanan = Bervariasi", desc: "Variasi tekanan mencerminkan dinamika rasa ragu dan komitmen kuat saat merasa yakin." }
      ],
      "Tipe 7": [
        { icon: Search, title: "Kecepatan = Sangat Cepat", desc: "Tulisan cepat mencerminkan pikiran yang aktif, antusias, dan selalu mencari ide baru." },
        { icon: ArrowUpFromLine, title: "Coretan = Impulsif", desc: "Bentuk huruf yang disederhanakan menunjukkan spontanitas dan ketidaksukaan rutinitas." },
        { icon: ArrowRightLeft, title: "Spasi = Dinamis & Bebas", desc: "Jarak bervariasi mencerminkan fleksibilitas tinggi dan keinginan kuat akan kebebasan." }
      ],
      "Tipe 8": [
        { icon: Search, title: "Tekanan = Sangat Kuat", desc: "Tekanan tulisan yang dalam mencerminkan vitalitas, keberanian, dan intensitas emosional." },
        { icon: ArrowUpFromLine, title: "Huruf Kapital = Besar", desc: "Ukuran kapital besar menandakan kepercayaan diri tinggi, kepemimpinan, dan dominasi." },
        { icon: ArrowRightLeft, title: "Garis = Tegas & Keras", desc: "Garis penutup yang tegas menunjukkan sikap berani mengambil kendali dalam setiap situasi." }
      ],
      "Tipe 9": [
        { icon: Search, title: "Huruf = Membulat & Rileks", desc: "Coretan rileks menunjukkan pembawaan tenang, reseptif, dan menghindari konflik." },
        { icon: ArrowUpFromLine, title: "Kecepatan = Santai & Stabil", desc: "Irama menulis yang stabil mencerminkan kedamaian batin dan sifat akomodatif." },
        { icon: ArrowRightLeft, title: "Tekanan = Ringan Sedang", desc: "Tekanan yang ringan menunjukkan fleksibilitas dan kemampuan mengalah demi harmoni." }
      ]
    };

    const features = defaultFeaturesMap[fallbackType] || defaultFeaturesMap["Tipe 5"];

    return (
      <div className="min-h-screen bg-[#FFF8F4] flex flex-col text-[#221A13]">
        <LandingNavbar />
        <main className="flex-1 pt-24 pb-16">
          <div className="max-w-[1000px] w-full mx-auto px-6 space-y-8">

            {/* Header */}
            <div>
              <div className="mb-4 inline-flex items-center rounded-full bg-[#F5E5DA] px-4 py-1.5 border border-[#DBC9C4]">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#854C4A]">Akurasi Analisis: {Math.round(accuracy)}%</span>
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#221A13] font-serif leading-tight">
                Hasil Akhir —{" "}
                <span className="text-[#854C4A]">{fallbackType} : {detail.title}</span>
              </h1>
              <p className="mt-3 text-sm md:text-base text-[#524342] italic max-w-3xl leading-relaxed">
                {detail.subtitle}
              </p>
            </div>

            {/* Top 2-col: Grafologi + Validasi */}
            <div className="grid gap-6 md:grid-cols-2 items-stretch">

              {/* Analisis Grafologi Card */}
              <div className="rounded-[1.5rem] bg-white border border-[#DBC9C4] p-8 shadow-sm flex flex-col">
                <div className="flex items-center gap-3 mb-6 border-b border-[#F5E5DA] pb-4">
                  <Menu className="text-[#854C4A]" size={20} />
                  <h2 className="text-lg font-bold text-[#221A13] font-serif">Analisis Grafologi</h2>
                </div>
                <div className="space-y-5 flex-1">
                  {features.map((item, idx) => (
                    <div key={idx}>
                      <div className="flex items-center gap-2 mb-1.5 bg-[#FFF8F4] border border-[#DBC9C4] px-3 py-2 rounded-xl">
                        <item.icon size={13} className="text-[#854C4A] shrink-0" />
                        <p className="text-[10px] font-bold text-[#854C4A] uppercase tracking-wider leading-tight">{item.title}</p>
                      </div>
                      <p className="text-[#524342] text-sm leading-relaxed px-1">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Validasi Hasil Card */}
              <div className="rounded-[1.5rem] bg-[#854C4A] p-8 shadow-sm flex flex-col text-white">
                <div className="flex items-center gap-3 mb-6 border-b border-white/20 pb-4">
                  <BadgeCheck className="text-white" size={22} />
                  <h2 className="text-lg font-bold text-white font-serif">Validasi Hasil</h2>
                </div>
                <div className="space-y-4 text-white/90 flex-1">
                  {detail.validationText.split('\n\n').map((paragraph, idx) => (
                    <p key={idx} className={idx === 0
                      ? "text-sm leading-relaxed italic border-l-2 border-white/30 pl-3"
                      : "text-sm leading-relaxed font-semibold text-white"
                    }>
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {/* Analisis Enneagram Full Width */}
            <div className="rounded-[1.5rem] bg-[#F5E5DA]/40 border border-[#DBC9C4] p-8 md:p-10 shadow-sm">
              <div className="grid gap-8 md:grid-cols-[1.8fr_1fr] items-start">
                <div>
                  <div className="flex items-center gap-3 mb-5 border-b border-[#DBC9C4] pb-4">
                    <Brain className="text-[#854C4A]" size={22} />
                    <h2 className="text-lg font-bold text-[#221A13] font-serif">Analisis Enneagram</h2>
                  </div>
                  <div className="space-y-4 text-[#524342] leading-relaxed text-sm">
                    {detail.analysis.map((para, i) => <p key={i}>{para}</p>)}
                  </div>
                </div>
                <div className="rounded-[1.25rem] bg-white border border-[#DBC9C4] p-7 text-center shadow-sm">
                  <div className="mb-6">
                    <p className="text-[10px] font-bold text-[#854C4A] uppercase tracking-widest mb-2">Dominasi</p>
                    <p className="text-base font-bold text-[#221A13] font-serif">{detail.dominasi}</p>
                  </div>
                  <div className="w-12 h-px bg-[#DBC9C4] mx-auto mb-6" />
                  <div>
                    <p className="text-[10px] font-bold text-[#854C4A] uppercase tracking-widest mb-2">Fokus Utama</p>
                    <p className="text-base font-bold text-[#221A13] font-serif">{detail.fokusUtama}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Action Tips */}
            <div className="grid gap-6 md:grid-cols-3 pt-4 border-t border-[#DBC9C4]">
              <div className="text-center">
                <div className="mx-auto flex w-14 h-14 items-center justify-center rounded-2xl bg-white border border-[#DBC9C4] shadow-sm mb-4">
                  <PersonStanding className="text-[#854C4A]" size={22} />
                </div>
                <h3 className="text-base font-bold text-[#221A13] font-serif mb-2">{detail.actions.moving.title}</h3>
                <p className="text-[#524342] text-xs leading-relaxed">{detail.actions.moving.desc}</p>
              </div>
              <div className="text-center">
                <div className="mx-auto flex w-14 h-14 items-center justify-center rounded-2xl bg-white border border-[#DBC9C4] shadow-sm mb-4">
                  <MessageSquare className="text-[#854C4A]" size={22} />
                </div>
                <h3 className="text-base font-bold text-[#221A13] font-serif mb-2">{detail.actions.sharing.title}</h3>
                <p className="text-[#524342] text-xs leading-relaxed">{detail.actions.sharing.desc}</p>
              </div>
              <div className="text-center">
                <div className="mx-auto flex w-14 h-14 items-center justify-center rounded-2xl bg-white border border-[#DBC9C4] shadow-sm mb-4">
                  <Accessibility className="text-[#854C4A]" size={22} />
                </div>
                <h3 className="text-base font-bold text-[#221A13] font-serif mb-2">{detail.actions.body.title}</h3>
                <p className="text-[#524342] text-xs leading-relaxed">{detail.actions.body.desc}</p>
              </div>
            </div>

            {/* CTA */}
            <div className="flex justify-center pt-2">
              <button
                onClick={() => router.push("/user/dashboard")}
                className="bg-[#854C4A] hover:bg-[#6B3A38] active:scale-95 text-white font-bold px-8 py-3.5 rounded-xl text-sm transition shadow-md"
              >
                Kembali ke Dashboard
              </button>
            </div>

          </div>
        </main>
        <LandingFooter />
      </div>
    );
  }
    



  return (
    <div className="min-h-screen bg-[#FFF8F4] flex flex-col text-[#221A13]">
      <LandingNavbar />
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-4xl w-full mx-auto px-6 space-y-6">
          
          {/* Header Banner */}
          <div className="rounded-[2rem] bg-[#854C4A] p-8 md:p-10 text-white shadow-md">
            <div className="flex flex-col gap-3">
              <div className="inline-flex self-start items-center rounded-xl bg-white/25 px-4 py-2 text-xs uppercase tracking-[0.25em] font-bold text-white">
                {analysisTriad ? `${analysisTriad} Triad` : "Validasi Triad"}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold font-serif">Validasi Kuesioner Enneagram</h1>
            </div>
            <p className="mt-4 max-w-2xl text-sm md:text-base leading-relaxed text-white/90">
              Lengkapi pertanyaan validasi yang disesuaikan dengan hasil analisis grafologi kamu.
            </p>
            <p className="mt-3 text-xs text-white/75 font-semibold">
              {analysisType ? `Hasil analisis kamu terdeteksi sebagai ${analysisType}, sehingga kuis ini menampilkan triad ${analysisTriad}.` : "Memuat data analisis..."}
            </p>
            {analysisError && (
              <div className="mt-4 rounded-xl bg-red-50/20 border border-red-200/30 px-4 py-3 text-sm text-white flex items-center gap-2">
                <AlertCircle size={16} />
                <span>{analysisError}</span>
              </div>
            )}
          </div>

          {analysisTriad && (
            <div className="bg-white rounded-[1.5rem] border border-[#DBC9C4] p-8 shadow-sm space-y-6">
              
              {/* Question Header & Counter */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#F5E5DA] pb-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#854C4A]">Pertanyaan validasi</p>
                  <h2 className="mt-2 text-xl font-bold text-[#221A13] font-serif">{current.type} — {current.triad}</h2>
                </div>
                <div className="rounded-xl bg-[#FFF8F4] border border-[#DBC9C4] px-4 py-2 text-sm font-semibold text-[#854C4A]">
                  {index + 1} / {filteredQuestions.length}
                </div>
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex justify-between items-center text-xs font-semibold text-[#6E5B42] mb-2">
                  <span>Progress Pengerjaan</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-[#F5E5DA] h-2 rounded-full overflow-hidden">
                  <div className="bg-[#854C4A] h-full transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
              </div>

              {/* Question Text Box */}
              <div className="rounded-2xl border border-[#DBC9C4] bg-[#FFF8F4] p-6 text-[#221A13]">
                <p className="text-lg font-semibold leading-relaxed">{current.text}</p>
              </div>

              {/* Options list */}
              <div className="grid gap-3">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => handleSelect(score)}
                    className={`rounded-xl border px-5 py-4 text-left transition duration-300 ${
                      answers[index] === score
                        ? "border-[#854C4A] bg-[#FFF8F4] ring-1 ring-[#854C4A]"
                        : "border-[#DBC9C4] bg-white hover:border-[#854C4A] hover:bg-[#FFF8F4]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#221A13]">Skor {score}</span>
                      <span className="text-xs text-[#854C4A] font-semibold">
                        {score === 1 ? "Tidak sesuai" : score === 5 ? "Sangat sesuai" : ""}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600 flex items-center gap-2">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {/* Stepper Buttons */}
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-t border-[#F5E5DA] pt-6">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={prev}
                    disabled={index === 0}
                    className="rounded-xl border border-[#854C4A] text-[#854C4A] hover:bg-[#FFF8F4] px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    disabled={index === filteredQuestions.length - 1}
                    className="rounded-xl bg-white border border-[#854C4A] text-[#854C4A] hover:bg-[#FFF8F4] px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Lanjutkan
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleFinish}
                  disabled={loading}
                  className="rounded-xl bg-[#854C4A] text-white hover:bg-[#6B3A38] px-6 py-3.5 text-sm font-semibold transition shadow-md disabled:cursor-not-allowed disabled:bg-[#DBC9C4] disabled:text-[#6E5B42]/60 disabled:shadow-none"
                >
                  {loading ? "Menyimpan..." : "Selesai dan Simpan"}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}

export default function ValidationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF8F4] pt-32 pb-16" />}>
      <ValidationContent />
    </Suspense>
  );
}
