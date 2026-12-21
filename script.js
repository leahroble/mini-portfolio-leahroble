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
  const apply = () => {
    setTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();

  const r = themeToggle.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() =>
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' }
    )
  );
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

/* ===== RUNWAY MOTION ===== */
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

// 1. Name: split into letters (screen readers still read the full name)
const heroName = document.querySelector('.profile h1');
if (heroName) {
  const full = heroName.textContent.trim();
  heroName.setAttribute('aria-label', full);
  heroName.textContent = '';
  let i = 0;
  full.split(' ').forEach((word, w, all) => {
    const wrap = document.createElement('span');
    wrap.className = 'word';
    wrap.setAttribute('aria-hidden', 'true');
    [...word].forEach(letter => {
      const ch = document.createElement('span');
      ch.className = 'ch';
      ch.textContent = letter;
      ch.style.setProperty('--i', i++);
      wrap.append(ch);
    });
    heroName.append(wrap);
    if (w < all.length - 1) heroName.append(' ');
  });
}

// 2. Scroll reveals (waits for the curtain on first visit)
const REVEAL = '.panel, .connect, main section > h2, .panel > p, .connect > h3, .connect > p, .cards li, .timeline li, .rows li';
const revealEls = document.querySelectorAll(REVEAL);
revealEls.forEach(el => {
  const sibs = [...el.parentElement.children].filter(c => c.matches(REVEAL));
  el.style.setProperty('--d', sibs.indexOf(el));
});
if (calm || !('IntersectionObserver' in window)) {
  revealEls.forEach(el => el.classList.add('in'));
} else {
  setTimeout(() => {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        obs.unobserve(entry.target);
      });
    }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  }, root.classList.contains('no-intro') ? 0 : 1500);
}

// 3. Scroll thread, timeline growth, ribbon lean
const thread = document.createElement('div');
thread.className = 'thread';
thread.setAttribute('aria-hidden', 'true');
document.body.append(thread);

const timeline = document.querySelector('.timeline');
let lastY = scrollY, ticking = false, skewTimer;

function onScroll() {
  const max = root.scrollHeight - innerHeight;
  thread.style.setProperty('--sp', max > 0 ? (scrollY / max).toFixed(4) : 0);
  if (timeline) {
    const r = timeline.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .65 - r.top) / r.height));
    timeline.style.setProperty('--p', p.toFixed(3));
  }
  ticking = false;
}
addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  if (!calm && ribbon) {
    const dy = scrollY - lastY; lastY = scrollY;
    ribbon.style.setProperty('--skew', Math.max(-10, Math.min(10, dy * -.35)) + 'deg');
    clearTimeout(skewTimer);
    skewTimer = setTimeout(() => ribbon.style.setProperty('--skew', '0deg'), 90);
  }
}, { passive: true });
onScroll();

// 4. Mouse-driven effects (desktop only)
if (fine && !calm) {
  // Aurora parallax
  let frame = 0, px = 0, py = 0;
  addEventListener('pointermove', e => {
    px = e.clientX / innerWidth - .5;
    py = e.clientY / innerHeight - .5;
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      document.body.style.setProperty('--px', px.toFixed(3));
      document.body.style.setProperty('--py', py.toFixed(3));
    });
  }, { passive: true });

  // 3D tilt + glare
  document.querySelectorAll('.cards li, .photo').forEach(el => {
    el.dataset.tilt = '';
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', ((x - .5) * 16).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((.5 - y) * 16).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    });
  });

  // Magnetic buttons
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px');
      btn.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * .35).toFixed(1) + 'px');
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.removeProperty('--tx');
      btn.style.removeProperty('--ty');
    });
  });

  // Sparkle trail + click burst
  let lx = 0, ly = 0;
  const spawn = (x, y, burst) => {
    const s = document.createElement('i');
    const ang = Math.random() * Math.PI * 2;
    const dist = burst ? 40 + Math.random() * 60 : 14 + Math.random() * 26;
    s.className = 'sparkle';
    s.style.cssText =
      `left:${x}px;top:${y}px;--s:${6 + Math.random() * 10}px;` +
      `--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist + (burst ? 0 : 18)}px;` +
      `--c:${Math.random() < .6 ? 'var(--gold)' : 'var(--accent)'}`;
    s.addEventListener('animationend', () => s.remove());
    document.body.append(s);
  };
  addEventListener('pointermove', e => {
    if (Math.hypot(e.clientX - lx, e.clientY - ly) < 36) return;
    lx = e.clientX; ly = e.clientY;
    spawn(lx, ly, false);
  }, { passive: true });
  addEventListener('click', e => { for (let n = 0; n < 12; n++) spawn(e.clientX, e.clientY, true); });
}