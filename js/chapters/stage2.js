import { $, EN, HAS_SUBTLE, L, LOC, ND, confetti, nm, rmNow, sha, subtleNote } from '../core.js';
import { burst, buzz } from '../feedback.js';
import { currentChapterName, onEnter, onLeave } from '../nav.js';

function initHash() {
  const R = $('brg');
  if (R) {
    const who = [L('アリス', 'Alice'), L('ボブ', 'Bob'), L('キャロル', 'Carol')];
    const txText = (a) => L(`アリス → ボブ ${a} BTC`, `Alice → Bob ${a} BTC`);
    R.innerHTML = `<div class="brL">${who
      .map((w, i) => `<div class="brC" id="brC${i}"><small>${w}</small><span class="brT">${txText(1)}</span><code class="brF"></code></div>`)
      .join('')}</div><button class="ghost" id="brB"></button><div class="brR" id="brR" aria-live="polite"></div>`;

    let bad = false;
    let upG = 0;
    const C = [0, 1, 2].map((i) => $('brC' + i));
    const hsP = HAS_SUBTLE
      ? Promise.all([sha('A>B 1'), sha('A>B 9')]).then(([x, y]) => [x.slice(0, 6), y.slice(0, 6)])
      : null;

    const up = async (a) => {
      if (!HAS_SUBTLE) {
        subtleNote($('brR'));
        return;
      }
      const g = ++upG;
      const b = $('brB');
      b.textContent = bad
        ? L('元に戻す', 'Undo')
        : L('キャロルの台帳をこっそり書きかえる', 'Secretly edit Carol’s ledger');
      const [ok, ng] = await hsP;
      if (g !== upG) return;
      C.forEach((c, i) => {
        const t = bad && i === 2;
        c.querySelector('.brT').innerHTML = t
          ? L('アリス → ボブ <b>9</b> BTC', 'Alice → Bob <b>9</b> BTC')
          : txText(1);
        c.querySelector('.brF').textContent = t ? ng : ok;
        c.classList.toggle('bad', t);
        if (a && t) {
          c.classList.remove('pop');
          void c.offsetWidth;
          c.classList.add('pop');
        }
      });
      $('brR').innerHTML = bad
        ? L('指紋が合わない → 書きかえがすぐバレる', 'Fingerprints don’t match → the edit is caught at once')
        : '';
      if (a) {
        buzz(bad ? 40 : 10);
        if (bad) burst(C[2], 6);
      }
    };

    $('brB').onclick = () => {
      bad = !bad;
      up(true);
    };
    up(false);
  }

  const inp = $('hIn');
  const P = EN ? ['Hello', 'Hallo', 'Hello!', 'hello'] : ['こんにちは', 'こんにちわ', 'こんにちは!', 'こんばんは'];
  let prevT = null;
  let prevH = '';
  let seq = 0;

  const esc = (c) => c.replace(/[&<>"]/g, (x) => '&#' + x.charCodeAt(0) + ';');
  $('hwP').innerHTML = P.map((p) => `<button class="ghost" data-p="${esc(p)}">${esc(p)}</button>`).join('');
  $('hwPl').textContent = L('前の指紋', 'prev fingerprint');
  $('hwNl').textContent = L('いまの指紋', 'Now');

  const grid = (h) => {
    let o = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cc = c < 4 ? c : 7 - c;
        const v = parseInt(h[r * 4 + cc], 16);
        o += `<i class="g${v > 11 ? 3 : v > 7 ? 2 : v > 3 ? 1 : 0}"></i>`;
      }
    }
    return o;
  };

  const rng = (a, b) => {
    a = [...a];
    b = [...b];
    let s = 0;
    while (s < a.length && s < b.length && a[s] === b[s]) s++;
    let e = 0;
    while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
    return [s, b.length - e, Math.max(a.length - s - e, b.length - s - e)];
  };

  const showIn = () => {
    const t = inp.value;
    const ch = [...t];
    const [s, e, n] = prevT == null ? [0, 0, 0] : rng(prevT, t);
    $('hwIn').innerHTML =
      ch
        .map((c, i) => `<span class="${prevT != null && i >= s && i < e ? 'chg' : ''}" style="--d:${i * 40}ms">${esc(c === ' ' ? '\u00a0' : c)}</span>`)
        .join('') || '&nbsp;';
    $('hwGo').classList.toggle('pls', prevT != null && t !== prevT);
    return n;
  };

  $('hwGo').innerHTML =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="3"/><path d="M20 17C18 9 22 4 27 6M23 20c8-2 13 2 11 7M20 23c2 8-2 13-7 11M17 20C9 22 4 18 6 13"/></svg><span>' +
    L('ハッシュする', 'Hash it') +
    '</span>';

  async function run(anim) {
    if (!HAS_SUBTLE) {
      subtleNote($('hwR'));
      return;
    }
    const my = ++seq;
    const t = inp.value;
    const ch = [...t];
    const h = await sha(t);
    if (my !== seq) return;
    const n = showIn();
    $('hwGo').classList.remove('pls');

    const M = $('hwM');
    const G = $('hwGo');
    if (anim && !rmNow()) {
      const cs = ch.slice(0, 10);
      $('hwFl').innerHTML = cs.map((c, i) => `<span style="--d:${i * 30}ms">${esc(c)}</span>`).join('');
      let fr = '';
      cs.forEach((c, i) => {
        for (const k of [0, 1]) {
          fr += `<span class="${k ? 'b' : 't'}" style="--a:${(Math.random() * 360) | 0}deg;--r:${(14 + Math.random() * 16) | 0}px;--d:${280 + i * 20}ms;--s:${Math.random() < 0.5 ? 1 : -1}">${esc(c)}</span>`;
        }
      });
      for (let i = 0; i < 10; i++) {
        fr += `<i style="--a:${(Math.random() * 360) | 0}deg;--r:${(10 + Math.random() * 22) | 0}px;--d:${300 + i * 25}ms;--s:${i % 2 ? 1 : -1}"></i>`;
      }
      $('hwMx').innerHTML = fr;
      [M, G].forEach((e) => e.classList.remove('go'));
      void M.offsetWidth;
      M.classList.add('go');
      G.classList.add('go');
      buzz(15);
    }

    $('hwG0').innerHTML = prevH ? grid(prevH) : '';
    $('hwH0').innerHTML = prevH ? [...prevH].map((c, i) => (c !== h[i] ? `<i>${c}</i>` : c)).join('') : '';
    $('hwG1').innerHTML = grid(h);
    const fin = [...h].map((c, i) => (prevH && c !== prevH[i] ? `<i>${c}</i>` : c)).join('');
    $('hwH1').innerHTML = fin;

    const O = document.querySelector('.hwO');
    O.classList.toggle('one', !prevH);
    const C = document.querySelector('.hwC.now');
    if (anim && !rmNow()) {
      C.classList.remove('st');
      void C.offsetWidth;
      C.classList.add('st');
    }

    let d = 0;
    if (prevH) {
      for (let i = 0; i < 64; i++) {
        if (h[i] !== prevH[i]) d++;
      }
    }
    $('hwR').innerHTML =
      !prevH || prevH === h
        ? ''
        : n <= 1
          ? L(
              `1文字変えただけで、指紋がまるごと変わる <b>${d}/64</b>`,
              `Change 1 character and the whole fingerprint changes <b>${d}/64</b>`
            )
          : L(
              `${n}文字の変更で、指紋がまるごと変わる <b>${d}/64</b>`,
              `${n} characters changed, the whole fingerprint changes <b>${d}/64</b>`
            );

    if (anim && prevH !== h) buzz(20);
    if (prevH !== h) {
      prevT = t;
      prevH = h;
    }
  }

  inp.oninput = showIn;
  $('hwGo').onclick = () => run(true);
  $('hwP').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (inp.value === b.dataset.p) return;
    inp.value = b.dataset.p;
    showIn();
    buzz(8);
  };
  prevT = null;
  run(false);
}

function initChain() {
  const PR = [
    ['アリス', 'ボブ'],
    ['ボブ', 'キャロル'],
    ['キャロル', 'デイブ'],
    ['デイブ', 'アリス'],
  ];
  const A0 = [2, 1, 1, 3];
  const AC = [9, 99];
  let amt = [...A0];
  const txt = (i) =>
    L(
      `${PR[i][0]}→${PR[i][1]} ${amt[i]}コイン`,
      `${nm(PR[i][0])}→${nm(PR[i][1])} ${amt[i]} coin${amt[i] > 1 ? 's' : ''}`
    );
  const init = A0.map((a, i) => txt(i));
  let data = [...init];
  let prevs = [];
  let fixing = false;
  const Z = '0'.repeat(64);
  const fp = (h) => `<span class="fp" style="--c:hsl(${parseInt(h.slice(0, 4), 16) % 360} 70% 45%)">${h.slice(0, 6)}</span>`;

  async function hashes() {
    const hs = [];
    for (let i = 0; i < data.length; i++) hs.push(await sha(i + prevs[i] + data[i]));
    return hs;
  }

  async function seal() {
    prevs = [Z];
    for (let i = 0; i < data.length; i++) {
      const h = await sha(i + prevs[i] + data[i]);
      prevs.push(h);
    }
    prevs.length = data.length;
  }

  let good = [];
  let repaired = false;
  let cgen = 0;

  async function chain(build) {
    const el = $('chain');
    const hs = await hashes();
    if (build) {
      el.innerHTML = data
        .map(
          (d, i) =>
            `${i ? `<div class="link" id="l${i}"><span>↓</span><small>指紋を引きつぐ</small></div>` : ''}<div class="blk" id="b${i}"><div class="bh"><b>${L('ページ', 'Page')} #${i}</b><span class="st"></span></div><div class="bpv"><small>${L('前のページの指紋', 'Previous fingerprint')}</small><span class="pv"></span></div><div class="bfl"><span class="bc"></span><span class="bmx" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="3"/><path d="M20 17C18 9 22 4 27 6M23 20c8-2 13 2 11 7M20 23c2 8-2 13-7 11M17 20C9 22 4 18 6 13"/></svg></span><span class="hh"></span></div><button type="button" class="ghost bed" data-i="${i}">✎ ${L('こっそり書きかえる', 'Secretly edit')}</button></div>`
        )
        .join('');

      el.querySelectorAll('.bed').forEach((n) => {
        n.onclick = () => {
          const i = +n.dataset.i;
          repaired = false;
          const k = AC.indexOf(amt[i]);
          amt[i] = k < 0 ? AC[0] : k < AC.length - 1 ? AC[k + 1] : A0[i];
          data[i] = txt(i);
          const b = $('b' + i);
          const m = b.querySelector('.bmx');
          const c = b.querySelector('.bc');
          c.textContent = data[i];
          c.classList.remove('chg');
          void c.offsetWidth;
          c.classList.add('chg');
          m.classList.remove('go');
          void m.offsetWidth;
          m.classList.add('go');
          buzz([6, 30, 6, 30, 6]);
          const g = ++cgen;
          setTimeout(async () => {
            if (g !== cgen) return;
            await chain();
            if (g !== cgen) return;
            burst(b.querySelector('.hh'), 8);
            buzz(40);
          }, rmNow() ? 0 : 520);
        };
      });
    }

    data.forEach((d, i) => ($('b' + i).querySelector('.bc').textContent = d));
    let broken = -1;
    hs.forEach((h, i) => {
      if (broken < 0 && h !== good[i]) broken = i;
    });

    hs.forEach((h, i) => {
      const b = $('b' + i);
      const was = b.className;
      const st = broken < 0 || i < broken ? '' : i === broken ? 'edit' : 'bad';
      b.className = 'blk' + (st ? ' ' + st : '');
      if (st && was !== b.className) {
        b.style.animationDelay = (i - broken) * 0.15 + 's';
        b.classList.add('shake');
      }
      b.querySelector('.pv').innerHTML = i ? fp(prevs[i]) : '<span class="fp z">なし</span>';
      b.querySelector('.hh').innerHTML = fp(h);
      b.querySelector('.st').textContent =
        st === 'edit' ? '✏️ 書きかえた' : st === 'bad' ? '❌ ハンコが合わない' : '✅ OK';
      if (i) {
        const l = $('l' + i);
        const isBad = broken >= 0 && i > broken;
        l.className = 'link' + (isBad ? ' bad' : '');
        l.querySelector('span').textContent = isBad ? '≠' : '↓';
        l.querySelector('small').textContent = isBad
          ? i === broken + 1
            ? '前の指紋と一致しない!'
            : 'その先も信用できない'
          : '指紋を引きつぐ';
      }
    });

    const li = [...$('cSteps').children];
    const step = fixing ? 2 : broken < 0 ? (repaired ? 3 : 0) : 1;
    li.forEach((x, j) => (x.className = j < step ? 'done' : j === step ? 'on' : ''));
    $('cFix').hidden = broken < 0;
  }

  $('cFix').onclick = async () => {
    if (!HAS_SUBTLE) return;
    const g = ++cgen;
    fixing = true;
    $('cFix').disabled = true;
    const beds = () => document.querySelectorAll('#chain .bed');
    beds().forEach((b) => (b.disabled = true));
    $('cReset').disabled = true;
    try {
      const hs = await hashes();
      if (g !== cgen) return;
      const from = hs.findIndex((h, i) => h !== good[i]);
      for (let i = from; i < data.length; i++) {
        $('b' + i).querySelector('.st').textContent = '⛏ 計算中…';
        await new Promise((r) => setTimeout(r, 500));
        if (g !== cgen) return;
        const pv = i ? await sha(i - 1 + prevs[i - 1] + data[i - 1]) : Z;
        if (g !== cgen) return;
        prevs[i] = pv;
        const gd = await sha(i + prevs[i] + data[i]);
        if (g !== cgen) return;
        good[i] = gd;
        await chain();
      }
      if (g !== cgen) return;
      fixing = false;
      repaired = true;
      $('cFix').disabled = false;
      await chain();
      $('cTake').innerHTML =
        '💡 直せました。でも本物のビットコインでは、1ページごとに大量のマイニングが必要です。そのうえ世界中が先へ先へと書き足しているので、追いついて全部やり直すのは現実的ではありません。';
    } finally {
      if (g === cgen) {
        fixing = false;
        $('cFix').disabled = false;
        beds().forEach((b) => (b.disabled = false));
        $('cReset').disabled = false;
      }
    }
  };

  $('cReset').onclick = async () => {
    if (!HAS_SUBTLE) return;
    const g = ++cgen;
    fixing = false;
    $('cFix').disabled = false;
    repaired = false;
    amt = [...A0];
    data = [...init];
    await seal();
    const gh = await hashes();
    if (g !== cgen) return;
    good = gh;
    $('cTake').innerHTML =
      '💡 1か所変えると、その先のハッシュが全部ずれる。実際のビットコインでは、マイニングの計算もやり直さなければならないため、過去の記録の書きかえは非常に難しくなります。';
    chain(true);
  };

  (async () => {
    if (!HAS_SUBTLE) {
      subtleNote($('cTake'));
      return;
    }
    await seal();
    good = await hashes();
    chain(true);
  })();
}

function initMining() {
  const fmtT = (s) =>
    EN
      ? s < 60
        ? s.toFixed(1) + ' s'
        : s < 3600
          ? Math.floor(s / 60) + ' min ' + Math.floor(s % 60) + ' s'
          : (s / 3600).toFixed(1) + ' h'
      : s < 60
        ? s.toFixed(1) + '秒'
        : s < 3600
          ? Math.floor(s / 60) + '分' + Math.floor(s % 60) + '秒'
          : (s / 3600).toFixed(1) + '時間';

  let mining = false;
  let stopReq = false;
  let rate = 1e5;

  function dUp() {
    const n = +$('diff').value;
    const e = 16 ** n;
    $('dV').textContent = n;
    $('mExp').textContent = e.toLocaleString(LOC);
    const w = $('mWarn');
    w.textContent =
      n < 5
        ? ''
        : L(
            `⏳ この採掘難易度だと、この端末では平均${fmtT(e / rate)}くらいかかりそうです。途中でストップもできます。`,
            `⏳ At this difficulty, this device needs about ${fmtT(e / rate)} on average. You can stop anytime.`
          );
    if (n >= 5) w.classList.add('hold');
  }

  $('diff').oninput = dUp;
  dUp();

  $('mStop').onclick = () => (stopReq = true);
  onLeave(() => {
    if (mining) stopReq = true;
    if (+$('diff').value < 5) $('mWarn').classList.remove('hold');
  });

  $('mGo').onclick = async () => {
    if (mining) return;
    if (!HAS_SUBTLE) {
      subtleNote($('mHash'));
      return;
    }
    mining = true;
    stopReq = false;
    $('mGo').hidden = true;
    $('mStop').hidden = false;
    $('diff').disabled = true;
    $('mHash').className = 'hash';
    const n = +$('diff').value;
    const z = '0'.repeat(n);
    let nonce = 0;
    let h;
    let found = false;
    const t0 = performance.now();

    const ui = () => {
      const s = (performance.now() - t0) / 1000;
      $('mNonce').textContent = nonce;
      $('mTry').textContent = (nonce + 1).toLocaleString(LOC);
      $('mTime').textContent = fmtT(s);
      if (s > 0.3) {
        rate = nonce / s;
        $('mRate').textContent = Math.round(rate).toLocaleString(LOC);
      }
    };

    while (!stopReq) {
      const tb = performance.now();
      while (performance.now() - tb < 12) {
        h = await sha('ブロック#5 アリス→ボブ' + nonce);
        if (h.startsWith(z)) {
          found = true;
          break;
        }
        nonce++;
      }
      if (found) break;
      ui();
      $('mHash').textContent = h;
      await new Promise((r) => setTimeout(r));
    }

    ui();
    if (found) {
      const s = (performance.now() - t0) / 1000;
      if (s <= 0.3) $('mRate').textContent = s > 0.01 ? Math.round((nonce + 1) / s).toLocaleString(LOC) : '一瞬';
      $('mHash').innerHTML = '<i>' + z + '</i>' + h.slice(n) + '<br>' + L('見つけた!', 'Found it!');
      $('mHash').className = 'hash found burst';
      confetti();
    } else {
      $('mHash').textContent = L(
        'ストップしました(' + nonce.toLocaleString(LOC) + '回ためして、まだ当たりなし)',
        'Stopped (' + nonce.toLocaleString(LOC) + ' tries, no winner yet)'
      );
    }

    mining = false;
    $('mGo').hidden = false;
    $('mStop').hidden = true;
    $('diff').disabled = false;
    dUp();
  };
}

function initDifficultyAdj() {
  const box = $('aAdj');
  if (!box) return;
  const myth = $('dMyth');
  const sec = box.closest('section');

  let pow = 1;
  let diff = 1;
  let n = 0;
  let acc = 0;
  let per = 0;
  let ff = false;
  const H0 = 919296;

  const fmt = (x) => {
    const v = Math.round(x * 100) / 100;
    return Number.isInteger(v) ? String(v) : String(v).replace(/0+$/, '').replace(/\.$/, '');
  };
  const iv = () => (10 * diff) / pow;

  box.innerHTML = `<div class="seg" id="djPow" role="group" aria-label="${L('計算力', 'Hash power')}">${[
    [0.5, L('半分', 'Half')],
    [1, L('今と同じ', 'Same as now')],
    [2, L('2倍', '2×')],
    [4, L('4倍', '4×')],
  ]
    .map(([m, t]) => `<button type="button" data-m="${m}" class="${m === 1 ? 'on' : ''}" aria-pressed="${m === 1}">${t}</button>`)
    .join('')}</div><div class="aStats"><div><small>${L('ブロック間隔', 'Block interval')}</small><b id="djInt"></b></div><div><small>${L('採掘難易度', 'Mining difficulty')}</small><b id="djDiff"></b></div></div><div class="aRow" id="djRow" aria-hidden="true"></div><p class="aCnt" id="djCnt"></p><p class="aCnt" id="djAdj"></p><button type="button" id="djGo"></button><p class="aMsg" id="djMsg" role="status"></p>`;

  const msg = (t) => {
    $('djMsg').textContent = t;
  };
  const cnt = () => {
    $('djCnt').textContent = L(`ブロック番号: ${(H0 + n).toLocaleString(LOC)}`, `Block height: ${(H0 + n).toLocaleString(LOC)}`);
    $('djAdj').textContent = L(
      `難易度調整は 2016ブロックごと（約2週間）。あと ${2016 - per} ブロックで調整です。`,
      `Difficulty adjusts every 2016 blocks (about two weeks) — ${2016 - per} blocks to go.`
    );
  };

  function paint() {
    $('djInt').textContent = L(`約${fmt(iv())}分`, `about ${fmt(iv())} min`);
    $('djDiff').textContent = '×' + fmt(diff);
    cnt();
    const go = $('djGo');
    go.disabled = pow === diff;
    go.textContent = L('難易度調整まで早送り', 'Fast-forward to the difficulty adjustment');
  }

  box.querySelector('#djPow').onclick = (e) => {
    if (ff) return;
    const b = e.target.closest('button');
    if (!b) return;
    pow = +b.dataset.m;
    box.querySelectorAll('#djPow button').forEach((x) => {
      const on = x === b;
      x.classList.toggle('on', on);
      x.setAttribute('aria-pressed', String(on));
    });
    msg(
      pow === diff
        ? L('計算力と採掘難易度がつり合っています。間隔は約10分です。', 'Hash power and difficulty are balanced — blocks come about every 10 minutes.')
        : L(
            `計算力が変わりました。難易度調整までは、間隔が約${fmt(iv())}分になります。`,
            `Hash power changed. Until the adjustment, blocks come about every ${fmt(iv())} minutes.`
          )
    );
    paint();
  };

  box.querySelector('#djGo').onclick = () => {
    if (ff || pow === diff) return;
    const left = 2016 - per;
    const doneMsg = () =>
      msg(
        L(
          `難易度調整! 採掘難易度が ×${fmt(diff)} になりました。間隔は約10分にもどりました。`,
          `Difficulty adjustment! Mining difficulty is now ×${fmt(diff)}, and blocks are back to about every 10 minutes.`
        )
      );
    if (rmNow()) {
      n += left;
      per = 0;
      diff = pow;
      doneMsg();
      paint();
      return;
    }
    ff = true;
    const go = $('djGo');
    go.disabled = true;
    msg(L('難易度調整まで早送り中…', 'Fast-forwarding to the difficulty adjustment…'));
    const t0 = performance.now();
    let done = 0;
    const stepFn = (now) => {
      const p = Math.min(1, (now - t0) / 1200);
      const e = 1 - Math.pow(1 - p, 2);
      const adv = Math.round(left * e);
      const d = adv - done;
      if (d > 0) {
        done = adv;
        n += d;
        per += d;
        const row = $('djRow');
        for (let k = 0; k < Math.min(d, 3); k++) {
          if (row.children.length >= 28) row.innerHTML = '';
          row.appendChild(document.createElement('i'));
        }
        cnt();
      }
      if (p < 1) {
        requestAnimationFrame(stepFn);
        return;
      }
      per = 0;
      diff = pow;
      ff = false;
      doneMsg();
      paint();
    };
    requestAnimationFrame(stepFn);
  };

  setInterval(() => {
    if (!myth.open || !sec.classList.contains('on') || ff) return;
    acc += 100 / (iv() * 55);
    while (acc >= 1) {
      acc--;
      n++;
      per++;
      const row = $('djRow');
      if (row.children.length >= 28) row.innerHTML = '';
      const i = document.createElement('i');
      row.appendChild(i);
      cnt();
    }
    if (per >= 2016) {
      per -= 2016;
      cnt();
      if (diff !== pow) {
        diff = pow;
        msg(
          L(
            `難易度調整! 採掘難易度が ×${fmt(diff)} になりました。間隔は約10分にもどりました。`,
            `Difficulty adjustment! Mining difficulty is now ×${fmt(diff)}, and blocks are back to about every 10 minutes.`
          )
        );
      }
      paint();
    }
  }, 100);

  msg(
    L(
      '計算力を変えてみてください。調整が入ると、間隔は約10分にもどります。',
      'Try changing the mining power. After the adjustment, blocks are back to about every 10 minutes.'
    )
  );
  paint();
}

function initBlockSpread() {
  const net = $('spNet');
  if (!net) return;

  const ids = ['spN0', 'spN1', 'spN2', 'spN3', 'spN4', 'spN5'];
  document.querySelectorAll('#spNet .ndw').forEach((e) => {
    e.outerHTML = ND(e.dataset.k || '');
  });

  let gen = 0;
  let busy = false;
  let bad = false;
  let waitTimers = [];

  const wait = (ms) =>
    new Promise((r) => {
      waitTimers.push({ t: setTimeout(r, rmNow() ? 0 : ms), r });
    });
  const clrWait = () => {
    waitTimers.forEach((e) => {
      clearTimeout(e.t);
      e.r();
    });
    waitTimers = [];
  };

  const node = (i) => $(ids[i]);
  const st = (t) => ($('spSt').textContent = t);
  const lab = () => {
    ['spOk', 'spBad'].forEach((id) => {
      const b = $(id);
      if (b) b.disabled = busy;
    });
  };
  const cubs = (n, cls) =>
    [0, 1, 2, 3].map((i) => `<i class="spb cub${i < 3 ? ' old' : i < n ? ' ' + (cls || 'new') : ''}"></i>`).join('');
  const chain = (el, n, cls) => {
    el.innerHTML = cubs(n, cls);
  };
  const clearCk = () =>
    ids.forEach((id) =>
      $(id)
        .querySelectorAll('.spck [data-k]')
        .forEach((x) => {
          x.className = '';
          x.removeAttribute('data-ok');
        })
    );
  const mpReset = () => {
    const mp = $('spMp');
    if (!mp) return;
    mp.classList.remove('used');
    mp.querySelectorAll('.spmp-tx').forEach((x) => x.classList.remove('gone'));
  };
  const mpTake = () => {
    const mp = $('spMp');
    if (!mp) return;
    mp.classList.add('used');
    const t = mp.querySelector('.spmp-tx');
    if (t) t.classList.add('gone');
  };

  const center = (el) => {
    const r = net.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    return { x: b.left + b.width / 2 - r.left, y: b.top + b.height / 2 - r.top };
  };

  const slot = (el, end) => {
    const ch = el.querySelector('.spch');
    const cubes = ch ? [...ch.querySelectorAll('.cub')] : [];
    const t =
      (end
        ? cubes[cubes.length - 1]
        : cubes.findLast?.((c) => c.classList.contains('new') || c.classList.contains('bad')) ||
          cubes[cubes.length - 1]) ||
      ch ||
      el;
    return center(t);
  };

  const layout = () => {
    const r = net.getBoundingClientRect();
    if (!r.width) return;
    net.querySelectorAll('.spln line[data-e]').forEach((ln) => {
      const [a, b] = ln.dataset.e.split('-').map(Number);
      const A = center(node(a));
      const B = center(node(b));
      ln.setAttribute('x1', ((A.x / r.width) * 100).toFixed(2));
      ln.setAttribute('y1', ((A.y / r.height) * 100).toFixed(2));
      ln.setAttribute('x2', ((B.x / r.width) * 100).toFixed(2));
      ln.setAttribute('y2', ((B.y / r.height) * 100).toFixed(2));
    });
  };
  addEventListener('resize', layout);

  const reset = () => {
    clrWait();
    busy = false;
    net.dataset.phase = 'idle';
    $('spKt').hidden = true;
    $('spTake').hidden = true;
    clearCk();
    mpReset();
    ids.forEach((id) => {
      const e = $(id);
      e.className = 'spn' + (e.classList.contains('miner') || id === 'spN0' ? ' miner' : '');
      chain(e.querySelector('.spch'), 3);
    });
    net.querySelectorAll('.spln line').forEach((l) => l.classList.remove('on', 'ng'));
    st(L('どちらかを押して、広がりかたを見てみよう', 'Press either button to see how it spreads'));
    lab();
    layout();
  };

  const mark = (e, k, ok) => {
    const i = e.querySelector('.spck [data-k="' + k + '"]');
    i.className = ok ? 'ok' : 'ng';
    i.dataset.ok = ok ? '1' : '0';
  };

  const hop = async (a, b, g) => {
    layout();
    const kt = $('spKt');
    const src = node(a);
    const dst = node(b);
    const A = slot(src, false);
    const T = slot(dst, true);
    const ln = net.querySelector('.spln line[data-e="' + a + '-' + b + '"]');
    if (ln) ln.classList.add(bad ? 'ng' : 'on');
    const r = net.getBoundingClientRect();
    const db = dst.getBoundingClientRect();
    const fromLeft = A.x < T.x;
    const pad = 10;
    const approach = { x: fromLeft ? db.left - r.left - pad : db.right - r.left + pad, y: T.y };
    kt.className = 'spkt cub flash ' + (bad ? 'bad' : 'new');
    kt.style.transitionDuration = '0s';
    kt.style.left = A.x + 'px';
    kt.style.top = A.y + 'px';
    kt.hidden = false;
    void kt.offsetWidth;
    kt.classList.remove('flash');
    if (rmNow()) {
      kt.style.left = T.x + 'px';
      kt.style.top = T.y + 'px';
      return g === gen;
    }
    kt.style.transitionDuration = '380ms';
    kt.style.left = approach.x + 'px';
    kt.style.top = approach.y + 'px';
    await wait(380);
    if (g !== gen) return false;
    kt.style.transitionDuration = '140ms';
    kt.style.left = T.x + 'px';
    kt.style.top = T.y + 'px';
    await wait(140);
    return g === gen;
  };

  const check = async (i, okTx, g) => {
    const e = node(i);
    e.classList.add('on');
    e.querySelectorAll('.spck [data-k]').forEach((x) => {
      x.className = '';
      x.removeAttribute('data-ok');
    });
    st(L('チェック中…', 'Checking…'));
    if (rmNow()) {
      mark(e, 'pow', true);
      mark(e, 'prev', true);
      mark(e, 'tx', okTx);
      e.classList.remove('on');
      return g === gen;
    }
    await wait(220);
    if (g !== gen) return false;
    mark(e, 'pow', true);
    await wait(200);
    if (g !== gen) return false;
    mark(e, 'prev', true);
    await wait(200);
    if (g !== gen) return false;
    mark(e, 'tx', okTx);
    await wait(240);
    e.classList.remove('on');
    return g === gen;
  };

  const append = (i, kind) => {
    const e = node(i);
    chain(e.querySelector('.spch'), 4, kind === 'bad' ? 'bad' : 'new');
    e.classList.add(kind === 'bad' ? 'ng' : 'ok');
    e.classList.remove('pop');
    void e.offsetWidth;
    e.classList.add('pop');
  };

  const run = async () => {
    if (busy) return;
    const g = ++gen;
    busy = true;
    lab();
    clearCk();
    mpReset();
    ids.forEach((id) => {
      const e = $(id);
      e.className = 'spn' + (id === 'spN0' ? ' miner' : '');
      chain(e.querySelector('.spch'), 3);
    });
    net.querySelectorAll('.spln line').forEach((l) => l.classList.remove('on', 'ng'));
    $('spKt').hidden = true;
    $('spTake').hidden = true;
    layout();
    net.dataset.phase = bad ? 'reject-wait' : 'hop';

    if (!bad) {
      st(L('マイナーがブロックを見つけた', 'The miner found a block'));
      if (!(await check(0, true, g))) return;
      if (g !== gen) return;
      append(0, 'new');
      mpTake();
      st(L('自分のチェーンに追加。となりへ送る', 'Added to its own chain. Relaying to neighbors'));
      await wait(rmNow() ? 0 : 320);
    } else {
      st(L('不正なブロックを送ります', 'Sending a bad block'));
      await wait(rmNow() ? 0 : 280);
    }
    if (g !== gen) return;
    if (!(await hop(0, 1, g))) return;
    net.dataset.phase = bad ? 'reject' : 'hop';
    if (!(await check(1, !bad, g))) return;
    if (bad) {
      node(1).classList.add('ng', 'pop');
      st(L('不正な取引を発見。拒否。となりには送らない', 'Invalid transaction found. Rejected. Not relayed'));
      net.dataset.phase = 'reject';
      $('spKt').hidden = true;
      busy = false;
      lab();
      $('spTake').hidden = false;
      return;
    }

    append(1, 'new');
    st(L('となりのノードへ、順番に広がる', 'It hops on to neighboring nodes'));
    await wait(rmNow() ? 0 : 200);
    if (g !== gen) return;
    if (!(await hop(0, 2, g))) return;
    if (!(await check(2, true, g))) return;
    append(2, 'new');
    await wait(rmNow() ? 0 : 160);
    if (g !== gen) return;
    if (!(await hop(1, 3, g))) return;
    if (!(await check(3, true, g))) return;
    append(3, 'new');
    await wait(rmNow() ? 0 : 160);
    if (g !== gen) return;
    if (!(await hop(1, 4, g))) return;
    if (!(await check(4, true, g))) return;
    append(4, 'new');
    await wait(rmNow() ? 0 : 160);
    if (g !== gen) return;
    if (!(await hop(2, 5, g))) return;
    if (!(await check(5, true, g))) return;
    append(5, 'new');
    $('spKt').hidden = true;
    st(L('みんなの台帳がそろいました', 'Everyone now has the same ledger'));
    net.dataset.phase = 'sync';
    net.querySelectorAll('.spln line').forEach((l) => l.classList.add('on'));
    $('spTake').hidden = false;
    busy = false;
    lab();
  };

  $('spOk').textContent = L('正しいブロックを送る', 'Send valid block');
  $('spBad').textContent = L('不正なブロックを送る', 'Send invalid block');
  const start = (isBad) => {
    if (busy) return;
    if (net.dataset.phase === 'sync' || net.dataset.phase === 'reject' || net.dataset.phase === 'hop') reset();
    bad = isBad;
    run();
  };
  $('spOk').onclick = () => start(false);
  $('spBad').onclick = () => start(true);
  onLeave(() => {
    gen++;
    clrWait();
    reset();
  });
  onEnter(() => {
    if (currentChapterName() === 'ブロックが届く') requestAnimationFrame(layout);
  });
  reset();
}

export function initStage2() {
  initHash();
  initChain();
  initMining();
  initDifficultyAdj();
  initBlockSpread();
}
