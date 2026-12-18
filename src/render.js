function drawGround() {
  // Solo cyberpunk escuro
  ctx.fillStyle = '#0a0815';
  ctx.fillRect(0, canvas.height - GROUND_HEIGHT, canvas.width, GROUND_HEIGHT);

  // Linha de horizonte neon
  ctx.strokeStyle = '#00f3ff';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#00f3ff';
  ctx.shadowBlur = fatorRitmo > LIMIAR_APITOE ? 10 : 0;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height - GROUND_HEIGHT);
  ctx.lineTo(canvas.width, canvas.height - GROUND_HEIGHT);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Marcadores de grade no chão
  ctx.strokeStyle = 'rgba(0, 243, 255, 0.3)';
  ctx.lineWidth = 1;
  for (let i = 0; i < canvas.width; i += 50) {
    const x = ((i - groundScroll * 1.5) % (canvas.width + 50)) - 50;
    ctx.beginPath();
    ctx.moveTo(x, canvas.height - GROUND_HEIGHT);
    ctx.lineTo(x + 10, canvas.height - GROUND_HEIGHT + 15);
    ctx.stroke();
  }
}

function drawObstacles() {
  const fase = FASES[faseAtual];

  // Fase boss: não desenha canos comuns
  if (fase.tipoObstaculo === 'boss') {
    drawBoss();
    drawBossParticulas();
    drawBossProjeteis();
    drawBossExplosoes();
    drawBossAvisoCanhao();
    return;
  }

  const glow = fatorRitmo > LIMIAR_APITOE ? 15 : 5;
  ctx.shadowColor = fase.cor;
  ctx.shadowBlur = glow;

  for (let pipe of pipes) {
    // Usar alturas animadas se ainda estiver surgindo
    const alturaTopo = pipe.animAlturaTopo ?? pipe.topHeight;
    const alturaBase = pipe.animAlturaBase ?? (canvas.height - GROUND_HEIGHT - (pipe.topHeight + PIPE_GAP));
    const bottomY = pipe.topHeight + PIPE_GAP;

    if (fase.tipoObstaculo === 'canoMetalico') {
      // Fase 1: Canos metálicos escuros com borda neon ciano
      ctx.fillStyle = '#2a2a3a';
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 3;

      ctx.fillRect(pipe.x, 0, PIPE_WIDTH, alturaTopo);
      ctx.strokeRect(pipe.x, 0, PIPE_WIDTH, alturaTopo);
      ctx.fillRect(pipe.x - 4, alturaTopo - 25, PIPE_WIDTH + 8, 25);
      ctx.strokeRect(pipe.x - 4, alturaTopo - 25, PIPE_WIDTH + 8, 25);

      ctx.fillRect(pipe.x, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH, alturaBase);
      ctx.strokeRect(pipe.x, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH, alturaBase);
      ctx.fillRect(pipe.x - 4, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH + 8, 25);
      ctx.strokeRect(pipe.x - 4, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH + 8, 25);

      // Brilho nos canos (apenas se já apareceu completamente)
      if (pipe.animProgress >= 1) {
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillRect(pipe.x + 4, 4, 8, alturaTopo - 8);
        ctx.fillRect(pipe.x + 4, canvas.height - GROUND_HEIGHT - alturaBase + 4, 8, alturaBase - 8);
      }
    } else if (fase.tipoObstaculo === 'laser') {
      // Fase 2: Feixes de laser verticais com núcleo branco
      ctx.fillStyle = '#ff007f';
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 2;

      ctx.fillRect(pipe.x, 0, PIPE_WIDTH, alturaTopo);
      ctx.strokeRect(pipe.x, 0, PIPE_WIDTH, alturaTopo);
      ctx.fillRect(pipe.x - 3, alturaTopo - 15, PIPE_WIDTH + 6, 15);
      ctx.strokeRect(pipe.x - 3, alturaTopo - 15, PIPE_WIDTH + 6, 15);

      ctx.fillRect(pipe.x, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH, alturaBase);
      ctx.strokeRect(pipe.x, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH, alturaBase);
      ctx.fillRect(pipe.x - 3, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH + 6, 15);
      ctx.strokeRect(pipe.x - 3, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH + 6, 15);

      // Núcleo branco do laser (apenas se já apareceu completamente)
      if (pipe.animProgress >= 1) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(pipe.x + 10, 0, PIPE_WIDTH - 20, alturaTopo);
        ctx.fillRect(pipe.x + 10, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH - 20, alturaBase);
      }
    } else if (fase.tipoObstaculo === 'pilarEnergia') {
      // Fase 3: Pilares de energia roxos com contorno neon
      ctx.fillStyle = '#2a0a4a';
      ctx.strokeStyle = '#9d00ff';
      ctx.lineWidth = 3;

      // Pilar superior
      ctx.fillRect(pipe.x, 0, PIPE_WIDTH, alturaTopo);
      ctx.strokeRect(pipe.x, 0, PIPE_WIDTH, alturaTopo);
      ctx.fillRect(pipe.x - 3, alturaTopo - 20, PIPE_WIDTH + 6, 20);
      ctx.strokeRect(pipe.x - 3, alturaTopo - 20, PIPE_WIDTH + 6, 20);

      // Parte inferior
      ctx.fillRect(pipe.x, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH, alturaBase);
      ctx.strokeRect(pipe.x, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH, alturaBase);
      ctx.fillRect(pipe.x - 3, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH + 6, 20);
      ctx.strokeRect(pipe.x - 3, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH + 6, 20);

      // Núcleo de energia (apenas se já apareceu completamente)
      if (pipe.animProgress >= 1) {
        ctx.fillStyle = '#ff007f';
        ctx.fillRect(pipe.x + 8, 0, PIPE_WIDTH - 16, alturaTopo);
        ctx.fillRect(pipe.x + 8, canvas.height - GROUND_HEIGHT - alturaBase, PIPE_WIDTH - 16, alturaBase);
      }
    }
  }
  ctx.shadowBlur = 0;
}

function drawBird() {
  const glow = fatorRitmo > LIMIAR_APITOE ? 12 : 0;
  ctx.shadowColor = '#ff007f';
  ctx.shadowBlur = glow;

  const zoom = (FASES[faseAtual]?.tipoObstaculo === 'boss') ? cameraScale : 1.0;

  ctx.save();
  ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
  ctx.rotate(bird.rotation * Math.PI / 180);
  ctx.scale(zoom, zoom); // pássaro menor apenas na fase boss (fundo permanece 100%)

  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 0, bird.width / 2 + 2, bird.height / 2 + 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f4d03f';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, bird.width / 2, bird.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  bird.frame++;
  const wingFlap = Math.sin(bird.frame * 0.3) * 6;
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.ellipse(-6, wingFlap, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(6, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'black';
  ctx.beginPath();
  ctx.arc(7, -6, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, -10);
  ctx.lineTo(10, -12);
  ctx.stroke();

  ctx.fillStyle = '#e67e22';
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.lineTo(22, -3);
  ctx.lineTo(22, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.shadowBlur = 0;
}

function drawStartScreen() {
  drawBackground();
  drawGround();
  drawObstacles();
  drawBird();
}

function drawScore() {
  ctx.fillStyle = 'white';
  ctx.font = 'bold 50px Arial';
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 6;
  ctx.strokeText(score, canvas.width / 2, 90);
  ctx.fillText(score, canvas.width / 2, 90);
}

// === IMAGENS DO BOSS (carregadas uma vez) ===
const imgBoss = new Image();
imgBoss.src = 'giant_floating_sprite.png';
const imgProjetil = new Image();
imgProjetil.src = 'glowing_neon_sprite.png';

function drawBoss() {
  if (!boss) return;

  ctx.save();

  // Aplica screen shake no canvas inteiro durante o estado morrendo
  // (isolado entre save/restore para não desalinhar o restante do desenho)
  if (boss.morrendo && (screenShakeX !== 0 || screenShakeY !== 0)) {
    ctx.translate(screenShakeX, screenShakeY);
  }

  // Aura/brilho neon pulsante ao redor da cabeça
  const modoFuria = bossModoFuria || boss.morrendo;
  const corAura = modoFuria ? '#ff0000' : '#ff007f'; // vermelho no modo fúria/morrendo
  const pulsoAura = 1 + Math.sin(Date.now() * 0.005) * 0.25;
  const raioAura = (boss.w / 2) * pulsoAura;
  const gradienteAura = ctx.createRadialGradient(
    boss.x + boss.w / 2, boss.y + boss.h / 2, 0,
    boss.x + boss.w / 2, boss.y + boss.h / 2, raioAura
  );
  gradienteAura.addColorStop(0, `rgba(${corAura === '#ff0000' ? '255,0,0' : '255,0,127'}, 0.45)`);
  gradienteAura.addColorStop(1, 'rgba(255, 0, 127, 0)');
  ctx.fillStyle = gradienteAura;
  ctx.fillRect(boss.x - raioAura / 3, boss.y - raioAura / 3, boss.w + raioAura * 2 / 3, boss.h + raioAura * 2 / 3);

  const zoom = (FASES[faseAtual]?.tipoObstaculo === 'boss') ? cameraScale : 1.0;
  const escalaFinal = zoom * (boss.escalaPulso || 1.0);
  const flashBranco = boss.morrendo && Math.sin(Date.now() * 0.02) > 0.9;

  // Aplica recuo na posição X (empurra levemente para a direita ao atirar)
  const xDesenho = boss.x + bossRecuoAtual;

  // Desenha o sprite do chefe com rotação, escala e pulso
  ctx.translate(xDesenho + boss.w / 2, boss.y + boss.h / 2);
  ctx.rotate(boss.rotacao * Math.PI / 180);
  ctx.scale(escalaFinal, escalaFinal);

  // Sombra do chefe
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, boss.h / 2 + 10, boss.w * 0.5, boss.h * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Desenha a imagem do chefe (já virada para a esquerda) ou fallback
  if (imgBoss.complete && imgBoss.naturalWidth > 0) {
    ctx.save();
    if (flashBranco) {
      ctx.filter = 'brightness(0) invert(1)';
    }
    ctx.drawImage(imgBoss, -boss.w / 2, -boss.h / 2, boss.w, boss.h);
    ctx.restore();
  } else {
    // Fallback: retângulo neon caso a imagem não carregue
    ctx.fillStyle = flashBranco ? '#ffffff' : (modoFuria ? '#ff0000' : '#ff007f');
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.fillRect(-boss.w / 2, -boss.h / 2, boss.w, boss.h);
    ctx.strokeRect(-boss.w / 2, -boss.h / 2, boss.w, boss.h);
    // Olhos do chefe (fallback)
    ctx.fillStyle = flashBranco ? '#ffffff' : '#00f3ff';
    ctx.beginPath();
    ctx.arc(-boss.w / 4, -boss.h / 4, 6, 0, Math.PI * 2);
    ctx.arc(boss.w / 4, -boss.h / 4, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.shadowBlur = 0;
}

function drawBossParticulas() {
  for (let p of bossParticulas) {
    const alfa = p.vida;
    ctx.fillStyle = p.cor;
    ctx.globalAlpha = alfa;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.tamanho, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;
}

function drawBossProjeteis() {
  const zoom = (FASES[faseAtual]?.tipoObstaculo === 'boss') ? cameraScale : 1.0;
  for (let p of bossProjeteis) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(zoom, zoom); // projétil menor apenas na fase boss (fundo permanece 100%)

    // Rastro de partículas de fogo atrás do projétil
    for (let i = 1; i <= 4; i++) {
      const rx = 12 * i * p.scale;
      const ra = 1 - i * 0.22;
      ctx.fillStyle = `rgba(255, 100, 0, ${ra * 0.6})`;
      ctx.beginPath();
      ctx.arc(rx, 0, 2 * p.scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pulsação de tamanho
    const escalaFinal = p.scale * (1 + Math.sin(Date.now() * 0.01) * 0.05);
    const w = 24 * escalaFinal;
    const h = 24 * escalaFinal;

    // Brilho neon do projétil
    const gradiente = ctx.createRadialGradient(0, 0, 0, 0, 0, w / 2);
    gradiente.addColorStop(0, '#ffffff');
    gradiente.addColorStop(0.4, '#00f3ff');
    gradiente.addColorStop(1, 'rgba(0, 243, 255, 0)');
    ctx.fillStyle = gradiente;
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Desenha a imagem do projétil centralizada ou fallback
    if (imgProjetil.complete && imgProjetil.naturalWidth > 0) {
      ctx.drawImage(imgProjetil, -w / 2, -h / 2, w, h);
    } else {
      // Fallback: esfera de energia neon (magenta e amarelo) caso a imagem não carregue
      const gradienteFallback = ctx.createRadialGradient(0, 0, 0, 0, 0, w / 2);
      gradienteFallback.addColorStop(0, '#ffffff');
      gradienteFallback.addColorStop(0.35, '#ff007f');
      gradienteFallback.addColorStop(0.7, '#ffd700');
      gradienteFallback.addColorStop(1, 'rgba(255, 215, 0, 0)');
      ctx.fillStyle = gradienteFallback;
      ctx.beginPath();
      ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawBossExplosoes() {
  for (let e of bossExplosoes) {
    const alfa = e.vida;
    // Círculo brilhante de expansão
    ctx.fillStyle = e.cor;
    ctx.globalAlpha = alfa * 0.5;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.raio, 0, Math.PI * 2);
    ctx.fill();

    // Partículas da explosão
    for (let p of e.particulas) {
      const pa = p.vida;
      ctx.fillStyle = p.cor;
      ctx.globalAlpha = pa;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.tamanho, 0, Math.PI * 2);
      ctx.fill();

      // Círculo brilhante ao redor da partícula
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = pa * 0.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.tamanho * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Flash branco quando explode (pisca)
    if (e.vida > 0.4) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(e.x - e.raio, e.y - e.raio, e.raio * 2, e.raio * 2);
    }
  }
  ctx.globalAlpha = 1.0;
}

function drawBossAvisoCanhao() {
  if (!boss || bossAvisoCanhao <= 0) return;
  // Aviso brilhante (0.3s) pequeno e encostado na ponta do canhão (esquerda) antes de atirar
  const alfa = bossAvisoCanhao / 0.3;
  const px = boss.x;
  const py = boss.y + boss.h / 2;
  const raio = 3 + alfa * 2; // bem menor, encostada na ponta do canhão
  ctx.fillStyle = `rgba(255, 255, 255, ${alfa * 0.9})`;
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(px, py, raio, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

// Desenha tela de vitória diretamente no canvas (sem chamar endPhase/HTML)
function drawVitoriaBoss() {
  // Fundo escuro com leve brilho
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Título neon grande no centro (tamanho dinâmico baseado na largura do canvas)
  const tamTitulo = Math.floor(canvas.width * 0.09); // ~32px em 360px
  const tamSubtitulo = Math.floor(canvas.width * 0.038); // ~13px em 360px

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ff007f';
  ctx.lineWidth = 3;
  ctx.font = `bold ${tamTitulo}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const titulo = 'VOCÊ VENCEU!';
  const pulso = 1 + Math.sin(Date.now() * 0.005) * 0.1;
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2 - 70);
  ctx.scale(pulso, pulso);
  ctx.strokeText(titulo, 0, 0);
  ctx.fillText(titulo, 0, 0);
  ctx.restore();

  // Aviso para voltar ao menu
  ctx.fillStyle = '#00f3ff';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.font = `bold ${tamSubtitulo}px Arial`;
  const aviso = 'Clique para voltar ao Menu';
  ctx.strokeText(aviso, canvas.width / 2, canvas.height / 2 + 35);
  ctx.fillText(aviso, canvas.width / 2, canvas.height / 2 + 35);

  // Círculo piscante abaixo do aviso
  const brilho = Math.abs(Math.sin(Date.now() * 0.008));
  ctx.fillStyle = `rgba(255, 215, 0, ${0.4 + brilho * 0.4})`;
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2 + 100, 10 + brilho * 5, 0, Math.PI * 2);
  ctx.fill();
}

// Desenha círculos de debug das hitboxes (apenas quando DEBUG_HITBOX === true)
// Verde = pássaro, Vermelho = projétil
function drawDebugHitbox(cxPassaro, cyPassaro, raioPassaro, cxProjetil, cyProjetil, raioProjetil) {
  if (!DEBUG_HITBOX) return;

  // Círculo do pássaro (verde)
  ctx.save();
  ctx.strokeStyle = '#00ff00';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#00ff00';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(cxPassaro, cyPassaro, raioPassaro, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.restore();

  // Círculo do projétil (vermelho)
  ctx.save();
  ctx.strokeStyle = '#ff0000';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#ff0000';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(cxProjetil, cyProjetil, raioProjetil, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.restore();
}
