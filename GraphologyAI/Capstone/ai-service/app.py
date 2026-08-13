import os
import cv2
import numpy as np
import tensorflow as tf
from flask import Flask, request, jsonify
from flask_cors import CORS

# ==============================================================================
# INISIALISASI APLIKASI & MIDDLEWARE
# ==============================================================================

# Membuat instance aplikasi Flask untuk membuat web server/API
app = Flask(__name__)

# Mengaktifkan CORS (Cross-Origin Resource Sharing) agar aplikasi Frontend atau Backend (Express) 
# dari domain/port yang berbeda dapat mengakses API Flask ini tanpa terblokir keamanan browser
CORS(app, resources={r"/*": {"origins": "*"}})

# ==============================================================================
# KONFIGURASI & KONSTANTA
# ==============================================================================

# Jalur file model Deep Learning TensorFlow (.h5) yang digunakan untuk klasifikasi tulisan tangan
MODEL_PATH = 'best_grapho_model.h5'

# Ekstensi file gambar yang diizinkan untuk dikirim dan diproses oleh server
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'bmp', 'webp'}

# Daftar label keluaran klasifikasi dari model AI, mewakili Tipe 1 sampai Tipe 9 pada Enneagram
LABELS = ['Tipe 1', 'Tipe 2', 'Tipe 3', 'Tipe 4', 'Tipe 5', 'Tipe 6', 'Tipe 7', 'Tipe 8', 'Tipe 9']

# Peta analisis grafologi untuk mencocokkan setiap tipe kepribadian Enneagram 
# dengan ciri khas tulisan tangannya (ukuran, kemiringan, garis dasar, dan tekanan) beserta maknanya.
GRAPHOLOGY_MAP = {
    'Tipe 1': {'size': {'val': 'Kecil & Rapi', 'meaning': 'Kedisiplinan & standar tinggi.'}, 'slant': {'val': 'Tegak Lurus', 'meaning': 'Pengendalian emosi kuat.'}, 'baseline': {'val': 'Lurus', 'meaning': 'Kestabilan prinsip.'}, 'pressure': {'val': 'Kuat', 'meaning': 'Komitmen teguh.'}},
    'Tipe 2': {'size': {'val': 'Sedang & Membulat', 'meaning': 'Kehangatan & empati tinggi.'}, 'slant': {'val': 'Miring Kanan', 'meaning': 'Orientasi pada orang lain.'}, 'baseline': {'val': 'Naik Sedikit', 'meaning': 'Optimisme.'}, 'pressure': {'val': 'Sedang', 'meaning': 'Kelembutan & kepedulian.'}},
    'Tipe 3': {'size': {'val': 'Besar & Dinamis', 'meaning': 'Ambisi & ingin menonjol.'}, 'slant': {'val': 'Miring Kanan', 'meaning': 'Fokus pada pencapaian.'}, 'baseline': {'val': 'Lurus & Cepat', 'meaning': 'Efisiensi tinggi.'}, 'pressure': {'val': 'Kuat', 'meaning': 'Dorongan kompetitif.'}},
    'Tipe 4': {'size': {'val': 'Bervariasi', 'meaning': 'Fluktuasi emosi & kekayaan batin.'}, 'slant': {'val': 'Bervariasi', 'meaning': 'Dunia emosi yang kompleks.'}, 'baseline': {'val': 'Bergelombang', 'meaning': 'Kreativitas & kepekaan.'}, 'pressure': {'val': 'Beragam', 'meaning': 'Intensitas perasaan dalam.'}},
    'Tipe 5': {'size': {'val': 'Kecil', 'meaning': 'Konsentrasi tinggi & fokus detail.'}, 'slant': {'val': 'Tegak Lurus', 'meaning': 'Kemandirian emosional & logika.'}, 'baseline': {'val': 'Lurus', 'meaning': 'Kontrol diri teratur.'}, 'pressure': {'val': 'Ringan-Sedang', 'meaning': 'Kehati-hatian.'}},
    'Tipe 6': {'size': {'val': 'Sedang & Rapat', 'meaning': 'Kebutuhan keamanan lingkungan.'}, 'slant': {'val': 'Tegak/Kiri', 'meaning': 'Kehati-hatian & kewaspadaan.'}, 'baseline': {'val': 'Bergelombang', 'meaning': 'Antisipasi risiko.'}, 'pressure': {'val': 'Bervariasi', 'meaning': 'Dinamika ragu & yakin.'}},
    'Tipe 7': {'size': {'val': 'Besar & Cepat', 'meaning': 'Pikiran aktif & antusias.'}, 'slant': {'val': 'Miring Kanan Jauh', 'meaning': 'Spontanitas tinggi.'}, 'baseline': {'val': 'Tidak Teratur', 'meaning': 'Fleksibilitas & kebebasan.'}, 'pressure': {'val': 'Ringan', 'meaning': 'Ketidaksukaan pada tekanan.'}},
    'Tipe 8': {'size': {'val': 'Besar & Dominan', 'meaning': 'Kepercayaan diri & dominasi.'}, 'slant': {'val': 'Miring Kanan', 'meaning': 'Ketegasan & keberanian.'}, 'baseline': {'val': 'Lurus & Tegas', 'meaning': 'Berani ambil kendali.'}, 'pressure': {'val': 'Sangat Kuat', 'meaning': 'Vitalitas & intensitas.'}},
    'Tipe 9': {'size': {'val': 'Sedang & Membulat', 'meaning': 'Pembawaan tenang & akomodatif.'}, 'slant': {'val': 'Tegak/Kanan', 'meaning': 'Keseimbangan & kedamaian.'}, 'baseline': {'val': 'Lurus & Stabil', 'meaning': 'Ketenangan batin.'}, 'pressure': {'val': 'Ringan-Sedang', 'meaning': 'Kemampuan mengalah.'}},
}

# ==============================================================================
# INISIALISASI MODEL AI (DEEP LEARNING)
# ==============================================================================

# Mencoba memuat model Keras (.h5) secara otomatis saat server Flask pertama kali dijalankan.
try:
    model = tf.keras.models.load_model(MODEL_PATH)
    print(f"[INFO] Model loaded successfully from {MODEL_PATH}")
except Exception as e:
    model = None
    print(f"[WARNING] Model failed to load: {e}")

# ==============================================================================
# FUNGSI PEMBANTU (HELPERS)
# ==============================================================================

def allowed_file(filename):
    """
    Fungsi untuk memvalidasi apakah ekstensi file gambar yang dikirimkan oleh pengguna
    sesuai dengan format gambar yang diizinkan (PNG, JPG, JPEG, dll.).
    """
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def preprocess_image(image_stream):
    """
    Fungsi preprocessing gambar sebelum dimasukkan ke model AI:
    1. Mengubah input file stream gambar menjadi array byte numpy.
    2. Mendekode byte gambar menjadi format Grayscale (hitam-putih) menggunakan OpenCV.
    3. Mengubah ukuran (resize) dimensi gambar menjadi 128x128 pixel (sesuai input model).
    4. Melakukan ekualisasi histogram (equalizeHist) untuk menyeimbangkan kontras pencahayaan gambar.
    5. Menginversi warna gambar (bitwise_not) agar latar belakang menjadi hitam dan tulisan menjadi putih (atau sebaliknya) sesuai kebutuhan model.
    6. Mengubah tipe data ke float32 dan menormalisasi nilainya ke rentang [0, 1] dengan membaginya dengan 255.0.
    7. Menambahkan dimensi batch agar bentuk array siap dibaca model TensorFlow: (1, 128, 128, 1).
    """
    file_bytes = np.frombuffer(image_stream.read(), np.uint8)
    if len(file_bytes) == 0: raise ValueError("File kosong")
    
    img = cv2.imdecode(file_bytes, cv2.IMREAD_GRAYSCALE)
    if img is None: raise ValueError("Format gambar tidak valid")

    img = cv2.resize(img, (128, 128))
    img = cv2.equalizeHist(img)
    img = cv2.bitwise_not(img)
    img = img.astype("float32") / 255.0
    return np.expand_dims(np.expand_dims(img, axis=-1), axis=0)

# ==============================================================================
# ROUTES (API ENDPOINTS)
# ==============================================================================

@app.route('/', methods=['GET'])
def home():
    """
    Endpoint Root (GET /)
    Berfungsi untuk mengecek apakah server AI Service Flask ini sedang berjalan aktif atau tidak.
    Biasanya diakses untuk pengujian koneksi awal (health check).
    """
    return jsonify({'status': 'active', 'message': 'AI Service Grafologi Aktif!'})

@app.route('/predict', methods=['POST'])
def predict():
    """
    Endpoint Prediksi (POST /predict)
    Endpoint utama yang dipanggil oleh backend utama (Express) untuk menganalisis gambar tulisan tangan.
    
    Langkah Alur Kerja:
    1. Validasi apakah ada file gambar dengan nama field 'file' di dalam request form-data.
    2. Validasi ekstensi file menggunakan fungsi `allowed_file`.
    3. Melakukan preprocessing gambar melalui fungsi `preprocess_image`.
    4. Memasukkan gambar yang telah diproses ke model TensorFlow (`model.predict`).
    5. Mengambil indeks dengan probabilitas tertinggi dari hasil prediksi (`np.argmax`).
    6. Mengambil label teks ('Tipe 1' - 'Tipe 9') berdasarkan indeks prediksi tersebut.
    7. Mengambil konfigurasi detail grafologi dari `GRAPHOLOGY_MAP` berdasarkan label tipe kepribadian tersebut.
    8. Mengembalikan respons JSON berisi tipe prediksi, tingkat kepercayaan (confidence), dan detail analisis grafologinya.
    """
    if 'file' not in request.files:
        return jsonify({'error': 'File gambar diperlukan'}), 400

    file = request.files['file']
    if file.filename == '' or not allowed_file(file.filename):
        return jsonify({'error': 'Format file tidak didukung'}), 400

    try:
        if model is None:
            return jsonify({'error': 'Model AI tidak tersedia. Gunakan fallback backend.'}), 503

        # Lakukan preprocessing pada file gambar
        processed_img = preprocess_image(file.stream)
        
        # Jalankan prediksi model AI TensorFlow
        prediction = model.predict(processed_img)
        
        # Ambil kelas dengan nilai probabilitas tertinggi
        class_idx = int(np.argmax(prediction))
        
        result_label = LABELS[class_idx]
        confidence = float(np.max(prediction))

        # Mengembalikan respons sukses ke Express backend
        return jsonify({
            'status': 'success',
            'prediction': result_label,
            'confidence': round(confidence * 100, 2),
            'graphologyAnalysis': GRAPHOLOGY_MAP.get(result_label, GRAPHOLOGY_MAP['Tipe 5']),
            'message': 'Analisis Grafologi Selesai'
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==============================================================================
# MENJALANKAN SERVER
# ==============================================================================
if __name__ == '__main__':
    # Mengambil port dari environment variable jika diset (misalnya di Heroku/deployments),
    # jika tidak diset maka menggunakan port bawaan 5001.
    port = int(os.environ.get("PORT", 5001))
    
    # Menjalankan server Flask agar mendengarkan request dari luar pada host '0.0.0.0' dan port tersebut.
    app.run(host='0.0.0.0', port=port, debug=True)


