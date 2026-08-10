import './style.css';
import { clearResult, getTestProgress } from './app';
import { getRequiredElement } from './dom';

const startButton = getRequiredElement<HTMLButtonElement>('startButton');
const resetButton = getRequiredElement<HTMLButtonElement>('resetButton');
const progress = getTestProgress();

if (progress && progress.done > 0) {
  startButton.textContent = `继续上次测试（${progress.done}/${progress.total}）`;
  resetButton.hidden = false;
}

startButton.addEventListener('click', () => {
  window.location.href = 'test.html';
});

resetButton.addEventListener('click', () => {
  clearResult();
  window.location.href = 'test.html';
});
