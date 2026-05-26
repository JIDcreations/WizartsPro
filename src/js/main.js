/* ═══════════════════════════════════════
   WIZARTS PRO — Main Orchestration
   Lenis · GSAP · ScrollTrigger · All animations
═══════════════════════════════════════ */

// ── GSAP plugins ──────────────────────────────────────────
gsap.registerPlugin(ScrollTrigger);

// ── Lenis smooth scroll ────────────────────────────────────
const lenis = new Lenis({
  duration: 1.4,
  easing:   t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
});

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(time => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

ScrollTrigger.addEventListener('refresh', () => lenis.resize());

// ── Boot sequence ──────────────────────────────────────────
initLoader(() => {
  initCursor();

  initHero();
  initHeroParallax();
  initNav();
  initTicker();
  initVoorWie();
  initPartnership();
  initHorizontalScroll();
  initProcess();
  initUsps();
  initWaarom();
  initContact();
  initCounters();

  ScrollTrigger.refresh();
});

/* ══════════════════════════════════════════
   HERO PARALLAX — GIF objects react to mouse
══════════════════════════════════════════ */
function initHeroParallax() {
  const objects = gsap.utils.toArray('.fl-obj[data-depth]');
  if (!objects.length) return;

  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;

  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth  - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  gsap.ticker.add(() => {
    currentX += (targetX - currentX) * 0.06;
    currentY += (targetY - currentY) * 0.06;

    objects.forEach(obj => {
      const depth  = parseFloat(obj.dataset.depth);
      const px = currentX * depth * 120;
      const py = currentY * depth * 80;
      gsap.set(obj, { x: px, y: py });
    });
  });
}

/* ══════════════════════════════════════════
   HERO
══════════════════════════════════════════ */
function initHero() {
  // Title lines slide up from below the overflow clip
  gsap.to('.hero-title .split-line em', {
    y:        0,
    duration: 1.1,
    ease:     'power4.out',
    stagger:  0.14,
    delay:    0.05,
  });

  // Subtitle + CTA fade up after title
  gsap.to('#hero .reveal-up', {
    y:        0,
    opacity:  1,
    duration: 0.85,
    ease:     'power3.out',
    stagger:  0.12,
    delay:    0.5,
  });

  // Subtle hero text parallax on scroll
  gsap.to('.hero-wrap', {
    yPercent: 18,
    ease:     'none',
    scrollTrigger: {
      trigger: '#hero',
      start:   'top top',
      end:     'bottom top',
      scrub:   true,
    },
  });
}

/* ══════════════════════════════════════════
   NAV
══════════════════════════════════════════ */
function initNav() {
  const nav = document.getElementById('nav');

  ScrollTrigger.create({
    start:       'top -90',
    onEnter:     () => nav.classList.add('scrolled'),
    onLeaveBack: () => nav.classList.remove('scrolled'),
  });

  // Switch nav colour when dark sections enter viewport
  gsap.utils.toArray('[data-theme="dark"]').forEach(section => {
    ScrollTrigger.create({
      trigger:     section,
      start:       'top 90',
      end:         'bottom 90',
      onEnter:     () => nav.classList.add('dark'),
      onLeave:     () => nav.classList.remove('dark'),
      onEnterBack: () => nav.classList.add('dark'),
      onLeaveBack: () => nav.classList.remove('dark'),
    });
  });
}

/* ══════════════════════════════════════════
   LOGO TICKER
══════════════════════════════════════════ */
function initTicker() {
  gsap.from('#logos', {
    opacity: 0,
    y:       20,
    duration: 0.8,
    ease:    'power3.out',
    scrollTrigger: { trigger: '#logos', start: 'top 88%' },
  });

  // Extra parallax nudge on the inner strip (CSS ticker already runs autonomously)
  gsap.to('.ticker-inner', {
    xPercent: -8,
    ease:     'none',
    scrollTrigger: {
      trigger: '#logos',
      start:   'top bottom',
      end:     'bottom top',
      scrub:   1.5,
    },
  });
}

/* ══════════════════════════════════════════
   VOOR WIE — cards + 3D tilt
══════════════════════════════════════════ */
function initVoorWie() {
  // Section header
  gsap.to('#voor-wie .section-header .reveal-up', {
    y: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: '#voor-wie .section-header', start: 'top 82%' },
  });

  // Cards cascade in
  gsap.from('.card', {
    y: 90, opacity: 0, rotateX: 12,
    transformPerspective: 1000,
    duration: 1, stagger: 0.16, ease: 'power3.out',
    scrollTrigger: { trigger: '.cards-grid', start: 'top 82%' },
  });

  // 3D tilt on hover
  document.querySelectorAll('.card-tilt').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r  = card.getBoundingClientRect();
      const rx = ((e.clientY - r.top)  / r.height - 0.5) * -14;
      const ry = ((e.clientX - r.left) / r.width  - 0.5) *  14;
      gsap.to(card, {
        rotateX: rx, rotateY: ry,
        transformPerspective: 1000,
        duration: 0.35, ease: 'power2.out',
      });
    });
    card.addEventListener('mouseleave', () =>
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)' })
    );
  });
}

/* ══════════════════════════════════════════
   PARTNERSHIP (purple takeover)
══════════════════════════════════════════ */
function initPartnership() {
  // Left column
  gsap.to('#partnership .partnership-left .reveal-up', {
    y: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'power3.out',
    scrollTrigger: { trigger: '#partnership', start: 'top 75%' },
  });

  // Pills slide from right
  document.querySelectorAll('.partnership-pill').forEach(pill => {
    const delay = parseInt(pill.dataset.delay || '0') / 1000;
    gsap.to(pill, {
      x: 0, opacity: 1, duration: 0.85, delay,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#partnership .partnership-right', start: 'top 80%' },
    });
  });

  // Scrolling deco words (huge bg text)
  gsap.to('.section-deco', {
    xPercent: -18,
    ease:     'none',
    scrollTrigger: {
      trigger: '#partnership',
      start:   'top bottom',
      end:     'bottom top',
      scrub:   1.5,
    },
  });
}

/* ══════════════════════════════════════════
   HORIZONTAL SCROLL — Services
══════════════════════════════════════════ */
function initHorizontalScroll() {
  const track = document.getElementById('h-track');
  if (!track) return;

  // On mobile the slides stack vertically — skip GSAP pinning entirely
  if (window.innerWidth < 768) return;

  const getWidth = () => track.scrollWidth - window.innerWidth;

  const scrollTween = gsap.to(track, {
    x:    () => -getWidth(),
    ease: 'none',
    scrollTrigger: {
      trigger:             '#services-pin',
      start:               'top top',
      end:                 () => `+=${getWidth()}`,
      scrub:               1,
      pin:                 true,
      anticipatePin:       1,
      invalidateOnRefresh: true,
    },
  });

  // Content inside each service slide fades/rises in as it enters the viewport
  gsap.utils.toArray('.h-slide').forEach((slide, i) => {
    if (i === 0) return; // intro slide is immediately visible
    const items = slide.querySelectorAll(
      '.h-service-num, .h-service-title, .h-service-tag, .h-list li, .btn, .h-cta-title'
    );
    if (!items.length) return;

    gsap.from(items, {
      y: 40, opacity: 0, stagger: 0.08, duration: 0.65, ease: 'power3.out',
      scrollTrigger: {
        trigger:            slide,
        containerAnimation: scrollTween,
        start:              'left center',
        toggleActions:      'play none none reverse',
      },
    });
  });

  // Mockup frame wobble on first visible slide
  gsap.from('.mockup-frame', {
    rotateY: -15,
    transformPerspective: 1200,
    duration: 1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger:            '.h-slide-web',
      containerAnimation: scrollTween,
      start:              'left 70%',
      toggleActions:      'play none none reverse',
    },
  });
}

/* ══════════════════════════════════════════
   PROCESS steps
══════════════════════════════════════════ */
function initProcess() {
  gsap.to('#process .section-header .reveal-up', {
    y: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: '#process .section-header', start: 'top 82%' },
  });

  document.querySelectorAll('.process-step').forEach(step => {
    const delay = parseInt(step.dataset.delay || '0') / 1000;

    gsap.to(step, {
      y: 0, opacity: 1, duration: 0.9, delay,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.process-steps', start: 'top 82%' },
    });

    const line = step.querySelector('.step-line');
    if (line) {
      gsap.from(line, {
        scaleX: 0, transformOrigin: 'left center',
        duration: 0.6, delay: delay + 0.35, ease: 'power2.out',
        scrollTrigger: { trigger: '.process-steps', start: 'top 82%' },
      });
    }
  });
}

/* ══════════════════════════════════════════
   USPS
══════════════════════════════════════════ */
function initUsps() {
  gsap.to('#usps .usps-left .reveal-up', {
    y: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: '#usps .usps-left', start: 'top 82%' },
  });

  document.querySelectorAll('.usp-item').forEach(item => {
    const delay = parseInt(item.dataset.delay || '0') / 1000;
    gsap.to(item, {
      x: 0, opacity: 1, duration: 0.8, delay,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.usps-list', start: 'top 85%' },
    });
  });

  // Sticky left side parallax drift
  gsap.to('.usps-left', {
    yPercent: -8,
    ease:     'none',
    scrollTrigger: {
      trigger: '#usps',
      start:   'top bottom',
      end:     'bottom top',
      scrub:   1.5,
    },
  });
}

/* ══════════════════════════════════════════
   WAAROM — pillars
══════════════════════════════════════════ */
function initWaarom() {
  gsap.to('#waarom .section-header .reveal-up', {
    y: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: '#waarom .section-header', start: 'top 82%' },
  });

  document.querySelectorAll('.pillar').forEach(pillar => {
    const delay = parseInt(pillar.dataset.delay || '0') / 1000;
    gsap.to(pillar, {
      y: 0, opacity: 1, duration: 1, delay,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.pillars-grid', start: 'top 82%' },
    });

    // Icon spin-in
    const icon = pillar.querySelector('.pillar-icon');
    if (icon) {
      gsap.fromTo(icon,
        { scale: 0, rotateZ: -90, opacity: 0 },
        { scale: 1, rotateZ: 0, opacity: 1, duration: 0.7, delay: delay + 0.15, ease: 'back.out(1.5)',
          scrollTrigger: { trigger: '.pillars-grid', start: 'top 82%' } }
      );
    }
  });
}

/* ══════════════════════════════════════════
   CONTACT
══════════════════════════════════════════ */
function initContact() {
  gsap.to('#contact .contact-left .reveal-up', {
    y: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: '#contact .contact-left', start: 'top 78%' },
  });

  // Person image — scale in from small
  gsap.to('.person-img-wrap', {
    scale: 1, opacity: 1, duration: 1.2,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.contact-right', start: 'top 82%' },
  });

  // Person info fades in below image
  gsap.to('.person-info', {
    y: 0, opacity: 1, duration: 0.8,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.contact-right', start: 'top 75%' },
  });

  // Person image floats up on scroll
  gsap.to('.person-img-wrap', {
    yPercent: -10,
    ease:     'none',
    scrollTrigger: {
      trigger: '#contact',
      start:   'top bottom',
      end:     'bottom top',
      scrub:   2,
    },
  });

  // Badges stagger in
  gsap.from('.badge', {
    y: 20, opacity: 0, scale: 0.9,
    stagger: 0.08, duration: 0.6, ease: 'back.out(1.5)',
    scrollTrigger: { trigger: '.contact-badges', start: 'top 88%' },
  });
}

/* ══════════════════════════════════════════
   STAT COUNTERS (no-op — stats moved out of hero)
══════════════════════════════════════════ */
function initCounters() {
  // Stat elements removed from hero layout; function kept for future sections
}
