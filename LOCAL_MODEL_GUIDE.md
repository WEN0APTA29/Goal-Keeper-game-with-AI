# 📥 Setup Model Lokal - Virtual Goalkeeper

## ✅ **Kenapa Model Lokal Lebih Baik?**

| Aspek | Model URL | Model Lokal |
|-------|----------|-------------|
| CORS Error | ❌ Sering | ✅ Tidak ada |
| Speed | 🐢 Lambat | ⚡ Cepat |
| Reliability | ⚠️ Tergantung internet | ✅ Always works |
| Network | ❌ Perlu internet | ✅ Bisa offline |

---

## 📥 **Step 1: Download Model dari Teachable Machine**

### Metode A: Export Model (Recommended)
1. Buka model Anda di: https://teachablemachine.withgoogle.com/
2. Klik tab **"Export Model"** (di atas tombol Publish)
3. Pilih format: **TensorFlow.js**
4. Ada 2 opsi:
   - **"Download my model"** - Download sebagai ZIP ✅ (Pilih ini)
   - **"Upload my model"** - Upload ke cloud storage
5. Klik **"Download my model"**
6. Browser akan download file `.zip`

### Metode B: Langsung Dari Share Link
1. Klik "Share" / tombol share di model Teachable Machine
2. Copy link model
3. Format URL akan seperti: `https://teachablemachine.withgoogle.com/models/XXXXX/`

---

## 📂 **Step 2: Extract & Copy Files ke Folder Proyek**

### Struktur Folder Setelah Extract:
```
model_uPtj7qqFe/ (nama folder dari ZIP download)
├── model.json
├── metadata.json
├── model.weights.bin
└── model_web (folder tambahan - bisa ignore)
```

### Target Folder di Proyek:
```
d:\Uprak Informatika Virtual GoalKeeper\
└── static\
    ├── index.html
    ├── game.js
    ├── style.css
    └── model/          ← BUAT FOLDER INI
        ├── model.json
        ├── metadata.json
        └── model.weights.bin
```

### Cara Copy:
1. **Extract ZIP** → dapat folder dengan 4 file
2. **Buat folder baru** di `static/` dengan nama `model`
3. **Copy 3 file ke dalam folder `model/`:**
   - `model.json`
   - `metadata.json`
   - `model.weights.bin`

---

## 🎮 **Step 3: Load Model Lokal di Game**

### Di Input Field, Ketik Salah Satu:
```
local
atau
lokal
```

### Contoh:
```
Input field: [local] ← Ketik "local" atau "lokal"
Klik: "LOAD & START"
```

---

## 📋 **Checklist Sebelum Main**

- [ ] Model sudah di-download dari Teachable Machine
- [ ] Folder `static/model/` sudah dibuat
- [ ] 3 file ada di folder `static/model/`:
  - [ ] `model.json`
  - [ ] `metadata.json`
  - [ ] `model.weights.bin`
- [ ] File sizes sama dengan di ZIP:
  - `model.json` - ~15KB
  - `metadata.json` - ~500 bytes
  - `model.weights.bin` - ~5-50MB (tergantung model)
- [ ] Refresh page browser (Ctrl+F5)
- [ ] Buka Console (F12) dan lihat logs

---

## 🔍 **Debug: Cek Apakah Model Lokal Terbaca**

Buka tab Console (F12) dan lihat:

### ✅ Jika Berhasil:
```
📂 Loading LOCAL model from /model/
📥 Model path: ./model/model.json
[downloading model.json...]
[downloading model.weights.bin...]
✅ Model berhasil dimuat
✅ Model loaded! Classes: kiri, kanan, tengah
📷 Memulai kamera...
🎮 Siap bermain!
```

### ❌ Jika Error:
```
❌ Gagal load model lokal: Failed to fetch ./model/model.json
```

**Solusi:**
- Pastikan folder struktur benar: `static/model/`
- Pastikan file names EXACT (case-sensitive):
  - ✅ `model.json`
  - ✅ `metadata.json`
  - ✅ `model.weights.bin`
- Refresh page (Ctrl+F5 - clear cache)

---

## 🔄 **Fallback: Kalau Masih Gagal**

Jika local model masih error, system akan **automatic fallback ke cara lama (URL)**:

1. Paste URL dari Teachable Machine di input
2. Contoh: `https://teachablemachine.withgoogle.com/models/uPtj7qqFe/`
3. Klik "LOAD & START"

---

## 📊 **File Size Reference**

Jika download berhasil, file sizes kira-kira:

| File | Size |
|------|------|
| model.json | ~15 KB |
| metadata.json | ~500 bytes |
| model.weights.bin | 5-50 MB |

Jika ada file yang jauh lebih kecil/besar, mungkin corrupt.

---

## 🎯 **Quick Reference**

```
UNTUK LOAD MODEL LOKAL:
1. Input: "local" (atau "lokal")
2. Klik: LOAD & START
3. Done! 🎉

UNTUK LOAD DARI URL:
1. Input: https://teachablemachine.withgoogle.com/models/XXXXX/
2. Klik: LOAD & START
3. Done! 🎉
```

---

## 💡 **Tips Optimal**

- **Gunakan model lokal** untuk development & testing (lebih cepat)
- **Gunakan URL dari Teachable Machine** untuk sharing dengan orang lain (mereka tidak perlu download file)
- **Combine keduanya**: user bisa pilih salah satu mode di input field

---

**Enjoy playing! ⚽🎮**
