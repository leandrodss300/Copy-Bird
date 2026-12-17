// === FÍSICA DO FLAPPY BIRD (pixels por segundo) ===
const GRAVIDADE = 900;              // pixels / s^2
const FORCA_PULO = -310;            // pixels / s
const VELOCIDADE_MAXIMA_QUEDA = 420;// pixels / s
const VELOCIDADE_BASE_CANO = 100;   // pixels / s base
const VELOCIDADE_BASE_CHAO = 100;   // pixels / s base
const PIPE_SPAWN_INTERVALO_INICIAL = 1.8;   // segundos entre canos no início da fase
const PIPE_SPAWN_INTERVALO_MIN = 0.85;      // limite mínimo (segurança de reação do jogador)
const PIPE_SPAWN_REDUCAO_POR_SEGUNDO = 0.015; // redução do intervalo por segundo de fase
const PIPE_WIDTH = 52;
const PIPE_GAP = 140;
const GROUND_HEIGHT = 112;
const ALTURA_MAX_DIFERENCA = 110;   // limitação de diferença de Y entre canos
const RITMO_MIN = 0.6;
const RITMO_MAX = 2.6;
const LERP_AMORTIZACAO = 0.12;      // suavização do fatorRitmo
const EXPOENTE_RITMO = 1.8;         // curva exponencial
const LIMIAR_APITOE = 1.3;          // limiar para entrar no modo "baladinha"
const PARALLAX_PROPORCAO = 0.3;     // proporção da velocidade para fundo

// === SISTEMA DE FASES ===
const FASES = [
  {
    id: 1,
    nome: "Neon City",
    arquivoMusica: "musicas/fase1.mp3",
    bpmBase: 120,
    fundoTema: "metropolis",
    tipoObstaculo: "canoMetalico",
    cor: "#7fbf3f",
    corFundo: "#090418"
  },
  {
    id: 2,
    nome: "Synthwave Sunset",
    arquivoMusica: "musicas/fase2.mp3",
    bpmBase: 128,
    fundoTema: "outrun",
    tipoObstaculo: "laser",
    cor: "#00f3ff",
    corFundo: "#1a0b2e"
  },
  {
    id: 3,
    nome: "Cyber Overdrive",
    arquivoMusica: "musicas/fase3.mp3",
    bpmBase: 135,
    fundoTema: "espaco",
    tipoObstaculo: "pilarEnergia",
    cor: "#ff007f",
    corFundo: "#050510"
  },
  {
    id: 4,
    nome: "Boss Battle",
    arquivoMusica: "musicas/Boss-Battle-Riff.mp3",
    bpmBase: 140,
    fundoTema: "boss",
    tipoObstaculo: "boss",
    cor: "#ff007f",
    corFundo: "#050510"
  }
];
