# Copy Bird — instruções para agentes
Abra somente esta pasta como workspace. Leia este mapa primeiro. Busque por função (rg ou busca do editor), leia apenas os trechos necessários. Não leia o projeto inteiro.
Não leia data/rhythm-data.js, musicas/, capa.png, dist/ nem o HTML portátil: são dados/binários/saídas geradas. A pasta pai contém HTML gigante e versões antigas.

| Tarefa | Arquivo(s) |
| --- | --- |
| Morte, reinício, voltar menu, próxima fase, vitória | src/campaign.js |
| Música duplicada, mudo, efeitos, início/fim do áudio | src/audio.js |
| Ritmo, dificuldade musical | src/rhythm.js, src/config.js |
| Gravidade, pulo, canos, colisão, pontuação | src/physics.js, src/config.js |
| Loop de animação, reset integral | src/game-loop.js |
| Estado compartilhado, DOM | src/state.js |
| Nomes, músicas, parâmetros das fases | src/config.js |
| Progresso e recordes locais | src/storage.js |
| Cenário, partículas de fundo no canvas | src/background.js |
| Pássaro, obstáculos, chão | src/render.js |
| Menu, partículas neon, seletor, escala | src/menu.js, styles/menu.css |
| Interface e layout | index.html, styles/game.css, styles/menu.css |
| Teclado, toque, pausa da aba, Testar final | src/controls.js |
| Inicialização | src/main.js |
| Exportação independente | tools/build_portable.py |
| Regressão automatizada | tests/smoke.py |

## Contratos que não devem quebrar
- Estados: menu → carregando → pronto → jogando → gameover. Morte não é vitória.
- Uma única faixa ativa; stopMusic invalida callbacks antigos; mudo não reinicia música.
- Uma única RAF; não chamar requestAnimationFrame fora do loop sem usar iniciarLoop.
- Fase avança apenas no fim natural da música e se o jogador sobreviveu.
- Primeiro pulo inicia a música e a física; Escape retorna ao menu.
- Partículas ficam recortadas no menu; nada de rolagem da janela.
- Scripts clássicos em ordem no index.html (não converter para ES modules sem mudar execução file://).
- Funções/variáveis de nível superior são compartilhadas. Não duplicar nomes ou mudar ordem sem testes.
- Dados de ritmo são gerados. Ao trocar MP3, regenerar com tools/generate_rhythm.py.
- Não editar HTML portátil manualmente. Gere pelo script. Evite dependências/frameworks desnecessários.
- Faça mudanças pequenas; execute testes relevantes. Não faça commits automáticos.

Para procurar uma função específica, consulte FUNCOES.md (índice inicial; linhas podem mudar).
