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
  bossVitoria = false;
  bossMusicaAcabou = false;
}

function loop(timestamp) {
  rafId = null;
  if (telaAtual !== 'jogando') return;
  if (document.hidden || trackWaiting || (currentTrack && currentTrack.paused)) {
    lastTime = null;
  } else {
    const dt = lastTime === null ? 0 : Math.max(0, Math.min(0.05, (timestamp - lastTime) / 1000));
    lastTime = timestamp;
    update(dt);

    // Aplica zoom out na fase boss para ampliar a área de jogo na tela vertical
    const fase = FASES[faseAtual];
    const isBoss = fase && fase.tipoObstaculo === 'boss';
    if (isBoss && cameraScale < 1.0) {
      ctx.save();
      ctx.scale(cameraScale, cameraScale);
    }
    ctx.clearRect(0, 0, canvas.width / (isBoss && cameraScale < 1.0 ? cameraScale : 1), canvas.height / (isBoss && cameraScale < 1.0 ? cameraScale : 1));
    drawBackground(); drawObstacles(); drawBird(); drawGround();
    if (isBoss && cameraScale < 1.0) {
      ctx.restore();
    }
  }
  if (telaAtual === 'jogando') rafId = requestAnimationFrame(loop);
}
