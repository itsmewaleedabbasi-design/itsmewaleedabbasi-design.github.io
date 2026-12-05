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

// December offer announcement bar with a live Eastern Time countdown.
const siteHeader = document.querySelector('.site-header, .topbar');
if (siteHeader && new Date() < new Date('2027-01-01T00:00:00-05:00')) {
  const announcement = document.createElement('aside');
  announcement.className = 'offer-announcement';
  announcement.setAttribute('aria-label', 'December offer');
  announcement.innerHTML = '<span class="offer-announcement-label">December offer</span><span class="offer-announcement-copy">Buy Basic or Ultra <i aria-hidden="true">•</i> Get 1 month extra <small>Next payment in February</small></span><span class="offer-countdown" aria-label="Offer ends in"><span class="offer-countdown-label">Ends in</span> <strong data-offer-countdown></strong></span><a class="offer-announcement-cta" href="pricing.html">View plans <span aria-hidden="true">↗</span></a>';
  siteHeader.before(announcement);

  const countdown = announcement.querySelector('[data-offer-countdown]');
  const deadline = new Date('2027-01-01T00:00:00-05:00').getTime();
  const updateCountdown = () => {
    const remaining = Math.max(0, deadline - Date.now());
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    countdown.textContent = `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
    if (!remaining) announcement.remove();
  };
  updateCountdown();
  window.setInterval(updateCountdown, 1000);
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

 
// Gentle, one-time reveal as homepage content enters view.
const homeRevealTargets = document.querySelectorAll([
  '.home-page .hero-copy',
  '.home-page .hero-art',
  '.home-page .market-heading',
  '.home-page .market-metric',
  '.home-page .market-panel',
  '.home-page .market-new-homes',
  '.home-page .insight-teaser-heading',
  '.home-page .insight-teaser-card',
  '.home-page .section-heading',
  '.home-page .service-card',
  '.home-page .approach-intro',
  '.home-page .steps article',
  '.home-page .about-art',
  '.home-page .about-copy',
  '.home-page .home-reviews-heading',
  '.home-page .home-review-card',
  '.home-page .contact-section'
].join(','));
const reduceHomepageMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (homeRevealTargets.length && 'IntersectionObserver' in window && !reduceHomepageMotion) {
  homeRevealTargets.forEach((element, index) => {
    element.classList.add('scroll-reveal');
    if (element.matches('.hero-copy,.about-art,.approach-intro')) element.classList.add('scroll-reveal-from-left');
    if (element.matches('.hero-art,.about-copy')) element.classList.add('scroll-reveal-from-right');
    element.style.setProperty('--motion-delay', (Math.min(index % 4, 3) * 70) + 'ms');
  });
  const homeRevealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
  homeRevealTargets.forEach((element) => homeRevealObserver.observe(element));
}
