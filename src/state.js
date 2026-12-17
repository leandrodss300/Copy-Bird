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
