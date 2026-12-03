/* Shared engine: bilingual terms, glossary drawer, flashcards, quiz,
   figure lightbox, hotspots, lab bench, pager, reading progress.
   Reads window.SECTION (this page) and window.BOOK (table of contents). */
(function () {
  'use strict';

  const data = window.SECTION || { id: 'none', glossary: [], quiz: [] };
  data.glossary = data.glossary || [];
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  // localStorage can be unavailable (private mode), so every access is guarded.
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem('sb.' + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem('sb.' + key, JSON.stringify(value));
      } catch (err) {
        /* storage is optional */
      }
    }
  };

  /* ---------- terms ---------- */
  const byAlias = new Map();
  data.glossary.forEach((entry) => {
    const names = [entry.k].concat(entry.alias || []);
    names.forEach((name) => byAlias.set(name.toLowerCase(), entry));
  });
  const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const names = Array.from(byAlias.keys()).sort((a, b) => b.length - a.length).map(escapeRx);
  const termRx = names.length ? new RegExp('\\b(' + names.join('|') + ')\\b', 'i') : null;
  const seenTerms = new Set();

  function makeTerm(text, entry, markFirst) {
    const span = document.createElement('span');
    span.className = 't';
    span.tabIndex = 0;
    span.dataset.k = entry.k;
    span.textContent = text;
    if (markFirst && !seenTerms.has(entry.k)) {
      seenTerms.add(entry.k);
      span.classList.add('first');
    }
    const zh = document.createElement('span');
    zh.className = 'zh';
    zh.textContent = '（' + entry.zh + '）';
    span.appendChild(zh);
    return span;
  }

  // Wrap every glossary term found in the text nodes under root.
  function wrapTerms(root, markFirst) {
    if (!termRx) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest('.t, .no-terms, script, style, h1, h2, button.spot')) {
          return NodeFilter.FILTER_REJECT;
        }
        return termRx.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      let rest = node.nodeValue;
      let match = termRx.exec(rest);
      while (match) {
        if (match.index > 0) frag.appendChild(document.createTextNode(rest.slice(0, match.index)));
        frag.appendChild(makeTerm(match[0], byAlias.get(match[0].toLowerCase()), markFirst));
        rest = rest.slice(match.index + match[0].length);
        match = termRx.exec(rest);
      }
      if (rest) frag.appendChild(document.createTextNode(rest));
      node.parentNode.replaceChild(frag, node);
    });
  }

  /* ---------- tooltip ---------- */
  const tip = document.createElement('div');
  tip.className = 'tip';
  document.body.appendChild(tip);
  let tipFor = null;

  function showTip(term) {
    const entry = data.glossary.find((g) => g.k === term.dataset.k);
    if (!entry) return;
    tipFor = term;
    tip.innerHTML = '';
    const en = document.createElement('b');
    en.textContent = entry.en;
    const zh = document.createElement('span');
    zh.className = 'tz';
    zh.textContent = entry.zh;
    const def = document.createElement('p');
    def.textContent = entry.def;
    const sec = document.createElement('small');
    sec.textContent = '首见 ' + entry.sec;
    tip.append(en, zh, def, sec);
    tip.classList.add('on'); // must be displayed before it can be measured
    const rect = term.getBoundingClientRect();
    const width = tip.offsetWidth;
    let left = rect.left + window.scrollX;
    left = Math.min(left, window.scrollX + document.documentElement.clientWidth - width - 16);
    tip.style.left = Math.max(16, left) + 'px';
    const below = rect.bottom + window.scrollY + 8;
    const above = rect.top + window.scrollY - tip.offsetHeight - 8;
    const fitsBelow = rect.bottom + tip.offsetHeight + 16 < window.innerHeight;
    tip.style.top = (fitsBelow ? below : above) + 'px';
  }
  function hideTip() {
    tipFor = null;
    tip.classList.remove('on');
  }
  document.addEventListener('mouseover', (e) => {
    const term = e.target.closest && e.target.closest('.t');
    if (term) showTip(term);
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest && e.target.closest('.t')) hideTip();
  });
  document.addEventListener('focusin', (e) => {
    if (e.target.classList && e.target.classList.contains('t')) showTip(e.target);
  });
  document.addEventListener('focusout', hideTip);
  document.addEventListener('click', (e) => {
    const term = e.target.closest && e.target.closest('.t');
    if (term && tipFor !== term) showTip(term);
    else if (!term) hideTip();
  });

  /* ---------- gloss mode ---------- */
  function setGloss(mode) {
    document.body.classList.remove('gloss-first', 'gloss-all', 'gloss-none');
    document.body.classList.add('gloss-' + mode);
    $$('[data-gloss]').forEach((b) => b.classList.toggle('on', b.dataset.gloss === mode));
    store.set('gloss', mode);
  }
  $$('[data-gloss]').forEach((b) => b.addEventListener('click', () => setGloss(b.dataset.gloss)));

  /* ---------- glossary drawer ---------- */
  const drawer = $('#drawer');
  const scrim = $('#scrim');
  const list = $('#glossary-list');
  function renderGlossary(filter) {
    if (!list) return;
    const needle = (filter || '').trim().toLowerCase();
    list.innerHTML = '';
    data.glossary
      .slice()
      .sort((a, b) => a.en.localeCompare(b.en))
      .filter((g) => !needle || g.en.toLowerCase().includes(needle) || g.zh.includes(needle))
      .forEach((g) => {
        const dt = document.createElement('dt');
        dt.textContent = g.en;
        const zh = document.createElement('span');
        zh.textContent = g.zh;
        dt.appendChild(zh);
        const dd = document.createElement('dd');
        dd.textContent = g.def;
        list.append(dt, dd);
      });
  }
  function toggleDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('on', open);
    scrim.classList.toggle('on', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) $('#glossary-search').focus();
  }
  if (drawer) {
    $('#open-glossary').addEventListener('click', () => toggleDrawer(true));
    $('#close-glossary').addEventListener('click', () => toggleDrawer(false));
    scrim.addEventListener('click', () => toggleDrawer(false));
    $('#glossary-search').addEventListener('input', (e) => renderGlossary(e.target.value));
  }

  /* ---------- flashcards ---------- */
  function renderCards() {
    const box = $('#cards');
    if (!box) return;
    data.glossary.filter((g) => g.card).forEach((g) => {
      const card = document.createElement('button');
      card.className = 'card';
      card.innerHTML = '<span class="card-in"><span class="card-f"><b></b><small>点击翻面</small></span>' +
        '<span class="card-b"><b></b><span></span></span></span>';
      $('.card-f b', card).textContent = g.en;
      $('.card-b b', card).textContent = g.zh;
      $('.card-b span', card).textContent = g.def;
      card.addEventListener('click', () => card.classList.toggle('flipped'));
      box.appendChild(card);
    });
  }

  /* ---------- quiz ---------- */
  function renderQuiz() {
    const box = $('#quiz');
    if (!box || !data.quiz) return;
    const key = 'quiz.' + data.id;
    const saved = store.get(key, {});
    box.innerHTML = '';
    data.quiz.forEach((item, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'q';
      const text = document.createElement('p');
      text.className = 'q-text';
      const num = document.createElement('span');
      num.className = 'qn';
      num.textContent = 'Q' + (idx + 1);
      text.append(num, document.createTextNode(item.q));
      wrap.appendChild(text);
      const buttons = item.options.map((label, i) => {
        const btn = document.createElement('button');
        btn.className = 'q-opt';
        btn.textContent = label;
        btn.addEventListener('click', () => answer(i, true));
        wrap.appendChild(btn);
        return btn;
      });
      const why = document.createElement('p');
      why.className = 'q-why';
      why.textContent = item.why;
      wrap.appendChild(why);

      function answer(choice, persist) {
        buttons.forEach((btn, i) => {
          btn.disabled = true;
          if (i === item.answer) btn.classList.add('right');
          else if (i === choice) btn.classList.add('wrong');
        });
        wrap.classList.add('done');
        if (persist) {
          saved[item.id] = choice;
          store.set(key, saved);
          saveScore(saved);
        }
      }
      if (saved[item.id] !== undefined) answer(saved[item.id], false);
      box.appendChild(wrap);
    });
    const reset = document.createElement('button');
    reset.className = 'q-reset';
    reset.textContent = '清空记录，重做一遍';
    reset.addEventListener('click', () => {
      store.set(key, {});
      saveScore({});
      renderQuiz();
      wrapTerms(box, false);
    });
    box.appendChild(reset);
  }

  function saveScore(saved) {
    const right = data.quiz.filter((item) => saved[item.id] === item.answer).length;
    const done = data.quiz.filter((item) => saved[item.id] !== undefined).length;
    store.set('score.' + data.id, { right, done, total: data.quiz.length });
  }

  /* ---------- lab bench: tab strip + stage + info panel ---------- */
  // root holds .bench-tabs, .stage and .bench-info.
  // steps: [{ en, zh, what, why, fig?: { src, label, cap } }]
  // draw(step, index, stage) paints the stage for one step.
  function bench(root, steps, draw, opts) {
    const o = Object.assign({ whatLabel: '发生了什么', whyLabel: '这意味着什么', startLabel: null, stepWord: '步骤' }, opts);
    const tabs = $('.bench-tabs', root);
    const info = $('.bench-info', root);
    const stage = $('.stage', root);
    const offset = o.startLabel ? 0 : 1;
    let current = 0;

    function showInfo(step, index) {
      info.innerHTML = '';
      const tag = document.createElement('div');
      tag.className = 'step';
      tag.textContent = o.startLabel && index === 0
        ? o.startLabel
        : o.stepWord + ' ' + (index + offset) + ' / ' + (steps.length - 1 + offset);
      const title = document.createElement('h3');
      title.className = 'no-terms';
      title.textContent = step.en;
      const zh = document.createElement('div');
      zh.className = 'zh-name';
      zh.textContent = step.zh;
      const dl = document.createElement('dl');
      [[o.whatLabel, step.what], [o.whyLabel, step.why]].forEach(([head, body]) => {
        if (!body) return;
        const dt = document.createElement('dt');
        dt.textContent = head;
        const dd = document.createElement('dd');
        dd.textContent = body;
        dl.append(dt, dd);
      });
      info.append(tag, title, zh, dl);
      if (step.fig) {
        const real = document.createElement('div');
        real.className = 'bench-real';
        const img = document.createElement('img');
        img.className = 'zoomable';
        img.src = step.fig.src;
        img.alt = step.fig.label;
        img.dataset.cap = step.fig.label + ' · ' + step.fig.cap;
        const cap = document.createElement('p');
        const label = document.createElement('b');
        label.textContent = step.fig.label;
        cap.append(label, document.createTextNode(step.fig.cap));
        real.append(img, cap);
        info.appendChild(real);
      }
      const nav = document.createElement('div');
      nav.className = 'bench-nav';
      [['← 上一个', index - 1], ['下一个 →', index + 1]].forEach(([text, to]) => {
        const btn = document.createElement('button');
        btn.textContent = text;
        btn.disabled = to < 0 || to >= steps.length;
        btn.addEventListener('click', () => select(to));
        nav.appendChild(btn);
      });
      info.appendChild(nav);
      wrapTerms(info, false);
    }

    function select(index) {
      current = index;
      Array.from(tabs.children).forEach((tab, i) => tab.classList.toggle('on', i === index));
      draw(steps[index], index, stage);
      showInfo(steps[index], index);
    }

    steps.forEach((step, i) => {
      const tab = document.createElement('button');
      tab.className = 'no-terms';
      const num = document.createElement('i');
      num.textContent = o.startLabel && i === 0 ? o.startLabel : String(i + offset).padStart(2, '0');
      tab.append(num, document.createTextNode(step.tab || step.en));
      tab.addEventListener('click', () => select(i));
      tabs.appendChild(tab);
    });
    tabs.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' && current < steps.length - 1) select(current + 1);
      if (e.key === 'ArrowLeft' && current > 0) select(current - 1);
    });
    select(0);
    return { select };
  }

  /* ---------- pager: previous / contents / next ---------- */
  function renderPager() {
    const book = window.BOOK;
    const foot = $('.foot');
    if (!book || !foot) return;
    const all = [];
    book.chapters.forEach((ch) => ch.sections.forEach((sec) => all.push(sec)));
    const at = all.findIndex((sec) => sec.id === data.id);
    if (at < 0) return;
    const nav = document.createElement('nav');
    nav.className = 'pager no-terms';
    const cell = (sec, dir) => {
      const a = document.createElement(sec && sec.ready ? 'a' : 'span');
      a.className = 'pager-' + dir;
      if (!sec) return a;
      if (sec.ready) a.href = '../' + sec.file; // pages live in site/chNN/
      const small = document.createElement('small');
      small.textContent = (dir === 'prev' ? '← 上一节 §' : '下一节 → §') + sec.id + (sec.ready ? '' : sec.book ? ' · 请读原书' : ' · 还没做');
      const b = document.createElement('b');
      b.textContent = sec.zh;
      a.append(small, b);
      return a;
    };
    const home = document.createElement('a');
    home.className = 'pager-home';
    home.href = '../index.html';
    home.textContent = '目录';
    nav.append(cell(all[at - 1], 'prev'), home, cell(all[at + 1], 'next'));
    foot.parentNode.insertBefore(nav, foot);
  }

  /* ---------- lightbox ---------- */
  const lightbox = $('#lightbox');
  function openLightbox(src, caption) {
    if (!lightbox) return;
    $('img', lightbox).src = src;
    $('p', lightbox).textContent = caption || '';
    lightbox.classList.add('on');
  }
  if (lightbox) {
    lightbox.addEventListener('click', () => lightbox.classList.remove('on'));
    document.addEventListener('click', (e) => {
      const img = e.target.closest && e.target.closest('img.zoomable');
      if (!img) return;
      const cap = img.dataset.cap || (img.parentElement.querySelector('figcaption') || {}).textContent || '';
      openLightbox(img.src, cap);
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (lightbox) lightbox.classList.remove('on');
    toggleDrawer(false);
    hideTip();
  });

  /* ---------- hotspots ---------- */
  $$('.plate.hot').forEach((fig) => {
    const note = $('.hot-note', fig);
    $$('.spot', fig).forEach((spot) => {
      spot.addEventListener('click', () => {
        $$('.spot', fig).forEach((s) => s.classList.remove('on'));
        spot.classList.add('on', 'seen');
        note.textContent = spot.dataset.note;
        wrapTerms(note, false);
      });
    });
  });

  /* ---------- reading progress and rail ---------- */
  const bar = $('#progress-bar');
  // The active rail entry is the last section whose top passed the upper third of the window.
  const railLinks = $$('.rail a');
  const railTargets = railLinks.map((a) => $(a.getAttribute('href')));
  function onScroll() {
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    }
    let active = 0;
    railTargets.forEach((target, i) => {
      if (target && target.getBoundingClientRect().top < window.innerHeight * 0.35) active = i;
    });
    railLinks.forEach((a, i) => a.classList.toggle('on', i === active));
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- boot ---------- */
  window.SB = { store, wrapTerms, openLightbox, bench };
  store.set('visited.' + data.id, true);
  renderPager();
  renderGlossary('');
  renderCards();
  renderQuiz();
  const lesson = $('#lesson');
  if (lesson) wrapTerms(lesson, true);
  setGloss(store.get('gloss', 'first'));
  onScroll();
})();
