window.addEventListener('resize', fitGame);
fitGame();
atualizarSeletor();
document.getElementById('score-container').style.display = 'none';
gameOverElement.style.display = 'none';
menu.style.display = 'flex';
drawStartScreen();
