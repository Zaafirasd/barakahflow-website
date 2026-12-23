(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let choice;
  try { choice = localStorage.getItem('barakahflow-theme'); } catch {}
  function apply() {
    const theme = choice || (system.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#08091a' : '#f3f7f4';
    for (const img of document.querySelectorAll('img[data-themed]')) {
      img.src = '/assets/' + img.dataset.themed + '-' + theme + '.webp';
    }
    document.querySelector('.theme')?.setAttribute('aria-label', 'Switch to ' + (theme === 'light' ? 'dark' : 'light') + ' mode');
  }
  root.classList.add('js');
  if (!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('preparing');
    setTimeout(() => root.classList.remove('preparing'), 1500);
  }
  apply();
  system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.querySelector('.theme').addEventListener('click', () => {
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('barakahflow-theme', choice); } catch {}
      apply();
    });
  });
})();
