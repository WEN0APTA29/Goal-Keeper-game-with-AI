/* ═══════════════════════════════════════════════════════════════════
   VIRTUAL GOALKEEPER – GAME ENGINE
   Pose: Teachable Machine Pose model
   ═══════════════════════════════════════════════════════════════════ */

// ── GLOBALS ──────────────────────────────────────────────────────────
const DEFAULT_MODEL_URL = 'https://teachablemachine.withgoogle.com/models/uPtj7qqFe/';

// Class index mapping (auto-detected after model loads)
// Format: { leftIdx: number, rightIdx: number, centerIdx: number }
let classMap = null;

let model, webcam, poseCanvas, poseCtx;
let gameCanvas, ctx;
let bgCanvas, bgCtx;

let gameState = 'loading'; // 'loading' | 'modelload' | 'levelselect' | 'playing' | 'gameover'
let gameDifficulty = 'normal'; // 'easy' | 'normal' | 'hard' | 'extreme'
let score = 0, lives = 3, combo = 0, maxCombo = 0;
let timeLeft = 60;
let timerInterval = null;
let savedBalls = 0, missedBalls = 0;
let totalBalls = 0;

// Ball gameplay parameters (will be adjusted per difficulty)
let BALL_SPEED_MULTIPLIER = 1.6;
let BALL_SPAWN_INTERVAL = 1800;

// Pose state
let poseLeft = 0, poseRight = 0, poseCenter = 0;
let currentPose = 'center';
let lastRawPose = 'center';
let poseConfirmCount = 0;
let smoothedPoseLeft = 0, smoothedPoseRight = 0, smoothedPoseCenter = 0;

// Goalkeeper glove
const GLOVE = {
  x: 0, y: 0,       // current position
  tx: 0, ty: 0,     // target position
  w: 90, h: 90,     // default, will be adjusted by resizeGameCanvas
  side: 'center',   // 'left' | 'right' | 'center'
  lerp: 0.12,
};

// Ball
const BALL = {
  active: false,
  x: 0, y: 0,
  vx: 0, vy: 0,
  r: 22,            // default, will be adjusted by resizeGameCanvas
  targetSide: 'left', // 'left' | 'right'
  phase: 'idle',      // 'idle' | 'incoming' | 'result'
  caught: false,
};

// Goal Net positions (will be set from canvas size)
const NET = { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };

// Particles
let particles = [];

// ── BG PARTICLES ─────────────────────────────────────────────────────
function initBG() {
  bgCanvas = document.getElementById('bgCanvas');
  bgCtx = bgCanvas.getContext('2d');
  resizeBG();
  window.addEventListener('resize', resizeBG);
  animateBG();
}

let bgParticles = [];
function resizeBG() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
  bgParticles = Array.from({ length: 60 }, () => ({
    x: Math.random() * bgCanvas.width,
    y: Math.random() * bgCanvas.height,
    r: Math.random() * 2 + 0.5,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3,
    a: Math.random() * 0.5 + 0.1,
  }));
}

function animateBG() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  for (const p of bgParticles) {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0) p.x = bgCanvas.width;
    if (p.x > bgCanvas.width) p.x = 0;
    if (p.y < 0) p.y = bgCanvas.height;
    if (p.y > bgCanvas.height) p.y = 0;
    bgCtx.beginPath();
    bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(0,230,118,${p.a})`;
    bgCtx.fill();
  }
  requestAnimationFrame(animateBG);
}

// ── SCREEN NAVIGATION ─────────────────────────────────────────────────
function showScreen(screenName) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const screen = document.getElementById(`screen-${screenName}`);
  if (screen) screen.classList.add('active');
  gameState = screenName;
}

function startLoadingSequence() {
  showScreen('loading');
  gameState = 'loading';
  const loadingText = document.getElementById('loadingText');
  
  // Simulate loading
  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 30;
    if (progress >= 100) {
      clearInterval(interval);
      loadingText.textContent = 'Siap!';
      setTimeout(() => showModelLoadScreen(), 500);
    } else {
      loadingText.textContent = `Loading... ${Math.floor(progress)}%`;
    }
  }, 300);
}

function showModelLoadScreen() {
  showScreen('modelload');
  gameState = 'modelload';
}

function showLevelSelectScreen() {
  showScreen('levelselect');
  gameState = 'levelselect';
}

function goHome() {
  gameState = 'modelload';
  showScreen('modelload');
}

// ── MODEL LOADING ─────────────────────────────────────────────────────
async function loadModel() {
  const urlInput = document.getElementById('modelURL').value.trim();
  const status = document.getElementById('loadStatus');

  if (!urlInput) {
    status.textContent = '⚠ Masukkan URL model dulu!';
    return;
  }

  status.textContent = '⏳ Loading model...';
  status.style.color = '#ffd600';
  document.getElementById('btnLoad').disabled = true;

  try {
    let modelURL = urlInput;
    
    // Check if user wants to use LOCAL model
    if (urlInput.toLowerCase() === 'local' || urlInput.toLowerCase() === 'lokal') {
      console.log('📂 Loading LOCAL model from /model/');
      const tmPoseURL = './model/model.json';
      const metaURL = './model/metadata.json';
      
      status.textContent = '⏳ Loading local model...';
      console.log('📥 Model path:', tmPoseURL);
      
      model = await tmPose.load(tmPoseURL, metaURL).catch(e => {
        console.error('Model load error:', e);
        throw new Error('Gagal load model lokal: ' + e.message);
      });
    } else {
      // Load from URL (Teachable Machine)
      if (!modelURL.endsWith('/')) modelURL += '/';
      const tmPoseURL = modelURL + 'model.json';
      const metaURL = modelURL + 'metadata.json';

      console.log('🔄 Loading model dari URL:', modelURL);
      status.textContent = '⏳ Loading model.json...';
      console.log('📥 Model URL:', tmPoseURL);

      model = await tmPose.load(tmPoseURL, metaURL).catch(e => {
        console.error('Model load error:', e);
        throw new Error('Gagal load model: ' + e.message);
      });
    }

    console.log('✅ Model berhasil dimuat');
    status.textContent = '✅ Model loaded! Deteksi class...';

    // ── GET CLASS NAMES ───────────────────────────────────────────────
    // Try to get class names from model metadata
    let classNames = [];
    
    try {
      // Method 1: Try getTotalClasses if available
      if (model.getTotalClasses) {
        const totalClasses = model.getTotalClasses();
        console.log('📋 Total classes:', totalClasses);
        
        // Default class names based on count
        if (totalClasses === 3) {
          classNames = ['kiri', 'kanan', 'tengah'];
        } else if (totalClasses === 2) {
          classNames = ['kiri', 'kanan'];
        } else {
          classNames = Array.from({ length: totalClasses }, (_, i) => `Class ${i + 1}`);
        }
      } else {
        // Fallback: assume 3 classes
        classNames = ['kiri', 'kanan', 'tengah'];
      }
      
      console.log('📋 Class names:', classNames);
    } catch(e) {
      console.warn('⚠️ Error getting class names, using fallback:', e.message);
      classNames = ['kiri', 'kanan', 'tengah'];
    }

    status.textContent = `✅ Model loaded! Classes: ${classNames.join(', ')}`;
    status.style.color = '#00e676';

    // Map class names → left/right/center
    classMap = buildClassMap(classNames);
    console.log('🗺️ Class mapping:', classMap);

    status.textContent = '📷 Memulai kamera...';
    status.style.color = '#ffd600';

    await startWebcam();
    status.textContent = '🎮 Siap bermain! Posisikan diri Anda.';
    status.style.color = '#00e676';
    status.textContent = '🎮 Pilih level untuk memulai!';
    status.style.color = '#00e676';
    setTimeout(() => showLevelSelectScreen(), 1500);

  } catch (err) {
    console.error('❌ Model load error:', err);
    const errorMsg = err.message || 'Network error atau URL tidak valid';
    status.textContent = '❌ ' + errorMsg;
    status.style.color = '#ff1744';
    document.getElementById('btnLoad').disabled = false;
    
    // Show more detailed debug info
    console.log('Debug info:');
    console.log('- tmPose available?', typeof tmPose !== 'undefined');
    console.log('- Error full:', err);
  }
}

// ── CLASS MAP BUILDER ─────────────────────────────────────────────────
// Tries to figure out which class index = left / right / center
// by matching keywords in multiple languages
function buildClassMap(classNames) {
  const leftKw   = ['left','kiri','l','←'];
  const rightKw  = ['right','kanan','r','→'];
  const centerKw = ['center','centre','idle','tengah','normal','straight','stand','middle','default'];

  let leftIdx = -1, rightIdx = -1, centerIdx = -1;

  // Case-insensitive matching
  classNames.forEach((name, i) => {
    if (!name) return;
    const n = name.toLowerCase().replace(/[\s_\-]/g, '');
    
    if (leftKw.some(k => n.includes(k)))   leftIdx   = i;
    if (rightKw.some(k => n.includes(k)))  rightIdx  = i;
    if (centerKw.some(k => n.includes(k))) centerIdx = i;
  });

  console.log(`🔍 Match results: left=${leftIdx}, right=${rightIdx}, center=${centerIdx}`);

  // Fallback: if exactly 3 classes, assume: 0=kiri, 1=kanan, 2=tengah
  if (classNames.length === 3 && (leftIdx === -1 || rightIdx === -1)) {
    console.warn('⚠️ Auto-mapped 3-class model: Class 0=kiri, Class 1=kanan, Class 2=tengah');
    return { leftIdx: 0, rightIdx: 1, centerIdx: 2 };
  }

  // Fallback: 2 classes → assume 0=kiri, 1=kanan
  if (classNames.length === 2 && leftIdx === -1 && rightIdx === -1) {
    console.warn('⚠️ Auto-mapped 2-class model: Class 0=kiri, Class 1=kanan');
    return { leftIdx: 0, rightIdx: 1, centerIdx: -1 };
  }

  // If we got some matches, use them
  if (leftIdx !== -1 && rightIdx !== -1) {
    if (centerIdx === -1 && classNames.length >= 3) {
      // Try to find center by elimination
      for (let i = 0; i < classNames.length; i++) {
        if (i !== leftIdx && i !== rightIdx) {
          centerIdx = i;
          break;
        }
      }
    }
    console.log(`✅ Final mapping: left=${leftIdx}, right=${rightIdx}, center=${centerIdx}`);
    return { leftIdx, rightIdx, centerIdx };
  }

  // Last resort fallback
  console.warn('⚠️ Fallback: pakai index 0=kiri, 1=kanan, 2=tengah');
  return { leftIdx: 0, rightIdx: 1, centerIdx: 2 };
}

// ── WEBCAM ────────────────────────────────────────────────────────────
async function startWebcam() {
  const video = document.getElementById('webcam');
  poseCanvas = document.getElementById('poseCanvas');
  poseCtx = poseCanvas.getContext('2d');

  try {
    console.log('🎥 Memulai webcam...');
    webcam = new tmPose.Webcam(192, 144, true);
    await webcam.setup({ facingMode: 'user' });
    await webcam.play();
    console.log('✅ Webcam berhasil diinisialisasi');

    // Use TM webcam canvas
    if (webcam.canvas) {
      const camContainer = document.querySelector('.cam-container');
      // Hapus video element asli jika ada
      if (video && video.parentNode) {
        try { video.parentNode.removeChild(video); } catch(e) {}
      }
      webcam.canvas.style.cssText = `
        position:absolute;top:0;left:0;width:100%;height:100%;
        object-fit:cover;z-index:1;
      `;
      camContainer.appendChild(webcam.canvas);
    }

    poseCanvas.width  = 192;
    poseCanvas.height = 144;
    poseLoop();
  } catch (err) {
    console.error('❌ Webcam error:', err);
    const status = document.getElementById('loadStatus');
    status.textContent = '❌ Webcam error: Silakan izinkan akses kamera';
    status.style.color = '#ff1744';
    document.getElementById('btnLoad').disabled = false;
    throw err;
  }
}

// ── POSE DETECTION LOOP ───────────────────────────────────────────────
// Berjalan TERPISAH dari gameLoop di ~20fps biar gak nge-block rendering
let poseRunning = false;
let poseLoopErrors = 0;
const MAX_POSE_ERRORS = 5;

async function poseLoop() {
  if (!model || !webcam) return;
  if (poseRunning) return;
  poseRunning = true;

  try {
    // Update webcam
    await webcam.update();

    // Check webcam canvas valid
    if (!webcam.canvas || webcam.canvas.width === 0 || webcam.canvas.height === 0) {
      console.warn('⚠️ Webcam canvas not ready');
      poseRunning = false;
      setTimeout(poseLoop, 50);
      return;
    }

    // Estimate pose - ini yang bisa error tf.fromPixels
    const { pose, posenetOutput } = await model.estimatePose(webcam.canvas);
    
    // Get predictions
    const predictions = await model.predict(posenetOutput);

    // Reset error counter jika predict berhasil
    poseLoopErrors = 0;

    if (!predictions || predictions.length === 0) {
      console.warn('⚠️ No predictions returned');
      poseRunning = false;
      setTimeout(poseLoop, 50);
      return;
    }

    // Parse predictions using classMap
    poseLeft = 0; poseRight = 0; poseCenter = 0;
    if (classMap) {
      if (classMap.leftIdx   >= 0 && predictions[classMap.leftIdx])   poseLeft   = predictions[classMap.leftIdx].probability   || 0;
      if (classMap.rightIdx  >= 0 && predictions[classMap.rightIdx])  poseRight  = predictions[classMap.rightIdx].probability  || 0;
      if (classMap.centerIdx >= 0 && predictions[classMap.centerIdx]) poseCenter = predictions[classMap.centerIdx].probability || 0;
    } else {
      // Fallback: manual parsing
      for (const p of predictions) {
        const name = (p.className || '').toLowerCase();
        if (name.includes('left')  || name.includes('kiri'))   poseLeft   = Math.max(poseLeft, p.probability);
        if (name.includes('right') || name.includes('kanan'))  poseRight  = Math.max(poseRight, p.probability);
        if (name.includes('center')|| name.includes('idle') ||
            name.includes('tengah')|| name.includes('normal')) poseCenter = Math.max(poseCenter, p.probability);
      }
    }

    // Apply smoothing (exponential moving average)
    const alpha = 0.3;
    smoothedPoseLeft   = smoothedPoseLeft * (1 - alpha) + poseLeft * alpha;
    smoothedPoseRight  = smoothedPoseRight * (1 - alpha) + poseRight * alpha;
    smoothedPoseCenter = smoothedPoseCenter * (1 - alpha) + poseCenter * alpha;

    // ── WINNER TAKES ALL (no threshold) ──────────────────────────────
    let maxProb = -1, maxIdx = -1;
    predictions.forEach((p, i) => {
      if (p && p.probability > maxProb) { maxProb = p.probability; maxIdx = i; }
    });

    // Map index pemenang ke pose
    let rawPose = 'center';
    if (classMap && maxIdx >= 0) {
      if (maxIdx === classMap.leftIdx)        rawPose = 'left';
      else if (maxIdx === classMap.rightIdx)  rawPose = 'right';
      else                                    rawPose = 'center';
    }

    // DEBUG: tampilkan semua class + pemenang
    const debugStr = predictions
      .map((p,i) => {
        const prob = p && p.probability ? (p.probability * 100).toFixed(0) : '0';
        const mark = i === maxIdx ? '✓' : ' ';
        return `${mark}C${i+1}:${prob}%`;
      })
      .join(' | ');
    const debugEl = document.getElementById('debugPose');
    if (debugEl) debugEl.textContent = `${debugStr} → ${rawPose.toUpperCase()}`;

    // Smoothing — hanya pindah pose kalau konsisten 2 frame berturut-turut
    if (rawPose !== lastRawPose) {
      lastRawPose = rawPose;
      poseConfirmCount = 1;
    } else {
      poseConfirmCount++;
    }
    if (poseConfirmCount >= 2) currentPose = rawPose;

    // Update UI bars & indicator
    requestAnimationFrame(() => {
      document.getElementById('barLeft').style.width  = (smoothedPoseLeft  * 100) + '%';
      document.getElementById('barRight').style.width = (smoothedPoseRight * 100) + '%';
      const ind = document.getElementById('poseIndicator');
      ind.textContent = currentPose === 'left' ? '◀ KIRI' :
                        currentPose === 'right' ? 'KANAN ▶' : '● CENTER';
      ind.style.color = currentPose === 'left' ? '#2979ff' :
                        currentPose === 'right' ? '#ff1744' : '#00e676';
    });

    // Draw skeleton ke poseCanvas
    if (pose) drawPose(pose);

  } catch(e) {
    poseLoopErrors++;
    const errorMsg = e.message || e.toString();
    console.error(`⚠️ Pose loop error (${poseLoopErrors}/${MAX_POSE_ERRORS}):`, errorMsg);
    
    // Jika error terus menerus, berhenti
    if (poseLoopErrors >= MAX_POSE_ERRORS) {
      console.error('❌ Terlalu banyak pose errors, stopping poseLoop');
      const status = document.getElementById('loadStatus');
      if (status) status.textContent = '⚠️ Pose detection error - game masih jalan dengan kontrol manual';
      poseRunning = false;
      return;
    }
  }

  poseRunning = false;
  setTimeout(poseLoop, 50);
}

function drawPose(pose) {
  poseCtx.clearRect(0, 0, poseCanvas.width, poseCanvas.height);
  const kp = pose.keypoints;
  if (!kp) return;

  // Draw connections
  const connections = [
    [5,6],[5,7],[7,9],[6,8],[8,10],
    [5,11],[6,12],[11,12],[11,13],[13,15],[12,14],[14,16],
  ];
  poseCtx.strokeStyle = 'rgba(0,230,118,0.6)';
  poseCtx.lineWidth = 2;
  for (const [a, b] of connections) {
    if (kp[a] && kp[b] && kp[a].score > 0.3 && kp[b].score > 0.3) {
      poseCtx.beginPath();
      poseCtx.moveTo(kp[a].position.x, kp[a].position.y);
      poseCtx.lineTo(kp[b].position.x, kp[b].position.y);
      poseCtx.stroke();
    }
  }

  // Draw keypoints
  for (const k of kp) {
    if (k.score > 0.3) {
      poseCtx.beginPath();
      poseCtx.arc(k.position.x, k.position.y, 3, 0, Math.PI * 2);
      poseCtx.fillStyle = '#c6ff00';
      poseCtx.fill();
    }
  }
}

// ── GAME INIT ─────────────────────────────────────────────────────────
function startGame(difficulty = 'normal') {
  gameDifficulty = difficulty;
  
  // Set game parameters based on difficulty
  const difficultySettings = {
    easy:    { time: 90, ballSpeed: 1.2, ballFreq: 2200 },
    normal:  { time: 60, ballSpeed: 1.6, ballFreq: 1800 },
    hard:    { time: 45, ballSpeed: 2.2, ballFreq: 1400 },
    extreme: { time: 30, ballSpeed: 3.0, ballFreq: 1000 }
  };
  
  const settings = difficultySettings[difficulty] || difficultySettings.normal;
  BALL_SPEED_MULTIPLIER = settings.ballSpeed;
  BALL_SPAWN_INTERVAL = settings.ballFreq;
  
  showScreen('game');
  gameState = 'playing';
  score = 0; lives = 3; combo = 0; maxCombo = 0;
  timeLeft = settings.time; savedBalls = 0; missedBalls = 0; totalBalls = 0;
  particles = [];
  BALL.active = false; BALL.phase = 'idle';

  updateHUD();

  gameCanvas = document.getElementById('gameCanvas');
  ctx = gameCanvas.getContext('2d');
  resizeGameCanvas();
  window.addEventListener('resize', resizeGameCanvas);

  startTimer();
  scheduleNextBall();
  gameLoop();
}

function resizeGameCanvas() {
  gameCanvas.width  = gameCanvas.offsetWidth;
  gameCanvas.height = gameCanvas.offsetHeight;

  // Net dimensions (centered, lower half)
  const W = gameCanvas.width, H = gameCanvas.height;
  const nw = Math.min(W * 0.7, 520);
  const nh = Math.min(H * 0.28, 160);
  NET.width  = nw;
  NET.height = nh;
  NET.left   = (W - nw) / 2;
  NET.right  = (W + nw) / 2;
  NET.top    = H * 0.52;
  NET.bottom = NET.top + nh;

  // Responsive glove & ball size based on screen width
  if (W < 480) {
    GLOVE.w = 60;
    GLOVE.h = 60;
    BALL.r = 14;
  } else if (W < 768) {
    GLOVE.w = 70;
    GLOVE.h = 70;
    BALL.r = 18;
  } else {
    GLOVE.w = 90;
    GLOVE.h = 90;
    BALL.r = 22;
  }

  // Glove default center
  GLOVE.x = GLOVE.tx = W / 2;
  GLOVE.y = GLOVE.ty = NET.top + nh / 2;
}

// ── TIMER ─────────────────────────────────────────────────────────────
function startTimer() {
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (gameState !== 'playing') return;
    timeLeft--;
    updateTimer();
    if (timeLeft <= 0) endGame(false);
  }, 1000);
}

function updateTimer() {
  document.getElementById('timerDisplay').textContent = timeLeft;
  const ring = document.getElementById('timerRing');
  const pct = timeLeft / 60;
  const circ = 163;
  ring.style.strokeDashoffset = circ * (1 - pct);
  ring.style.stroke = timeLeft > 20 ? '#00e676' : timeLeft > 10 ? '#ffd600' : '#ff1744';
}

// ── HUD ───────────────────────────────────────────────────────────────
function updateHUD() {
  document.getElementById('scoreDisplay').textContent = score;
  const hearts = '❤️'.repeat(lives) + '🖤'.repeat(Math.max(0, 3 - lives));
  document.getElementById('livesDisplay').textContent = hearts;
}

// ── BALL SCHEDULING ───────────────────────────────────────────────────
function scheduleNextBall() {
  if (gameState !== 'playing') return;
  const baseDelay = BALL_SPAWN_INTERVAL;
  const randomVariation = baseDelay * 0.4; // ±40% variation
  const delay = baseDelay + (Math.random() - 0.5) * randomVariation;
  setTimeout(() => {
    if (gameState === 'playing' && !BALL.active) launchBall();
  }, delay);
}

function launchBall() {
  const W = gameCanvas.width, H = gameCanvas.height;
  BALL.targetSide = Math.random() > 0.5 ? 'left' : 'right';
  totalBalls++;

  // Ball starts from above center
  const spread = NET.width * 0.35;
  const targetX = BALL.targetSide === 'left'
    ? NET.left  + NET.width * 0.22
    : NET.right - NET.width * 0.22;
  const targetY = NET.top + NET.height * 0.45;

  BALL.x = W / 2 + (Math.random() - 0.5) * 60;
  BALL.y = -BALL.r;

  const baseSpeed = 8 + score * 0.05;
  const speed = baseSpeed * BALL_SPEED_MULTIPLIER;
  const dx = targetX - BALL.x;
  const dy = targetY - BALL.y;
  const dist = Math.hypot(dx, dy);
  BALL.vx = (dx / dist) * speed;
  BALL.vy = (dy / dist) * speed;

  BALL.active = true;
  BALL.phase = 'incoming';
  BALL.caught = false;
}

// ── GLOVE TARGET ──────────────────────────────────────────────────────
function updateGloveTarget() {
  const cx = gameCanvas.width / 2;
  const midY = NET.top + NET.height / 2;
  const spread = NET.width * 0.36;

  GLOVE.side = currentPose;
  if (currentPose === 'left') {
    // Swap: left pose → move glove to right (karena kamera selfie tanpa mirror)
    GLOVE.tx = NET.right - NET.width * 0.22;
    GLOVE.ty = midY;
  } else if (currentPose === 'right') {
    // Swap: right pose → move glove to left (karena kamera selfie tanpa mirror)
    GLOVE.tx = NET.left  + NET.width * 0.22;
    GLOVE.ty = midY;
  } else {
    GLOVE.tx = cx;
    GLOVE.ty = midY;
  }
}

// ── COLLISION ─────────────────────────────────────────────────────────
function checkCollision() {
  if (!BALL.active || BALL.phase !== 'incoming') return;

  const dx = BALL.x - GLOVE.x;
  const dy = BALL.y - GLOVE.y;
  const dist = Math.hypot(dx, dy);

  const catchRadius = GLOVE.w * 0.65;
  if (dist < catchRadius + BALL.r) {
    // SAVED!
    BALL.caught = true;
    BALL.active = false;
    BALL.phase = 'idle';
    savedBalls++;
    combo++;
    maxCombo = Math.max(maxCombo, combo);
    const points = 10 * combo;
    score += points;
    updateHUD();
    spawnParticles(BALL.x, BALL.y, '#00e676', 20);
    showResult('✅ SAVED!', '#00e676');
    if (combo >= 2) showCombo(`${combo}x COMBO!`);
    scheduleNextBall();
    return;
  }

  // Ball past the net?
  if (BALL.y > NET.bottom + BALL.r) {
    BALL.active = false;
    BALL.phase = 'idle';
    missedBalls++;
    combo = 0;
    lives--;
    updateHUD();
    spawnParticles(BALL.x, BALL.y, '#ff1744', 15);
    showResult('❌ MISS!', '#ff1744');
    shakeScreen();
    if (lives <= 0) { setTimeout(() => endGame(true), 700); return; }
    scheduleNextBall();
  }
}

// ── PARTICLES ─────────────────────────────────────────────────────────
function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 5;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 3 + Math.random() * 4,
      life: 1,
      decay: 0.025 + Math.random() * 0.03,
      color,
    });
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy;
    p.vy += 0.15;
    p.life -= p.decay;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function drawParticles() {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
  }
}

// ── RESULT FLASH ──────────────────────────────────────────────────────
function showResult(text, color) {
  const el = document.getElementById('resultFlash');
  el.textContent = text;
  el.style.color = color;
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = 'flashIn 0.9s ease forwards';
}

function showCombo(text) {
  const el = document.getElementById('comboDisplay');
  el.textContent = text;
  el.style.animation = 'none';
  el.offsetHeight;
  el.style.animation = 'comboIn 1.2s ease forwards';
}

function shakeScreen() {
  const el = document.getElementById('screen-game');
  el.style.animation = 'none';
  el.offsetHeight;
  el.style.animation = 'screenShake 0.4s ease';
  setTimeout(() => el.style.animation = '', 400);
}

// ── DRAW ──────────────────────────────────────────────────────────────
function drawScene() {
  const W = gameCanvas.width, H = gameCanvas.height;
  ctx.clearRect(0, 0, W, H);

  drawStadium(W, H);
  drawNet();
  drawBall();
  drawGlove();
  drawParticles();
}

function drawStadium(W, H) {
  // Gradient pitch
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#060e12');
  grad.addColorStop(0.4, '#0a1c12');
  grad.addColorStop(1, '#050a0e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Pitch lines (perspective)
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  const cx = W / 2;
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const x = cx + (t - 0.5) * W * 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, H * 0.3);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let i = 0; i <= 5; i++) {
    const y = H * 0.3 + (H * 0.7) * (i / 5);
    const expand = 1 + (y - H * 0.3) / (H * 0.7) * 0.8;
    ctx.beginPath();
    ctx.moveTo(cx - W * 0.5 * expand, y);
    ctx.lineTo(cx + W * 0.5 * expand, y);
    ctx.stroke();
  }
  ctx.restore();

  // Center circle
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(W / 2, H * 0.75, W * 0.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawNet() {
  const { left, right, top, bottom, width, height } = NET;
  const cx = (left + right) / 2;

  // Glow behind goal
  const glow = ctx.createRadialGradient(cx, top + height / 2, 0, cx, top + height / 2, width * 0.6);
  glow.addColorStop(0, 'rgba(0,230,118,0.06)');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(left - 40, top - 20, width + 80, height + 40);

  // Posts
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.shadowColor = '#00e676';
  ctx.shadowBlur = 10;

  // top bar
  ctx.beginPath();
  ctx.moveTo(left, top); ctx.lineTo(right, top);
  ctx.stroke();

  // left post
  ctx.beginPath();
  ctx.moveTo(left, top); ctx.lineTo(left, bottom);
  ctx.stroke();

  // right post
  ctx.beginPath();
  ctx.moveTo(right, top); ctx.lineTo(right, bottom);
  ctx.stroke();

  ctx.restore();

  // Net mesh
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  const cols = 14, rows = 6;
  for (let c = 0; c <= cols; c++) {
    const x = left + (width / cols) * c;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    const y = top + (height / rows) * r;
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
  }
  ctx.restore();

  // Arrow indicator for target side
  if (BALL.active && BALL.phase === 'incoming') {
    drawArrowIndicator();
  }
}

function drawArrowIndicator() {
  const isLeft = BALL.targetSide === 'left';
  const x = isLeft ? NET.left + NET.width * 0.16 : NET.right - NET.width * 0.16;
  const y = NET.top - 20;
  const alpha = 0.4 + Math.sin(Date.now() * 0.006) * 0.3;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = isLeft ? '#2979ff' : '#ff1744';
  ctx.font = 'bold 28px "Bebas Neue"';
  ctx.textAlign = 'center';
  ctx.fillText(isLeft ? '◀' : '▶', x, y);
  ctx.restore();
}

function drawBall() {
  if (!BALL.active) return;

  const spin = Date.now() * 0.005;

  ctx.save();
  ctx.translate(BALL.x, BALL.y);

  // Shadow
  ctx.beginPath();
  ctx.ellipse(0, BALL.r * 0.8, BALL.r * 0.9, BALL.r * 0.25, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fill();

  // Ball body
  const ballGrad = ctx.createRadialGradient(-BALL.r * 0.3, -BALL.r * 0.3, BALL.r * 0.1, 0, 0, BALL.r);
  ballGrad.addColorStop(0, '#ffffff');
  ballGrad.addColorStop(0.4, '#e8e8e8');
  ballGrad.addColorStop(1, '#9e9e9e');

  ctx.beginPath();
  ctx.arc(0, 0, BALL.r, 0, Math.PI * 2);
  ctx.fillStyle = ballGrad;
  ctx.fill();

  // Soccer pattern
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1.5;
  ctx.save();
  ctx.rotate(spin);
  ctx.clip();

  // Pentagon center
  drawPentagon(ctx, 0, 0, BALL.r * 0.38, '#333');

  // Surrounding arcs (simplified soccer pattern)
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const px = Math.cos(angle) * BALL.r * 0.72;
    const py = Math.sin(angle) * BALL.r * 0.72;
    drawPentagon(ctx, px, py, BALL.r * 0.28, '#444');
  }
  ctx.restore();

  // Gloss
  const gloss = ctx.createRadialGradient(-BALL.r * 0.35, -BALL.r * 0.4, 0, -BALL.r * 0.2, -BALL.r * 0.3, BALL.r * 0.5);
  gloss.addColorStop(0, 'rgba(255,255,255,0.5)');
  gloss.addColorStop(1, 'transparent');
  ctx.beginPath();
  ctx.arc(0, 0, BALL.r, 0, Math.PI * 2);
  ctx.fillStyle = gloss;
  ctx.fill();

  ctx.restore();
}

function drawPentagon(ctx, cx, cy, r, color) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawGlove() {
  const gx = GLOVE.x, gy = GLOVE.y;
  const w = GLOVE.w, h = GLOVE.h;
  const isLeft = GLOVE.side === 'left';
  const isRight = GLOVE.side === 'right';
  const active = BALL.active && BALL.phase === 'incoming';

  ctx.save();
  ctx.translate(gx, gy);

  // Glow
  const glowColor = isLeft ? 'rgba(41,121,255,0.5)' : isRight ? 'rgba(255,23,68,0.5)' : 'rgba(0,230,118,0.4)';
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = active ? 25 : 12;

  // Glove body
  const gloveGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  if (isLeft) {
    gloveGrad.addColorStop(0, '#1565c0');
    gloveGrad.addColorStop(1, '#0d47a1');
  } else if (isRight) {
    gloveGrad.addColorStop(0, '#c62828');
    gloveGrad.addColorStop(1, '#b71c1c');
  } else {
    gloveGrad.addColorStop(0, '#2e7d32');
    gloveGrad.addColorStop(1, '#1b5e20');
  }

  // Main glove shape
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 16);
  ctx.fillStyle = gloveGrad;
  ctx.fill();

  // Grip lines
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 18, -h / 2 + 12);
    ctx.lineTo(i * 18, h / 2 - 12);
    ctx.stroke();
  }

  // Wrist strap
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 4, h / 2 - 20, w - 8, 16, 6);
  ctx.fill();

  // Emblem
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🧤', 0, -4);

  ctx.restore();
}

// ── MAIN GAME LOOP ────────────────────────────────────────────────────
let lastTime = 0;
function gameLoop(timestamp = 0) {
  if (gameState !== 'playing') return;

  // Update ball position
  if (BALL.active && BALL.phase === 'incoming') {
    BALL.x += BALL.vx;
    BALL.y += BALL.vy;
  }

  // Update glove target from pose
  updateGloveTarget();

  // Smooth glove movement
  GLOVE.x += (GLOVE.tx - GLOVE.x) * 0.18;
  GLOVE.y += (GLOVE.ty - GLOVE.y) * 0.18;

  // Collision check
  checkCollision();

  // Particles
  updateParticles();

  // Draw
  drawScene();

  requestAnimationFrame(gameLoop);
}

// ── GAME OVER ─────────────────────────────────────────────────────────
function endGame(noLives) {
  gameState = 'gameover';
  clearInterval(timerInterval);
  window.removeEventListener('resize', resizeGameCanvas);

  const accuracy = totalBalls > 0 ? Math.round((savedBalls / totalBalls) * 100) : 0;

  document.getElementById('goIcon').textContent = noLives ? '💀' : '⏱️';
  document.getElementById('goTitle').textContent = noLives ? 'GAME OVER' : "TIME'S UP!";
  document.getElementById('goTitle').style.color = noLives ? '#ff1744' : '#ffd600';
  document.getElementById('finalScore').textContent = score;
  document.getElementById('finalStats').innerHTML = `
    ⚽ Total Bola: ${totalBalls}<br>
    ✅ Saved: ${savedBalls} &nbsp;|&nbsp; ❌ Miss: ${missedBalls}<br>
    🎯 Akurasi: ${accuracy}%<br>
    🔥 Max Combo: ${maxCombo}x
  `;

  showScreen('gameover');
}

function restartGame() {
  BALL.active = false;
  BALL.phase = 'idle';
  particles = [];
  clearInterval(timerInterval);
  showLevelSelectScreen();
}

// ── INIT ──────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  initBG();
  startLoadingSequence();
  
  console.log('🎮 Virtual Goalkeeper - Game Loading...');
  console.log('📦 Library Check:');
  console.log('  - TensorFlow.js:', typeof tf !== 'undefined' ? '✅ Loaded' : '❌ NOT LOADED');
  console.log('  - Teachable Machine Pose:', typeof tmPose !== 'undefined' ? '✅ Loaded' : '❌ NOT LOADED');
  
  // Pre-fill model URL
  const inp = document.getElementById('modelURL');
  if (DEFAULT_MODEL_URL) inp.value = DEFAULT_MODEL_URL;
});
