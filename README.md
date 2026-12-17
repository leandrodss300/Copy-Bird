# Copy Bird — projeto modular

Abra index.html com dois cliques. MP3 e capa externos, sem precisar de servidor, VS Code ou internet. Mantenha a pasta inteira ao compartilhar.
Para desenvolver, abra somente esta pasta no editor/agente. O ponto de entrada para a IA é AGENTS.md.

## Testes e exportação
- python tests/smoke.py (Python + Playwright + Edge instalado).
- python tools/build_portable.py (Python padrão, sem dependências).
- Saída: dist/TESTE PRO CANETA.html. Não editar nem incluí-la no contexto da IA.
- python tools/generate_rhythm.py (FFmpeg + numpy) após trocar MP3.
- Testar final é exclusivo de teste: busca os últimos 5 segundos sem forçar vitória.

A versão clássica não faz parte deste projeto. São 3 fases reais. A faixa fase4.mp3 original não está em uso.
