// Apply the saved setting before the first paint, including for a local file preview.
(() => {
  const key = 'arkproject.theme';
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  const bar = document.querySelector('meta[name="theme-color"]');
  const lightBar = bar.content;
  const valid = value => value === 'light' || value === 'dark' ? value : null;
  let choice = null;
  let toggle, follow;
  try { choice = valid(localStorage.getItem(key)); } catch { /* Private browsing may block storage. */ }

  function render() {
    const dark = choice ? choice === 'dark' : media.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    bar.content = dark ? '#061426' : lightBar;
    if (!toggle) return;
    toggle.title = dark ? '切換至淺色模式' : '切換至深色模式';
    toggle.setAttribute('aria-label', toggle.title);
    follow.disabled = !choice;
    follow.querySelector('span').textContent = choice ? '跟隨系統' : '已跟隨系統';
  }

  function select(value) {
    choice = value;
    render();
    try {
      if (choice) localStorage.setItem(key, choice);
      else localStorage.removeItem(key);
    } catch { /* The chosen theme still works on this page. */ }
  }

  render();
  media.addEventListener('change', render);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      choice = valid(event.newValue);
      render();
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    toggle = document.querySelector('.theme-toggle');
    follow = document.querySelector('.theme-follow');
    toggle.addEventListener('click', () => select(root.dataset.theme === 'dark' ? 'light' : 'dark'));
    follow.addEventListener('click', () => select(null));
    render();
    toggle.hidden = follow.hidden = false;
  });
})();
