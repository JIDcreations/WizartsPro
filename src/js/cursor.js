/* ═══════════════════════════════════════
   WIZARTS PRO — Custom Cursor
   Dot follows instantly · Ring follows with lag
   Magnetic buttons · data-cursor labels
═══════════════════════════════════════ */

function initCursor() {
  const cursor = document.getElementById('cursor');
  const dot    = cursor.querySelector('.c-dot');
  const ring   = cursor.querySelector('.c-ring');
  const label  = cursor.querySelector('.c-label');

  // Hand centering to GSAP so we can freely use x/y for positioning
  gsap.set([dot, ring, label], { xPercent: -50, yPercent: -50 });

  let mx = window.innerWidth / 2,  my = window.innerHeight / 2;
  let rx = mx, ry = my;
  let lx = mx, ly = my;

  // Individual quickSetters for pixel positions
  const setDotX   = gsap.quickSetter(dot,   'x', 'px');
  const setDotY   = gsap.quickSetter(dot,   'y', 'px');
  const setRingX  = gsap.quickSetter(ring,  'x', 'px');
  const setRingY  = gsap.quickSetter(ring,  'y', 'px');
  const setLabelX = gsap.quickSetter(label, 'x', 'px');
  const setLabelY = gsap.quickSetter(label, 'y', 'px');

  // Dot follows cursor instantly
  window.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    setDotX(mx);
    setDotY(my);
  });

  // Ring + label lerp behind
  gsap.ticker.add(() => {
    rx += (mx - rx) * 0.11;
    ry += (my - ry) * 0.11;
    setRingX(rx);
    setRingY(ry);
    setLabelX(rx);
    setLabelY(ry);
  });

  // ── Hover states ────────────────────────────────────────
  const interactables = 'a, button, .magnetic, [data-cursor], .card, input, textarea, label';

  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest(interactables);
    if (!target) return;

    document.body.classList.add('cursor-hover');

    const txt = target.dataset.cursor;
    if (txt) {
      label.textContent = txt;
      gsap.to(label, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(1.5)' });
    }

    if (target.classList.contains('card')) {
      gsap.to(ring, { scale: 2.2, duration: 0.4, ease: 'power2.out' });
    }
  });

  document.addEventListener('mouseout', (e) => {
    const target = e.target.closest(interactables);
    if (!target) return;

    document.body.classList.remove('cursor-hover');
    gsap.to(label, {
      opacity: 0, scale: 0.8, duration: 0.18, ease: 'power2.in',
      onComplete: () => { label.textContent = ''; },
    });
    gsap.to(ring, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' });
  });

  document.addEventListener('mousedown', () => {
    document.body.classList.add('cursor-drag');
    gsap.to([dot, ring], { scale: 0.7, duration: 0.15 });
  });
  document.addEventListener('mouseup', () => {
    document.body.classList.remove('cursor-drag');
    gsap.to([dot, ring], { scale: 1, duration: 0.35, ease: 'elastic.out(1, 0.5)' });
  });

  document.addEventListener('mouseleave', () => gsap.to(cursor, { autoAlpha: 0, duration: 0.2 }));
  document.addEventListener('mouseenter', () => gsap.to(cursor, { autoAlpha: 1, duration: 0.2 }));

  // ── Magnetic buttons ─────────────────────────────────────
  document.querySelectorAll('.magnetic').forEach(el => {
    const strength = parseFloat(el.dataset.magnetStrength) || 0.38;

    el.addEventListener('mousemove', (e) => {
      const r  = el.getBoundingClientRect();
      const cx = r.left + r.width  / 2;
      const cy = r.top  + r.height / 2;
      const dx = (e.clientX - cx) * strength;
      const dy = (e.clientY - cy) * strength;

      gsap.to(el, { x: dx, y: dy, duration: 0.35, ease: 'power2.out' });
    });

    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
    });
  });
}
