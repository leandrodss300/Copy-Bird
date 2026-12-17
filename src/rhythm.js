function lerp(a, b, t) {
  return a + (b - a) * t;
}

// === ANÁLISE DE RITMO EM TEMPO REAL ===
function analisarRitmo() {
  let intensidade = 0;
  let picoGraves = 0;
  if (analyser && dataArray) {
    analyser.getByteFrequencyData(dataArray);
    let graves = 0, medias = 0, nGraves = 0, nMedias = 0;
    for (let i = 0; i < dataArray.length; i++) {
      const freq = i * audioCtx.sampleRate / analyser.fftSize;
      if (freq < 150) {
        graves += dataArray[i]; nGraves++;
        if (i <= 10) picoGraves = Math.max(picoGraves, dataArray[i]);
      } else if (freq < 1500) { medias += dataArray[i]; nMedias++; }
    }
    intensidade = (nGraves ? graves / nGraves : 0) * .7 + (nMedias ? medias / nMedias : 0) * .3;
  } else if (offlineRhythm && currentTrack) {
    const i = 2 * Math.max(0, Math.min(offlineRhythm.length / 2 - 1,
      Math.floor(currentTrack.currentTime * window.COPY_BIRD_RHYTHM.hz)));
    intensidade = offlineRhythm[i];
    picoGraves = offlineRhythm[i + 1];
  } else { return; }

  volumeHistory.push(intensidade);
  if (volumeHistory.length > 20) volumeHistory.shift();

  const media = volumeHistory.reduce((a, b) => a + b, 0) / volumeHistory.length;

  // Normaliza 0-1
  const intensidadeNormalizada = media / 255;

  // Curva exponencial: partes calmas ficam tranquilas, ápice explode
  const curva = Math.pow(intensidadeNormalizada, EXPOENTE_RITMO);

  // Mapeia para RITMO_MIN (0.6) a RITMO_MAX (2.6)
  let fatorAlvo = RITMO_MIN + curva * (RITMO_MAX - RITMO_MIN);
  fatorAlvo = Math.max(RITMO_MIN, Math.min(RITMO_MAX, fatorAlvo));

  // Suaviza com lerp para evitar trancos bruscos
  fatorRitmo = lerp(fatorRitmo, fatorAlvo, 1 - Math.pow(1 - LERP_AMORTIZACAO, dtGlobal * 60));

  // === FLASH NA BATIDA ===
  // Se pico nos graves 0-10 estiver alto E est no ápice, dispara flash
  const estaNoApice = fatorRitmo > LIMIAR_APITOE;
  const limiarFlash = 120;
  if (estaNoApice && picoGraves > limiarFlash) {
    flashIntensidade = 1.0; // pulso máximo
  }

  // Decai o flash com o tempo
  if (flashIntensidade > 0) {
    flashIntensidade = Math.max(0, flashIntensidade - dtGlobal * 4);
  }
}
