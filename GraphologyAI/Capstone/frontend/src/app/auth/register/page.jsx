"use client";

import { motion } from "framer-motion";
import RegisterForm from "@/components/forms/RegisterForm";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <div 
      className="min-h-screen flex items-center justify-center px-4 py-12 relative"
      style={{
        backgroundImage: "url('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1400&q=80')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Glass/Blur Overlay */}
      <div className="absolute inset-0 bg-[#FFF8F4]/70 backdrop-blur-md"></div>
      
      {/* Simple Top Navigation */}
      <div className="absolute top-0 left-0 w-full p-8 flex justify-between items-center z-10">
        <Link href="/" className="text-[#854C4A] font-bold text-2xl tracking-tight hover:opacity-80 transition font-serif drop-shadow-sm">
          Grafologi
        </Link>
        <Link href="/" className="text-sm font-medium text-[#524342] hover:text-[#854C4A] transition bg-white/60 px-4 py-2 rounded-full backdrop-blur-sm border border-white/40 shadow-sm hidden sm:block">
          &larr; Kembali ke Beranda
        </Link>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md mt-16 md:mt-10 relative z-10">
        
        <div className="text-center mb-8">
          <h1 className="text-[2.5rem] font-bold text-[#221A13] font-serif mb-2 drop-shadow-sm">Daftar Akun</h1>
        </div>

        <div className="bg-white/80 backdrop-blur-2xl rounded-[1.5rem] shadow-xl border border-white p-8 md:p-10">
          <RegisterForm />

          <div className="mt-8 text-center text-[#524342] text-sm">
            Sudah punya akun?{" "}
            <Link href="/auth/login" className="font-bold text-[#854C4A] hover:underline transition">
              Masuk di sini
            </Link>
          </div>
        </div>

      </motion.div>
    </div>
  );
}
