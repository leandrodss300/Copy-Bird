function testarFinal() {
  if (telaAtual !== 'jogando' || !currentTrack || !Number.isFinite(currentTrack.duration)) return;
  // Aceleração de teste: continua a partida, sem inventar vitória.
  currentTrack.currentTime = Math.max(0, currentTrack.duration - 5);
  document.activeElement?.blur();
}
document.addEventListener('visibilitychange', () => {
  lastTime = null;
  const media = currentTrack;
  if (!media || telaAtual !== 'jogando') return;
  if (document.hidden) media.pause();
  else if (media.ended && FASES[faseAtual]?.tipoObstaculo === 'boss') iniciarDerrotaBoss();
  else if (!boss?.morrendo && !bossVitoria) media.play().catch(() => {
    if (currentTrack === media && telaAtual === 'jogando' && !boss?.morrendo && !bossVitoria) {
      endPhase(false, 'Não foi possível retomar a música.');
    }
  });
});

// === CONTROLES ===
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && telaAtual !== 'menu') { e.preventDefault(); voltarMenu(); return; }
  if (e.code === 'Space' && ['pronto','jogando'].includes(telaAtual)) {
    e.preventDefault();
    if (!e.repeat) { document.activeElement?.blur(); jump(); }
  }
});
canvas.addEventListener('pointerdown', (e) => {
  // Na tela de vitória do boss, clique volta ao menu apenas após 1.5s
  if (bossVitoria) {
    if (tempoVitoria >= 1.5) {
      e.preventDefault();
      voltarMenu();
      return;
    }
    e.preventDefault();
    return;
  }
  if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
  e.preventDefault();
  document.activeElement?.blur();
  jump();
});
soundToggle.addEventListener('click', () => {
  if (['pronto','jogando'].includes(telaAtual)) soundToggle.blur();
});

// Autoplay só depois de interação. A campanha tem sua própria transição.
function inicializarAudioEMusicaMenu(e) {
  initAudio();
  if (telaAtual === 'menu' && !e.target.closest?.('.btn-iniciar, #sound-toggle')) playMenuMusic();
}
document.addEventListener('click', inicializarAudioEMusicaMenu);
document.addEventListener('keydown', inicializarAudioEMusicaMenu);
