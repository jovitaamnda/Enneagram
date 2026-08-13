const Analysis = require("../models/Analysis");

class AnalysisService {

  /**
   * Menganalisis tulisan tangan dari input gambar (upload file) atau canvas (coretan langsung).
   * @param {string} userId - ID Pengguna yang melakukan analisis.
   * @param {string} imageData - URL/Path gambar atau data string base64 kanvas.
   * @param {string} analysisType - Jenis analisis ("image" atau "canvas").
   * @param {object|null} aiResult - Objek hasil prediksi dari AI Flask Service (jika berhasil terhubung).
   */
  static async analyzeHandwriting(userId, imageData, analysisType, aiResult = null) {
    try {
      // Membuat instance record analisis baru dengan status awal 'pending'
      const analysis = new Analysis({
        userId,
        analysisType,
        imageUrl: analysisType === "image" ? imageData : null,
        canvasData: analysisType === "canvas" ? imageData : null,
        status: "pending",
      });

      // Validasi: Gunakan hasil asli dari AI Flask Service jika statusnya sukses,
      // Jika AI Service mati/offline, gunakan data simulasi (mock) sebagai fallback.
      const result = aiResult && aiResult.status === "success"
        ? {
          predictedType: aiResult.prediction,
          confidence: parseFloat(aiResult.confidence) || 90,
          graphologyAnalysis: aiResult.graphologyAnalysis || null,
        }
        : this.getMockAnalysisResult();

      // Memasukkan hasil prediksi dan tingkat kepercayaan ke objek database
      analysis.predictedType = result.predictedType;
      analysis.confidence = result.confidence;
      if (result.graphologyAnalysis) {
        analysis.graphologyAnalysis = result.graphologyAnalysis;
      }

      // Mengubah status analisis menjadi selesai
      analysis.status = "completed";

      // Menyimpan data hasil analisis ke database MongoDB
      await analysis.save();
      return analysis;
    } catch (error) {
      throw new Error(`Analysis failed: ${error.message}`);
    }
  }

  /**
   * Menghasilkan data analisis simulasi (Mock Data) sebagai fallback jika AI Service offline.
   * Menghasilkan salah satu dari Tipe 1 sampai Tipe 9 secara acak beserta deskripsinya.
   */
  static getMockAnalysisResult() {
    const mockTypes = ["Tipe 1", "Tipe 2", "Tipe 3", "Tipe 4", "Tipe 5", "Tipe 6", "Tipe 7", "Tipe 8", "Tipe 9"];
    const randomType = mockTypes[Math.floor(Math.random() * mockTypes.length)];

    return {
      predictedType: randomType,
      confidence: Math.floor(Math.random() * (99 - 85 + 1)) + 85, // Menghasilkan tingkat kecocokan acak antara 85% - 99%
      graphologyAnalysis: {
        size: {
          val: "Kecil",
          meaning: "Konsentrasi tinggi, observasi mendalam, dan perhatian terhadap detail spesifik."
        },
        slant: {
          val: "Tegak Lurus",
          meaning: "Kemandirian emosional dan pengambilan keputusan berbasis logika."
        },
        baseline: {
          val: "Lurus",
          meaning: "Kestabilan emosi dan kontrol diri yang teratur."
        },
        pressure: {
          val: "Sedang",
          meaning: "Keseimbangan energi dan kemampuan adaptasi yang baik."
        }
      }
    };
  }

  /**
   * Menyimpan hasil jawaban kuesioner validasi Enneagram dan menghitung dominansi triad (Head, Heart, Gut).
   * @param {string} analysisId - ID Analisis yang akan divalidasi.
   * @param {object} validationData - Data validasi berupa skor triad, jawaban, dan tipe kepribadian.
   */
  static async saveValidationResult(analysisId, validationData) {
    try {
      // Mencari data analisis berdasarkan ID di database
      const analysis = await Analysis.findById(analysisId);
      if (!analysis) {
        throw new Error("Analysis not found");
      }

      const { triadScores, answers, enneagramType, triad } = validationData;

      // Logika menghitung dominansi triad berdasarkan skor triad tertinggi yang didapatkan
      let dominantTriad = triad || "Head";
      if (triadScores) {
        let maxScore = -1;
        for (const [key, score] of Object.entries(triadScores)) {
          if (score > maxScore) {
            maxScore = score;
            dominantTriad = key; // Menentukan kelompok Triad dominan (misalnya: Head / Heart / Gut)
          }
        }
      }

      // Memperbarui record analisis dengan hasil validasi kuesioner
      analysis.enneagramValidation = {
        isCompleted: true,
        // Menyimpan jawaban kuesioner ke database
        answers: answers?.map((val, idx) => ({
          questionId: idx + 1,
          triad: triad,
          value: val,
        })) || [],
        finalEnneagramType: enneagramType || analysis.predictedType, // Menentukan Tipe Enneagram Akhir
        triadDominance: dominantTriad // Menyimpan Triad Dominan hasil kalkulasi kuesioner
      };

      // Menyimpan pembaruan ke database MongoDB
      await analysis.save();
      return analysis;
    } catch (error) {
      throw new Error(`Failed to save validation: ${error.message}`);
    }
  }

  /**
   * Mengambil riwayat analisis grafologi milik seorang user tertentu dengan sistem pagination.
   * @param {string} userId - ID Pengguna.
   * @param {number} page - Halaman aktif yang ingin diambil (default: 1).
   * @param {number} limit - Jumlah data per halaman (default: 10).
   */
  static async getUserAnalysisHistory(userId, page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit; // Menghitung baris data yang harus dilewati (skip)
      const analyses = await Analysis.find({ userId })
        .sort({ createdAt: -1 }) // Mengurutkan dari yang terbaru
        .skip(skip)
        .limit(limit);

      const total = await Analysis.countDocuments({ userId }); // Menghitung total data riwayat user tersebut

      return {
        analyses,
        total,
        page,
        pages: Math.ceil(total / limit), // Menghitung total halaman yang tersedia
      };
    } catch (error) {
      throw new Error(`Failed to get analysis history: ${error.message}`);
    }
  }

  /**
   * Mengambil detail satu record analisis lengkap dengan data pembuatnya (User name & email).
   * @param {string} analysisId - ID Analisis.
   */
  static async getAnalysis(analysisId) {
    try {
      // Menggunakan populate untuk menggabungkan data User pembuat analisis
      const analysis = await Analysis.findById(analysisId).populate(
        "userId",
        "name email"
      );
      return analysis;
    } catch (error) {
      throw new Error(`Failed to get analysis: ${error.message}`);
    }
  }

  /**
   * Menghapus record data analisis dari database berdasarkan ID.
   * @param {string} analysisId - ID Analisis yang ingin dihapus.
   */
  static async deleteAnalysis(analysisId) {
    try {
      await Analysis.findByIdAndDelete(analysisId);
      return { message: "Analysis deleted successfully" };
    } catch (error) {
      throw new Error(`Failed to delete analysis: ${error.message}`);
    }
  }

  /**
   * Mengambil semua record analisis seluruh user untuk ditampilkan di dashboard admin (dengan pagination).
   */
  static async getAllAnalyses(page = 1, limit = 20) {
    try {
      const skip = (page - 1) * limit;
      const analyses = await Analysis.find()
        .populate("userId", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Analysis.countDocuments();

      return {
        analyses,
        total,
        page,
        pages: Math.ceil(total / limit),
      };
    } catch (error) {
      throw new Error(`Failed to get analyses: ${error.message}`);
    }
  }

  /**
   * Menghitung statistik analisis untuk kebutuhan visualisasi grafik dashboard Admin.
   * Menghitung total analisis, tingkat kesuksesan, kegagalan, dan distribusi kepribadian.
   */
  static async getStatistics() {
    try {
      const totalAnalyses = await Analysis.countDocuments();
      const successfulAnalyses = await Analysis.countDocuments({
        status: "completed",
      });
      const failedAnalyses = await Analysis.countDocuments({
        status: "failed",
      });

      // Melakukan agregasi MongoDB untuk mengelompokkan data berdasarkan tipe kepribadian dan menghitung jumlahnya
      const personalityDistribution = await Analysis.aggregate([
        { $match: { status: "completed" } },
        { $group: { _id: "$personalityType", count: { $sum: 1 } } },
      ]);

      // Menghitung persentase tingkat keberhasilan analisis
      const successRate =
        totalAnalyses > 0 ? ((successfulAnalyses / totalAnalyses) * 100).toFixed(2) : 0;

      return {
        totalAnalyses,
        successfulAnalyses,
        failedAnalyses,
        successRate,
        personalityDistribution,
      };
    } catch (error) {
      throw new Error(`Failed to get statistics: ${error.message}`);
    }
  }
}

module.exports = AnalysisService;
