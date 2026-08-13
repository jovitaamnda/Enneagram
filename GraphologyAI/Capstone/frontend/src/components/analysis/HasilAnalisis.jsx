"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from 'next/navigation';

export default function AnalysisResult({ analysis }) {
  const [isExporting, setIsExporting] = useState(false);
  const router = useRouter();

  // Debugging
  useEffect(() => {
    console.log("Data diterima Frontend:", analysis);
  }, [analysis]);

  if (!analysis) return null;

  // --- 1. NORMALISASI DATA ---
  const rawData = analysis.data ? analysis.data : analysis;

  // Nama kepribadian (Bisa diambil dari mapping ini)
  const personalityMap = {
    "Tipe 1": "The Reformer",
    "Tipe 2": "The Helper",
    "Tipe 3": "The Achiever",
    "Tipe 4": "The Individualist",
    "Tipe 5": "The Investigator",
    "Tipe 6": "The Loyalist",
    "Tipe 7": "The Enthusiast",
    "Tipe 8": "The Challenger",
    "Tipe 9": "The Peacemaker"
  };

  const detectedType = rawData.predictedType || rawData.enneagramType || "Tipe Tidak Terdeteksi";
  const detectedName = personalityMap[detectedType] || "Unknown Type";

  // Persiapan Data untuk Tampilan
  const displayData = {
    enneagram: detectedType,
    personality: detectedName,
    description: "Berdasarkan pola tekanan, tarikan garis, dan kemiringan tulisan tangan, analisismu menunjukkan kecenderungan yang selaras dengan profil Enneagram ini.",
    confidence: rawData.confidence ? Math.round(rawData.confidence) : 0,
    graphology: rawData.graphologyAnalysis || null,
    image: rawData.imageUrl || rawData.canvasData,
  };

  const hasError = rawData.status === 'failed' || rawData.errorMessage;

  // Siapkan cards dari Graphology Analysis
  const cardSections = [];
  if (displayData.graphology) {
    const featureMap = {
      size: "Ukuran Tulisan",
      slant: "Kemiringan",
      baseline: "Garis Dasar (Baseline)",
      pressure: "Tekanan Pena"
    };
    
    // Ambil maksimal 3 fitur untuk ditampilkan sebagai card
    Object.keys(displayData.graphology).slice(0, 3).forEach(key => {
      if (displayData.graphology[key]) {
        cardSections.push({
          title: featureMap[key] || key,
          val: displayData.graphology[key].val,
          content: displayData.graphology[key].meaning
        });
      }
    });
  }

  return (
    <div className="w-full text-[#221A13] animate-in fade-in duration-500">
      {hasError && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5 mb-8 text-sm text-orange-800">
          <p className="font-semibold mb-1">Hasil sementara ditampilkan karena AI service saat ini tidak dapat dijangkau.</p>
          <p>Hasil akhir akan muncul kembali setelah backend AI pulih.</p>
        </div>
      )}

      {/* Main Results Info Header */}
      <div className="grid gap-8 lg:grid-cols-[1.8fr_1fr] lg:items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] font-bold text-[#854C4A]">
            Hasil Analisis Kepribadian
          </p>
          <h1 className="mt-3 text-4xl md:text-5.5xl font-bold font-serif text-[#221A13] leading-tight">
            {displayData.enneagram} — {displayData.personality}
          </h1>
          <p className="mt-5 text-base md:text-lg leading-relaxed text-[#524342]">
            {displayData.description}
          </p>
        </div>

        {/* Thumbnail Image */}
        <div className="overflow-hidden rounded-2xl border border-[#DBC9C4] bg-white p-2.5 shadow-sm max-w-sm lg:max-w-none justify-self-center lg:justify-self-end w-full">
          {displayData.image ? (
            <img
              src={displayData.image.startsWith("http") ? displayData.image : `http://localhost:8000${displayData.image}`}
              alt="Tulisan tangan user"
              className="w-full h-48 lg:h-64 object-cover rounded-xl"
            />
          ) : (
            <div className="flex h-48 lg:h-64 items-center justify-center rounded-xl bg-[#FFF8F4] p-6 text-center text-sm text-[#6E5B42]">
              Gambar tulisan tangan tidak tersedia.
            </div>
          )}
        </div>
      </div>

      {/* Cards Sections */}
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {cardSections.length > 0 ? cardSections.map((section, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 * index }}
            className="rounded-[1.5rem] border border-[#DBC9C4] bg-[#FFF8F4] p-6 md:p-8 shadow-sm flex flex-col justify-between"
          >
            <div>
              {section.title && (
                <p className="text-xs font-bold uppercase tracking-widest text-[#6E5B42] mb-1">
                  {section.title}
                </p>
              )}
              {section.val && (
                <h3 className="text-xl font-bold text-[#854C4A] font-serif mb-4">
                  {section.val}
                </h3>
              )}
              <p className="text-sm leading-relaxed text-[#524342]">
                {section.content}
              </p>
            </div>
          </motion.div>
        )) : (
          <div className="col-span-3 text-center p-8 bg-[#FFF8F4] rounded-2xl text-[#6E5B42] border border-[#DBC9C4]">
            Data fitur grafologi tidak tersedia.
          </div>
        )}
      </div>

      {/* Validation Banner Section */}
      <div className="mt-12 rounded-[2rem] bg-[#854C4A] p-8 md:p-12 text-white shadow-lg">
        <div className="grid gap-10 lg:grid-cols-[1.6fr_0.9fr] lg:items-center">
          <div className="space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-white tracking-tight">Validasi Hasil Analisis</h2>
            <p className="text-base leading-relaxed text-white/90">
              Meskipun analisis grafologi memberikan insight mengenai pola kepribadianmu, kepribadian manusia memiliki banyak dimensi yang kompleks.
            </p>
            <p className="text-base leading-relaxed text-white/80">
              Untuk mendapatkan hasil yang lebih mendalam dan akurat, lanjutkan dengan Kuesioner Enneagram 12 pertanyaan.
            </p>
            <button
              onClick={() => {
                const id = rawData._id || rawData.id;
                if (id) {
                  router.push(`/user/analysis/validation?analysisId=${id}`);
                } else {
                  const typeParam = rawData.predictedType || rawData.enneagramType || 'Tipe 5';
                  router.push(`/user/analysis/validation?testType=${typeParam}`);
                }
              }}
              className="inline-block mt-4 rounded-xl bg-white px-8 py-3.5 text-sm font-bold text-[#854C4A] shadow-md hover:bg-white/95 active:scale-95 transition-all duration-300"
            >
              Mulai Kuesioner Validasi
            </button>
          </div>

          {/* Stepper Steps (Right Side) */}
          <div className="rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur-md">
            <div className="space-y-3">
              <div className="flex items-center gap-4 rounded-xl bg-white/20 p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#854C4A] font-bold">
                  1
                </div>
                <p className="text-sm font-semibold text-white">Analisis Grafologi Selesai</p>
              </div>

              <div className="flex pl-8">
                <div className="h-6 w-0.5 bg-white/30" />
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-white/30 p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white text-white font-bold">
                  2
                </div>
                <p className="text-sm font-semibold text-white">Validasi Kuesioner</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function to split description into sections and preserve backend formatting
function parseDescriptionSections(text) {
  if (!text) return [{ title: null, content: "Deskripsi tidak tersedia." }];

  return text
    .split(/\n\s*\n/)
    .map((block) => {
      const trimmed = block.trim();
      const [firstLine, ...restLines] = trimmed.split('\n');
      const match = firstLine.match(/^(.{2,60}):\s*(.*)$/);

      if (match && (restLines.length > 0 || match[2])) {
        return {
          title: match[1].trim(),
          content: [match[2], ...restLines].filter(Boolean).join('\n').trim(),
        };
      }

      return {
        title: null,
        content: trimmed,
      };
    });
}
