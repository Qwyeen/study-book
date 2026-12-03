/* Section 12.1 widget: Mendel's three-step bench.
   Step p0: true-breeding cross and its reciprocal. Step f2: sow the F2 and compare with Mendel's counts.
   Step runs: repeat the F2 count many times at two sample sizes. */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);

  function node(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  /* ================= icons: one [dominant, recessive] pair per trait ================= */
  const LEAF = '#4caf3d';
  const PEA = '#7fcf4a';
  const YELLOW = '#f4d646';
  const VIOLET = '#9b7be0';
  const WHITE = '#f7f3ea';
  const BUD = '#e8457f';

  const svg = (body) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + body + '</svg>';
  const seed = (fill) => '<circle cx="12" cy="12" r="8" fill="' + fill + '"/><circle cx="9.3" cy="9.3" r="2.1" fill="#fff" opacity=".45"/>';
  const WRINKLED = '<path d="M12 4.2l2.6 1.6 3.3-.5.6 3.2 2.1 2.4-1.9 2.6.5 3.3-3.2.6-2 2.5-2.7-1.6-3.3.6-.7-3.3-2.5-2.2 1.8-2.7-.6-3.2 3.3-.6z" fill="#6cba42"/>' +
    '<path d="M9 9.5l2 1.5M13.5 13l2.2.6M10 15.2l1.6-1" stroke="#2f6a1c" stroke-width="1.3" stroke-linecap="round" fill="none"/>';
  const PETALS = '<circle cx="12" cy="6.4" r="4.3"/><circle cx="17.3" cy="10.3" r="4.3"/><circle cx="15.3" cy="16.5" r="4.3"/><circle cx="8.7" cy="16.5" r="4.3"/><circle cx="6.7" cy="10.3" r="4.3"/>';
  const flower = (fill, stroke) => '<g fill="' + fill + '" stroke="' + stroke + '" stroke-width=".6">' + PETALS + '</g><circle cx="12" cy="12" r="2.4" fill="' + YELLOW + '"/>';
  const leaf = (x, y, turn) => '<ellipse cx="' + x + '" cy="' + y + '" rx="3" ry="1.4" fill="' + LEAF + '" transform="rotate(' + turn + ' ' + x + ' ' + y + ')"/>';
  const bud = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="3" fill="' + BUD + '"/>';
  const stem = (top) => '<path d="M12 23V' + top + '" stroke="' + LEAF + '" stroke-width="1.6" stroke-linecap="round"/>';
  const pod = (fill) => '<ellipse cx="12" cy="12" rx="3.9" ry="10" transform="rotate(32 12 12)" fill="' + fill + '"/>' +
    '<path d="M8.6 17.2L15.4 6.8" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".3"/>';
  const PINCHED = '<g fill="' + LEAF + '"><circle cx="7.6" cy="17.6" r="3.5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.4" cy="6.4" r="3.5"/></g>';

  const ICONS = {
    'flower-color': [flower(VIOLET, '#6a4fb3'), flower(WHITE, '#cdbf9f')],
    'flower-position': [
      stem(3) + leaf(15.4, 6, -30) + leaf(8.6, 19, -30) + bud(7.4, 10.5) + bud(16.6, 14.5),
      stem(8) + leaf(15.4, 14, -30) + leaf(8.6, 18, 30) + bud(9, 5.4) + bud(15, 5.4)
    ],
    'plant-height': [
      stem(5) + leaf(15.4, 18, -30) + leaf(8.6, 18, 30) + leaf(15.4, 12.5, -30) + leaf(8.6, 12.5, 30) + leaf(15.4, 7.5, -30) + leaf(8.6, 7.5, 30) + bud(12, 3.6),
      stem(16) + leaf(15.4, 19.5, -30) + leaf(8.6, 19.5, 30) + bud(12, 14)
    ],
    'seed-shape': [seed(PEA), WRINKLED],
    'seed-color': [seed(YELLOW), seed(PEA)],
    'pod-shape': [pod(LEAF), PINCHED],
    'pod-color': [pod(LEAF), pod(YELLOW)]
  };

  function icon(trait, dominant, cls) {
    const box = node('span', 's12-1-icon' + (dominant ? '' : ' rec') + (cls ? ' ' + cls : ''));
    box.innerHTML = svg(ICONS[trait.id][dominant ? 0 : 1]);
    return box;
  }

  const fmt = (n) => n.toLocaleString('en-US');
  const ratio = (dom, rec) => (rec ? (dom / rec).toFixed(2) + ':1' : '无隐性');
  const pct = (x) => (Math.round(x * 1000) / 10) + '%';

  // Number of recessive plants among n F2 plants, each recessive with probability 1/4.
  function sowRecessive(n) {
    let rec = 0;
    for (let i = 0; i < n; i += 1) if (Math.random() < 0.25) rec += 1;
    return rec;
  }

  function init() {
    const root = $('#bench');
    const stage = $('#cross-stage');
    const section = window.SECTION || {};
    const traits = section.traits;
    if (!root || !stage || !traits || !section.bench || !window.SB) return;

    const state = { trait: traits[0], mode: 'p0', pollenFrom: 0, sown: null, runs: {} };

    const traitBar = node('div', 's12-1-traits');
    const traitNote = node('p', 's12-1-tnote');
    const body = node('div', 's12-1-body');
    stage.append(node('div', 's12-1-cap', '性状 · 来自 Table 12.1'), traitBar, traitNote, body);

    traits.forEach((trait) => {
      const btn = node('button', '', trait.en);
      btn.addEventListener('click', () => {
        state.trait = trait;
        state.sown = null;
        state.runs = {};
        render();
      });
      traitBar.appendChild(btn);
    });

    function label(trait, dominant) {
      return dominant ? trait.dom + '（' + trait.domZh + '）' : trait.rec + '（' + trait.recZh + '）';
    }

    /* ---------- step 1: P0 cross ---------- */
    function renderP0() {
      const t = state.trait;
      const parents = node('div', 's12-1-parents');
      [true, false].forEach((dominant, i) => {
        if (i === 1) {
          const mid = node('div', 's12-1-mid');
          mid.append(node('span', 's12-1-times', '×'), node('span', 's12-1-pollen', state.pollenFrom === 0 ? '花粉 →' : '← 花粉'));
          parents.appendChild(mid);
        }
        const card = node('div', 's12-1-parent');
        const role = state.pollenFrom === i ? '父本 ♂ · 提供花粉' : '母本 ♀ · 摘去花药';
        card.append(node('span', 's12-1-plabel', 'P0 纯种'), icon(t, dominant, 'big'), node('span', 's12-1-pphen', label(t, dominant)), node('span', 's12-1-role', role));
        parents.appendChild(card);
      });

      const swap = node('button', 's12-1-btn', '对调父本和母本（reciprocal cross）');
      swap.addEventListener('click', () => {
        state.pollenFrom = 1 - state.pollenFrom;
        render();
      });

      const f1 = node('div', 's12-1-row');
      for (let i = 0; i < 8; i += 1) {
        const kid = icon(t, true, 'pop');
        kid.style.animationDelay = (i * 60) + 'ms';
        f1.appendChild(kid);
      }
      const verdict = node('p', 's12-1-count');
      verdict.textContent = 'F1：8 株全部是 ' + label(t, true) + '。' + label(t, false) + ' 一株也没有，也没有介于两者之间的类型。' +
        (state.pollenFrom === 0 ? '' : '对调方向之后，结果不变。');

      body.append(parents, swap, node('div', 's12-1-cap', 'F1 · 第一子代'), f1, verdict);
    }

    /* ---------- step 2: F1 self-fertilizes, count the F2 ---------- */
    function renderF2() {
      const t = state.trait;
      const mendelN = t.f2[0] + t.f2[1];
      const head = node('div', 's12-1-self');
      head.append(icon(t, true, 'big'), node('span', 's12-1-selfnote', 'F1 杂种自花授粉。它看起来是 ' + t.dom + '，但身上带着 ' + t.rec + ' 的那一份。'));

      const sowRow = node('div', 's12-1-sow');
      [10, 100, 1000, mendelN].forEach((n, i) => {
        const btn = node('button', 's12-1-btn' + (i === 3 ? ' main' : ''), i === 3 ? '按 Mendel 的数量：' + fmt(n) + ' 株' : '播种 ' + fmt(n) + ' 株');
        btn.addEventListener('click', () => {
          const rec = sowRecessive(n);
          state.sown = { n, rec, dom: n - rec };
          render();
        });
        sowRow.appendChild(btn);
      });

      body.append(head, sowRow);
      if (!state.sown) {
        body.appendChild(node('p', 's12-1-count', '选一个数量播种。每粒种子独立长成一株，有 1/4 的机会表现 ' + label(t, false) + '。'));
        return;
      }

      const s = state.sown;
      const field = node('div', 's12-1-field' + (s.n <= 100 ? ' few' : ''));
      const shown = Math.min(s.n, 400);
      // Spread the recessive plants through the drawn sample in proportion.
      const recShown = Math.round(shown * s.rec / s.n);
      const order = [];
      for (let i = 0; i < shown; i += 1) order.push(i < recShown ? 0 : 1);
      for (let i = order.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      order.forEach((d, i) => {
        const kid = icon(t, d === 1, 'pop');
        kid.style.animationDelay = Math.min(i * 4, 600) + 'ms';
        field.appendChild(kid);
      });

      const cmp = node('div', 's12-1-cmp');
      [
        ['你的 F2', s.dom, s.rec],
        ['Mendel 的 F2', t.f2[0], t.f2[1]]
      ].forEach(([who, dom, rec]) => {
        const row = node('div', 's12-1-cmprow');
        row.appendChild(node('b', '', who));
        const bar = node('div', 's12-1-bar');
        const d = node('i', 'dom');
        d.style.flexGrow = String(dom);
        const r = node('i', 'rec');
        r.style.flexGrow = String(rec);
        bar.append(d, r);
        row.appendChild(bar);
        row.appendChild(node('span', 's12-1-rtext', fmt(dom) + ' : ' + fmt(rec) + ' = ' + ratio(dom, rec)));
        cmp.appendChild(row);
      });

      const note = node('p', 's12-1-count');
      note.textContent = '你种了 ' + fmt(s.n) + ' 株：' + t.dom + ' ' + fmt(s.dom) + '，' + t.rec + ' ' + fmt(s.rec) +
        '，隐性占 ' + pct(s.rec / s.n) + '。3:1 对应的是 25%。' + (s.n > 400 ? '图里只画了 400 株，比例按实际结果缩放。' : '');
      body.append(field, cmp, note);
    }

    /* ---------- step 3: many runs at two sample sizes ---------- */
    function renderRuns() {
      const t = state.trait;
      const sizes = [10, 1000];
      const row = node('div', 's12-1-sow');
      sizes.forEach((n) => {
        const btn = node('button', 's12-1-btn', '每次种 ' + fmt(n) + ' 株，重复 40 次');
        btn.addEventListener('click', () => {
          const out = [];
          for (let i = 0; i < 40; i += 1) out.push(sowRecessive(n) / n);
          state.runs[n] = out;
          render();
        });
        row.appendChild(btn);
      });
      body.appendChild(row);

      const W = 320;
      const x = (f) => 10 + (Math.min(f, 0.8) / 0.8) * (W - 20);
      sizes.forEach((n) => {
        const box = node('div', 's12-1-strip');
        box.appendChild(node('div', 's12-1-cap', '每次 ' + fmt(n) + ' 株'));
        const runs = state.runs[n];
        // Dots that land in the same 1% bin stack upward; the plot grows to fit the tallest stack.
        const stack = {};
        const placed = (runs || []).map((f) => {
          const key = Math.round(f * 100);
          stack[key] = (stack[key] || 0) + 1;
          return [f, stack[key]];
        });
        const tallest = Math.max(7, ...Object.values(stack));
        const H = 30 + tallest * 7;
        let dots = '';
        placed.forEach(([f, k]) => {
          dots += '<circle cx="' + x(f).toFixed(1) + '" cy="' + (H - 18 - (k - 1) * 7) + '" r="3.2" class="dot"/>';
        });
        let ticks = '';
        [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].forEach((f) => {
          ticks += '<line x1="' + x(f) + '" x2="' + x(f) + '" y1="' + (H - 12) + '" y2="' + (H - 9) + '" class="tick"/>' +
            '<text x="' + x(f) + '" y="' + (H - 1) + '" class="lab">' + Math.round(f * 100) + '%</text>';
        });
        const plot = node('div', 's12-1-plot');
        plot.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="40 次实验中隐性所占比例的分布">' +
          '<line x1="10" x2="' + (W - 10) + '" y1="' + (H - 12) + '" y2="' + (H - 12) + '" class="axis"/>' + ticks +
          '<line x1="' + x(0.25) + '" x2="' + x(0.25) + '" y1="2" y2="' + (H - 12) + '" class="target"/>' + dots + '</svg>';
        box.appendChild(plot);
        if (runs) {
          const lo = Math.min.apply(null, runs);
          const hi = Math.max.apply(null, runs);
          box.appendChild(node('p', 's12-1-range', '40 次实验里，隐性比例最低 ' + pct(lo) + '，最高 ' + pct(hi) + '。'));
        }
        body.appendChild(box);
      });
      body.appendChild(node('p', 's12-1-count', '竖线是 25%，也就是 3:1。每个点是一次实验里 ' + label(t, false) + ' 所占的比例。'));
    }

    function render() {
      const t = state.trait;
      Array.from(traitBar.children).forEach((btn, i) => btn.classList.toggle('on', traits[i] === t));
      traitNote.textContent = t.en + '：' + t.zh + '。显性 ' + label(t, true) + '，隐性 ' + label(t, false) + '。';
      body.innerHTML = '';
      if (state.mode === 'p0') renderP0();
      else if (state.mode === 'f2') renderF2();
      else renderRuns();
    }

    const options = { stepWord: '步骤', whatLabel: '做什么', whyLabel: '注意看' };
    window.SB.bench(root, section.bench, (step) => {
      state.mode = step.mode;
      render();
    }, options);
  }

  init();
})();
