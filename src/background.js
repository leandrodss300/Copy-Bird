function getCorFundo() {
  if (fatorRitmo >= LIMIAR_APITOE) {
    // Modo balada: cores neon cyberpunk pulsando com as batidas
    const indiceCor = Math.floor(Date.now() * 0.003 * fatorRitmo) % CORES_NEON.length;
    const corBase = CORES_NEON[indiceCor];
    // Converte hex para HSL simples para aplicar pulso de brilho no kick
    const brilhoPulso = flashIntensidade > 0 ? 20 * flashIntensidade : 0;
    return corBase; // retorna a cor neon base
  } else {
    // Partes calmas: gradiente noturno profundo azul escuro -> roxo escuro
    return '#090418';
  }
}

function gerarElementoDistante() {
  const tipo = Math.random() > 0.6 ? 'montanha' : 'grade';
  const altura = tipo === 'montanha' ? 60 + Math.random() * 120 : 40;
  const y = canvas.height - GROUND_HEIGHT - altura - (Math.random() * 60);
  return {
    x: canvas.width + 60,
    y: y,
    w: 80 + Math.random() * 160,
    h: altura,
    tipo: tipo,
    cor: CORES_NEON[Math.floor(Math.random() * CORES_NEON.length)],
  };
}

function gerarElementoMedia() {
  const tipo = Math.random() > 0.5 ? 'predio' : 'antena';
  const altura = 80 + Math.random() * 200;
  const y = canvas.height - GROUND_HEIGHT - altura;
  const janelas = Math.floor(altura / 25);
  return {
    x: canvas.width + 40,
    y: y,
    w: 40 + Math.random() * 90,
    h: altura,
    tipo: tipo,
    cor: CORES_NEON[Math.floor(Math.random() * CORES_NEON.length)],
    janelas: janelas,
  };
}

function gerarElementoProxima() {
  const tipo = Math.random() > 0.6 ? 'arvore' : 'poste';
  const altura = 40 + Math.random() * 100;
  const y = canvas.height - GROUND_HEIGHT - altura;
  return {
    x: canvas.width + 30,
    y: y,
    w: 15 + Math.random() * 35,
    h: altura,
    tipo: tipo,
    cor: CORES_NEON[Math.floor(Math.random() * CORES_NEON.length)],
  };
}

function atualizarCamadas() {
  const velCanos = velocidadeAtualGlobal || 100;

  // Camada distante: 20% da velocidade
  const velDistante = velCanos * 0.2;
  for (let i = camadaDistante.length - 1; i >= 0; i--) {
    camadaDistante[i].x -= velDistante * dtGlobal;
    if (camadaDistante[i].x + camadaDistante[i].w < 0) camadaDistante.splice(i, 1);
  }
  geradorDistante += velDistante * dtGlobal;
  if (geradorDistante > 200) {
    camadaDistante.push(gerarElementoDistante());
    geradorDistante = 0;
  }

  // Camada média: 50% da velocidade
  const velMedia = velCanos * 0.5;
  for (let i = camadaMedia.length - 1; i >= 0; i--) {
    camadaMedia[i].x -= velMedia * dtGlobal;
    if (camadaMedia[i].x + camadaMedia[i].w < 0) camadaMedia.splice(i, 1);
  }
  geradorMedia += velMedia * dtGlobal;
  if (geradorMedia > 150) {
    camadaMedia.push(gerarElementoMedia());
    geradorMedia = 0;
  }

  // Camada próxima: 85% da velocidade
  const velProxima = velCanos * 0.85;
  for (let i = camadaProxima.length - 1; i >= 0; i--) {
    camadaProxima[i].x -= velProxima * dtGlobal;
    if (camadaProxima[i].x + camadaProxima[i].w < 0) camadaProxima.splice(i, 1);
  }
  geradorProxima += velProxima * dtGlobal;
  if (geradorProxima > 100) {
    camadaProxima.push(gerarElementoProxima());
    geradorProxima = 0;
  }
}

function drawBackground() {
  // Fundo sólido noturno
  ctx.fillStyle = '#090418';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Efeito balada: flash branco sutil no ápice nas batidas
  if (flashIntensidade > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${flashIntensidade * 0.1})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Camadas são atualizadas no loop de física.

  // === CAMADA DISTANTE (20% velocidade) ===
  for (let el of camadaDistante) {
    if (el.tipo === 'montanha') {
      ctx.fillStyle = el.cor;
      ctx.beginPath();
      ctx.moveTo(el.x, canvas.height - GROUND_HEIGHT);
      ctx.lineTo(el.x + el.w / 2, el.y);
      ctx.lineTo(el.x + el.w, canvas.height - GROUND_HEIGHT);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = el.cor;
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      // Grade luminosa synthwave
      ctx.strokeStyle = el.cor;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.4;
      for (let gx = el.x; gx < el.x + el.w; gx += 15) {
        ctx.beginPath();
        ctx.moveTo(gx, el.y);
        ctx.lineTo(gx, el.y + el.h);
        ctx.stroke();
      }
      for (let gy = el.y; gy < el.y + el.h; gy += 15) {
        ctx.beginPath();
        ctx.moveTo(el.x, gy);
        ctx.lineTo(el.x + el.w, gy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1.0;
    }
  }

  // === CAMADA MÉDIA (50% velocidade) ===
  for (let el of camadaMedia) {
    // Corpo do prédio
    ctx.fillStyle = '#0a0815';
    ctx.fillRect(el.x, el.y, el.w, el.h);

    // Borda neon
    ctx.strokeStyle = el.cor;
    ctx.lineWidth = 2;
    ctx.strokeRect(el.x, el.y, el.w, el.h);

    // Janelas iluminadas aleatórias
    ctx.fillStyle = '#fff';
    for (let j = 0; j < el.janelas; j++) {
      const wx = el.x + 8 + (j % 5) * 15;
      const wy = el.y + 8 + Math.floor(j / 5) * 20;
      if (Math.random() > 0.5 || (flashIntensidade > 0 && Math.random() > 0.7)) {
        ctx.fillRect(wx, wy, 6, 10);
      }
    }

    // Antena no topo
    if (el.tipo === 'antena') {
      ctx.strokeStyle = el.cor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(el.x + el.w / 2, el.y);
      ctx.lineTo(el.x + el.w / 2, el.y - 20);
      ctx.stroke();
    }
  }

  // === CAMADA PRÓXIMA (85% velocidade) ===
  for (let el of camadaProxima) {
    if (el.tipo === 'arvore') {
      ctx.strokeStyle = el.cor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(el.x + el.w / 2, el.y);
      ctx.lineTo(el.x + el.w / 2, el.y + el.h * 0.6);
      ctx.beginPath();
      ctx.arc(el.x + el.w / 2, el.y + el.h * 0.35, el.w / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Poste futurista
      ctx.strokeStyle = el.cor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(el.x + el.w / 2, el.y);
      ctx.lineTo(el.x + el.w / 2, canvas.height - GROUND_HEIGHT);
      ctx.stroke();
      ctx.fillStyle = el.cor;
      ctx.beginPath();
      ctx.arc(el.x + el.w / 2, el.y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Linhas de velocidade horizontais (speed lines) - só no ápice
  if (fatorRitmo > LIMIAR_APITOE) {
    const qtdLinhas = Math.floor(fatorRitmo * 3);
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.2 + flashIntensidade * 0.3})`;
    ctx.lineWidth = 1;
    for (let i = 0; i < qtdLinhas; i++) {
      const y = Math.random() * (canvas.height - GROUND_HEIGHT);
      const comprimento = 40 + Math.random() * 120 * fatorRitmo;
      const x = (i * 150 + groundScroll * 2) % (canvas.width + comprimento) - comprimento;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + comprimento, y);
      ctx.stroke();
    }
  }

  // Brilho ambiente no ápice
  if (fatorRitmo > LIMIAR_APITOE) {
    const gradiente = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    const corNeon = CORES_NEON[Math.floor(Date.now() * 0.002) % CORES_NEON.length];
    gradiente.addColorStop(0, `rgba(0,0,0,0.8)`);
    gradiente.addColorStop(0.5, `rgba(${hexToRgb(corNeon)},0.15)`);
    gradiente.addColorStop(1, `rgba(0,0,0,0.8)`);
    ctx.fillStyle = gradiente;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}
