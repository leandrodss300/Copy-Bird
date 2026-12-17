function setMenuInfo(message) {
  document.getElementById('file-info').textContent = message;
}

function atualizarSeletor() {
  const select = document.getElementById('fase-teste');
  FASES.forEach((fase, i) => {
    const opt = select.options[i];
    opt.disabled = i > fasesLiberadas;
    opt.textContent = 'Fase ' + fase.id + ': ' + fase.nome + (opt.disabled ? ' 🔒' : '');
  });
  select.value = String(Math.min(faseAtual, fasesLiberadas));
}

// === SISTEMA DE PARTÍCULAS DE NOTAS MUSICAIS ===
const musicParticles = [];
const NOTE_COLORS = ['#ff007f', '#00f3ff', '#9d00ff'];
const NOTE_CHARS = ['♪', '♫'];

function createMusicParticle() {
  const el = document.createElement('div');
  el.className = 'music-particle';
  el.textContent = NOTE_CHARS[Math.floor(Math.random() * NOTE_CHARS.length)];
  el.style.color = NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
  el.style.left = (3 + Math.random() * 89) + '%';
  el.style.animationDuration = (Math.random() * 3 + 4) + 's';
  el.style.animationDelay = Math.random() * 5 + 's';
  el.style.fontSize = (Math.random() * 10 + 14) + 'px';
  el.style.opacity = Math.random() * 0.3 + 0.2;
  menu.appendChild(el);
  return el;
}

function initMusicParticles() {
  for (let i = 0; i < 10; i++) {
    musicParticles.push(createMusicParticle());
  }
}

initMusicParticles();

// === PULSO NEON CONTÍNUO NO BOTÃO INICIAR FASE ===
const btnIniciar = document.querySelector('.btn-iniciar');
if (btnIniciar) {
  setInterval(() => {
    btnIniciar.style.boxShadow = '8px 8px 0 #000, 0 0 20px rgba(0,243,255,0.8)';
    setTimeout(() => {
      btnIniciar.style.boxShadow = '8px 8px 0 #000';
    }, 400);
  }, 1200);
}

function fitGame() {
  const scale = Math.min(1, window.innerWidth / 368, window.innerHeight / 648);
  document.getElementById('game-container').style.setProperty('--game-scale', String(scale));
}
