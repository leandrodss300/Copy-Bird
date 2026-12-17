function spawnPipe(ultimoY) {
  const minHeight = 80;
  const maxHeight = canvas.height - GROUND_HEIGHT - PIPE_GAP - minHeight;

  let alturaAlvo;
  if (ultimoY === null) {
    alturaAlvo = Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;
  } else {
    // Limita a diferença de Y entre canos consecutivos para evitar saltos impossíveis
    const minPossivel = Math.max(minHeight, ultimoY - ALTURA_MAX_DIFERENCA);
    const maxPossivel = Math.min(maxHeight, ultimoY + ALTURA_MAX_DIFERENCA);
    alturaAlvo = Math.floor(Math.random() * (maxPossivel - minPossivel + 1)) + minPossivel;
  }

  ultimoYCano = alturaAlvo;

  const alturaInferiorAlvo = canvas.height - GROUND_HEIGHT - (alturaAlvo + PIPE_GAP);

  pipes.push({
    x: canvas.width,
    topHeight: alturaAlvo,
    alturaSuperiorAlvo: alturaAlvo,
    alturaInferiorAlvo: alturaInferiorAlvo,
    passed: false,
    animProgress: 0,          // 0 a 1 - progresso da animação de surgimento
    animTargetX: null,        // posição X onde a animação deve terminar (calculado no update)
    animAlturaTopo: 0,        // altura atual animada do obstáculo superior
    animAlturaBase: 0         // altura atual animada do obstáculo inferior
  });
}

function update(dt) {
  if (!gameStarted || gameOver) return;

  dtGlobal = dt; // disponibiliza para analisarRitmo

  // 1. Analisa ritmo da música em tempo real
  analisarRitmo();

  // 2. Velocidade dinâmica do cenário baseada no fatorRitmo
  velocidadeAtualGlobal = VELOCIDADE_BASE_CANO * fatorRitmo;
  const velocidadeAtual = velocidadeAtualGlobal;
  const velocidadeChaoAtual = VELOCIDADE_BASE_CHAO * fatorRitmo;

  // 3. Física do pássaro com escala de tempo ajustada
  const deltaTimeFisica = dt * Math.sqrt(fatorRitmo);
  bird.velocidadeY = Math.min(bird.velocidadeY + GRAVIDADE * deltaTimeFisica, VELOCIDADE_MAXIMA_QUEDA);
  bird.y += bird.velocidadeY * deltaTimeFisica;

  if (bird.velocidadeY < 0) {
    bird.rotation = -25;
  } else {
    bird.rotation += 180 * deltaTimeFisica;
    if (bird.rotation > 90) bird.rotation = 90;
  }

  // 4. Chão se move com velocidade dinâmica
  groundScroll = (groundScroll + velocidadeChaoAtual * dt) % 40;

  // 6. Spawn de canos com intervalo que diminui com o tempo, respeitando um mínimo seguro
  tempoFase += dt;
  const intervaloAtual = Math.max(PIPE_SPAWN_INTERVALO_MIN, PIPE_SPAWN_INTERVALO_INICIAL - tempoFase * PIPE_SPAWN_REDUCAO_POR_SEGUNDO);
  pipeSpawnTimer += dt;
  if (pipeSpawnTimer >= intervaloAtual) {
    spawnPipe(ultimoYCano);
    pipeSpawnTimer = 0;
  }

  // 7. Canos se movem para a esquerda com velocidade dinâmica
  for (let i = pipes.length - 1; i >= 0; i--) {
    pipes[i].x -= velocidadeAtual * dt;

    // Calcular ponto onde a animação deve terminar (1.5s antes de alcançar o pássaro)
    let xTermino = bird.x + (velocidadeAtual * 1.5);

    // Garantia de largura de tela: se xTermino ficar muito perto da borda direita
    if (canvas.width - xTermino < 120) {
      xTermino = canvas.width - 120;
    }

    pipes[i].animTargetX = xTermino;

    // Fórmula exata de progresso
    let progresso = (canvas.width - pipes[i].x) / (canvas.width - xTermino);
    progresso = Math.max(0, Math.min(1, progresso));

    // Suavização easeOutCubic
    const ease = 1 - Math.pow(1 - progresso, 3);

    // Calcular alturas animadas para desenho e colisão
    pipes[i].animAlturaTopo = pipes[i].alturaSuperiorAlvo * ease;
    pipes[i].animAlturaBase = pipes[i].alturaInferiorAlvo * ease;

    if (!pipes[i].passed && pipes[i].x + PIPE_WIDTH < bird.x) {
      score++;
      scoreElement.textContent = score;
      pipes[i].passed = true;
      playSound('score');

      // Atualizar recorde da fase em tempo real
      const chaveRecorde = `recorde_fase_${faseAtual}`;
      const recordeAtual = storageGet(chaveRecorde);
      if (score > recordeAtual) {
        storageSet(chaveRecorde, score);
        document.getElementById('fase-recorde').textContent = `🏆 Recorde: ${score}`;
      }
    }

    if (pipes[i].x + PIPE_WIDTH < 0) {
      pipes.splice(i, 1);
    }
  }

  atualizarCamadas();
  // 8. Colisão
  if (checkCollision()) {
    endPhase(false);
  }
}

function checkCollision() {
  if (bird.y <= 0) {
    bird.y = 0;
    bird.velocidadeY = 0;
  }

  if (bird.y + bird.height >= canvas.height - GROUND_HEIGHT) {
    bird.y = canvas.height - GROUND_HEIGHT - bird.height;
    return true;
  }

  for (let pipe of pipes) {
    if (bird.x + bird.width > pipe.x + 6 && bird.x < pipe.x + PIPE_WIDTH - 6) {
      // Usar alturas animadas se o obstáculo ainda estiver surgindo
      const alturaTopoColisao = pipe.animAlturaTopo ?? pipe.topHeight;
      const alturaBaseColisao = pipe.animAlturaBase ?? (canvas.height - GROUND_HEIGHT - (pipe.topHeight + PIPE_GAP));
      
      if (bird.y < alturaTopoColisao - 6 || bird.y + bird.height > canvas.height - GROUND_HEIGHT - alturaBaseColisao + 6) {
        return true;
      }
    }
  }

  return false;
}
