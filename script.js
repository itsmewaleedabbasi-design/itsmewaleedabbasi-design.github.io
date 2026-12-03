const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));
}
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();


const serviceTiles = document.querySelectorAll('.service-list-grid .service-tile');
if (serviceTiles.length && 'IntersectionObserver' in window) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    serviceTiles.forEach((tile) => tile.classList.add('is-visible'));
  } else {
    const tileObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    serviceTiles.forEach((tile, index) => {
      tile.style.setProperty('--reveal-delay', `${(index % 3) * 65}ms`);
      tile.classList.add('reveal-ready');
      tileObserver.observe(tile);
    });
  }
}


// Subtle pointer parallax for the cinematic homepage architecture.
const architectureHero = document.querySelector('.hero-architecture');
const architectureTower = architectureHero?.querySelector('.architecture-tower');
if (architectureHero && architectureTower && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let parallaxFrame = 0;
  architectureHero.addEventListener('pointermove', (event) => {
    if (parallaxFrame) cancelAnimationFrame(parallaxFrame);
    parallaxFrame = requestAnimationFrame(() => {
      const bounds = architectureHero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      architectureHero.style.setProperty('--parallax-x', (x * 10).toFixed(1) + 'px');
      architectureHero.style.setProperty('--parallax-y', (y * 8).toFixed(1) + 'px');
      architectureHero.style.setProperty('--label-x', (x * -4.5).toFixed(1) + 'px');
      architectureHero.style.setProperty('--label-y', (y * -3.5).toFixed(1) + 'px');
      architectureHero.style.setProperty('--workflow-x', (x * -2.8).toFixed(1) + 'px');
      architectureHero.style.setProperty('--workflow-y', (y * -2.2).toFixed(1) + 'px');
      parallaxFrame = 0;
    });
  });
  architectureHero.addEventListener('pointerleave', () => {
    architectureHero.style.setProperty('--parallax-x', '0px');
    architectureHero.style.setProperty('--parallax-y', '0px');
  });
}
