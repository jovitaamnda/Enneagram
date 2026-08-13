"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileImage, Clock, AlertCircle, Loader2, Eraser, Trash2, Pencil } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { analysisApi } from "@/api";
import { IMAGE_CONFIG, DRAWING_CONFIG } from "@/config/constants";
import LandingNavbar from "@/components/landing/LandingNavbar";
import LandingFooter from "@/components/landing/LandingFooter";
import LoginRequiredModal from "@/components/modals/LoginRequiredModal";
import HasilAnalisis from "@/components/analysis/HasilAnalisis";

export default function HomeAnalisis() {
  const router = useRouter();
  const { user } = useAuth();

  // Navigation step
  const [step, setStep] = useState("input"); // "input" | "hasil"

  // Tab state
  const [inputMode, setInputMode] = useState("upload"); // "upload" | "draw"

  // Upload state
  const [file, setFile] = useState(null);           // base64 preview
  const [originalFile, setOriginalFile] = useState(null); // File object for upload
  const [preview, setPreview] = useState(null);
  const [uploadFileName, setUploadFileName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  // Canvas state
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState("pen");
  const [penThickness, setPenThickness] = useState(4);
  const [hasCanvasContent, setHasCanvasContent] = useState(false);
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);

  // History state
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Modal
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  // Fetch History
  useEffect(() => {
    if (user) {
      const userId = user.id || user._id;
      if (userId) {
        const fetchHistory = async () => {
          setIsLoadingHistory(true);
          try {
            const res = await analysisApi.getHistory(userId, 1, 3);
            setHistory(res.analyses || []);
          } catch (err) {
            console.error("Gagal mengambil riwayat", err);
          } finally {
            setIsLoadingHistory(false);
          }
        };
        fetchHistory();
      }
    }
  }, [user, step]); // Re-fetch history when stepping back to input

  // Canvas setup
  useEffect(() => {
    if (inputMode === "draw" && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      ctx.lineCap = DRAWING_CONFIG?.lineCap || "round";
      ctx.lineJoin = DRAWING_CONFIG?.lineJoin || "round";
      ctx.strokeStyle = DRAWING_CONFIG?.strokeColor || "#000000";
      ctx.fillStyle = DRAWING_CONFIG?.fillColor || "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctxRef.current = ctx;
    }
  }, [inputMode]);

  // ---- File Upload Logic ----
  const validateFile = (uploadedFile) => {
    if (!uploadedFile) return false;
    if (!uploadedFile.type.startsWith("image/") && uploadedFile.type !== "application/pdf") {
      setError("Format file tidak didukung. Gunakan JPG, PNG, atau PDF.");
      return false;
    }
    if (uploadedFile.size > (IMAGE_CONFIG?.maxSizeBytes || 10 * 1024 * 1024)) {
      setError("Ukuran file terlalu besar. Maksimal 10MB.");
      return false;
    }
    return true;
  };

  const resizeImage = (uploadedFile) => {
    if (!validateFile(uploadedFile)) return;
    setError("");
    setUploadFileName(uploadedFile.name);
    setOriginalFile(uploadedFile); // <-- simpan file asli

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;
        const maxW = IMAGE_CONFIG?.maxWidth || 1200;
        const maxH = IMAGE_CONFIG?.maxHeight || 1200;
        if (width > height) {
          if (width > maxW) { height *= maxW / width; width = maxW; }
        } else {
          if (height > maxH) { width *= maxH / height; height = maxH; }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const resized = canvas.toDataURL("image/jpeg", IMAGE_CONFIG?.quality || 0.85);
        setFile(resized);
        setPreview(resized);
      };
      img.onerror = () => setError("Gagal memproses gambar.");
      img.src = event.target.result;
    };
    reader.onerror = () => setError("Gagal membaca file.");
    reader.readAsDataURL(uploadedFile);
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) resizeImage(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f) resizeImage(f);
  };

  // ---- Canvas Drawing Logic ----
  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
  };

  const startDrawing = (e) => {
    if (e.touches) e.preventDefault();
    const { x, y } = getCoordinates(e);
    const ctx = ctxRef.current;
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasCanvasContent(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    if (e.touches) e.preventDefault();
    const { x, y } = getCoordinates(e);
    const ctx = ctxRef.current;
    const eraserMul = DRAWING_CONFIG?.eraserMultiplier || 4;
    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = penThickness * eraserMul;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.lineWidth = penThickness;
      ctx.strokeStyle = "#000000";
    }
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => setIsDrawing(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasCanvasContent(false);
  };

  // ---- Submit Logic ----
  const handleSubmit = async () => {
    let imageData;
    if (inputMode === "upload") {
      // Gunakan file asli jika ada, fallback ke base64
      imageData = originalFile || file;
      if (!imageData) return;
    } else {
      if (!hasCanvasContent) return;
      imageData = canvasRef.current.toDataURL("image/jpeg", DRAWING_CONFIG?.quality || 0.9);
    }

    const userDataString = localStorage.getItem("userData");
    const userData = userDataString ? JSON.parse(userDataString) : null;
    if (!userData) {
      setShowLoginModal(true);
      return;
    }

    const userId = userData.id || userData._id;
    if (!userId) {
      localStorage.removeItem("userData");
      localStorage.removeItem("authToken");
      setShowLoginModal(true);
      return;
    }

    setIsProcessing(true);
    setError("");
    try {
      const data = await analysisApi.uploadImage(userId, imageData);
      setAnalysisResult(data.analysis);
      setStep("hasil");
    } catch (err) {
      console.error("Analysis Error:", err);
      setError(err.message || "Gagal memproses analisis.");
    } finally {
      setIsProcessing(false);
    }
  };

  const hasInput = inputMode === "upload" ? !!file : hasCanvasContent;

  return (
    <div className="min-h-screen bg-[#FFF8F4] flex flex-col text-[#221A13]">
      <LandingNavbar />

      {/* Main Content */}
      <main className="flex-1 pt-24 pb-16">
        <div className="mx-auto max-w-[1280px] px-8">
          {step === "input" ? (
            <>
              {/* Header */}
              <div className="text-center mb-8 max-w-3xl mx-auto space-y-4">
                <h1 className="text-[2.8rem] font-bold text-[#221A13] font-serif leading-tight">
                  Analisis Tulisan Tangan
                </h1>
                <p className="text-base text-[#524342] leading-relaxed">
                  Temukan pola karakter dan kepribadianmu melalui tulisan tangan alami yang kamu buat sehari-hari.
                  Unggah sampel tulisan tangan untuk memulai analisis grafologi pertamamu.
                </p>
              </div>

              {/* Tab Switcher */}
              <div className="flex justify-center mb-8">
                <div className="bg-[#F5E5DA]/40 p-1.5 rounded-full border border-[#DBC9C4] flex gap-2">
                  <button
                    onClick={() => setInputMode("upload")}
                    className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
                      inputMode === "upload"
                        ? "bg-[#854C4A] text-white shadow-md"
                        : "text-[#6E5B42] hover:text-[#854C4A] hover:bg-[#FFF8F4]/50"
                    }`}
                  >
                    Unggah Gambar
                  </button>
                  <button
                    onClick={() => setInputMode("draw")}
                    className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
                      inputMode === "draw"
                        ? "bg-[#854C4A] text-white shadow-md"
                        : "text-[#6E5B42] hover:text-[#854C4A] hover:bg-[#FFF8F4]/50"
                    }`}
                  >
                    Tulis Tangan Langsung
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="max-w-[1280px] mx-auto mb-6 flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
                  <AlertCircle size={18} className="flex-shrink-0" />
                  <span className="text-sm font-medium">{error}</span>
                </div>
              )}

              {/* Grid Layout */}
              <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] items-start">

                {/* LEFT COLUMN — Upload Box / Canvas Drawer */}
                <div>
                  {inputMode === "upload" && (
                    <div
                      className="border border-[#DBC9C4] rounded-[1.5rem] bg-white p-8 min-h-[420px] flex flex-col items-center justify-center transition-all"
                      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                      onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
                      onDrop={handleDrop}
                    >
                      {preview ? (
                        <div className="w-full space-y-4">
                          <div className="rounded-xl overflow-hidden border border-[#DBC9C4] shadow-sm bg-[#FFF8F4] flex items-center justify-center p-4">
                            <img src={preview} alt="Preview" className="max-h-[300px] object-contain" />
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-semibold text-[#221A13]">{uploadFileName}</p>
                              <p className="text-xs text-[#6E5B42]">Diunggah baru saja</p>
                            </div>
                            <button 
                              onClick={() => { setFile(null); setPreview(null); setUploadFileName(""); }} 
                              className="text-xs font-semibold text-[#854C4A] hover:underline"
                            >
                              Ganti file
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className={`text-center space-y-5 w-full max-w-md ${dragActive ? "opacity-75" : ""}`}>
                          <div className="w-16 h-16 mx-auto bg-[#FFF8F4] border border-[#DBC9C4] rounded-2xl flex items-center justify-center shadow-sm">
                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#854C4A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-file-up">
                              <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/>
                              <path d="M14 2v4a2 2 0 0 0 2 2h4"/>
                              <path d="M12 12v6"/>
                              <path d="m15 15-3-3-3 3"/>
                            </svg>
                          </div>
                          <div>
                            <p className="text-xl font-bold text-[#221A13] font-serif">Unggah Tulisan Tangan</p>
                            <p className="text-sm text-[#6E5B42] mt-1.5">Format yang didukung: JPG, PNG, PDF hingga 10MB</p>
                          </div>
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="bg-[#854C4A] hover:bg-[#6B3A38] text-white font-semibold px-8 py-3 rounded-xl text-sm transition shadow-md active:scale-95"
                          >
                            Pilih File
                          </button>
                          <input ref={fileInputRef} type="file" accept="image/*,.pdf" onChange={handleFileChange} className="hidden" />
                        </div>
                      )}
                    </div>
                  )}

                  {inputMode === "draw" && (
                    <div className="border border-[#DBC9C4] rounded-[1.5rem] bg-white p-6 md:p-8 min-h-[420px] flex flex-col justify-between transition-all">
                      <div className="mb-4 p-4 bg-[#FFF8F4] border border-[#DBC9C4] rounded-xl">
                        <p className="text-xs text-[#854C4A] font-semibold leading-relaxed">
                          Catatan: Menulis langsung di layar dapat menghasilkan kualitas gambar yang lebih rendah dibandingkan foto/unggahan. Hasil analisis mungkin kurang jelas jika tulisan dibuat langsung pada layar.
                        </p>
                      </div>

                      <div className="rounded-xl overflow-hidden border-2 border-dashed border-[#DBC9C4] bg-white relative flex-1 min-h-[280px]">
                        <canvas
                          ref={canvasRef}
                          width={700}
                          height={380}
                          className="w-full h-full cursor-crosshair touch-none block"
                          style={{ touchAction: "none" }}
                          onMouseDown={startDrawing}
                          onMouseMove={draw}
                          onMouseUp={stopDrawing}
                          onMouseLeave={stopDrawing}
                          onTouchStart={startDrawing}
                          onTouchMove={draw}
                          onTouchEnd={stopDrawing}
                        />
                        {!hasCanvasContent && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center p-4">
                            <span className="text-3xl mb-2 opacity-60">✍️</span>
                            <p className="text-[#BCAEA9] text-base font-serif">Mulai menulis di sini...</p>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex items-center gap-3 flex-wrap border-t border-[#F5E5DA] pt-4">
                        <button
                          onClick={() => setTool("pen")}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition duration-300 ${
                            tool === "pen" ? "bg-[#854C4A] text-white shadow-sm" : "bg-[#FFF8F4] text-[#524342] border border-[#DBC9C4] hover:bg-[#F5E5DA]"
                          }`}
                        >
                          <Pencil className="w-3.5 h-3.5" /> Pena
                        </button>
                        <button
                          onClick={() => setTool("eraser")}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition duration-300 ${
                            tool === "eraser" ? "bg-[#854C4A] text-white shadow-sm" : "bg-[#FFF8F4] text-[#524342] border border-[#DBC9C4] hover:bg-[#F5E5DA]"
                          }`}
                        >
                          <Eraser className="w-3.5 h-3.5" /> Penghapus
                        </button>

                        {tool === "pen" && (
                          <div className="flex items-center gap-2 ml-2">
                            <span className="text-[10px] uppercase tracking-wider text-[#6E5B42] font-semibold">Tipis</span>
                            <input
                              type="range"
                              min={1}
                              max={10}
                              value={penThickness}
                              onChange={(e) => setPenThickness(Number(e.target.value))}
                              className="w-20 h-1 bg-[#DBC9C4] rounded-full appearance-none cursor-pointer accent-[#854C4A]"
                            />
                            <span className="text-[10px] uppercase tracking-wider text-[#6E5B42] font-semibold">Tebal</span>
                          </div>
                        )}

                        <button
                          onClick={clearCanvas}
                          className="ml-auto px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 transition duration-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Hapus Semua
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    onClick={handleSubmit}
                    disabled={!hasInput || isProcessing}
                    className={`mt-6 w-full py-4 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 shadow-md
                      ${hasInput && !isProcessing ? "bg-[#854C4A] text-white hover:bg-[#6B3A38]" : "bg-[#DBC9C4] text-[#6E5B42]/60 cursor-not-allowed shadow-none"}`}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Menganalisis...
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        Mulai Analisis
                      </>
                    )}
                  </button>
                </div>

                {/* RIGHT COLUMN — Panduan Penulisan + Status */}
                <div className="space-y-6">
                  {/* Panduan Penulisan */}
                  <div className="bg-[#FFF8F4] border border-[#DBC9C4] rounded-[1.5rem] p-8 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#854C4A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-lightbulb">
                        <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/>
                        <path d="M9 18h6"/>
                        <path d="M10 22h4"/>
                      </svg>
                      <h3 className="text-lg font-bold text-[#221A13] font-serif">Panduan Penulisan</h3>
                    </div>

                    <div className="space-y-6">
                      {[
                        { num: "01", text: "Gunakan kertas putih tanpa garis agar analisis kemiringan tulisan lebih akurat." },
                        { num: "02", text: "Tuliskan 3–5 kalimat secara alami tanpa terlalu memikirkan bentuk tulisan." },
                        { num: "03", text: "Pastikan pencahayaan cukup dan foto terlihat jelas saat mengunggah tulisan." },
                        { num: "04", text: "Tambahkan tanda tanganmu di bagian bawah seperti biasanya." },
                      ].map((item) => (
                        <div key={item.num} className="flex items-start gap-4">
                          <span className="text-sm font-bold text-[#854C4A] mt-0.5 min-w-[1.5rem]">{item.num}</span>
                          <p className="text-sm text-[#524342] leading-relaxed">{item.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Status Box */}
                  <div className="bg-white border border-[#DBC9C4] rounded-[1.5rem] p-6 shadow-sm">
                    {isProcessing ? (
                      <div>
                        <p className="text-xs uppercase tracking-widest font-bold text-[#6E5B42] mb-4">Sedang Diproses</p>
                        <div className="flex items-center gap-4">
                          <Loader2 className="w-8 h-8 text-[#854C4A] animate-spin" />
                          <div>
                            <p className="text-sm font-semibold text-[#221A13]">Menganalisis tulisan...</p>
                            <p className="text-xs text-[#6E5B42]">Mohon tunggu beberapa saat</p>
                          </div>
                        </div>
                      </div>
                    ) : preview && inputMode === "upload" ? (
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <p className="text-xs uppercase tracking-widest font-bold text-[#6E5B42]">Sedang Diproses</p>
                          <span className="p-1 rounded-md bg-[#FFF8F4] border border-[#DBC9C4]">
                            <FileImage className="w-4 h-4 text-[#854C4A]" />
                          </span>
                        </div>
                        <div className="rounded-xl overflow-hidden border border-[#DBC9C4] mb-3 bg-[#FFF8F4]">
                          <img src={preview} alt="Uploaded" className="w-full max-h-[160px] object-contain mx-auto" />
                        </div>
                        <p className="text-sm font-semibold text-[#221A13] truncate">{uploadFileName}</p>
                        <p className="text-xs text-[#6E5B42] mt-1">Diunggah baru saja</p>
                      </div>
                    ) : hasCanvasContent && inputMode === "draw" ? (
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <p className="text-xs uppercase tracking-widest font-bold text-[#6E5B42]">Sedang Diproses</p>
                          <span className="p-1 rounded-md bg-[#FFF8F4] border border-[#DBC9C4]">
                            <Pencil className="w-4 h-4 text-[#854C4A]" />
                          </span>
                        </div>
                        <div className="rounded-xl overflow-hidden border border-[#DBC9C4] mb-3 bg-[#FFF8F4] flex items-center justify-center p-2 min-h-[100px]">
                          <p className="text-xs text-[#854C4A] font-semibold italic">Draft Tulisan Tangan</p>
                        </div>
                        <p className="text-sm font-semibold text-[#221A13]">Canvas_Draft.png</p>
                        <p className="text-xs text-[#6E5B42] mt-1">Dibuat baru saja</p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs uppercase tracking-widest font-bold text-[#6E5B42] mb-3">Belum Ada Hasil Analisis</p>
                        <p className="text-sm text-[#524342] leading-relaxed">
                          Insight dan hasil grafologi akan muncul setelah tulisan berhasil dianalisis.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Wawasan Terbaru Section */}
              <div className="mt-16">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-[1.8rem] font-bold text-[#221A13] font-serif">Wawasan Terbaru</h2>
                  <button onClick={() => router.push("/user/dashboard")} className="text-sm font-semibold text-[#854C4A] hover:underline transition">
                    Lihat Riwayat
                  </button>
                </div>

                {isLoadingHistory ? (
                  <div className="border border-[#DBC9C4] rounded-[1.5rem] bg-white p-12 flex justify-center items-center shadow-sm">
                    <Loader2 className="w-8 h-8 animate-spin text-[#854C4A]" />
                  </div>
                ) : history.length > 0 ? (
                  <div className="grid gap-6 md:grid-cols-3">
                    {history.map((item) => (
                      <div key={item._id} className="rounded-[1.5rem] border border-[#DBC9C4] bg-white p-6 shadow-sm hover:shadow-md transition duration-300">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-xs font-semibold text-[#854C4A] uppercase tracking-wider">{new Date(item.createdAt).toLocaleDateString('id-ID')}</span>
                          <span className="px-3 py-1 bg-[#F5E5DA] text-[#854C4A] rounded-full text-xs font-medium">{item.confidence}%</span>
                        </div>
                        <h4 className="text-lg font-bold text-[#221A13] font-serif mb-2">{item.enneagramType || item.analysisType}</h4>
                        <p className="text-sm text-[#6E5B42] line-clamp-2">{item.personalityType}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="border border-[#DBC9C4] rounded-[1.5rem] bg-white p-12 text-center shadow-sm">
                    <div className="w-14 h-14 mx-auto mb-5 bg-[#FFF8F4] border border-[#DBC9C4] rounded-full flex items-center justify-center">
                      <Clock className="w-6 h-6 text-[#854C4A]" />
                    </div>
                    <p className="text-lg font-semibold text-[#221A13] font-serif mb-2">Belum ada analisis</p>
                    <p className="text-sm text-[#524342] max-w-md mx-auto">
                      Mulai unggah tulisan tangan pertama Anda untuk melihat wawasan di sini.
                    </p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex justify-between items-center">
                <button
                  onClick={() => {
                    setStep("input");
                    setFile(null);
                    setOriginalFile(null);
                    setPreview(null);
                    setUploadFileName("");
                    setHasCanvasContent(false);
                    setAnalysisResult(null);
                  }}
                  className="px-5 py-2.5 rounded-xl border border-[#DBC9C4] bg-white text-[#854C4A] hover:bg-[#FFF8F4] font-semibold text-sm transition flex items-center gap-2"
                >
                  &larr; Kembali ke Pengisian
                </button>
              </div>
              <div>
                <HasilAnalisis analysis={analysisResult} />
              </div>
            </div>
          )}
        </div>
      </main>

      <LandingFooter />

      <LoginRequiredModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  );
}
