// Mobile menu, light/dark mode, current-section highlight, cursor spotlight.
const header = document.querySelector('.site-header');
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelectorAll('.nav a');

function setMenu(open) {
  header.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close' : 'Menu';
}

toggle.addEventListener('click', () => setMenu(!header.classList.contains('open')));
links.forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

const themeToggle = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');

function setTheme(theme) {
  const light = theme === 'light';
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = light ? 'Dark mode' : 'Light mode';
  themeColor.content = light ? '#FFFFFF' : '#100D15';
}

setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  setTheme(next);
  try { localStorage.setItem('theme', next); } catch (e) {}
});

if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => {
        link.setAttribute('aria-current', String(link.hash === `#${entry.target.id}`));
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section').forEach(section => spy.observe(section));
}

// Cursor spotlight
const spot = document.querySelector('.spot');
if (spot && matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', e => {
    spot.style.setProperty('--mx', e.clientX + 'px');
    spot.style.setProperty('--my', e.clientY + 'px');
  }, { passive: true });
}


// Ribbon: repeat the words until one group is wider than the screen, then duplicate it for a seamless loop
const ribbon = document.querySelector('.ribbon');
const group = ribbon && ribbon.querySelector('.group');
if (group) {
  const items = [...group.children];
  const target = Math.max(innerWidth, screen.width);
  for (let i = 0; i < 10 && group.scrollWidth < target; i++) {
    items.forEach(item => group.append(item.cloneNode(true)));
  }
  ribbon.append(group.cloneNode(true));
}