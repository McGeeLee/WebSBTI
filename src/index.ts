import './style.css';
import { clearResult, getTestProgress } from './app';
import { getRequiredElement } from './dom';
import { initTheme } from './theme';

initTheme();

const startButton = getRequiredElement<HTMLButtonElement>('startButton');
const resetButton = getRequiredElement<HTMLButtonElement>('resetButton');

function syncTestProgress(): void {
  const progress = getTestProgress();

  if (progress && progress.done > 0) {
    startButton.textContent = `继续上次测试（${progress.done}/${progress.total}）`;
    resetButton.hidden = false;
    return;
  }

  startButton.textContent = '发掘你的隐藏属性';
  resetButton.hidden = true;
}

syncTestProgress();
window.addEventListener('pageshow', syncTestProgress);

startButton.addEventListener('click', () => {
  window.location.href = 'test.html';
});

resetButton.addEventListener('click', () => {
  clearResult();
  window.location.href = 'test.html';
});
