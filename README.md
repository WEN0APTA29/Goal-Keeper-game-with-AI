# 🎮 Virtual Goalkeeper - AI Pose Detection Game

Sebuah game interaktif yang menggunakan **Google Teachable Machine Pose Detection** untuk mengontrol gerakan penjaga gawang dengan pose tubuh Anda.

## 🚀 Quick Start

```
1. Buka index.html di browser
2. Paste URL model Teachable Machine
3. Klik "LOAD & START"
4. Posisikan tubuh Anda untuk tangkap bola!
```

## 📋 Requirements

- Browser modern (Chrome/Firefox/Edge)
- Webcam
- Model Teachable Machine dengan 3 class (kiri, kanan, tengah)
- Internet connection

## 🎯 Cara Setup Model

1. **Buat project di:** https://teachablemachine.withgoogle.com/
2. **Pilih:** Pose Project
3. **Training 3 class:**
   - Kiri (pose badan ke kiri)
   - Kanan (pose badan ke kanan)
   - Tengah (pose normal/default)
4. **Export:** Klik Share/Export → Copy link
5. **Paste** ke game dan mainkan!

## 🎮 Gameplay

- **Badan ke KIRI** → Glove bergerak ke kiri
- **Badan ke KANAN** → Glove bergerak ke kanan
- **Badan TEGAK** → Glove di tengah
- **Tangkap bola** untuk dapat poin!
- **Time limit:** 60 detik
- **Lives:** 3 nyawa

## 📊 Game Modes

- **SKOR**: Point yang kamu dapat
- **TIMER**: Sisa waktu main
- **NYAWA**: Jumlah nyawa yang tersisa
- **COMBO**: Tangkapan berturut-turut

## 🛠️ Technical Stack

- **HTML5** - Structure
- **CSS3** - Styling with gradients & animations
- **JavaScript** - Game engine
- **TensorFlow.js** - ML inference
- **Teachable Machine Pose** - Pose detection API
- **Canvas** - Game rendering

## 📁 File Structure

```
static/
├── index.html           (Main game HTML)
├── style.css            (Game styling)
├── game.js              (Game engine & pose detection)
├── SETUP_GUIDE.md       (Detailed setup guide)
└── README.md            (File ini)
```

## 🎨 Features

✅ Real-time pose detection
✅ Smooth gesture recognition
✅ Dynamic difficulty (ball speed increases with score)
✅ Combo system
✅ Score tracking
✅ Lives system
✅ Particle effects
✅ Stadium visualization
✅ Responsive design (desktop optimized)
✅ Auto-class detection (supports multiple class naming conventions)

## 🔧 How It Works

1. **Model Loading**: Memuat Teachable Machine model dari URL
2. **Pose Detection**: Deteksi pose tubuh via webcam (20fps)
3. **Class Mapping**: Otomatis map class names ke left/right/center
4. **Game Loop**: Update game state & render canvas (60fps)
5. **Collision Detection**: Cek apakah glove menyentuh bola
6. **Scoring**: Update score, combo, & lives

## 🎓 Class Detection Algorithm

Sistem akan mencari keyword dalam class names:

| Pose | Keywords |
|------|----------|
| Kiri | kiri, left, l, ← |
| Kanan | kanan, right, r, → |
| Tengah | tengah, center, centre, idle, normal, straight, stand |

Jika tidak bisa detect, akan fallback ke index: 0=kiri, 1=kanan, 2=tengah

## 📱 Browser Compatibility

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome | ✅ Full | Recommended |
| Firefox | ✅ Full | Good |
| Edge | ✅ Full | Good |
| Safari | ⚠️ Limited | May need permission prompts |
| Mobile | ⚠️ Limited | Not optimized for mobile |

## 🐛 Troubleshooting

**Model tidak load?**
- Pastikan URL benar dan diakhiri `/`
- Check internet connection
- Pastikan model adalah Pose Project (bukan Image/Sound)

**Webcam tidak muncul?**
- Refresh page dan izinkan akses kamera
- Check browser permissions
- Pastikan webcam tidak dipakai aplikasi lain

**Pose tidak akurat?**
- Tambah training samples (20+ per class)
- Train di kondisi pencahayaan yang sama
- Gunakan background yang konsisten

Lihat **SETUP_GUIDE.md** untuk tips lebih detail.

## 🎯 How to Improve Model Accuracy

1. **Banyak samples**: 20-30+ per class
2. **Varied poses**: Berbagai batasan & posisi
3. **Good lighting**: Cukup cahaya saat training
4. **Consistent angle**: Kamera always di level mata
5. **Real scenarios**: Training seperti saat main

## 🚀 Performance Tips

- Model inference: ~20 FPS (tetap smooth)
- Game rendering: 60 FPS
- Resolution: 192×144 (optimal balance)
- Use wired internet jika possible

## 📞 Support

Jika ada issueDebug via browser console (F12):
- Class detection logs
- Pose confidence scores
- FPS metrics
- Error messages

## 📄 License

Free to use & modify for educational purposes

## 👨‍💻 Made with ❤️ using TensorFlow.js & Teachable Machine

---

**Let's play! ⚽🎮**
