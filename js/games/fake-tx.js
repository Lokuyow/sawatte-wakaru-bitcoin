import { $, L, SITE_URL, confetti, nm } from '../core.js';
import { currentChapterName, gameBest, onEnter, onLeave, saveGames } from '../nav.js';

export function initFakeTxGame() {
  const N = ['アリス', 'ボブ', 'キャロル'];
  const E = { アリス: '👩', ボブ: '👨', キャロル: '👧' };
  const SL = { アリス: '🌸', ボブ: '⭐', キャロル: '🍀' };
  const FAKE = ['👾', '🐙', '🦝'];
  const PER = 4;
  const TOT = 12;

  const LV = [
    {
      i: '💰',
      t: L('残高チェック', 'Balance check'),
      r: L(
        '持っている以上のコインは送れません。財布の中身と金額をくらべよう!',
        'You can’t send more coins than you have. Compare the wallet with the amount!'
      ),
      s: 10,
    },
    {
      i: '🖋️',
      t: L('ハンコチェック', 'Seal check'),
      r: L(
        '取引には本人のハンコ(本物では「署名」)が必要。上の見本とちがうハンコはニセモノ!',
        'Every transaction needs the owner’s seal (a “signature” in real Bitcoin). A seal that doesn’t match the sample is fake!'
      ),
      s: 9,
    },
    {
      i: '🪙',
      t: L('二重払いチェック', 'Double-spend check'),
      r: L(
        'コインには番号があります。もう使ったコイン(✕印)をもう一度使うのはズル!',
        'Coins have numbers. Using a coin that was already spent (marked ✕) again is cheating!'
      ),
      s: 9,
    },
  ];

  const MO = [
    L('ランチ代', 'lunch'),
    L('本代', 'books'),
    L('おこづかい', 'allowance'),
    L('誕生日プレゼント', 'birthday gift'),
    L('割り勘', 'split bill'),
    L('ぜったい本物です', '100% real, trust me'),
    L('いそいで!!', 'hurry!!'),
    L('ジュース代', 'juice'),
  ];

  let W, S, lv, k, q, score, combo, best, ok, hist, t, tl, busy, started = false, nextT, P;
  const R = (a) => a[Math.floor(Math.random() * a.length)];
  const sh = (a) => a.sort(() => Math.random() - 0.5);
  const chip = (c, x) => `<i class="cn${x ? ' used' : ''}">${lv >= 2 ? c : ''}</i>`;

  function draw() {
    $('gBal').innerHTML = N.map(
      (n) =>
        `<div class="gw${q && q.f === n ? ' on' : ''}"><div class="gwh"><span>${E[n]}</span>${nm(n)}${
          started && lv >= 1 ? `<span class="hk mini" title="${L('ハンコ見本', 'seal sample')}">${SL[n]}</span>` : ''
        }<b>${W[n].length}</b></div><div class="cns">${W[n].map((c) => chip(c)).join('')}${
          started && lv >= 2 ? S[n].map((c) => chip(c, 1)).join('') : ''
        }</div></div>`
    ).join('');
  }

  function mk(bad) {
    const has = N.filter((n) => W[n].length);
    let pool = bad === 'dbl' ? N.filter((n) => S[n].length) : has;
    if (!pool.length) {
      bad = null;
      pool = has;
    }
    const f = R(pool);
    const to = R(N.filter((x) => x !== f));
    const b = W[f].length;
    const c = { f, to, seal: SL[f], memo: R(MO), bad };
    if (bad === 'bal') {
      c.a = b + 1 + Math.floor(Math.random() * 2);
      c.coins = [...W[f], ...Array.from({ length: c.a - b }, () => '?')];
      c.why = L(
        `${f}は${b}コインしか持っていないのに、${c.a}コイン送ろうとしています`,
        `${nm(f)} has only ${b} coins but tries to send ${c.a}`
      );
    } else if (bad === 'seal') {
      c.a = 1 + Math.floor(Math.random() * Math.min(b, 2));
      c.coins = W[f].slice(0, c.a);
      c.seal = R(Math.random() < 0.5 ? FAKE : N.filter((x) => x !== f).map((x) => SL[x]));
      c.why = L(
        `ハンコが${f}の見本(${SL[f]})とちがいます。ニセモノです`,
        `The seal doesn’t match ${nm(f)}’s sample (${SL[f]}). It’s a fake`
      );
    } else if (bad === 'dbl') {
      const u = R(S[f]);
      c.coins = W[f].length ? [W[f][0], u] : [u];
      c.a = c.coins.length;
      c.why = L(
        `コイン${u}は${f}がもう使ったコインです(二重払い)`,
        `Coin ${u} was already spent by ${nm(f)} (double spend)`
      );
    } else {
      c.a = 1 + Math.floor(Math.random() * Math.min(b, 3));
      c.coins = W[f].slice(0, c.a);
      c.why = L(
        '残高もハンコもコインもOK。台帳に記録しました',
        'Balance, seal and coins all check out. Recorded in the ledger'
      );
    }
    return c;
  }

  function plan() {
    const ng = [['bal', 'bal'], ['seal', 'seal', 'bal'], ['dbl', 'dbl', 'seal']][lv];
    P = sh([...ng, ...Array(PER - ng.length).fill(null)]);
    k = 0;
  }

  function intro() {
    clearInterval(t);
    const v = LV[lv];
    q = null;
    draw();
    $('gStage').innerHTML = `<div class="glv"><div class="glv-n">${L('レベル', 'Level')} ${lv + 1} / 3</div><div class="glv-i">${v.i}</div><h3>${v.t}</h3><p>${v.r}</p>${
      lv ? `<p class="glv-s">${L('前のレベルのルールも続きます。', 'Earlier rules still apply.')}</p>` : ''
    }<button id="gGo">${L('スタート ▶', 'Start ▶')}</button></div>`;
    $('gGo').onclick = () => {
      plan();
      next();
    };
    $('gGo').focus();
  }

  function swipe(el) {
    let x0 = null;
    el.onpointerdown = (e) => {
      x0 = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (x0 != null && !busy) {
        el.style.transform = `translateX(${(e.clientX - x0) * 0.6}px) rotate(${(e.clientX - x0) / 40}deg)`;
      }
    };
    el.onpointerup = el.onpointercancel = (e) => {
      if (x0 == null) return;
      const d = e.clientX - x0;
      x0 = null;
      el.style.transform = '';
      if (Math.abs(d) > 70) ans(d > 0);
    };
  }

  function ans(y) {
    if (busy || currentChapterName() !== 'ニセ取引') return;
    busy = true;
    clearInterval(t);
    const valid = !q.bad;
    const right = y === valid;
    if (right) {
      combo++;
      best = Math.max(best, combo);
      ok++;
      score += 100 + (combo - 1) * 20;
    } else {
      combo = 0;
    }
    hist[lv].push(right);
    if (valid) {
      const mv = W[q.f].splice(0, q.a);
      W[q.to].push(...mv);
      S[q.f].push(...mv);
    }
    const fx = $('gFx');
    fx.textContent = valid ? L('承認', 'OK') : L('却下', 'FAKE');
    fx.className = 'gfx on ' + (valid ? 'g' : 'r');
    $('gCard').classList.add(right ? 'pass' : 'shake', 'done');
    $('gYes').disabled = $('gNo').disabled = true;
    draw();
    const c = $('gCombo');
    if (c) {
      c.textContent = combo > 1 ? '🔥' + combo : '';
      if (combo > 1) c.classList.add('pop');
    }
    const m = $('gMsg');
    m.className = 'gmsg ' + (right ? 'g' : 'r');
    m.textContent =
      (y === null
        ? L('⏰ 時間切れ! ', '⏰ Time’s up! ')
        : right
          ? combo > 2
            ? L(`⭕ ${combo}連続! `, `⭕ ${combo} in a row! `)
            : L('⭕ せいかい! ', '⭕ Correct! ')
          : L('😵 おしい! ', '😵 Oops! ')) +
      q.why +
      L('。', '.');
    k++;
    nextT = setTimeout(next, right ? 1300 : 2400);
  }

  function next() {
    if (currentChapterName() !== 'ニセ取引') return;
    if (k >= PER) {
      lv++;
      return lv > 2 ? end() : intro();
    }
    q = mk(P[k]);
    busy = false;
    draw();
    const v = LV[lv];
    tl = v.s;
    const amt =
      lv >= 2
        ? `<div class="tx-c">${q.coins.map((c) => `<i class="cn big">${c}</i>`).join('')}</div>`
        : `<div class="tx-a"><span class="tc">🪙</span><span class="tq">× ${q.a}</span></div>`;
    $('gStage').innerHTML = `<div class="ghud"><span>${v.i} Lv${lv + 1}</span><span>${k + 1} / ${PER}</span><span id="gCombo" class="gcombo">${
      combo > 1 ? '🔥' + combo : ''
    }</span><span class="gpt">${score}<small>pt</small></span></div><div class="timer"><div id="gT"></div></div>
<div class="tx2" id="gCard"><div class="tx-who">${E[q.f]} ${nm(q.f)} <span class="arr">→</span> ${E[q.to]} ${nm(
      q.to
    )}</div>${amt}<div class="tx-memo"><span class="tmi">📝</span><span>${q.memo}</span></div>${
      lv >= 1 ? `<div class="tx-seal">${L('ハンコ', 'Seal')} <span class="hk">${q.seal}</span></div>` : ''
    }<div id="gFx" class="gfx"></div></div>
<div class="gbtn"><button id="gNo" class="no"><span class="wic" aria-hidden="true">❌</span>${L('ニセモノ', 'Fake')}</button><button id="gYes" class="yes"><span class="wic" aria-hidden="true">⭕</span>${L('OK', 'OK')}</button></div><div id="gMsg" class="gmsg"><span class="mut">${L('← → キーやスワイプでも答えられます', 'You can also use ← → keys or swipe')}</span></div>`;
    $('gYes').onclick = () => ans(true);
    $('gNo').onclick = () => ans(false);
    swipe($('gCard'));
    t = setInterval(() => {
      tl -= 0.1;
      const g = $('gT');
      if (g) g.style.width = Math.max(0, (tl / v.s) * 100) + '%';
      if (tl <= 0) ans(null);
    }, 100);
  }

  function end() {
    started = false;
    q = null;
    draw();
    $('gStage').innerHTML = '';
    const e = $('gEnd');
    e.hidden = false;
    const rank =
      ok >= 11
        ? L('🏆 伝説のノード', '🏆 Legendary node')
        : ok >= 9
          ? L('🛡️ 頼れるノード', '🛡️ Reliable node')
          : ok >= 6
            ? L('🔰 見習いノード', '🔰 Apprentice node')
            : L('🙈 だまされがちノード', '🙈 Easily-fooled node');
    if (!gameBest['ニセ取引'] || score >= gameBest['ニセ取引'].score) {
      gameBest['ニセ取引'] = { score, ok, combo: best };
      saveGames();
    }
    if (ok >= 9) confetti();
    e.innerHTML = `<div class="gscore">${score}<small> pt</small></div><p class="c"><b>${rank}</b></p><div class="gsum"><div><b>${ok}</b><small>/ ${TOT}</small><span>${L('正解', 'correct')}</span></div><div><b>🔥${best}</b><span>${L('最大コンボ', 'best combo')}</span></div></div>
<div class="glvs">${LV.map((v, j) => `<div><span>${v.i} ${v.t}</span><span>${hist[j].map((x) => (x ? '⭕' : '❌')).join('')}</span></div>`).join('')}</div>
<div class="note"><b>${L('このゲームでわかったこと', 'What this game shows')}</b><br>${L('ビットコインでは、世界中のノードがあなたと同じように「残高は足りる?」「署名は本人のもの?」「同じコインを2回使っていない?」を1件ずつチェックしています。ひとつでもおかしな取引は、誰が送ってきてもブロックに入れてもらえません。', 'In Bitcoin, nodes around the world check every transaction just like you did: “Is the balance enough?” “Is the signature the owner’s?” “Is the same coin being spent twice?” A bad transaction never gets into a block, no matter who sends it.')}</div>
<div class="share"><a class="btn x" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(
      L(
        `「ニセ取引を見破れ!」で ${score}点(${ok}/${TOT}問正解)、${rank}でした ₿ #さわってわかるビットコイン`,
        `I scored ${score} pts (${ok}/${TOT}) in “Spot the fake transactions!” — ${rank} ₿`
      ) +
        '\n' +
        SITE_URL +
        '#quiz'
    )}">${L('𝕏 でスコアをシェア', 'Share score on 𝕏')}</a><button id="gAgain" class="ghost">${L('もう一回あそぶ', 'Play again')}</button></div>`;
    $('gAgain').onclick = start;
  }

  function start() {
    W = { アリス: [1, 2, 3, 4, 5], ボブ: [6, 7, 8], キャロル: [9, 10] };
    S = { アリス: [], ボブ: [], キャロル: [] };
    lv = 0;
    score = 0;
    combo = 0;
    best = 0;
    ok = 0;
    hist = [[], [], []];
    started = true;
    $('gEnd').hidden = true;
    intro();
  }

  document.addEventListener('keydown', (e) => {
    if (currentChapterName() !== 'ニセ取引' || $('app').hidden || !$('gYes') || busy || e.target.matches('input,textarea')) {
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      ans(true);
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      ans(false);
    }
  });

  W = { アリス: [1, 2, 3, 4, 5], ボブ: [6, 7, 8], キャロル: [9, 10] };
  S = { アリス: [], ボブ: [], キャロル: [] };
  lv = 0;
  draw();
  $('gStart').onclick = start;

  onLeave(() => {
    clearInterval(t);
    clearTimeout(nextT);
  });

  onEnter(() => {
    if (currentChapterName() !== 'ニセ取引' || !started || !q) return;
    if (busy) {
      clearTimeout(nextT);
      nextT = setTimeout(next, 400);
      return;
    }
    clearInterval(t);
    const lim = LV[lv].s;
    t = setInterval(() => {
      tl -= 0.1;
      const g = $('gT');
      if (g) g.style.width = Math.max(0, (tl / lim) * 100) + '%';
      if (tl <= 0) ans(null);
    }, 100);
  });
}
