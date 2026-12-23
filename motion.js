const root = document.documentElement;
const toggle = document.querySelector('.motion');
const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
const cat = document.querySelector('.studio');
const art = document.querySelector('.hero-art');
const views = document.querySelector('.views');
const projects = document.querySelector('.projects');
const canMove = () => !preference.matches && !root.classList.contains('paused');

// Collect elements in reading order. Only stagger items entering together.
const layers = document.querySelectorAll([
  '.greeting', '.intro h1 > span', '.intro-copy', '.discover', '.hero-art',
  '.section-bar', '.project-title', '.examples', '.card', '.about-copy > *', '.studio',
  '.case-intro > *', 'article > :is(h1,p,.art)', 'article section :is(h2,p,figure,video)',
  '.story > *', '.eve-cover', '.aurora-cover'
].join(','));

function showLayer(element, delay) {
  element.classList.remove('waiting');
  element.style.setProperty('--delay', delay + 'ms');
  element.classList.add('entering');
}

function reveal(entries, observer) {
  const visible = entries.filter(entry => entry.isIntersecting);
  visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
  visible.forEach(({target}, index) => {
    observer.unobserve(target);
    const delay = Math.min(index * 90, 300);
    showLayer(target, delay);
    const parts = target.querySelectorAll('.eve-phones img, .tiles i');
    parts.forEach((part, position) => showLayer(part, delay + 80 + position * 65));
  });
}

const observer = 'IntersectionObserver' in window
  ? new IntersectionObserver(reveal, {rootMargin: '0px 0px -18px 0px'})
  : null;

function syncMotion() {
  toggle.hidden = preference.matches;
  toggle.title = canMove() ? '暂停动效' : '开启动效';
  toggle.setAttribute('aria-label', toggle.title);
  if (!observer) return;
  observer.disconnect();
  if (!canMove()) {
    document.querySelectorAll('.waiting, .entering').forEach(el => el.classList.remove('waiting','entering'));
    cat?.style.removeProperty('--x');
    cat?.style.removeProperty('--y');
    art?.style.removeProperty('--dx');
    art?.style.removeProperty('--dy');
    return;
  }
  layers.forEach(el => {
    if (el.dataset.shown) return;
    el.classList.add('waiting');
    observer.observe(el);
  });
}

document.addEventListener('animationend', event => {
  if (event.animationName === 'enter') {
    event.target.classList.remove('entering');
    event.target.dataset.shown = 'true';
  }
});
document.addEventListener('focusin', event => {
  const pending = event.target.closest('.waiting, .entering') || event.target.querySelector('.waiting, .entering');
  if (pending) {
    pending.classList.remove('waiting','entering');
    pending.dataset.shown = 'true';
    observer?.unobserve(pending);
  }
});

function restoreMotion() {
  try {
    root.classList.toggle('paused', localStorage.getItem('motion') === 'paused');
  } catch {
    // Use the current page setting when storage is unavailable.
  }
  syncMotion();
}

restoreMotion();
window.addEventListener('pageshow', event => { if (event.persisted) restoreMotion(); });
preference.addEventListener('change', syncMotion);
toggle.addEventListener('click', () => {
  const paused = root.classList.toggle('paused');
  syncMotion();
  try {
    localStorage.setItem('motion', paused ? 'paused' : 'playing');
  } catch {
    // The toggle still works for this page.
  }
});

if (views) {
  views.hidden = false;
  views.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    views.querySelectorAll('button').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
    projects.classList.toggle('list', button.dataset.layout === 'list');
    if (canMove()) {
      projects.querySelectorAll('.project').forEach((el, index) => showLayer(el, index * 100));
    }
  });
}

if (art) {
  art.addEventListener('pointermove', event => {
    if (!canMove() || event.pointerType === 'touch') return;
    const box = art.getBoundingClientRect();
    art.style.setProperty('--dx', ((event.clientX - box.left) / box.width - .5) * 18 + 'px');
    art.style.setProperty('--dy', ((event.clientY - box.top) / box.height - .5) * 18 + 'px');
  });
  art.addEventListener('pointerleave', () => art.removeAttribute('style'));
}

if (cat) {
  let greeting;
  cat.addEventListener('click', () => {
    clearTimeout(greeting);
    cat.classList.add('greet');
    greeting = setTimeout(() => cat.classList.remove('greet'), 1200);
  });

  document.addEventListener('pointermove', event => {
    if (!canMove() || event.pointerType === 'touch') return;
    const box = cat.getBoundingClientRect();
    if (box.bottom < 0) return;
    const x = event.clientX - box.left - box.width * .46;
    const y = event.clientY - box.top - box.height * .38;
    const distance = Math.max(80, Math.hypot(x, y));
    cat.style.setProperty('--x', (x / distance * 9) + 'px');
    cat.style.setProperty('--y', (y / distance * 7) + 'px');
  }, { passive: true });
}
