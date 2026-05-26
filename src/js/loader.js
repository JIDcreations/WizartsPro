/* ═══════════════════════════════════════
   WIZARTS PRO — Loader
   Logo spin → counter → wipe reveal
═══════════════════════════════════════ */

function initLoader(onComplete) {
  const loader  = document.getElementById('loader');
  const numEl   = document.getElementById('loader-num');
  const fill    = document.getElementById('loader-fill');
  const wipe    = loader.querySelector('.loader-wipe');

  document.body.classList.add('is-loading');

  let current = 0;
  const target = 100;
  const duration = 1800; // ms
  const startTime = performance.now();

  function updateCounter(ts) {
    const elapsed  = ts - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    current        = Math.floor(eased * target);

    numEl.textContent   = current;
    fill.style.width    = current + '%';

    if (progress < 1) {
      requestAnimationFrame(updateCounter);
    } else {
      numEl.textContent = '100';
      fill.style.width  = '100%';
      revealPage();
    }
  }

  function revealPage() {
    // Wipe loader away upward
    gsap.to(wipe, {
      y: '-100%',
      duration: 0,
    });

    gsap.to(wipe, {
      y: '0%',
      duration: 0.6,
      ease: 'power3.inOut',
      delay: 0.2,
      onComplete: () => {
        gsap.to(loader, {
          yPercent: -100,
          duration: 0.7,
          ease: 'power3.inOut',
          onComplete: () => {
            loader.style.display = 'none';
            document.body.classList.remove('is-loading');
            if (typeof onComplete === 'function') onComplete();
          }
        });
      }
    });
  }

  // Small pre-delay for logo spin-up
  setTimeout(() => requestAnimationFrame(updateCounter), 200);
}
