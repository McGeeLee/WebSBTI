const startButton = document.getElementById('startButton');
const resetButton = document.getElementById('resetButton');
const progress = window.SBTI.getTestProgress();

if (progress && progress.done > 0) {
  startButton.textContent = `继续上次测试（${progress.done}/${progress.total}）`;
  resetButton.hidden = false;
}

startButton.addEventListener('click', () => {
  window.location.href = 'test.html';
});

resetButton.addEventListener('click', () => {
  window.SBTI.clearResult();
  window.location.href = 'test.html';
});
