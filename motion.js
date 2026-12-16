const root = document.documentElement;
const toggle = document.querySelector('.motion');
const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
const cat = document.querySelector('.studio');

function setPaused(paused) {
  root.classList.toggle('paused', paused);
  toggle.title = paused ? '开启动效' : '暂停动效';
  toggle.setAttribute('aria-label', toggle.title);
  toggle.hidden = preference.matches;
  cat?.style.removeProperty('--x');
  cat?.style.removeProperty('--y');
}

function restoreMotion() {
  let paused = false;
  try {
    paused = localStorage.getItem('motion') === 'paused';
  } catch {
    // Local storage may be disabled by the browser.
  }
  setPaused(paused);
}

restoreMotion();
window.addEventListener('pageshow', restoreMotion);
preference.addEventListener('change', restoreMotion);
toggle.addEventListener('click', () => {
  const paused = !root.classList.contains('paused');
  setPaused(paused);
  try {
    localStorage.setItem('motion', paused ? 'paused' : 'playing');
  } catch {
    // The toggle still applies for this visit.
  }
});

if (cat) {
  let greeting;
  cat.addEventListener('click', () => {
    clearTimeout(greeting);
    cat.classList.add('greet');
    greeting = setTimeout(() => cat.classList.remove('greet'), 1200);
  });

  document.addEventListener('pointermove', event => {
    if (preference.matches || root.classList.contains('paused') || event.pointerType === 'touch') return;
    const box = cat.getBoundingClientRect();
    if (box.bottom < 0) return;
    const x = event.clientX - box.left - box.width * .46;
    const y = event.clientY - box.top - box.height * .38;
    const distance = Math.max(80, Math.hypot(x, y));
    cat.style.setProperty('--x', (x / distance * 9) + 'px');
    cat.style.setProperty('--y', (y / distance * 7) + 'px');
  }, { passive: true });
}
