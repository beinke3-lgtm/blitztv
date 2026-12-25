// BlitzTV – Webseite. Ohne JavaScript ist alles sichtbar (Kinomodus im fertigen Zustand); bei „Animationen aus“ steht alles still.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s), wurzel = document.documentElement;
  // Farbe des Films, sechsmal je Sekunde vorab gemessen (Video läuft in Schleife) – färbt „Bild an.“
  const spur = '6663546663546663546662546662546662546662546562546562546562546562546562546562546e6e5b7d68707d68717d68717d69717d68717e69727e69717e697164482b64472b64472a64472a64472a65472a65462a66472a67472a6746296746296746286645286746286745296745286846286846286946286a47296b48296b482989857e89847d89847d8a867f8b877f8c87808d88818d88818d88818c87808c877f8b857e8a857d88837b88827b89837c89847c89837c8a847d8a847c89837c88827b88827b88827a87817987817a88827b89837c8a847d89847c6643276643276543276543276845296b472a6a46296946286a46286a4629684528684528674428674427664427654427654427'.match(/.{6}/g).map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)));
  const kraeftig = c => { const m = (c[0] + c[1] + c[2]) / 3; return c.map(x => Math.max(0, Math.min(255, Math.round(m * 1.45 + (x - m) * 3)))); };
  const faerbe = c => { const k = kraeftig(c); wurzel.style.setProperty('--licht', k.join(',')); wurzel.style.setProperty('--licht-hell', k.map(x => Math.round(205 + x * .2)).join(',')); };

  // Licht im Raum: dasselbe Bild winzig auf zwei Leinwände, den Rest macht die Unschärfe
  const film = $('#film'), aufnahme = $('#aufnahme'), leinen = [$('.schein'), $('.boden')].map(c => c.getContext('2d'));
  const rtl = wurzel.dir === 'rtl';
  const male = (q, sx, sy, sw, sh) => leinen.forEach(l => { l.clearRect(0, 0, 48, 26); l.drawImage(q, sx, sy, sw, sh, rtl ? 0 : 13, 2, 35, 19); });
  const feld = 1 - parseFloat(getComputedStyle(wurzel).getPropertyValue('--fx')) / 100, ausBild = () => { const w = aufnahme.naturalWidth, h = aufnahme.naturalHeight; if (w) male(aufnahme, w * (rtl ? .005 : 1 - feld), h * .18, w * (feld - .005), h * .53); };
  aufnahme.complete ? ausBild() : aufnahme.addEventListener('load', ausBild);
  faerbe([126, 104, 78]);
  if (!still) {
    let letzte = 0;
    const takt = t => { if (film.paused) return; if (t - letzte > 80) { letzte = t; if (film.readyState > 1) { male(film, 0, 0, film.videoWidth, film.videoHeight); faerbe(spur[Math.min(spur.length - 1, Math.floor(film.currentTime * 6))]); } } requestAnimationFrame(takt); };
    film.addEventListener('playing', () => { requestAnimationFrame(takt); });
    new IntersectionObserver(e => e[0].isIntersecting ? film.play().catch(() => { }) : film.pause(), { threshold: .1 }).observe(film);
  }

  document.querySelectorAll('.menue a').forEach(a => a.addEventListener('click', () => $('.menue').open = false));
  addEventListener('scroll', () => $('.kopf').classList.toggle('unten', scrollY > 60), { passive: true });
  new IntersectionObserver(e => $('.kopf').classList.toggle('kaufbar', !e[0].isIntersecting), { rootMargin: '-60px 0px 0px' }).observe($('.auftakt .kauf'));

  // Kinomodus: Taste T (echt oder auf dem Bild). Beim ersten Hinsehen drückt sie sich einmal selbst.
  const kino = $('.kino'), taste = $('.taste'); let selbst = true, sichtbar = false;
  const setze = (an, raum) => { kino.classList.toggle('an-kino', an); taste.setAttribute('aria-pressed', an); document.body.classList.toggle('dunkel', an && raum); taste.classList.add('druck'); setTimeout(() => taste.classList.remove('druck'), 170); };
  taste.setAttribute('aria-pressed', 'false');
  if (still) { setze(true, false); selbst = false; }
  taste.addEventListener('click', () => { selbst = false; taste.classList.add('benutzt'); setze(!kino.classList.contains('an-kino'), true); });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'Escape') return document.body.classList.remove('dunkel');
    if (e.code !== 'KeyT' && e.key.toLowerCase() !== 't') return;
    selbst = false; taste.classList.add('benutzt'); const an = !kino.classList.contains('an-kino') || !sichtbar; if (!sichtbar) $('.buehne').scrollIntoView({ block: 'center' }); setze(an, true);
  });
  new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; if (sichtbar && selbst) { selbst = false; setTimeout(() => setze(true, false), 900); } if (!sichtbar) document.body.classList.remove('dunkel'); }, { threshold: .55 }).observe($('.tisch'));

  // Der Abend: Jede Uhrzeit leuchtet auf, sobald sie zu sehen ist
  const st = [...document.querySelectorAll('.station')];
  const da = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { setTimeout(() => e.target.classList.add('da'), innerWidth > 1000 ? st.indexOf(e.target) * 220 : 0); da.unobserve(e.target); } }), { threshold: .45 }); st.forEach(s => still ? s.classList.add('da') : da.observe(s));
})();
