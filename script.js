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

const trialAgreementForm = document.querySelector('#trial-agreement-form');
if (trialAgreementForm) {
  const trialSubmitButton = document.querySelector('#trial-agreement-submit');
  const trialStatus = document.querySelector('#trial-agreement-status');
  const trialPaymentPanel = document.querySelector('#trial-payment-panel');
  trialAgreementForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    trialSubmitButton.disabled = true;
    trialSubmitButton.textContent = 'Submitting agreement…';
    trialStatus.textContent = 'Securely submitting your agreement details. Please wait.';
    try {
      const submission = Object.fromEntries(new FormData(trialAgreementForm).entries());
      const response = await fetch(trialAgreementForm.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(submission)
      });
      const result = await response.json();
      if (!response.ok || !(result.success === true || String(result.success).toLowerCase() === 'true')) {
        throw new Error('The form service did not confirm submission.');
      }
      trialAgreementForm.hidden = true;
      trialStatus.textContent = '';
      trialPaymentPanel.hidden = false;
      trialPaymentPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (error) {
      trialStatus.textContent = 'We could not confirm the submission. Please check your connection and try again. The payment link will appear only after a successful submission.';
      trialSubmitButton.disabled = false;
      trialSubmitButton.textContent = 'Submit agreement and continue';
    }
  });
}
