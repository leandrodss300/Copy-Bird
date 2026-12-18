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

  const fase = FASES[faseAtual];

  // 6. Spawn de canos (apenas se não for fase boss)
  if (fase.tipoObstaculo !== 'boss') {
    tempoFase += dt;
    const intervaloAtual = Math.max(PIPE_SPAWN_INTERVALO_MIN, PIPE_SPAWN_INTERVALO_INICIAL - tempoFase * PIPE_SPAWN_REDUCAO_POR_SEGUNDO);
    pipeSpawnTimer += dt;
    if (pipeSpawnTimer >= intervaloAtual) {
      spawnPipe(ultimoYCano);
      pipeSpawnTimer = 0;
    }
  }

  // === LÓGICA DO BOSS (FASE 4) ===
  if (fase.tipoObstaculo === 'boss') {
    try {
      if (boss === null) spawnBoss();
      atualizarBoss(dt);
    } catch (e) {
      console.error('Erro na lógica do boss:', e);
    }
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
  atualizarProjeteis(dt);
  atualizarParticulasBoss(dt);

  // 8. Colisão
  if (checkCollision()) {
    endPhase(false);
  }
  if (fase && fase.tipoObstaculo === 'boss' && verificarColisaoBoss()) {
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

// ============================================================================
// BOSS (FASE 4)
// ============================================================================

function spawnBoss() {
  const fase = FASES[faseAtual];

  // Zoom out visual apenas nos personagens (65% do tamanho normal)
  cameraScale = 0.65;

  // Fundo e chão ocupam 100% da tela. Personagens desenhados menores.
  const w = 160;   // largura do chefe no canvas real
  const h = 110;   // altura do chefe no canvas real

  // Posição final: centro do chefe em 84% da largura do canvas (quase na borda direita)
  const posXCentroFinal = canvas.width * 0.84;
  const posXFinal = posXCentroFinal - w / 2;

  // Começa totalmente fora da tela pela direita (x = canvas.width + larguraDoBoss)
  const xInicial = canvas.width + w;
  const y = canvas.height / 2 - h / 2;

  boss = {
    x: xInicial,
    y: y,
    w: w,
    h: h,
    targetY: y,   // alvo Y atual para movimento vertical
    velY: 0,
    rotacao: 0,
    escalaPulso: 1.0,   // pulso de escala 1.0 a 1.03
    vida: 3,
    vivo: true,
    entrada: false,
    derrota: false,
    morrendo: false,    // estado morrendo (explosões + queda)
    vitoria: false,
    recuo: 0,
    tempoEntrada: 0,
    velocidadeEntrada: 160, // px/s deslizando da direita
    posXFinal: posXFinal,   // centro em ~84% da largura do canvas
    posYInicial: y,
    tempoUltimoAlvo: 0,     // cronômetro para escolher novo alvo Y
    tempoMorrendo: 0,       // cronômetro do estado morrendo (3.5s)
    tempoUltimoTiro: 0,     // cronômetro para tiros individuais
    rajadaAtiva: false,     // está em rajada de 2 tiros
    tirosRajada: 0,         // quantos tiros já disparou na rajada
    tempoProximoTiroRajada: 0, // tempo até próximo tiro da rajada
  };
  bossTempoEntrada = 0;
  bossUltimoTiro = 0;
  bossIntervaloTiro = 1.6 + Math.random() * 0.6; // 1.6s a 2.2s (será ajustado para modo normal)
  bossAvisoCanhao = 0.3; // aviso antes do PRIMEIRO tiro
  bossRecuoAtual = 0;
  bossMusicaDuracao = currentTrack ? currentTrack.duration : 0; // duração total da música
  bossMusicaTempoInicio = Date.now() / 1000; // tempo em que a música começou a tocar

  // Posiciona o jogador na borda esquerda (100% da tela)
  bird.x = 30;
  bird.y = canvas.height / 2;
  bird.velocidadeY = 0;
}

function atualizarBoss(dt) {
  if (!boss) return;

  // --- Entrada: deslizar de fora da tela (direita) até posição fixa (1.5s após início) ---
  if (!boss.entrada) {
    bossTempoEntrada += dt;
    if (bossTempoEntrada >= 1.5) {
      boss.entrada = true;
      boss.x = boss.posXFinal;
      // Inicializa o alvo Y atual para o movimento fluido
      boss.targetY = boss.y;
    } else {
      // Desliza de fora da tela (xInicial = canvas.width + w) até posXFinal
      const progresso = Math.min(1, bossTempoEntrada / 1.5);
      const ease = 1 - Math.pow(1 - progresso, 3);
      boss.x = (canvas.width + boss.w) + (boss.posXFinal - (canvas.width + boss.w)) * ease;
      return; // ainda não atira nem se move verticalmente durante a entrada
    }
  }

  // --- Verifica se a música acabou para iniciar estado morrendo ---
  if (bossMusicaAcabou && !boss.morrendo && !boss.vitoria) {
    boss.morrendo = true;
    boss.vivo = false;
    boss.tempoMorrendo = 0;
    bossProjeteis = []; // limpa projéteis ativos
    boss.derrota = true; // mantém compatibilidade com verificações existentes
    // Não chama endPhase aqui; será chamado quando a queda terminar
  }

  // --- Estado morrendo: explosões + queda + tremor ---
  if (boss.morrendo && !boss.vitoria) {
    boss.tempoMorrendo += dt;
    atualizarExplosoes(dt);

    // Tremor de câmera (screen shake) no início
    if (boss.tempoMorrendo < 0.5) {
      screenShakeX = (Math.random() - 0.5) * 12;
      screenShakeY = (Math.random() - 0.5) * 8;
    } else {
      screenShakeX = 0;
      screenShakeY = 0;
    }

    // Queda lenta em direção ao chão
    boss.y += 55 * dt;
    // Inclina o nariz para baixo
    boss.rotacao += (20 - boss.rotacao) * 0.08;
    // Tremor lateral leve
    boss.x += Math.sin(Date.now() * 0.02) * 6 * dt;

    // Partículas de fumaça escura dos propulsores falhando
    if (Math.random() > 0.6) {
      bossParticulas.push({
        x: boss.x + boss.w * 0.3 + Math.random() * boss.w * 0.4,
        y: boss.y + boss.h - 5,
        vx: (Math.random() - 0.5) * 20,
        vy: 15 + Math.random() * 25,
        vida: 0.6 + Math.random() * 0.6,
        cor: '#333333',
        tamanho: 3 + Math.random() * 4,
      });
    }

    // Verifica se o chefe saiu completamente da tela ou se o tempo de 3.5s esgotou
    if (boss.y > canvas.height + boss.h || boss.tempoMorrendo >= 3.5) {
      boss.vitoria = true;
      boss.vivo = false;
      screenShakeX = 0;
      screenShakeY = 0;
      try {
        endPhase(true);
      } catch (e) {
        console.error('Erro ao finalizar fase:', e);
      }
    }
    return;
  }

  // --- Combate ativo: movimento fluido, tiros e modo fúria ---
  if (!boss.derrota && !boss.vitoria) {
    // --- Movimento fluido em curva (estilo Cuphead) ---
    // Combina sin e cos com frequências diferentes para movimento orgânico
    const tempo = Date.now() * 0.001;
    const balancoVertical = Math.sin(tempo * 1.2) * (canvas.height * 0.3); // variação entre 15% e 75%
    const balancoHorizontal = Math.cos(tempo * 0.8) * 17; // balanço horizontal 15-20px

    // Alvo Y orgânico entre 15% e 75% da tela
    const yCentroTela = canvas.height * 0.45;
    const alvoYOrganico = yCentroTela + balancoVertical;
    const yMin = canvas.height * 0.15;
    const yMax = canvas.height * 0.75 - boss.h;
    const alvoYLimitado = Math.max(yMin, Math.min(yMax, alvoYOrganico));

    // Desliza suavemente até o alvo orgânico
    boss.y += (alvoYLimitado - boss.y) * 0.05;

    // Balanço horizontal leve na borda direita
    boss.x = boss.posXFinal + balancoHorizontal;

    // Pulso de escala (1.0 a 1.03)
    boss.escalaPulso = 1.0 + Math.sin(tempo * 2.5) * 0.015;

    // Inclinação conforme sobe ou desce
    const velYImplícita = (alvoYLimitado - boss.y) * 0.05;
    boss.rotacao += (velYImplícita * 0.6 - boss.rotacao) * 0.1;

    // Limita para não sair da tela
    if (boss.y < yMin) boss.y = yMin;
    if (boss.y > yMax) boss.y = yMax;

    // --- Modo Fúria: últimos 15s da música ---
    const tempoAgora = Date.now() / 1000;
    const tempoMusicaPassado = bossMusicaDuracao > 0 ? tempoAgora - bossMusicaTempoInicio : 0;
    const tempoRestante = bossMusicaDuracao > 0 ? bossMusicaDuracao - tempoMusicaPassado : 999;

    if (tempoRestante < 15 && !bossModoFuria) {
      bossModoFuria = true;
      bossIntervaloTiro = 1.0 + Math.random() * 0.3; // 1.0s a 1.3s
    } else if (tempoRestante >= 15 && bossModoFuria) {
      bossModoFuria = false;
      bossIntervaloTiro = 1.6 + Math.random() * 0.6;
    }

    // --- Sistema de disparo (ponta esquerda do canhão) ---
    bossUltimoTiro += dt;
    bossAvisoCanhao = Math.max(0, bossAvisoCanhao - dt);

    // Gerencia rajadas de 2 tiros no modo normal, ou tiros rápidos no modo fúria
    if (bossModoFuria) {
      // Modo fúria: tiros contínuos rápidos
      if (bossAvisoCanhao <= 0 && bossUltimoTiro >= bossIntervaloTiro) {
        dispararBoss();
        bossUltimoTiro = 0;
        bossIntervaloTiro = 1.0 + Math.random() * 0.3;
        bossAvisoCanhao = 0.15;
        bossRecuoAtual = 10;
      }
    } else {
      // Modo normal: tiros únicos e rajadas de 2
      if (!boss.rajadaAtiva) {
        if (bossAvisoCanhao <= 0 && bossUltimoTiro >= bossIntervaloTiro) {
          // Decide se é tiro único ou inicia rajada
          if (Math.random() < 0.4) {
            boss.rajadaAtiva = true;
            boss.tirosRajada = 0;
            boss.tempoProximoTiroRajada = 0;
            dispararBoss();
            boss.tirosRajada = 1;
          } else {
            dispararBoss();
            bossUltimoTiro = 0;
            bossIntervaloTiro = 1.2 + Math.random() * 0.4;
            bossAvisoCanhao = 0.25;
            bossRecuoAtual = 10;
          }
        }
      } else {
        // Em rajada: dispara o segundo tiro após 0.45s
        boss.tempoProximoTiroRajada += dt;
        if (boss.tempoProximoTiroRajada >= 0.45 && boss.tirosRajada < 2) {
          dispararBoss();
          boss.tirosRajada++;
          boss.tempoProximoTiroRajada = 0;
          if (boss.tirosRajada >= 2) {
            boss.rajadaAtiva = false;
            bossUltimoTiro = 0;
            bossIntervaloTiro = 1.6 + Math.random() * 0.6;
          }
        }
      }
    }

    if (bossRecuoAtual > 0) {
      bossRecuoAtual = Math.max(0, bossRecuoAtual - dt * 90);
    }

    // --- Partículas dos propulsores (faíscas amarelas e rosa neon) ---
    gerarParticulasPropulsor(dt);
  }
}

function gerarParticulasPropulsor(dt) {
  if (!boss) return;
  // Faíscas saindo de baixo dos propulsores (duas regiões abaixo do chefe)
  const qtd = Math.random() > 0.7 ? 1 : 0;
  for (let i = 0; i < qtd; i++) {
    const lado = Math.random() > 0.5 ? -1 : 1;
    const px = boss.x + boss.w * 0.25 + Math.random() * boss.w * 0.5 + lado * bossRecuoAtual * 0.1;
    const py = boss.y + boss.h - 10 + Math.random() * 10;
    bossParticulas.push({
      x: px,
      y: py,
      vx: lado * (20 + Math.random() * 30),
      vy: 40 + Math.random() * 60,
      vida: 0.4 + Math.random() * 0.4,
      cor: Math.random() > 0.5 ? '#ffd700' : '#ff007f',
      tamanho: 2 + Math.random() * 4,
    });
  }
  // Aura/brilho neon pulsante (representado como partículas sutis)
  if (Math.random() > 0.8) {
    bossParticulas.push({
      x: boss.x + boss.w / 2 + (Math.random() - 0.5) * 40,
      y: boss.y + boss.h / 2 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      vida: 0.6,
      cor: '#00f3ff',
      tamanho: 1 + Math.random() * 2,
    });
  }
}

function dispararBoss() {
  if (!boss) return;

  try {
    // Projétil nasce da BOCA DO CANHÃO na ESQUERDA do chefe (sprite virado para a esquerda)
    const px = boss.x + bossRecuoAtual; // boca do canhão na extremidade esquerda com recuo
    const py = boss.y + boss.h / 2;
    // Velocidade justa: suficiente para ser perigosa, mas com espaço para desviar
    const velocidade = 150 + Math.random() * 60; // 150-210 px/s

    const wBase = 24;   // tamanho físico normal; render escala visualmente via cameraScale
    const hBase = 24;
    bossProjeteis.push({
      x: px,
      y: py,
      w: wBase * 0.3,
      h: hBase * 0.3,
      vx: -velocidade,
      scale: 0.3, // escala inicial pequena
      pulso: 0,
      nascimento: 0,
      ativo: true,
    });
  } catch (e) {
    console.error('Erro ao disparar projétil do boss:', e);
  }
}

function atualizarProjeteis(dt) {
  for (let i = bossProjeteis.length - 1; i >= 0; i--) {
    const p = bossProjeteis[i];
    p.nascimento = (p.nascimento || 0) + dt;
    p.x += p.vx * dt;

    // Cresce de escala 0.3 até 1.0 nos primeiros 0.3s
    if (p.scale < 1) {
      p.scale = Math.min(1, p.scale + dt * 1.5);
      p.w = 24 * p.scale;
      p.h = 24 * p.scale;
    }

    // Pulsação de tamanho
    p.pulso += dt * 6;
    const pulsoScale = 1 + Math.sin(p.pulso) * 0.08;

    // Remove se saiu da tela
    if (p.x + p.w < 0) {
      bossProjeteis.splice(i, 1);
      continue;
    }

    // Colisão com o pássaro (apenas se não estiver em derrota/vitória e não invulnerável)
    if (!boss.derrota && !boss.vitoria && !bossVitoria) {
      if (bird.x + bird.width > p.x + 6 && bird.x < p.x + p.w - 6 &&
          bird.y + bird.height > p.y + 6 && bird.y < p.y + p.h - 6) {
        endPhase(false);
      }
    }
  }
}

function atualizarParticulasBoss(dt) {
  for (let i = bossParticulas.length - 1; i >= 0; i--) {
    const p = bossParticulas[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vida -= dt;
    if (p.vida <= 0) bossParticulas.splice(i, 1);
  }
}

function atualizarExplosoes(dt) {
  // Gera explosões em cadeia sobre o chefe
  if (Math.random() > 0.3) {
    const ex = boss.x + Math.random() * boss.w;
    const ey = boss.y + Math.random() * boss.h;
    const cor = ['#ffd700', '#ff9900', '#ff007f', '#ffffff'][Math.floor(Math.random() * 4)];
    bossExplosoes.push({
      x: ex, y: ey, raio: 0, vida: 0.5, cor: cor,
      particulas: []
    });
    // Partículas da explosão
    for (let j = 0; j < 8; j++) {
      bossExplosoes[bossExplosoes.length - 1].particulas.push({
        x: ex, y: ey,
        vx: (Math.random() - 0.5) * 120,
        vy: (Math.random() - 0.5) * 120,
        vida: 0.4 + Math.random() * 0.4,
        cor: cor,
        tamanho: 2 + Math.random() * 4,
      });
    }
  }

  for (let i = bossExplosoes.length - 1; i >= 0; i--) {
    const e = bossExplosoes[i];
    e.raio += 60 * dt;
    e.vida -= dt;
    for (let j = e.particulas.length - 1; j >= 0; j--) {
      const p = e.particulas[j];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vida -= dt;
      if (p.vida <= 0) e.particulas.splice(j, 1);
    }
    if (e.vida <= 0 && e.particulas.length === 0) bossExplosoes.splice(i, 1);
  }
}

function verificarColisaoBoss() {
  if (!boss || !boss.vivo) return false;

  // Colisão com o corpo do chefe (hitbox menor que a imagem para fair play)
  const hitbox = 0.6;
  const hbx = boss.x + boss.w * (1 - hitbox) / 2;
  const hby = boss.y + boss.h * (1 - hitbox) / 2;
  const hbw = boss.w * hitbox;
  const hbh = boss.h * hitbox;

  if (bird.x + bird.width > hbx + 10 && bird.x < hbx + hbw - 10 &&
      bird.y + bird.height > hby + 10 && bird.y < hby + hbh - 10) {
    return true;
  }

  // Colisão com projéteis (verificada em atualizarProjeteis)
  return false;
}
