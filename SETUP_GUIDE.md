# Virtual Goalkeeper - Setup Guide

## 🎮 Game Overview
Virtual Goalkeeper adalah game interaktif yang menggunakan **Google Teachable Machine Pose Model** untuk mendeteksi pose tubuh Anda dan mengontrol gerakan penjaga gawang.

## 📋 Requirements
- Browser modern dengan support WebGL dan WebRTC (Chrome, Firefox, Edge)
- Webcam/Kamera
- Koneksi internet (untuk download model dari Teachable Machine)
- Model Teachable Machine dengan minimal 2-3 class pose

## 🚀 Quick Start

### Step 1: Buat Model di Teachable Machine
1. Buka https://teachablemachine.withgoogle.com/
2. Klik **"Create Project"** → Pilih **"Pose Project"**
3. Klik **"Webcam"** dan ambil sampel pose dengan 3 class:
   - **Class 1: "kiri"** (posisi badan ke kiri)
   - **Class 2: "kanan"** (posisi badan ke kanan)  
   - **Class 3: "tengah"** (posisi badan di tengah/default)
4. Minimal 10-15 sample per class
5. Klik **"Train Model"** (tunggu training selesai)
6. Klik **"Export Model"** → Pilih **"Teachable Machine"**
7. Copy URL model dari bagian "Use my model" → "Link"

### Step 2: Jalankan Game
1. Buka file `index.html` di browser
2. Paste URL model Teachable Machine ke input field
3. Klik **"LOAD & START"**
4. Izinkan akses kamera
5. Tunggu sampai text berubah jadi "🎮 Siap! Bersiap jadi kiper!"

### Step 3: Main Game
- **Posisikan diri depan kamera**
- **Badan ke KIRI** → Glove (sarung tangan) bergerak ke kiri (`◀ KIRI`)
- **Badan ke KANAN** → Glove bergerak ke kanan (`KANAN ▶`)
- **Badan TEGAK** → Glove tetap di tengah (`● CENTER`)
- Tangkap bola dengan timing yang tepat!

## 🎯 Class Naming Convention
Sistem akan otomatis mendeteksi class berdasarkan nama:

### Nama Class yang Dikenali:
**Untuk KIRI:** kiri, left, l, ←
**Untuk KANAN:** kanan, right, r, →
**Untuk TENGAH:** tengah, center, centre, idle, normal, straight, stand, middle, default

### Contoh Class Names yang Valid:
- ✅ "kiri", "kanan", "tengah"
- ✅ "left", "right", "center"
- ✅ "L", "R", "Idle"
- ✅ "Pose Kiri", "Pose Kanan", "Pose Idle"

## 🎮 Game Mechanics

### Scoring System
- **Tangkap bola (Saved):** +10 × combo
- **Tidak tangkap (Miss):** -1 nyawa
- **Max time:** 60 detik

### Lives System
- Mulai dengan 3 nyawa ❤️
- Setiap bola yang terlewat = -1 nyawa
- Game Over jika nyawa habis

### Combo System
- Tangkap berturut-turut = Combo meningkat
- Bola miss = Combo reset ke 0
- Score multiplier dari combo

## 🔧 Troubleshooting

### "Gagal load model: Network error"
- ✅ Pastikan URL model benar (akhir dengan `/`)
- ✅ Check koneksi internet
- ✅ Pastikan model adalah **Pose Project** (bukan Image/Sound)

### Webcam ga muncul atau blank
- ✅ Refresh page dan izinkan akses kamera lagi
- ✅ Cek permission browser untuk webcam
- ✅ Pastikan tidak ada app lain yang pakai webcam

### Pose detection tidak akurat
- ✅ Tambah training samples (minimal 20 per class)
- ✅ Training dalam kondisi pencahayaan yang sama dengan gameplay
- ✅ Model harus melihat pose dari depan, bukan samping
- ✅ Training dengan background yang sama seperti saat main

### Game terasa lag/lambat
- ✅ Tutup tab lain yang berat
- ✅ Reduce browser zoom ke 100%
- ✅ Coba di browser lain (Chrome recommended)

## 📊 Debug Info
Pada webcam preview di bawah, akan tampil:
```
C1:45% | C2:30% | C3:25% → CENTER
```

Artinya:
- **C1** (Class 1 - kiri): 45% confidence
- **C2** (Class 2 - kanan): 30% confidence
- **C3** (Class 3 - tengah): 25% confidence
- **→ CENTER**: Pose aktif saat ini

Pose hanya berubah jika class lain memiliki confidence lebih tinggi 2 frame berturut-turut (untuk stabilitas).

## 🎓 Tips untuk Training Model Terbaik

1. **Lighting**: Training di tempat yang cukup cahaya (minimal natural light)
2. **Angle**: Train dengan kamera di level mata, bukan bawah/atas
3. **Samples**: Minimal 20+ samples per class, berbagai posisi & batasan
4. **Variety**: Gunakan berbagai jenis pakaian & background
5. **Consistency**: Train dan main di tempat dengan kondisi cahaya mirip

## 📱 Mobile Support
Game minimal support mobile, tapi recommended di desktop untuk experience terbaik.

## 🐛 Known Issues
- Pose detection di kondisi cahaya rendah kurang akurat
- Performance optimal di Chrome/Chromium-based browsers

## 🔗 Links
- Teachable Machine: https://teachablemachine.withgoogle.com/
- TensorFlow.js: https://www.tensorflow.org/js
- Project Files: Lihat folder `/static/`

---

## 📝 File Structure
```
/static/
├── index.html       (Main HTML)
├── style.css        (Styling)
├── game.js          (Game Engine & Pose Detection)
└── SETUP_GUIDE.md   (File ini)
```

## 💡 Advanced Tips

### Custom Model Adjustments
Jika pose detection masih tidak akurat, coba:
1. Retrain model dengan lebih banyak samples
2. Gunakan different camera angles
3. Tambahkan "hard negatives" (contoh pose yang sering salah detect)

### Performance Optimization
- Model inference runs at ~20fps (tetap smooth)
- Game rendering at 60fps
- Semicolon jika perlu: reduce webcam resolution di `startWebcam()` function

---

**Happy Playing! 🎉⚽**

Jika ada pertanyaan atau bug, bisa debug lewat console browser (F12 → Console tab)
