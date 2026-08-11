const storageKey = 'mcgeelee-theme';
type Theme = 'light' | 'dark';

function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute(
    'content',
    theme === 'dark' ? '#141713' : '#f7f0e4'
  );
}

export function initTheme(): void {
  const rootTheme: Theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  applyTheme(rootTheme);

  const button = document.createElement('button');
  button.className = 'theme-toggle';
  button.type = 'button';

  const syncButton = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    button.textContent = dark ? '☀' : '☾';
    button.setAttribute('aria-label', dark ? '切换到日间模式' : '切换到夜间模式');
    button.title = dark ? '日间模式' : '夜间模式';
  };

  button.addEventListener('click', () => {
    const next: Theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(storageKey, next);
    syncButton();
  });

  syncButton();
  document.body.appendChild(button);
}
