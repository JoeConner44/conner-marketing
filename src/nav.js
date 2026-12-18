(function () {
  // The nav and footer markup live in src/partials/ and are written into every
  // page by the build, so the links exist without JavaScript. This file adds behavior.
  var GTM_ID = 'GTM-NTKLRBHL';

  var p = window.location.pathname.replace(/\/$/, '');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Analytics (GTM). Inert until a real container ID is set above.
  window.dataLayer = window.dataLayer || [];
  if (GTM_ID.indexOf('XXXX') === -1) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var g = document.createElement('script');
    g.async = true; g.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(g);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (a) window.dataLayer.push({ event: 'phone_click', link_url: a.getAttribute('href') });
  });
  window.cmsTrack = function (name, data) { window.dataLayer.push(Object.assign({ event: name }, data || {})); };

  // Mark the current section in the desktop nav.
  document.querySelectorAll('nav.site-nav > ul > li > a:not(.nav-cta)').forEach(function (l) {
    if (!l.hasAttribute('href')) return;
    var slug = l.getAttribute('href').replace(/\/$/, '');
    if (slug === '' ? (p === '' || p === '/index.html') : p.indexOf(slug) === 0) l.classList.add('active');
  });

  var hb = document.getElementById('hamburger'), mm = document.getElementById('mobile-menu');
  hb.addEventListener('click', function () {
    var open = mm.classList.toggle('open');
    hb.classList.toggle('open', open);
    hb.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  mm.querySelectorAll('a').forEach(function (l) {
    l.addEventListener('click', function () { mm.classList.remove('open'); hb.classList.remove('open'); hb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; });
  });

  // Dropdowns: keep aria-expanded in step with hover and focus, close on Escape,
  // and mark the parent item when the current page is one of its links.
  document.querySelectorAll('nav.site-nav .has-dropdown').forEach(function (dli) {
    var dlink = dli.querySelector('a'), dd = dli.querySelector('.dropdown');
    function setExp(v) { dlink.setAttribute('aria-expanded', v); }
    dli.addEventListener('mouseenter', function () { setExp('true'); });
    dli.addEventListener('mouseleave', function () { setExp('false'); });
    dli.addEventListener('focusin', function () { setExp('true'); });
    dli.addEventListener('focusout', function (e) { if (!dli.contains(e.relatedTarget)) setExp('false'); });
    dli.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setExp('false'); dlink.focus(); dd.style.display = 'none'; setTimeout(function () { dd.style.display = ''; }, 300); } });
    dd.querySelectorAll('a').forEach(function (l) { if (l.getAttribute('href').replace(/\/$/, '') === p) dlink.classList.add('active'); });
  });

  // Keep the copyright year current (the static markup carries the build year).
  var copy = document.getElementById('footer-copy');
  if (copy) copy.textContent = copy.textContent.replace(/\d{4}/, new Date().getFullYear());

  // Headline reveal: words mask in from below, 40ms stagger.
  if (!reduce && 'IntersectionObserver' in window) {
    var heads = document.querySelectorAll('h1, main h2');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.2 });
    heads.forEach(function (h) {
      var label = h.textContent.replace(/\s+/g, ' ').trim();
      var i = 0;
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach(function (t) {
              if (!t) return;
              if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
              var w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
              var s = document.createElement('span'); s.style.setProperty('--i', i++); s.textContent = t;
              w.appendChild(s); frag.appendChild(w);
            });
            node.replaceChild(frag, c);
          } else if (c.nodeType === 1) walk(c);
        });
      })(h);
      h.setAttribute('aria-label', label);
      h.classList.add('rv');
      io.observe(h);
    });
  }

  // Cursor-following glow on dark sections (desktop, motion allowed).
  if (!reduce && window.matchMedia('(hover: hover) and (min-width: 1025px)').matches) {
    document.querySelectorAll('.glow').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  // Before/after slider.
  document.querySelectorAll('.ba').forEach(function (ba) {
    var r = ba.querySelector('input[type=range]');
    function set() { ba.style.setProperty('--pos', r.value + '%'); }
    r.addEventListener('input', set); set();
  });
})();
