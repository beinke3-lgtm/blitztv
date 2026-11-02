// BlitzTV – Webseite: dezente Bewegung. Ohne JavaScript ist alles sofort sichtbar; bei "Animationen aus" bleibt alles still.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lang = document.documentElement.lang;
  const rtl = document.documentElement.dir === 'rtl';

  // Einblenden beim Scrollen, Geschwister nacheinander
  const rv = document.querySelectorAll('.rv');
  rv.forEach(el => {
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('rv'));
    el.style.setProperty('--d', Math.min(sib.indexOf(el), 8));
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('seen');
    io.unobserve(e.target);
    const n = e.target.querySelector('.num');
    if (n) count(n);
  }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  rv.forEach(el => io.observe(el));

  // Zahlen zählen (Format der Seitensprache, westliche Ziffern wie in der App-Werbung)
  const fmt = (v, dec) => new Intl.NumberFormat(lang === 'ar' ? 'en' : lang, { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v);
  document.querySelectorAll('.num').forEach(n => show(n, +n.dataset.to));
  function show(n, v) { const d = n.dataset; n.textContent = (d.pre || '') + fmt(v, +(d.dec || 0)) + (d.suf || ''); }
  function count(n) {
    const to = +n.dataset.to, from = +(n.dataset.from || 0);
    if (still) return show(n, to);
    const t0 = performance.now(), dur = 1600;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      show(n, from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    };
    show(n, from);
    setTimeout(() => requestAnimationFrame(step), 200 + 90 * (+getComputedStyle(n.parentElement).getPropertyValue('--d') || 0));
  }

  // Kopf + Lesefortschritt, Bühnenbild "öffnet" sich beim Scrollen
  const header = document.querySelector('header'), bar = document.querySelector('.progress');
  const tilt = document.querySelector('.tilt');
  let px = 0, py = 0, hover = false, ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('scrolled', y > 8);
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (still || !tilt) return;
    const k = Math.min(1, y / 420);              // 0 = oben, 1 = nach 420 px gescrollt
    const rx = (1 - k) * 7 + (hover ? -py * 4 : 0);
    const ry = hover ? px * 5 : 0;
    tilt.style.setProperty('--rx', rx.toFixed(2) + 'deg');
    tilt.style.setProperty('--ry', ry.toFixed(2) + 'deg');
    tilt.style.setProperty('--sc', (0.955 + 0.045 * k).toFixed(4));
  }
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  frame();

  if (tilt && fine && !still) {
    tilt.addEventListener('pointermove', e => {
      const r = tilt.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5;
      hover = true; tilt.classList.add('live');
      tilt.style.setProperty('--sx', (px + .5) * 100 + '%'); tilt.style.setProperty('--sy', (py + .5) * 100 + '%');
      queue();
    });
    tilt.addEventListener('pointerleave', () => { hover = false; tilt.classList.remove('live'); queue(); });
  }

  // Licht unter der Maus auf Karten
  if (fine) document.querySelectorAll('.card, .step').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  // Vorführung: Reiter wechseln das Bild, läuft von selbst weiter (Balken am Reiter), hält bei Maus/außer Sicht
  const showEl = document.querySelector('.show');
  if (showEl) {
    const tabs = [...showEl.querySelectorAll('[role=tab]')], imgs = [...showEl.querySelectorAll('.frames img')];
    let cur = 0;
    const go = i => {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach((t, j) => t.setAttribute('aria-selected', j === cur));
      imgs.forEach((im, j) => im.classList.toggle('on', j === cur));   // Balken startet neu, weil der Reiter neu "ausgewählt" ist
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => go(i));
      t.addEventListener('animationend', () => { if (i === cur) go(cur + 1); });
      t.addEventListener('keydown', e => {
        const d = { ArrowDown: 1, ArrowRight: rtl ? -1 : 1, ArrowUp: -1, ArrowLeft: rtl ? 1 : -1 }[e.key];
        if (d) { e.preventDefault(); go(cur + d); tabs[cur].focus(); }
      });
    });
    showEl.classList.add('paused');
    new IntersectionObserver(es => showEl.classList.toggle('paused', !es[0].isIntersecting), { threshold: .35 }).observe(showEl);
  }

  // Fragen weich auf- und zuklappen
  if (!still) document.querySelectorAll('details').forEach(d => {
    const s = d.querySelector('summary'), p = d.querySelector('p');
    s.addEventListener('click', e => {
      e.preventDefault();
      if (d.open) {
        const a = p.animate([{ opacity: 1, height: p.offsetHeight + 'px', marginTop: '10px' }, { opacity: 0, height: '0px', marginTop: '0px' }],
          { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' });
        p.style.overflow = 'hidden';
        a.onfinish = () => { d.open = false; p.style.overflow = ''; };
      } else {
        d.open = true;
        p.style.overflow = 'hidden';
        p.animate([{ opacity: 0, height: '0px', marginTop: '0px' }, { opacity: 1, height: p.offsetHeight + 'px', marginTop: '10px' }],
          { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => { p.style.overflow = ''; };
      }
    });
  });
})();
