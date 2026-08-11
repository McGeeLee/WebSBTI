import './style.css';
import {
  clearResult,
  computeResult,
  getAnswers,
  isTestComplete,
  questions,
  specialQuestions,
  type ComputedResult,
  type Level
} from './app';
import { createElement, getRequiredElement } from './dom';
import { initTheme } from './theme';

initTheme();

const answers = getAnswers();
const completeOrder = [...questions.map(question => question.id), specialQuestions[0].id];
let currentResult: ComputedResult | null = null;

if (!isTestComplete(completeOrder, answers)) {
  window.location.replace('index.html');
} else {
  loadResult();
}

function levelLabel(level: Level): string {
  return { L: '偏低', M: '中等', H: '偏高' }[level] || level;
}

function loadResult(): void {
  const result = computeResult(answers);
  currentResult = result;

  const posterImage = getRequiredElement<HTMLImageElement>('posterImage');
  posterImage.src = result.posterImage;
  posterImage.alt = `${result.finalType.code} ${result.finalType.cn}人格插图`;
  getRequiredElement('intro').textContent = result.finalType.intro;
  getRequiredElement('modeKicker').textContent = result.modeKicker;
  getRequiredElement('typeName').textContent = `${result.finalType.code}（${result.finalType.cn}）`;
  getRequiredElement('sub').textContent = result.sub;
  getRequiredElement('badge').textContent = result.badge;
  getRequiredElement('desc').textContent = result.finalType.desc;
  getRequiredElement('funNote').textContent = result.funNote;

  const dimList = getRequiredElement<HTMLDivElement>('dimList');
  const fragment = document.createDocumentFragment();

  result.dimData.forEach(dim => {
    const item = createElement('article', 'dim-item');
    const top = createElement('div', 'dim-item-top');
    top.append(
      createElement('span', 'dim-item-name', dim.name),
      createElement('span', 'dim-item-score', `${dim.level} · ${levelLabel(dim.level)} · ${dim.score}/6`)
    );
    item.append(top, createElement('p', '', dim.explanation));
    fragment.appendChild(item);
  });

  dimList.replaceChildren(fragment);
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  context.beginPath();
  if (typeof context.roundRect === 'function') {
    context.roundRect(x, y, width, height, radius);
  } else {
    context.moveTo(x + radius, y);
    context.lineTo(x + width - radius, y);
    context.quadraticCurveTo(x + width, y, x + width, y + radius);
    context.lineTo(x + width, y + height - radius);
    context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    context.lineTo(x + radius, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - radius);
    context.lineTo(x, y + radius);
    context.quadraticCurveTo(x, y, x + radius, y);
    context.closePath();
  }
  context.fill();
}

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): void {
  const characters = [...text];
  let line = '';
  let lineNumber = 0;

  for (let index = 0; index < characters.length; index += 1) {
    const testLine = line + characters[index];
    if (context.measureText(testLine).width > maxWidth && line) {
      context.fillText(line, x, y + lineNumber * lineHeight);
      line = characters[index];
      lineNumber += 1;
      if (lineNumber === maxLines - 1) {
        line += characters.slice(index + 1).join('');
        while (context.measureText(`${line}…`).width > maxWidth && line.length > 1) line = line.slice(0, -1);
        context.fillText(`${line}…`, x, y + lineNumber * lineHeight);
        return;
      }
    } else {
      line = testLine;
    }
  }

  if (line) context.fillText(line, x, y + lineNumber * lineHeight);
}

async function createPosterBlob(result: ComputedResult): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1440;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('浏览器不支持 Canvas 2D');
  const gradient = context.createLinearGradient(0, 0, 1080, 1440);
  gradient.addColorStop(0, '#f7fbf7');
  gradient.addColorStop(1, '#dfece1');
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = 'rgba(255, 255, 255, 0.92)';
  roundedRect(context, 70, 70, 940, 1300, 48);

  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error('人格插图加载失败'));
    image.src = result.posterImage;
  });

  const imageBox = { x: 150, y: 150, width: 780, height: 760 };
  const scale = Math.min(imageBox.width / image.naturalWidth, imageBox.height / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  context.drawImage(image, imageBox.x + (imageBox.width - width) / 2, imageBox.y + (imageBox.height - height) / 2, width, height);

  context.fillStyle = '#5b7a62';
  context.font = '600 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  context.fillText(result.modeKicker, 150, 980);

  context.fillStyle = '#1b261d';
  context.font = '800 70px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  context.fillText(`${result.finalType.code} · ${result.finalType.cn}`, 150, 1065);

  context.fillStyle = '#526158';
  context.font = '400 34px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  wrapText(context, result.finalType.intro, 150, 1130, 780, 48, 2);

  context.fillStyle = '#edf5ee';
  roundedRect(context, 150, 1230, 780, 74, 37);
  context.fillStyle = '#3d5a42';
  context.font = '600 25px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  context.fillText(result.badge, 185, 1277);

  context.fillStyle = '#7a887f';
  context.font = '400 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  context.fillText('SBTI 人格测试 · 仅供娱乐，不构成心理学诊断', 150, 1340);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('海报生成失败')), 'image/png');
  });
}

const saveButton = getRequiredElement<HTMLButtonElement>('saveButton');
const saveButtonLabel = '分享或保存结果海报';
let posterBlobPromise: Promise<Blob> | null = null;

function getPosterBlob(): Promise<Blob> {
  if (!currentResult) return Promise.reject(new Error('结果尚未生成'));

  posterBlobPromise ??= createPosterBlob(currentResult).catch(error => {
    posterBlobPromise = null;
    throw error;
  });
  return posterBlobPromise;
}

function downloadPoster(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function canSharePoster(file: File): boolean {
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;

  try {
    return navigator.canShare({ files: [file] }) && navigator.userActivation?.isActive !== false;
  } catch (_error) {
    return false;
  }
}

function preparePosterWhenIdle(): void {
  const prepare = () => {
    void getPosterBlob().catch(() => undefined);
  };

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(prepare, { timeout: 2_000 });
  } else {
    window.setTimeout(prepare, 300);
  }
}

if (currentResult) preparePosterWhenIdle();

saveButton.addEventListener('click', async () => {
  const button = saveButton;
  if (!currentResult) return;
  button.disabled = true;
  button.textContent = '正在生成海报…';

  try {
    const blob = await getPosterBlob();
    const file = new File([blob], `SBTI-${currentResult.finalType.code}.png`, { type: 'image/png' });

    if (canSharePoster(file)) {
      try {
        await navigator.share({
          files: [file],
          title: `我的 SBTI 人格：${currentResult.finalType.code}`,
          text: '这是我的 SBTI 隐藏人格画像。'
        });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }

    downloadPoster(file);
  } catch (_error) {
    window.alert('海报生成失败，请稍后重试。');
  } finally {
    button.disabled = false;
    button.textContent = saveButtonLabel;
  }
});

getRequiredElement<HTMLButtonElement>('restartButton').addEventListener('click', () => {
  clearResult();
  window.location.href = 'test.html';
});

getRequiredElement<HTMLButtonElement>('homeButton').addEventListener('click', () => {
  clearResult();
  window.location.href = 'index.html';
});
