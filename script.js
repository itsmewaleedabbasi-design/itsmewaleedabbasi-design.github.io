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

// 14-day free trial announcement bar.
const siteHeader = document.querySelector('.site-header, .topbar');
if (siteHeader) {
  const announcement = document.createElement('aside');
  announcement.className = 'offer-announcement';
  announcement.setAttribute('aria-label', '14-day free trial');
  announcement.innerHTML = '<span class="offer-announcement-label">14-day free trial</span><span class="offer-announcement-copy">Try any plan for 14 days at no charge <small>No payment during trial · no automatic renewal</small></span><a class="offer-announcement-cta" href="pricing.html">View plans <span aria-hidden="true">↗</span></a>';
  siteHeader.before(announcement);
  const setOfferHeight = () => document.documentElement.style.setProperty('--offer-height', `${Math.ceil(announcement.getBoundingClientRect().height)}px`);
  setOfferHeight();
  window.addEventListener('resize', setOfferHeight, { passive: true });
}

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

 
// Homepage 3D motion plays as sections enter the viewport while scrolling upward.
const homeRevealTargets = document.querySelectorAll([
  '.home-page .trust-strip',
  '.home-page .home-marquee',
  '.home-page .hero-copy',
  '.home-page .hero-art',
  '.home-page .market-heading',
  '.home-page .market-metric',
  '.home-page .market-panel',
  '.home-page .market-lower',
  '.home-page .market-new-homes',
  '.home-page .price-comparison-heading',
  '.home-page .price-plans-panel',
  '.home-page .price-market-panel',
  '.home-page .insight-teaser-heading',
  '.home-page .insight-teaser-card',
  '.home-page .section-heading',
  '.home-page .service-card',
  '.home-page .approach-intro',
  '.home-page .steps article',
  '.home-page .about-art',
  '.home-page .about-copy',
  '.home-page .about-proof',
  '.home-page .home-reviews-heading',
  '.home-page .home-review-card',
  '.home-page .contact-section'
].join(','));
const reduceHomepageMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (homeRevealTargets.length && 'IntersectionObserver' in window && !reduceHomepageMotion) {
  homeRevealTargets.forEach((element, index) => {
    element.classList.add('scroll-reveal');
    if (element.matches('.hero-copy,.about-art,.approach-intro,.price-plans-panel')) element.classList.add('scroll-reveal-from-left');
    if (element.matches('.hero-art,.about-copy,.price-market-panel')) element.classList.add('scroll-reveal-from-right');
    element.style.setProperty('--motion-delay', (Math.min(index % 4, 3) * 70) + 'ms');
  });
  let previousScrollY = window.scrollY;
  let scrollDirection = 'down';
  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    if (Math.abs(currentScrollY - previousScrollY) > 2) scrollDirection = currentScrollY < previousScrollY ? 'up' : 'down';
    previousScrollY = currentScrollY;
  }, { passive: true });
  const homeRevealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        if (scrollDirection === 'up') {
          entry.target.classList.remove('is-visible');
          void entry.target.offsetWidth;
        }
        requestAnimationFrame(() => entry.target.classList.add('is-visible'));
      } else if (scrollDirection === 'down' && entry.boundingClientRect.top < 0) {
        entry.target.classList.remove('is-visible');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
  homeRevealTargets.forEach((element) => homeRevealObserver.observe(element));
}

// Keep the four service cards interactive without tying them to page scroll.
const flowTasks = document.querySelectorAll('.wm-flow-hero .wm-task');
const flowDetail = document.querySelector('.wm-flow-hero .wm-flow-detail');
flowTasks.forEach((task) => task.addEventListener('click', () => {
  flowTasks.forEach((item) => {
    const active = item === task;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  if (flowDetail) flowDetail.textContent = task.dataset.detail || '';
}));
