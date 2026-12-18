// === ÁUDIO ===
let audioCtx = null;
let currentTrack = null;
let trackNode = null;
let trackGain = null;
let transition = 0;
let masterSfx = null;
let trackWaiting = false;
let offlineRhythm = null;
let trackObjectURL = null;
let analyser = null;
let dataArray = null;
let musicEnabled = true;
let bpm = 120;
let volumeHistory = [];
let musicaAcabou = false;

// Uma faixa por vez; todas as transições invalidam callbacks antigos.
function initAudio() {
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return Promise.resolve();
      audioCtx = new AudioContext();
      masterSfx = audioCtx.createGain();
      masterSfx.gain.value = musicEnabled ? 1 : 0;
      masterSfx.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') return audioCtx.resume().catch(() => {});
  } catch (err) { console.warn('Áudio de efeitos indisponível:', err); }
  return Promise.resolve();
}

function stopMusic() {
  transition++;
  const old = currentTrack;
  currentTrack = null;
  const oldURL = trackObjectURL;
  trackObjectURL = null;
  if (old) {
    old.onended = old.onerror = old.onwaiting = old.onplaying = null;
    old.pause();
    old.removeAttribute('src');
    old.load();
  }
  if (oldURL) URL.revokeObjectURL(oldURL);
  for (const node of [trackNode, analyser, trackGain]) {
    if (node) { try { node.disconnect(); } catch (_) {} }
  }
  trackNode = analyser = trackGain = dataArray = null;
  trackWaiting = false;
  offlineRhythm = null;
}

async function playTrack(url, kind, prepareOnly = false) {
  stopMusic();
  const token = transition;
  initAudio();
  const media = new Audio();
  currentTrack = media;
  media.preload = 'auto';
  media.loop = kind === 'menu';
  const name = url.split('/').pop();
  const encodedTrack = document.getElementById('track-' + name);
  // Build portátil: MP3 embutido. Desenvolvimento: arquivo local.
  if (encodedTrack) {
    const bytes = Uint8Array.from(atob(encodedTrack.textContent), c => c.charCodeAt(0));
    trackObjectURL = URL.createObjectURL(new Blob([bytes], {type:'audio/mpeg'}));
    media.src = trackObjectURL;
  } else {
    media.src = url;
  }
  if (kind === 'fase') {
    const encoded = window.COPY_BIRD_RHYTHM?.tracks[url.split('/').pop()];
    if (encoded) offlineRhythm = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
  }
  media.muted = !musicEnabled;
  const valid = () => token === transition && currentTrack === media;
  media.onwaiting = () => { if (valid()) trackWaiting = true; };
  media.onplaying = () => { if (valid()) { trackWaiting = false; lastTime = null; } };
  // trava booleana para não processar o fim da música mais de uma vez
  let bossFinalizado = false;
  media.onended = () => {
    if (!valid() || kind !== 'fase' || telaAtual !== 'jogando') return;
    if (FASES[faseAtual]?.tipoObstaculo === 'boss') {
      // Fase boss: não encerra imediatamente; inicia animação de derrota (explosões + queda)
      if (!bossFinalizado) {
        bossFinalizado = true;
        bossMusicaAcabou = true;
        // Garante que a música pare completamente e não tente tocar novamente
        try { currentTrack.pause(); } catch (_) {}
      }
      return;
    }
    endPhase(true);
  };
  media.onerror = () => {
    if (!valid()) return;
    if (kind === 'fase' && ['pronto','carregando','jogando'].includes(telaAtual)) {
      telaAtual = 'jogando';
      endPhase(false, 'Não foi possível continuar a música.');
    }
    else if (kind === 'menu') setMenuInfo('Música do menu indisponível.');
  };
  if (prepareOnly) { media.load(); return true; }
  try {
    let timeoutId;
    try {
      await Promise.race([media.play(), new Promise((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('Tempo limite de áudio')), 15000);
      })]);
    } finally { clearTimeout(timeoutId); }
    if (!valid()) return false;
    if (document.hidden && kind === 'fase') media.pause();
    return true;
  } catch (err) {
    if (!valid()) return false;
    stopMusic();
    if (kind === 'menu') setMenuInfo('Clique novamente para ativar a música.');
    throw err;
  }
}

function playMenuMusic() {
  if (telaAtual !== 'menu' || !musicEnabled || currentTrack) return;
  playTrack('musicas/menu.mp3', 'menu').catch(() => {});
}

function toggleSound() {
  musicEnabled = !musicEnabled;
  soundToggle.textContent = musicEnabled ? '🔊 Som: ON' : '🔇 Som: OFF';
  soundToggle.setAttribute('aria-pressed', String(musicEnabled));
  soundToggle.style.background = musicEnabled ? '#ffd700' : '#888';
  initAudio();
  if (masterSfx) masterSfx.gain.value = musicEnabled ? 1 : 0;
  if (trackGain) trackGain.gain.value = musicEnabled ? 1 : 0;
  else if (currentTrack) currentTrack.muted = !musicEnabled;
  if (musicEnabled && telaAtual === 'menu') playMenuMusic();
}

function playSound(type) {
  if (!musicEnabled || !audioCtx || !masterSfx) return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(masterSfx);

  const now = audioCtx.currentTime;

  if (type === 'jump') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.08);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'score') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.linearRampToValueAtTime(1100, now + 0.05);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'hit') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.25);
  } else if (type === 'gameOver') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.4);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.5);
    // Segundo tom descendente para soar clássico de game over
    const osc2 = audioCtx.createOscillator();
    const gain2 = audioCtx.createGain();
    osc2.connect(gain2);
    gain2.connect(masterSfx);
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(100, now + 0.1);
    osc2.frequency.exponentialRampToValueAtTime(30, now + 0.6);
    gain2.gain.setValueAtTime(0.2, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.7);
  }
}
