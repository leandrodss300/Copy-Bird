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

  ctx.save();
  ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
  ctx.rotate(bird.rotation * Math.PI / 180);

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
