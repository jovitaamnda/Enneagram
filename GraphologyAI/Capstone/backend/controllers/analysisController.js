const AnalysisService = require("../services/analysisService");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

// ==============================================================================
// KONFIGURASI MULTER(PENANGANAN UPLOAD FILE)
// ==============================================================================

// Menentukan konfigurasi penyimpanan file gambar tulisan tangan di sisi server
const storage = multer.diskStorage({
  // Menentukan direktori tujuan penyimpanan file upload (folder '../uploads')
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../uploads");
    // Jika direktori belum ada, buat direktorinya secara rekursif
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  // Menentukan nama file agar unik dengan menambahkan timestamp dan angka acak
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}-${file.originalname}`);
  },
});

// Middleware Multer untuk memvalidasi dan memproses file yang diupload
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Membatasi ukuran maksimal file (10MB)
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|bmp|webp/;
    // Validasi kecocokan ekstensi file gambar yang diizinkan
    if (allowed.test(path.extname(file.originalname).toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error("Format file tidak didukung."));
    }
  },
}).single("file"); // Menerima satu berkas saja dengan nama form field "file"

// ==============================================================================
// CONTROLLERS (FUNGSI PENANGANAN ROUTE)
// ==============================================================================

// @route   POST /api/analysis/upload
// @desc    Upload gambar tulisan tangan dan analisis via AI Service
// @access  Private
exports.uploadImage = (req, res) => {
  // Menjalankan middleware upload terlebih dahulu untuk memproses file
  upload(req, res, async (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({ message: uploadErr.message });
    }

    try {
      // Mengambil ID user dari session/auth token (req.user) atau request body
      const userId = req.user?.id || req.user?._id || req.body.userId;

      // Validasi ketersediaan file gambar atau data gambar base64
      if (!req.file && !req.body.imageData) {
        return res.status(400).json({ message: "File gambar atau imageData diperlukan" });
      }

      if (!userId) {
        return res.status(400).json({ message: "userId diperlukan" });
      }

      let aiResult = null;
      // Mengambil URL Flask AI Service dari environment variable (port 5001)
      const aiServiceUrl = process.env.FLASK_AI_URL || "http://127.0.0.1:5001/predict";

      // Jika ada file gambar yang berhasil diupload (multipart upload)
      if (req.file) {
        try {
          // Membuat form-data baru untuk dikirimkan ke Flask AI Service
          const form = new FormData();
          form.append("file", fs.createReadStream(req.file.path), {
            filename: req.file.originalname,
            contentType: req.file.mimetype,
          });

          // Mengirimkan gambar ke Flask AI Service menggunakan Axios
          const aiResponse = await axios.post(aiServiceUrl, form, {
            headers: form.getHeaders(),
            timeout: 30000, // Timeout request selama 30 detik
          });

          // Menyimpan hasil prediksi dari AI Service
          aiResult = aiResponse.data;
        } catch (aiError) {
          // Jika AI service tidak dapat dihubungi atau error, catat di log
          console.warn("[AI Service] Tidak dapat dihubungi, menggunakan mock:", aiError.message);
          // Set null agar sistem menggunakan fallback mock data di AnalysisService
          aiResult = null;
        }
      }

      // Menentukan URL file gambar yang dapat diakses oleh client
      const imageUrl = req.file
        ? `/uploads/${req.file.filename}`
        : null;

      // Memanggil AnalysisService untuk memproses dan menyimpan analisis grafologi ke database
      const analysis = await AnalysisService.analyzeHandwriting(
        userId,
        imageUrl || req.body.imageData,
        "image",
        aiResult
      );

      // Mengembalikan respons sukses berisi data analisis ke frontend
      res.status(201).json({
        message: "Analysis completed successfully",
        analysis,
      });
    } catch (error) {
      console.error("[uploadImage Error]", error.message);
      res.status(500).json({ message: error.message });
    }
  });
};

// @route   POST /api/analysis/canvas
// @desc    Menganalisis gambar coretan tangan dari kanvas gambar langsung
// @access  Private
exports.analyzeCanvas = async (req, res) => {
  try {
    const { userId, canvasData } = req.body;

    if (!canvasData || !userId) {
      return res.status(400).json({ message: "Canvas data and userId required" });
    }

    // Memproses data gambar dari kanvas langsung
    const analysis = await AnalysisService.analyzeHandwriting(
      userId,
      canvasData,
      "canvas"
    );

    res.status(201).json({
      message: "Analysis completed successfully",
      analysis,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PUT /api/analysis/:analysisId/validation
// @desc    Menyimpan hasil jawaban kuesioner validasi tipe Enneagram
// @access  Private
exports.saveValidationResult = async (req, res) => {
  try {
    const { analysisId } = req.params;
    const validationData = req.body;

    // Memastikan data validasi dan jawaban kuesioner dikirimkan
    if (!validationData || !validationData.answers) {
      return res.status(400).json({ message: "Validation data and answers required" });
    }

    // Memperbarui record analisis dengan hasil kuesioner validasi
    const analysis = await AnalysisService.saveValidationResult(
      analysisId,
      validationData
    );

    res.status(200).json({
      message: "Validation result saved successfully",
      analysis,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/analysis/:analysisId
// @desc    Mengambil satu data detail hasil analisis berdasarkan ID
// @access  Private
exports.getAnalysis = async (req, res) => {
  try {
    const { analysisId } = req.params;

    const analysis = await AnalysisService.getAnalysis(analysisId);

    if (!analysis) {
      return res.status(404).json({ message: "Analysis not found" });
    }

    res.status(200).json(analysis);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/analysis/history/:userId
// @desc    Mengambil riwayat analisis grafologi milik seorang user (dengan pagination)
// @access  Private
exports.getUserHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const history = await AnalysisService.getUserAnalysisHistory(
      userId,
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   DELETE /api/analysis/:analysisId
// @desc    Menghapus data hasil analisis
// @access  Private
exports.deleteAnalysis = async (req, res) => {
  try {
    const { analysisId } = req.params;

    await AnalysisService.deleteAnalysis(analysisId);

    res.status(200).json({ message: "Analysis deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/admin/analyses
// @desc    Mengambil semua analisis dari seluruh pengguna (khusus Admin)
// @access  Private/Admin
exports.getAllAnalyses = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const analyses = await AnalysisService.getAllAnalyses(
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json(analyses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/admin/analysis-stats
// @desc    Mengambil statistik analisis (jumlah sukses, gagal, distribusi tipe) untuk dashboard Admin
// @access  Private/Admin
exports.getStatistics = async (req, res) => {
  try {
    const stats = await AnalysisService.getStatistics();

    res.status(200).json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
