"use client";

import Link from "next/link";
import {
  Heart,
  BookOpen,
  Cpu,
  Upload,
  CheckSquare,
  FileText,
  Zap,
  Compass,
  ChevronDown,
  LogIn,
  Brain,
  Layers,
} from "lucide-react";
import LandingNavbar from "@/components/landing/LandingNavbar";
import LandingFooter from "@/components/landing/LandingFooter";

const triads = [
  {
    icon: Heart,
    title: "Pusat Jantung",
    subtitle: "(Heart)",
    types: "Tipe 2, 3, 4.",
    focus: "Fokus pada citra diri dan perasaan.",
    members: ["Tipe 2: Sang Penolong", "Tipe 3: Sang Penyelesai", "Tipe 4: Sang Individualis"],
  },
  {
    icon: BookOpen,
    title: "Pusat Kepala",
    subtitle: "(Head)",
    types: "Tipe 5, 6, 7.",
    focus: "Fokus pada logika dan keamanan.",
    members: ["Tipe 5: Sang Penyelidik", "Tipe 6: Sang Loyalis", "Tipe 7: Sang Penggemar"],
  },
  {
    icon: Zap,
    title: "Pusat Insting",
    subtitle: "(Gut)",
    types: "Tipe 8, 9, 1.",
    focus: "Fokus pada kontrol dan otonomi.",
    members: ["Tipe 8: Sang Penantang", "Tipe 9: Sang Pendamai", "Tipe 1: Sang Reformis"],
  },
];

const steps = [
  {
    num: "01",
    label: "LANGKAH 01",
    title: "Masuk / Daftar",
    desc: "Buat akun atau login untuk mulai menggunakan fitur analisis grafologi.",
    icon: LogIn,
    active: false,
  },
  {
    num: "02",
    label: "LANGKAH 02",
    title: "Unggah Tulisan",
    desc: "Foto atau gambar tulisan tangan di kertas putih polos dengan cahaya alami.",
    icon: Upload,
    active: false,
  },
  {
    num: "03",
    label: "LANGKAH 03",
    title: "Proses Grafologi & Enneagram",
    desc: "AI menganalisis goresan tulisan dan mengidentifikasi tipe kepribadian Enneagram.",
    icon: Brain,
    active: false,
  },
  {
    num: "04",
    label: "LANGKAH 04",
    title: "Validasi Kuesioner",
    desc: "Jawab 12 pertanyaan triad Enneagram untuk menyelaraskan hasil analisis grafologi.",
    icon: CheckSquare,
    active: false,
  },
  {
    num: "05",
    label: "LANGKAH 05",
    title: "Hasil Akhir",
    desc: "Dapatkan profil kepribadian terpadu dari sisi grafologi, Enneagram, dan triad dominan.",
    icon: Layers,
    active: true,
  },
];

export default function LearnMore() {
  return (
    <div className="min-h-screen bg-[#FFF8F4] flex flex-col text-[#221A13]">
      <LandingNavbar />

      {/* ── HERO ── */}
      <section
        className="relative w-full flex flex-col items-center justify-center text-center px-6 pt-32 pb-20 overflow-hidden"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, rgba(255,248,244,0.55) 0%, rgba(255,248,244,0.85) 60%, #FFF8F4 100%), url('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1400&q=80')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <h1 className="text-4xl md:text-6xl font-bold font-serif text-[#221A13] mb-4 max-w-3xl leading-tight">
          Pelajari Lebih Lanjut
        </h1>
        <p className="text-base md:text-lg text-[#524342] max-w-xl leading-relaxed mb-8">
          Selamat datang di rumah bagi ilmu pengetahuan tentang penemuan jati diri.{" "}
          Pelajari bagaimana setiap goresan tinta mengungkap kedalaman jiwa manusia.
        </p>
        <a
          href="#ilmu"
          className="inline-flex items-center gap-2 bg-[#854C4A] hover:bg-[#6B3A38] text-white font-semibold px-7 py-3.5 rounded-xl text-sm transition shadow-md active:scale-95"
        >
          Mulai Belajar
          <ChevronDown size={16} />
        </a>
      </section>

      {/* ── 3 TOPIC PILLS ── */}
      <section id="ilmu" className="w-full bg-[#FFF8F4] px-6 py-10">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-4">
          {[
            {
              title: "Ilmu Grafologi",
              desc: "Analisis psikologis mendalam melalui struktur goresan dan spasi tulisan tangan.",
            },
            {
              title: "Panduan Pengguna",
              desc: "Cara menggunakan Grafologi untuk mendapatkan profil diri yang paling akurat.",
            },
            {
              title: "Sistem Enneagram",
              desc: "Sembilan tipe kepribadian yang memetakan motivasi dan ketakutan terdalam kita.",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="rounded-2xl border border-[#DBC9C4] bg-white/60 px-6 py-5 shadow-sm hover:shadow-md transition"
            >
              <h3 className="text-base font-bold text-[#854C4A] font-serif mb-2">{item.title}</h3>
              <p className="text-[#524342] text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── GORESAN TINTA & PSIKOLOGI ── */}
      <section className="w-full px-6 py-10">
        <div className="max-w-5xl mx-auto rounded-[2rem] overflow-hidden border border-[#DBC9C4] bg-[#F5E5DA]/30 grid md:grid-cols-2 shadow-sm">
          {/* Text side */}
          <div className="p-10 flex flex-col justify-center">
            <h2 className="text-2xl md:text-3xl font-bold font-serif text-[#221A13] leading-snug mb-5">
              Goresan Tinta &<br />Psikologi
            </h2>
            <p className="text-[#524342] text-sm leading-relaxed mb-8">
              Grafologi bukanlah sekadar ramalan. Ini adalah studi tentang bagaimana impuls motorik
              dari otak tercermin dalam gerakan tangan. Setiap kemiringan, tekanan, dan bentuk huruf
              membawa kode psikologis tentang emosi dan temperamen Anda.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-white border border-[#DBC9C4] px-5 py-4 shadow-sm">
                <p className="text-xs font-bold text-[#854C4A] uppercase tracking-wider mb-2">
                  Tekanan Kuat
                </p>
                <p className="text-[#524342] text-xs leading-relaxed">
                  Menunjukkan vitalitas dan ketegasan emosional yang tinggi.
                </p>
              </div>
              <div className="rounded-xl bg-white border border-[#DBC9C4] px-5 py-4 shadow-sm">
                <p className="text-xs font-bold text-[#854C4A] uppercase tracking-wider mb-2">
                  Kemiringan Kanan
                </p>
                <p className="text-[#524342] text-xs leading-relaxed">
                  Menunjukkan ekspresi emosional yang terbuka dan sosial.
                </p>
              </div>
            </div>
          </div>
          {/* Image side */}
          <div
            className="min-h-[300px] md:min-h-0"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        </div>
      </section>

      {/* ── PANDUAN ENNEAGRAM ── */}
      <section className="w-full px-6 py-14">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-4xl font-bold font-serif text-[#221A13] mb-3">
              Panduan Enneagram: Sembilan Arketipe
            </h2>
            <p className="text-[#524342] text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
              Sistem Enneagram memetakan sembilan cara berbeda dalam memandang dunia dan merespons
              tantangan hidup melalui tiga pusat kecerdasan.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {triads.map((triad, i) => (
              <div
                key={i}
                className="rounded-[1.5rem] bg-white border border-[#DBC9C4] p-7 shadow-sm hover:shadow-md transition flex flex-col gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FFF8F4] border border-[#DBC9C4] flex items-center justify-center mb-1">
                  <triad.icon size={18} className="text-[#854C4A]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-serif text-[#221A13] leading-tight">
                    {triad.title}
                    <br />
                    <span className="text-[#854C4A]">{triad.subtitle}</span>
                  </h3>
                </div>
                <p className="text-[#524342] text-xs leading-relaxed">
                  {triad.types} {triad.focus}
                </p>
                <div className="border-t border-[#EDE0DA] pt-3 space-y-1.5 mt-auto">
                  {triad.members.map((m, j) => (
                    <p key={j} className="text-[#854C4A] text-xs font-semibold">
                      {m}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PANDUAN PENGGUNA ── */}
      <section className="w-full px-6 py-14 bg-[#F5E5DA]/20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-4xl font-bold font-serif text-[#221A13] mb-3">
              Panduan Pengguna: Langkah Demi Langkah
            </h2>
            <p className="text-[#524342] text-sm md:text-base max-w-xl mx-auto">
              Proses sederhana untuk mendapatkan hasil analisis yang paling komprehensif.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
            {steps.map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-3">
                {/* Icon box */}
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-1 border shadow-sm ${
                    step.active
                      ? "bg-[#854C4A] border-[#854C4A]"
                      : "bg-white border-[#DBC9C4]"
                  }`}
                >
                  <step.icon
                    size={22}
                    className={step.active ? "text-white" : "text-[#854C4A]"}
                  />
                </div>
                {/* Label */}
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#854C4A]">
                  {step.label}
                </p>
                {/* Title */}
                <h3 className="text-sm font-bold font-serif text-[#221A13]">{step.title}</h3>
                {/* Desc */}
                <p className="text-[#524342] text-xs leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="w-full px-6 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold font-serif text-[#221A13] mb-4">
            Siap Menemukan Jati Diri?
          </h2>
          <p className="text-[#524342] text-sm leading-relaxed mb-8">
            Mulai analisis tulisan tangan Anda sekarang dan dapatkan profil kepribadian terpadu
            dari grafologi dan Enneagram.
          </p>
          <Link href="/user/homeanalisis">
            <button className="bg-[#854C4A] hover:bg-[#6B3A38] active:scale-95 text-white font-bold px-8 py-3.5 rounded-xl text-sm transition shadow-md">
              Mulai Analisis Sekarang
            </button>
          </Link>
        </div>
      </section>

      <LandingFooter />
    </div>
  );
}
