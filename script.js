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

// Show the December Basic/Ultra offer until the visitor dismisses it.
if (!localStorage.getItem('decemberOfferDismissed')) {
  const offerOverlay = document.createElement('div');
  offerOverlay.className = 'offer-modal-overlay';
  offerOverlay.innerHTML = `
    <section class="offer-modal" role="dialog" aria-modal="true" aria-labelledby="offer-modal-title" aria-describedby="offer-modal-copy">
      <button class="offer-modal-close" type="button" aria-label="Close offer">&times;</button>
      <span class="offer-modal-kicker">December offer</span>
      <h2 id="offer-modal-title">Get Basic or Ultra.<br><em>Pay again in February.</em></h2>
      <p id="offer-modal-copy">Buy a Basic or Ultra plan in December. Your next payment is due in February, with no January plan payment. Trial is excluded.</p>
      <a class="offer-modal-cta" href="pricing.html">View plans <span aria-hidden="true">↗</span></a>
    </section>`;
  document.body.append(offerOverlay);
  document.body.classList.add('offer-modal-open');
  const closeOffer = () => {
    localStorage.setItem('decemberOfferDismissed', '1');
    offerOverlay.remove();
    document.body.classList.remove('offer-modal-open');
  };
  offerOverlay.querySelector('.offer-modal-close').addEventListener('click', closeOffer);
  offerOverlay.querySelector('.offer-modal-cta').addEventListener('click', closeOffer);
  offerOverlay.addEventListener('click', (event) => {
    if (event.target === offerOverlay) closeOffer();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.body.classList.contains('offer-modal-open')) closeOffer();
  });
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
