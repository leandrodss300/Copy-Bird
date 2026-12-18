const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreElement = document.getElementById('score');
const gameOverElement = document.getElementById('game-over');
const soundToggle = document.getElementById('sound-toggle');
const menu = document.getElementById('menu');

let faseAtual = 0;


// === ESTADO DO JOGO ===
let bird = {
  x: 50,
  y: 320,
  width: 34,
  height: 24,
  velocidadeY: 0,
  rotation: 0,
  frame: 0,
  alive: true
};

let pipes = [];
let score = 0;
let gameOver = false;
let gameStarted = false;
let frameCount = 0;
let groundScroll = 0;
let lastTime = null;
let fatorRitmo = 1.0;               // multiplicador de velocidade (0.6 a 2.6)
let ultimoYCano = null;             // Y do último cano gerado
let pipeSpawnTimer = 0;             // cronômetro fixo em segundos
let tempoFase = 0;                  // tempo decorrido desde o início da fase (segundos)

// === ESTADO VISUAL / CYBERPUNK PROCEDURAL ===
let flashIntensidade = 0;           // 0 a 1, decai com o tempo
let velocidadeAtualGlobal = 100;    // exposto para drawBackground

// Elementos procedurais de cada camada (gerados na borda direita, removidos na esquerda)
let camadaDistante = [];   // montanhas poligonais + grades synthwave (20% velocidade)
let camadaMedia = [];      // prédios futuristas + janelas neon (50% velocidade)
let camadaProxima = [];    // árvores estilizadas, postes, speed lines (85% velocidade)

// Contadores para geração procedural nunca repetitiva
let geradorDistante = 0;
let geradorMedia = 0;
let geradorProxima = 0;

const CORES_NEON = [
  '#ff007f', // Magenta
  '#00f3ff', // Ciano Elétrico
  '#9d00ff', // Roxo Neon
  '#ff2a85', // Rosa Choque
];

// Variável global para dt disponível no analisarRitmo
let dtGlobal = 0;

let telaAtual = 'menu'; // menu | carregando | pronto | jogando | gameover
let rafId = null;
let fasesLiberadas = 0;

// Flag de debug para visualizar hitboxes (círculos verdes no pássaro, vermelhos nos projéteis)
const DEBUG_HITBOX = false;

// Escala de câmera (zoom). 1.0 = normal, 0.65-0.7 = zoom out na fase boss
let cameraScale = 1.0;

// === ESTADO DO BOSS (FASE 4) ===
let boss = null;                 // {x, y, w, h, alvoY, velY, rotacao, vida, vivo, entrada, derrota, recuo}
let bossProjeteis = [];          // {x, y, w, h, vx, scale, pulso, razao}
let bossParticulas = [];         // {x, y, vx, vy, vida, cor, tamanho}
let bossExplosoes = [];          // {x, y, raio, vida, cor}
let bossTempoEntrada = 0;        // cronômetro da entrada (1.5s)
let bossUltimoTiro = 0;          // cronômetro entre disparos
let bossIntervaloTiro = 0;       // intervalo atual entre tiros (1.6s-2.2s)
let bossAvisoCanhao = 0;         // 0.3s aviso antes do tiro
let bossRecuoAtual = 0;          // valor de recuo do canhão
let bossDerrota = false;         // chefe explodindo/caindo
let bossVitoria = false;         // música acabou, jogador venceu
let bossMusicaAcabou = false;    // flag de evento ended da música
let bossMorrendo = false;        // chefe em estado de derrota (explosões + queda)
let bossTempoProximaExplosao = 0;
let tempoMorrendo = 0;           // cronômetro do estado morrendo (3.5s)
let bossDerrotado = false;       // trava booleana: música já acabou e morte iniciada
let bossModoFuria = false;       // modo fúria nos últimos 15s da música
let tempoRestanteMusica = 0;     // cronômetro puro: duração da música descontando dt a cada frame
let tempoVitoria = 0;            // cronômetro da tela de vittoria (bloqueia clique nos primeiros 1.5s)
let screenShakeX = 0;            // tremor de câmera X
let screenShakeY = 0;            // tremor de câmera Y
let bossTempoProximoAtaque = 0;  // cronômetro para sortear próximo padrão de ataque
let bossPadraoAtaqueAtual = 0;   // 1=tiro mirado, 2=leque triplo, 3=rajada alternada
let bossTempoRajada = 0;         // cronômetro interno da rajada alternada
let bossTirosRajada = 0;         // tiros já disparados na rajada atual
