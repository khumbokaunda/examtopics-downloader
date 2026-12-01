// Movement and feedback, on every page that loads it (the app and the public pages):
//
//  - Choice chips for the open questions of the institution form (a script-free page keeps the
//    plain text boxes).
//  - Outside the signed-in app (where swap.js does it): a progress bar and, on a slow page, a
//    skeleton of the next page while it loads.
//  - Figures that count up as the page appears, and pictures that fade in, again on every page
//    swap.js puts in place.
//  - On the public pages: sections that rise into view, the drawing of a sitting playing, the
//    questions that open smoothly, a top bar that lifts once the page scrolls, links to a part
//    of the page that glide there, and a short fade on the way to the sign-in page where the
//    browser cannot move between pages with a transition (page-transition.css).
//
// Nothing here is needed to use a page. A person who asked for less motion (their device or
// their appearance settings) gets the same pages without it.
(function () {
  'use strict';
  var root = document.documentElement;
  var reduced = function () {
    return root.getAttribute('data-motion') === 'reduced' || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  var swapping = function () { return !!(window.ExamLib && window.ExamLib.swapping); };

  // --- Choice chips -------------------------------------------------------------------------
  // The text box stays the field that is sent: tapping chips writes "A, B" into it, and what is
  // typed in the extra box follows after a full stop. An answer saved earlier is read back the
  // same way, so editing shows the chips already chosen.
  var setUpChips = function (box) {
    if (box.hasAttribute('data-chips-ready')) return;
    box.setAttribute('data-chips-ready', '');
    var area = box.querySelector('textarea');
    var picker = box.querySelector('[data-chip-options]');
    if (!area || !picker) return;
    var chips = Array.prototype.slice.call(picker.querySelectorAll('[data-chip]'));
    var labels = chips.map(function (c) { return c.getAttribute('data-chip'); });
    var required = area.required;
    var min = parseInt(area.getAttribute('minlength') || '0', 10);
    area.required = false;
    area.removeAttribute('minlength');
    area.classList.add('chip-source');
    area.setAttribute('tabindex', '-1');
    area.setAttribute('aria-hidden', 'true');

    var other = el('input', 'form-control chip-other');
    other.type = 'text';
    other.placeholder = box.getAttribute('data-chip-other') || 'Something else?';
    other.maxLength = 500;
    other.setAttribute('data-review-skip', '');
    other.setAttribute('aria-label', other.placeholder);
    picker.after(other);
    var hint = box.querySelector('.form-text');
    if (hint && box.getAttribute('data-chip-hint')) hint.textContent = box.getAttribute('data-chip-hint');

    // Read what the text box holds into chips and the extra text.
    var rest = area.value.trim();
    var chosen = {};
    var sorted = labels.slice().sort(function (a, b) { return b.length - a.length; });
    var found = true;
    while (found && rest !== '') {
      found = false;
      for (var i = 0; i < sorted.length; i++) {
        var l = sorted[i];
        if (rest.toLowerCase().indexOf(l.toLowerCase()) === 0 && /^($|[,.;]\s*)/.test(rest.slice(l.length))) {
          chosen[l] = true;
          rest = rest.slice(l.length).replace(/^[,.;]\s*/, '');
          found = true;
          break;
        }
      }
    }
    other.value = rest;

    var write = function () {
      var picked = chips.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; }).map(function (c) { return c.getAttribute('data-chip'); });
      var extra = other.value.trim();
      if (picked.length && extra !== '') extra = extra.charAt(0).toUpperCase() + extra.slice(1);
      area.value = picked.join(', ') + (extra !== '' ? (picked.length ? '. ' : '') + extra : '');
      var problem = '';
      if (required && area.value === '') problem = 'Choose at least one, or describe it in the box.';
      else if (required && area.value.length < min) problem = 'Tell us a little more: at least ' + min + ' characters.';
      other.setCustomValidity(problem);
      box.classList.toggle('has-choice', picked.length > 0);
    };
    chips.forEach(function (c) {
      if (chosen[c.getAttribute('data-chip')]) c.setAttribute('aria-pressed', 'true');
      c.addEventListener('click', function () {
        var on = c.getAttribute('aria-pressed') !== 'true';
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on && !reduced()) { c.classList.remove('is-popping'); void c.offsetWidth; c.classList.add('is-popping'); }
        write();
      });
    });
    other.addEventListener('input', write);
    picker.hidden = false;
    write();
    if (area.classList.contains('is-invalid')) other.classList.add('is-invalid');
  };

  // --- A progress bar, and a skeleton of the next page when it is slow ----------------------
  // Only where swap.js is not running: inside the app it shows its own, shaped like the page.
  if (!swapping()) (function () {
  var bar = el('div', 'nav-progress');
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var body = document.getElementById('page-body');
  var skeleton = null;
  var timers = [];
  var skeletonOf = function () {
    var s = el('div', 'nav-skeleton');
    s.setAttribute('aria-hidden', 'true');
    s.appendChild(el('span', 'skeleton skeleton-title'));
    s.appendChild(el('span', 'skeleton skeleton-line is-short'));
    var row = el('div', 'nav-skeleton-row');
    for (var i = 0; i < 4; i++) row.appendChild(el('span', 'skeleton skeleton-tile'));
    s.appendChild(row);
    var card = el('div', 'nav-skeleton-card');
    for (var j = 0; j < 6; j++) card.appendChild(el('span', 'skeleton skeleton-line' + (j % 3 === 2 ? ' is-short' : '')));
    s.appendChild(card);
    return s;
  };
  var leaving = function () {
    clearTimers();
    bar.classList.remove('is-done');
    bar.classList.add('is-loading');
    // A form that answers with a file never leaves the page: give the page back after a while.
    timers.push(setTimeout(reset, 15000));
    // A page that arrives quickly needs no skeleton; one that keeps the person waiting does.
    timers.push(setTimeout(function () {
      if (!body || reduced()) return;
      skeleton = skeleton || skeletonOf();
      body.parentNode.insertBefore(skeleton, body);
      root.classList.add('is-navigating');
    }, 280));
  };
  var clearTimers = function () { timers.forEach(clearTimeout); timers = []; };
  var reset = function () {
    clearTimers();
    root.classList.remove('is-navigating');
    if (skeleton && skeleton.parentNode) skeleton.parentNode.removeChild(skeleton);
    bar.classList.remove('is-loading');
    bar.classList.add('is-done');
  };
  // Coming back with the browser's Back button shows the page as it was, not the skeleton.
  window.addEventListener('pageshow', function (e) { if (e.persisted) reset(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download') || a.hasAttribute('data-no-progress')) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search && url.hash !== '') return;
    // Files open or download without leaving the page.
    if (/\.(pdf|csv|zip|json|txt|docx?|xlsx?|png|jpe?g|gif|webp|svg)$/i.test(url.pathname) || /\/(download|json)$|\/(files|documents|media)\//i.test(url.pathname)) return;
    // Let other handlers decide first: a link they take over is not a page change.
    setTimeout(function () { if (!e.defaultPrevented) leaving(); }, 0);
  });
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (form.hasAttribute('data-no-progress') || (form.target && form.target !== '_self')) return;
    setTimeout(function () { if (!e.defaultPrevented) leaving(); }, 0);
  });
  })();

  // --- Figures count up, pictures fade in ----------------------------------------------------
  var countUp = function (node) {
    var text = node.textContent.trim();
    var m = text.match(/^(\D*)([\d,]+(?:\.\d+)?)(\D*)$/);
    if (!m) return;
    var target = parseFloat(m[2].replace(/,/g, ''));
    if (!isFinite(target) || target < 2) return;
    var decimals = (m[2].split('.')[1] || '').length;
    var commas = m[2].indexOf(',') !== -1 || target >= 10000;
    var fmt = function (v) {
      var s = v.toFixed(decimals);
      if (commas) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return m[1] + s + m[3];
    };
    var start = null;
    // Quick: a figure that takes its time to arrive reads as a slow page.
    var dur = Math.min(700, 380 + String(Math.round(target)).length * 50);
    node.setAttribute('aria-label', text);
    var step = function (t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      node.textContent = p < 1 ? fmt(target * (1 - Math.pow(1 - p, 3))) : text;
      if (p < 1) requestAnimationFrame(step); else node.removeAttribute('aria-label');
    };
    node.textContent = fmt(0);
    requestAnimationFrame(step);
  };
  var arrive = function (scope) {
    scope.querySelectorAll('[data-chip-field]').forEach(setUpChips);
    scope.querySelectorAll('.kpi-value, [data-count-up]').forEach(function (n) {
      if (n.hasAttribute('data-counted')) return;
      n.setAttribute('data-counted', '');
      if (!reduced() && n.children.length === 0) countUp(n);
    });
    // Every figure has been seen: none waits hidden any longer (motion.css, theme-init.js).
    root.classList.remove('count-wait');
    scope.querySelectorAll('#page-body img, .site-main img, img').forEach(function (img) {
      if (img.complete || img.hasAttribute('data-faded')) return;
      img.setAttribute('data-faded', '');
      img.classList.add('is-loading');
      var done = function () { img.classList.remove('is-loading'); };
      img.addEventListener('load', done);
      img.addEventListener('error', done);
    });
  };
  arrive(document);
  document.addEventListener('examlib:load', function (e) { arrive((e.detail && e.detail.root) || document); });

  // --- The public pages ------------------------------------------------------------------------
  var reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length) {
    if (reduced() || !('IntersectionObserver' in window)) {
      reveals.forEach(function (n) { n.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      reveals.forEach(function (n) { io.observe(n); });
    }
  }

  var siteBar = document.querySelector('.site-bar');
  if (siteBar) {
    var lift = function () { siteBar.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', lift, { passive: true });
    lift();
  }

  // Links to a part of the page glide there, stopping clear of the fixed top bar, and the
  // address keeps the part so Back returns to it.
  if (siteBar) {
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest ? ev.target.closest('a[href*="#"]') : null;
      if (!a || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || url.hash.length < 2) return;
      var target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      ev.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - siteBar.offsetHeight - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced() ? 'auto' : 'smooth' });
      if (location.hash !== url.hash) history.pushState(null, '', url.hash);
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }

  // On the way to another page of the public site or to sign in: where the browser moves
  // between pages with a transition (page-transition.css) it does the work; elsewhere the page
  // fades out briefly instead of cutting away.
  if (document.body.classList.contains('is-signed-out') && !('CSSViewTransitionRule' in window)) {
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!a || ev.defaultPrevented || reduced() || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      var url;
      try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      if (/\.(pdf|csv|zip|json|txt|png|jpe?g|gif|webp|svg)$/i.test(url.pathname)) return;
      ev.preventDefault();
      document.body.classList.add('is-leaving');
      setTimeout(function () { location.href = url.href; }, 180);
    });
    // Back to this page from the browser's memory, faded: undo it.
    window.addEventListener('pageshow', function () { document.body.classList.remove('is-leaving'); });
  }

  // Questions and answers open and close smoothly.
  document.querySelectorAll('.site-faq details').forEach(function (d) {
    var summary = d.querySelector('summary');
    var answer = d.querySelector('summary + *');
    if (!summary || !answer) return;
    summary.addEventListener('click', function (e) {
      if (reduced()) return;
      e.preventDefault();
      var opening = !d.open;
      var from = d.offsetHeight;
      d.open = true;
      var to = opening ? d.offsetHeight : summary.offsetHeight;
      d.style.overflow = 'hidden';
      var anim = d.animate({ height: [from + 'px', to + 'px'] }, { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
      anim.onfinish = function () { d.style.overflow = ''; if (!opening) d.open = false; };
    });
  });

  // The drawing of a sitting plays through a set of questions, each a different kind (choose one,
  // choose two, true or false, a typed answer, steps put in order) from a different test: the clock
  // runs, the question is answered as a candidate would, and the next one comes in. The questions
  // are the page's own (data-preview-scenes), written in with textContent.
  var preview = document.querySelector('[data-preview]');
  var scenes = [];
  try { scenes = JSON.parse((preview && preview.getAttribute('data-preview-scenes')) || '[]'); } catch (e) { scenes = []; }
  if (preview && !reduced() && scenes.length) {
    var part = function (name) { return preview.querySelector('[data-preview-' + name + ']'); };
    var clock = part('clock');
    var stage = part('scene');
    var seconds = scenes[0].clock || 1456;
    var later = function (fn, ms) { setTimeout(fn, ms); };
    var mmss = function (t) { return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
    setInterval(function () {
      if (document.hidden) return;
      seconds = Math.max(0, seconds - 1);
      if (clock) clock.textContent = mmss(seconds);
    }, 1000);

    var checkIcon = function () { var i = el('i', 'bi bi-check-circle-fill'); i.setAttribute('aria-hidden', 'true'); return i; };
    // The answer area for a question, empty: nothing picked, typed or ordered yet.
    var answerFor = function (sc) {
      if (sc.type === 'type') {
        var box = el('div', 'site-preview-typed');
        box.appendChild(el('span', '', ''));
        box.appendChild(el('i', 'site-preview-caret'));
        return box;
      }
      var ul = el('ul');
      (sc.choices || []).forEach(function (text) {
        var li = el('li');
        if (sc.type === 'order') li.appendChild(el('span', 'site-preview-step', ''));
        else li.appendChild(checkIcon());
        li.appendChild(document.createTextNode(text));
        ul.appendChild(li);
      });
      return ul;
    };
    var dots = function (sc) {
      var box = part('dots');
      if (!box) return;
      var count = Math.min(20, sc.of);
      var now = Math.max(1, Math.round(sc.n / sc.of * count));
      box.textContent = '';
      for (var k = 1; k <= count; k++) box.appendChild(el('i', k < now ? 'is-done' : (k === now ? 'is-now' : '')));
      return { box: box, now: now };
    };
    var bars = function (sc) {
      var items = preview.querySelectorAll('[data-preview-bars] i');
      (sc.bars || []).forEach(function (h, k) { if (items[k]) items[k].className = 'is-h' + Math.max(1, Math.min(10, h)); });
    };

    // Answer it as a candidate would, then move the progress along.
    var answer = function (sc, area, done) {
      var step = 0;
      var right = sc.right || [];
      if (sc.type === 'type') {
        var shown = area.querySelector('span');
        var word = String(sc.answer || '');
        var typeNext = function () {
          shown.textContent = word.slice(0, ++step);
          if (step < word.length) later(typeNext, 170 + Math.random() * 120);
          else { area.classList.add('is-filled'); done(); }
        };
        later(typeNext, 300);
        return;
      }
      var items = area.querySelectorAll('li');
      var pickNext = function () {
        var li = items[right[step]];
        if (li) {
          li.classList.add('is-picked');
          var badge = li.querySelector('.site-preview-step');
          if (badge) badge.textContent = String(step + 1);
        }
        step++;
        if (step < right.length) later(pickNext, 650);
        else done();
      };
      later(pickNext, 300);
    };

    var index = 0;
    var play = function () {
      var sc = scenes[index];
      var area = part('answer');
      answer(sc, area, function () {
        var d = dots(sc);
        later(function () {
          if (d && d.box.children[d.now - 1]) { d.box.children[d.now - 1].className = 'is-done'; if (d.box.children[d.now]) d.box.children[d.now].className = 'is-now'; }
        }, 900);
        later(next, 2600);
      });
    };
    var next = function () {
      index = (index + 1) % scenes.length;
      var sc = scenes[index];
      preview.classList.add('is-changing');
      stage.classList.add('is-leaving');
      later(function () {
        var q = part('question');
        if (q) q.textContent = sc.q;
        var old = part('answer');
        var fresh = answerFor(sc);
        fresh.setAttribute('data-preview-answer', '');
        if (old) old.replaceWith(fresh);
        ['test', 'kind', 'side'].forEach(function (k) { var n = part(k); if (n) n.textContent = sc[k]; });
        var num = part('number');
        if (num) num.textContent = String(sc.n);
        var of = part('of');
        if (of) of.textContent = String(sc.of);
        seconds = sc.clock || seconds;
        if (clock) clock.textContent = mmss(seconds);
        dots(sc);
        bars(sc);
        stage.classList.remove('is-leaving');
        stage.classList.add('is-arriving');
        void stage.offsetWidth;
        stage.classList.remove('is-arriving');
        preview.classList.remove('is-changing');
        later(play, 500);
      }, 300);
    };
    // The first question is drawn answered; it shows a moment, then the set plays on.
    later(next, 3200);
  }
})();
