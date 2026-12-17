function endPhase(completed = false, error = '') {
  if (telaAtual !== 'jogando') return;
  telaAtual = 'gameover';
  gameOver = true;
  gameStarted = false;
  document.getElementById('test-end').hidden = true;
  document.getElementById('ready-status').hidden = true;
  musicaAcabou = completed;
  cancelarLoop();
  stopMusic();
  if (!completed && !error) playSound('gameOver');
  const fase = FASES[faseAtual];
  const key = 'recorde_fase_' + faseAtual;
  const recorde = Math.max(score, storageGet(key));
  storageSet(key, recorde);
  if (completed) {
    fasesLiberadas = Math.min(FASES.length - 1, Math.max(fasesLiberadas, faseAtual + 1));
    storageSet('copy_bird_fases_liberadas', fasesLiberadas);
    atualizarSeletor();
  }
  const titulo = error ? 'ERRO DE ÁUDIO' : completed ? (faseAtual === FASES.length - 1 ? 'CAMPANHA CONCLUÍDA!' : 'FASE CONCLUÍDA!') : 'GAME OVER';
  gameOverElement.innerHTML = `
    <h2 id="game-over-title">${titulo}</h2>
    <div id="final-score">Pontuação: ${score}</div>
    <div>Recorde: ${recorde}</div>
    <div>Fase: ${fase.nome}</div>
    <div id="phase-error" role="status"></div>
    <div style="display:flex;flex-direction:column;gap:10px;width:100%;margin-top:12px;">
      ${completed && faseAtual < FASES.length - 1 ? '<button class="btn-arcade btn-iniciar" onclick="proximaFase()">Próxima Fase</button>' : ''}
      <button class="btn-arcade btn-iniciar" onclick="reiniciarFase()">Jogar Novamente</button>
      <button class="btn-arcade btn-musica" onclick="voltarMenu()">Menu Inicial</button>
    </div>`;
  document.getElementById('phase-error').textContent = error;
  document.getElementById('loading-status').hidden = true;
  gameOverElement.style.display = 'flex';
}

function reiniciarFase() {
  if (telaAtual !== 'gameover') return;
  iniciarFase(faseAtual);
}

function proximaFase() {
  if (telaAtual !== 'gameover' || !musicaAcabou || faseAtual >= FASES.length - 1) return;
  iniciarFase(faseAtual + 1);
}

function voltarMenu() {
  if (telaAtual === 'menu') return;
  telaAtual = 'menu';
  document.getElementById('loading-status').hidden = true;
  gameStarted = gameOver = false;
  stopMusic();
  resetEstado();
  gameOverElement.style.display = 'none';
  menu.style.display = 'flex';
  document.getElementById('back-menu').hidden = true;
  document.getElementById('test-end').hidden = true;
  document.getElementById('ready-status').hidden = true;
  document.getElementById('score-container').style.display = 'none';
  btnIniciar.disabled = false;
  setMenuInfo('');
  atualizarSeletor();
  drawStartScreen();
  playMenuMusic();
}

function resetGame() { voltarMenu(); }

function jump() {
  if (telaAtual === 'pronto') { comecarPartida(); return; }
  if (telaAtual !== 'jogando' || document.hidden || trackWaiting || (currentTrack && currentTrack.paused)) return;
  bird.velocidadeY = FORCA_PULO;
  playSound('jump');
}

function startJogo() {
  if (telaAtual !== 'menu') return;
  const index = Number(document.getElementById('fase-teste').value);
  if (!Number.isInteger(index) || index < 0 || index > fasesLiberadas) return;
  iniciarFase(index);
}

async function iniciarFase(index) {
  if (['carregando','pronto','jogando'].includes(telaAtual)) return;
  if (!FASES[index] || index > fasesLiberadas) return;
  telaAtual = 'carregando';
  document.getElementById('loading-status').hidden = false;
  gameStarted = gameOver = false;
  resetEstado();
  faseAtual = index;
  bpm = FASES[index].bpmBase;
  btnIniciar.disabled = true;
  menu.style.display = 'none';
  gameOverElement.style.display = 'none';
  document.getElementById('back-menu').hidden = false;
  document.getElementById('score-container').style.display = 'flex';
  document.getElementById('fase-recorde').textContent = '🏆 Recorde: ' + storageGet('recorde_fase_' + index);
  drawStartScreen();
  const token = transition + 1;
  try {
    const ok = await playTrack(FASES[index].arquivoMusica, 'fase', true);
    if (!ok || transition !== token || telaAtual !== 'carregando') return;
    telaAtual = 'pronto';
    document.getElementById('loading-status').hidden = true;
    document.getElementById('ready-status').hidden = false;
    document.activeElement?.blur();
  } catch (err) {
    if (telaAtual !== 'carregando' || ![token,token+1].includes(transition)) return;
    telaAtual = 'jogando';
    endPhase(false, 'Não foi possível carregar a música. Tente novamente ou volte ao menu.');
  }
}

async function comecarPartida() {
  if (telaAtual !== 'pronto' || !currentTrack) return;
  const media = currentTrack;
  const token = transition;
  telaAtual = 'carregando';
  document.getElementById('ready-status').hidden = true;
  document.getElementById('loading-status').hidden = false;
  document.activeElement?.blur();
  initAudio();
  let timer;
  try {
    await Promise.race([media.play(), new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('Tempo limite')), 15000);
    })]);
    if (currentTrack !== media || transition !== token || telaAtual !== 'carregando') return;
    telaAtual = 'jogando';
    gameStarted = true;
    bird.velocidadeY = FORCA_PULO;
    document.getElementById('loading-status').hidden = true;
    document.getElementById('test-end').hidden = false;
    if (document.hidden) media.pause();
    iniciarLoop();
    playSound('jump');
  } catch (err) {
    if (currentTrack === media && transition === token && telaAtual === 'carregando') {
      telaAtual = 'jogando';
      endPhase(false,'Não foi possível iniciar a música. Tente novamente.');
    }
  } finally { clearTimeout(timer); }
}
