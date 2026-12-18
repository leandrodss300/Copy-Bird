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
let bossExplosionSounds = [];
let bossExplosionSoundIndex = 0;
let bpm = 120;
let volumeHistory = [];
let musicaAcabou = false;

function getAudioAssetSource(url) {
  const filename = url.split('/').pop();
  const embedded = document.getElementById('track-' + filename);
  return embedded ? `data:audio/mpeg;base64,${embedded.textContent.trim()}` : url;
}

function preloadBossExplosionSounds() {
  if (bossExplosionSounds.length) return;
  const source = getAudioAssetSource('musicas/sound.mp3');
  bossExplosionSounds = Array.from({length: 3}, () => {
    const sound = new Audio(source);
    sound.preload = 'auto';
    sound.volume = 0.75;
    sound.addEventListener('error', () => console.error('Não foi possível carregar musicas/sound.mp3.'));
    sound.load();
    return sound;
  });
}

// Uma faixa por vez; todas as transições invalidam callbacks antigos.
function initAudio() {
  preloadBossExplosionSounds();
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
  media.onended = () => {
    if (!valid() || kind !== 'fase') return;
    if (FASES[faseAtual]?.tipoObstaculo === 'boss') iniciarDerrotaBoss();
    else endPhase(true);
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
  for (const sound of bossExplosionSounds) sound.muted = !musicEnabled;
  initAudio();
  if (masterSfx) masterSfx.gain.value = musicEnabled ? 1 : 0;
  if (trackGain) trackGain.gain.value = musicEnabled ? 1 : 0;
  else if (currentTrack) currentTrack.muted = !musicEnabled;
  if (musicEnabled && telaAtual === 'menu') playMenuMusic();
}

function playSound(type) {
  if (type === 'explosion') {
    if (!musicEnabled) return;
    preloadBossExplosionSounds();
    const preferred = bossExplosionSounds[bossExplosionSoundIndex];
    const sound = preferred.paused || preferred.ended
      ? preferred
      : bossExplosionSounds.find(candidate => candidate.paused || candidate.ended) || preferred;
    bossExplosionSoundIndex = (bossExplosionSounds.indexOf(sound) + 1) % bossExplosionSounds.length;
    sound.currentTime = 0;
    sound.muted = false;
    sound.play().catch(err => console.warn('Não foi possível reproduzir musicas/sound.mp3:', err));
    return;
  }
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
