function cancelarLoop() {
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = null;
  lastTime = null;
}
function iniciarLoop() {
  cancelarLoop();
  rafId = requestAnimationFrame(loop);
}
function resetEstado() {
  cancelarLoop();
  score = 0;
  scoreElement.textContent = '0';
  bird = {x:50,y:320,width:34,height:24,velocidadeY:0,rotation:0,frame:0,alive:true};
  pipes = [];
  fatorRitmo = 1;
  ultimoYCano = null;
  tempoFase = 0;
  pipeSpawnTimer = groundScroll = frameCount = dtGlobal = flashIntensidade = 0;
  velocidadeAtualGlobal = VELOCIDADE_BASE_CANO;
  camadaDistante = []; camadaMedia = []; camadaProxima = [];
  geradorDistante = geradorMedia = geradorProxima = 0;
  volumeHistory = [];
  musicaAcabou = false;
  cameraScale = 1.0;
  boss = null;
  bossProjeteis = [];
  bossParticulas = [];
  bossExplosoes = [];
  bossTempoEntrada = 0;
  bossUltimoTiro = 0;
  bossIntervaloTiro = 0;
  bossAvisoCanhao = 0;
  bossRecuoAtual = 0;
  bossDerrota = false;
  bossMusicaAcabou = false;
  bossMorrendo = false;
  bossTempoProximaExplosao = 0;
  tempoMorrendo = 0;
  bossModoFuria = false;
  screenShakeX = 0;
  screenShakeY = 0;
  bossTempoProximoAtaque = 0;
  bossPadraoAtaqueAtual = 0;
  bossTempoRajada = 0;
  bossTirosRajada = 0;
  bossDerrotado = false;
  tempoRestanteMusica = 0;
  tempoVitoria = 0;

  // Garante que a tela de vitória seja limpa ao reiniciar
  bossVitoria = false;
}

function loop(timestamp) {
  rafId = null;
  if (telaAtual !== 'jogando') return;
  if (FASES[faseAtual]?.tipoObstaculo === 'boss' && currentTrack?.ended) {
    iniciarDerrotaBoss();
  }
  const bossSequenceActive = boss?.morrendo || bossVitoria;
  if (document.hidden || (!bossSequenceActive && (trackWaiting || (currentTrack && currentTrack.paused)))) {
    lastTime = null;
  } else {
    const dt = lastTime === null ? 0 : Math.max(0, Math.min(0.05, (timestamp - lastTime) / 1000));
    lastTime = timestamp;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (bossVitoria) {
      // Tela de vitória: não executa update(dt) para evitar erro silencioso
      // Apenas desenha o cenário estático + mensagem de vitória no canvas
      tempoVitoria += dt;
      try {
        drawBackground();
        drawGround();
        drawVitoriaBoss();
      } catch (e) {
        console.error('Erro ao desenhar vitória:', e);
      }
    } else {
      update(dt);
      drawBackground(); drawObstacles(); drawBird(); drawGround();
    }
  }
  if (telaAtual === 'jogando') rafId = requestAnimationFrame(loop);
}
