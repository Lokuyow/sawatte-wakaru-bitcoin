import { $, EN, HAS_SUBTLE, L, LOC, ND, enc, hex, keepClear, nm, rmNow, subtleNote } from '../core.js';
import { burst, buzz } from '../feedback.js';
import { currentChapterName, onEnter, onLeave } from '../nav.js';

function initSignatures() {
  let kp;
  let kp2;
  const alg = { name: 'ECDSA', namedCurve: 'P-256' };
  const sa = { name: 'ECDSA', hash: 'SHA-256' };

  const R = $('sg');
  if (!R) return;

  const I = {
    u: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',
    k: '<svg viewBox="0 0 24 24"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 20 3m-4 4 3 3m-6-0 2 2"/></svg>',
    n: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8m-4-4v4"/></svg>',
  };

  R.innerHTML = `<ol class="sgS"><li>${L('書く', 'Write')}</li><li>${L('署名', 'Sign')}</li><li>${L('確認', 'Check')}</li></ol>
<div class="sgSt"><div class="sgWho"><span class="sgAv">${I.u}</span><b>${L('アリス', 'Alice')}</b><span class="sgKey">${I.k}${L('秘密鍵', 'Private key')}</span></div>
<div class="sgSlip"><small>${L('取引', 'Transaction')}</small><div class="sgTx">${L('アリス', 'Alice')} → ${L('ボブ', 'Bob')} <b class="sgAmt">1 BTC</b></div><span class="sgSeal"></span></div>
<div class="sgNet"><div class="sgNs">${[0, 1, 2, 3].map(() => `<span class="sgN">${I.n}<i></i></span>`).join('')}</div><small>${L('みんな', 'Everyone')} · ${I.k}${L('公開鍵でチェック', 'check with public key')}</small></div></div>
<div class="sgSig"></div><div id="sRes" class="res" aria-live="polite"></div>
<button id="sgGo"></button><div class="sgX" hidden><button class="ghost" id="sgEd"></button><button class="ghost" id="sgFk">${L('ニセ者が署名', 'An impostor signs')}</button><button class="ghost" id="sgRe">${L('最初から', 'Start over')}</button></div>`;

  const q = (c) => R.querySelector(c);
  const S = [...R.querySelectorAll('.sgS li')];
  const N = [...R.querySelectorAll('.sgN')];
  const go = q('#sgGo');
  const X = q('.sgX');
  const slip = q('.sgSlip');
  const seal = q('.sgSeal');
  const amt = q('.sgAmt');
  const res = q('#sRes');
  const sg = q('.sgSig');
  const key = q('.sgKey');

  let st = 0;
  let sig = null;
  let signedMsg = '';
  let amount = 1;
  let fake = false;
  let busy = false;
  let sgG = 0;

  const msg = () => `Alice->Bob ${amount} BTC`;
  const wait = (ms) => new Promise((r) => setTimeout(r, rmNow() ? 0 : ms));
  onLeave(() => {
    sgG++;
    busy = false;
  });

  const step = (i) =>
    S.forEach((l, j) => {
      l.className = j < i ? 'dn' : j === i ? 'on' : '';
    });

  const lab = () => {
    go.innerHTML =
      [
        I.u.replace('<svg', '<svg class="ic"') + L('取引を書く', 'Write a transaction'),
        I.k.replace('<svg', '<svg class="ic"') + L('秘密鍵で署名', 'Sign with the private key'),
        I.n.replace('<svg', '<svg class="ic"') + L('みんなで確認', 'Everyone checks'),
      ][st] || '';
    go.hidden = st > 2;
    q('#sgEd').textContent =
      amount === 1
        ? L('金額を 100 BTC に書きかえる', 'Change the amount to 100 BTC')
        : L('金額を 1 BTC に戻す', 'Change it back to 1 BTC');
  };

  const hold = (on) => res.classList.toggle('hold', !!on);

  const reset = () => {
    sgG++;
    busy = false;
    st = 0;
    sig = null;
    amount = 1;
    fake = false;
    amt.textContent = '1 BTC';
    amt.classList.remove('ed');
    slip.className = 'sgSlip';
    seal.className = 'sgSeal';
    seal.innerHTML = '';
    sg.textContent = '';
    res.textContent = '';
    hold(false);
    key.classList.remove('use');
    N.forEach((n) => (n.className = 'sgN'));
    X.hidden = true;
    step(0);
    lab();
  };

  const sign = async (fk) => {
    if (!kp) kp = await crypto.subtle.generateKey(alg, false, ['sign', 'verify']);
    if (fk && !kp2) kp2 = await crypto.subtle.generateKey(alg, false, ['sign', 'verify']);
    fake = fk;
    key.classList.toggle('use', !fk);
    await wait(380);
    signedMsg = msg();
    sig = await crypto.subtle.sign(sa, (fk ? kp2 : kp).privateKey, enc.encode(signedMsg));
    seal.className = 'sgSeal on' + (fk ? ' fk' : '');
    seal.innerHTML = fk ? '?' : L('ア', 'A');
    key.classList.remove('use');
    sg.textContent = L('署名: ', 'Signature: ') + hex(sig).slice(0, 32) + '…';
    buzz(15);
    burst(seal, fk ? 4 : 10);
  };

  const check = async () => {
    const g = ++sgG;
    hold(true);
    go.hidden = true;
    N.forEach((n) => (n.className = 'sgN'));
    res.innerHTML = `<span class="sMsg sWait"><i class="sIc">${I.n.replace('<svg', '<svg class="ic"')}</i><span class="sTx">${L('みんなで確認中…', 'Everyone is checking…')}</span></span>`;
    const ok = await crypto.subtle.verify(sa, kp.publicKey, sig, enc.encode(msg()));
    if (g !== sgG) return;
    if (rmNow()) {
      N.forEach((n) => (n.className = 'sgN ' + (ok ? 'ok' : 'ng')));
    } else {
      for (const n of N) {
        n.classList.add('chk');
        await wait(170);
        if (g !== sgG) return;
        n.className = 'sgN ' + (ok ? 'ok' : 'ng');
      }
      await wait(160);
    }
    if (g !== sgG) return;
    slip.classList.toggle('ok', ok);
    slip.classList.toggle('ng', !ok);

    const tx = ok
      ? L('アリス本人の署名。支払いOK', 'Alice’s own signature. Payment accepted')
      : fake
        ? L('アリスの秘密鍵の署名ではありません', 'Not signed with Alice’s private key')
        : L('中身が変わったので、署名が合いません', 'The content changed, so the signature no longer fits');

    let txBr = tx;
    for (const k of EN ? ['changed, so', 'signature.', 'signed with'] : ['ので、', '秘密鍵の']) {
      const i = tx.indexOf(k);
      if (i >= 0) {
        txBr = tx.slice(0, i + k.length) + '<br class="sBr">' + tx.slice(i + k.length).trim();
        break;
      }
    }
    res.innerHTML = `<span class="sMsg" style="color:var(--${ok ? 'ok' : 'ng'})"><i class="sIc">${ok ? '✓' : '✕'}</i><span class="sTx">${txBr}</span></span>`;
    buzz(ok ? [12, 40, 12] : 60);
    if (ok) burst(res, 8);
  };

  go.onclick = async () => {
    if (busy) return;
    if (!HAS_SUBTLE) {
      subtleNote(res);
      return;
    }
    busy = true;
    try {
      if (st === 0) {
        slip.classList.add('in');
        st = 1;
      } else if (st === 1) {
        await sign(false);
        st = 2;
      } else if (st === 2) {
        hold(true);
        await check();
        st = 3;
        X.hidden = false;
      }
      step(st);
      lab();
    } finally {
      busy = false;
    }
  };

  q('#sgEd').onclick = async () => {
    if (busy) return;
    if (!HAS_SUBTLE) {
      subtleNote(res);
      return;
    }
    busy = true;
    try {
      amount = amount === 1 ? 100 : 1;
      amt.textContent = amount + ' BTC';
      amt.classList.toggle('ed', amount !== 1);
      buzz(8);
      await wait(250);
      await check();
      lab();
    } finally {
      busy = false;
    }
  };

  q('#sgFk').onclick = async () => {
    if (busy) return;
    if (!HAS_SUBTLE) {
      subtleNote(res);
      return;
    }
    busy = true;
    try {
      amount = 1;
      amt.textContent = '1 BTC';
      amt.classList.remove('ed');
      await sign(true);
      await wait(250);
      await check();
      lab();
    } finally {
      busy = false;
    }
  };

  q('#sgRe').onclick = () => {
    if (busy) return;
    reset();
  };

  reset();
}

function initEntropy() {
  const g = $('eGrid');
  const flip = () => {
    const r = crypto.getRandomValues(new Uint8Array(32));
    let bits = '';
    r.forEach((x) => {
      bits += x.toString(2).padStart(8, '0');
    });
    g.innerHTML = [...bits]
      .map((b, i) => `<span class="b${b}" style="animation-delay:${i * 3}ms">${b}</span>`)
      .join('');
    g.classList.add('on');
  };
  flip();
  $('eFlip').onclick = flip;

  let rate = 5e6;
  let run = 0;
  onLeave(() => {
    run++;
  });

  const big = (n) => {
    const e = Math.floor(Math.log10(n));
    return e < 6 ? Math.round(n).toLocaleString(LOC) : `${L('約', '~')}10<sup>${e}</sup>`;
  };

  const dur = (s) => {
    const y = s / 31557600;
    if (EN) {
      if (s < 1) return 'instant';
      if (s < 60) return Math.round(s) + ' s';
      if (s < 3600) return Math.round(s / 60) + ' min';
      if (s < 86400) return Math.round(s / 3600) + ' h';
      if (y < 1) return Math.round(s / 86400) + ' days';
      if (y < 1e4) return Math.round(y).toLocaleString(LOC) + ' years';
      const u = y / 1.38e10;
      return u < 1 ? big(y) + ' years' : `${big(u)}× the age of the universe`;
    }
    if (s < 1) return '一瞬';
    if (s < 60) return Math.round(s) + '秒';
    if (s < 3600) return Math.round(s / 60) + '分';
    if (s < 86400) return Math.round(s / 3600) + '時間';
    if (y < 1) return Math.round(s / 86400) + '日';
    if (y < 1e4) return Math.round(y).toLocaleString(LOC) + '年';
    const u = y / 1.38e10;
    return u < 1 ? big(y) + '年' : `宇宙の年齢の${big(u)}倍`;
  };

  const rows = () => {
    $('eRows').innerHTML = [8, 16, 24, 32, 64, 128, 256]
      .map(
        (b) =>
          `<div${b === 256 ? ' class="hl"' : ''}><span>${b}${L('ビット', ' bits')}</span><span>${dur(
            2 ** b / 2 / rate
          )}</span><span>${dur(2 ** b / 2 / 1e21)}</span></div>`
      )
      .join('');
  };
  rows();

  document.querySelectorAll('#eBits button').forEach((btn) => {
    btn.onclick = async () => {
      const B = +btn.dataset.b;
      const N = 2 ** B;
      const target = crypto.getRandomValues(new Uint32Array(1))[0] % N;
      const id = ++run;
      document.querySelectorAll('#eBits button').forEach((x) => x.classList.toggle('on', x === btn));
      $('eComb').innerHTML = big(N);
      $('eRes').textContent = 'さがし中…';
      const t0 = performance.now();
      let k = 0;
      while (id === run) {
        const tb = performance.now();
        while (performance.now() - tb < 12) {
          if (k === target) break;
          k++;
        }
        const s = (performance.now() - t0) / 1000;
        $('eTry').textContent = (k + 1).toLocaleString(LOC);
        $('eTime').textContent = s.toFixed(1) + L('秒', ' s');
        if (k === target) {
          if (s > 0.05) {
            rate = (k + 1) / s;
            rows();
          }
          $('eRes').innerHTML = `<span style="color:var(--ok)">${L(
            `🎯 当たり! ${(k + 1).toLocaleString(LOC)}回目`,
            `🎯 Found it on try ${(k + 1).toLocaleString(LOC)}!`
          )}</span>`;
          break;
        }
        await new Promise((r) => setTimeout(r));
      }
    };
  });
}

function initLedger() {
  const ppl = [
    ['アリス', '👩'],
    ['ボブ', '👨'],
    ['キャロル', '👧'],
    ['デイブ', '🧔'],
  ];
  const bal = { アリス: 5, ボブ: 2, キャロル: 0, デイブ: 1 };
  let tF = -1;
  let tT = -1;
  let tA = 1;
  let tBusy = 0;
  let tAgain = 0;

  let ldG = 0;
  let ldTm = [];
  let tSendT = [];
  let ldPrev = { ...bal };

  const ldWait = (ms) =>
    new Promise((r) => {
      ldTm.push({ t: setTimeout(r, rmNow() ? 0 : ms), r });
    });
  const ldClr = () => {
    ldTm.forEach((e) => {
      clearTimeout(e.t);
      e.r();
    });
    ldTm = [];
    tSendT.forEach(clearTimeout);
    tSendT = [];
  };
  const ldNodes = () => [...document.querySelectorAll('#ldNs .ldN')];
  const ldPins = () => [...document.querySelectorAll('#ldPins .ldPin')];
  const ldBook = (b, hi) =>
    ppl
      .map(
        ([n]) =>
          `<li data-n="${n}"${hi && hi.has(n) ? ' class="hi"' : ''}><span class="ldNm">${nm(n)}</span><b>${b[n]}</b></li>`
      )
      .join('');
  const ldPaint = (b, el, hi) => {
    const list = el ? [el] : ldNodes();
    list.forEach((n) => {
      const book = n.querySelector('.ldBook');
      if (book) book.innerHTML = ldBook(b, hi);
    });
  };
  const ldHold = (on) => {
    const s = $('ldSt');
    if (s) s.classList.toggle('hold', !!on);
  };
  const ldMsg = (t, ok) => {
    const s = $('ldSt');
    if (!s) return;
    s.classList.remove('ok', 'ng');
    if (!t) {
      s.innerHTML = '';
      return;
    }
    let br = t;
    for (const k of EN ? ['work, so', 'spent, so'] : ['ので、']) {
      const i = t.indexOf(k);
      if (i >= 0) {
        br = t.slice(0, i + k.length) + '<br class="ldBr"> ' + t.slice(i + k.length).trim();
        break;
      }
    }
    s.innerHTML = `<span class="ldSm"><i class="ldSi">${ok ? '✓' : '✕'}</i><span>${br}</span></span>`;
    s.classList.add(ok ? 'ok' : 'ng');
    ldHold(true);
  };

  const tHint = () => {
    $('tHint').textContent =
      tF < 0
        ? L('左で送る人を選ぶ', 'Pick who sends (left)')
        : tT < 0
          ? L('右で受け取る人を選ぶ', 'Pick who receives (right)')
          : L(
              `${nm(ppl[tF][0])} → ${nm(ppl[tT][0])} ${tA}コイン`,
              `${nm(ppl[tF][0])} → ${nm(ppl[tT][0])} ${tA} coin${tA > 1 ? 's' : ''}`
            );
    $('tSend').disabled = tF < 0 || tT < 0;
    $('tSend').classList.toggle('pls', tF >= 0 && tT >= 0);
    $('people').dataset.st = tBusy ? 'd' : tF < 0 ? 'a' : tT < 0 ? 'b' : 'c';
    if (tAgain && tF < 0 && !tBusy) $('tHint').textContent = L('もう一度送ってみよう', 'Try sending again');
    const tH = $('tHint');
    if (tF >= 0 || tT >= 0 || tAgain) tH.classList.add('hold');
    tH.classList.toggle('off', tBusy || (!(tAgain && tF < 0) && (tF < 0 || tT < 0)));
    tH.classList.toggle('again', tAgain && tF < 0 && !tBusy);
  };

  const P = $('people');
  P.className = 'people tx2';
  P.innerHTML = `<div class="tCol" id="tL"></div><div class="tMid"><svg class="tArr" viewBox="0 0 40 24" aria-hidden="true"><path d="M4 12h30M26 5l8 7-8 7"/></svg></div><div class="tCol" id="tR"></div><svg class="tLn" id="tLn" aria-hidden="true"><line id="tLnL"/></svg>`;
  const f = document.createElement('div');
  f.className = 'tFoot';
  const sB = document.createElement('button');
  sB.type = 'button';
  sB.id = 'tSend';
  sB.textContent = L('送る', 'Send');
  f.append($('tAmtC'), sB, $('tHint'));
  P.appendChild(f);

  const row = (s, sel, dis) =>
    ppl
      .map(
        ([n, e], i) =>
          `<button type="button" class="p${i === sel ? ' fr' : ''}" data-s="${s}" data-i="${i}"${
            i === dis ? ' disabled' : ''
          }><span class="pe">${e}</span><span class="pn">${nm(n)}</span><b>${bal[n]}</b></button>`
      )
      .join('');

  function line() {
    const l = $('tLnL');
    if (tF < 0 || tT < 0) {
      l.style.opacity = 0;
      return;
    }
    const R = P.getBoundingClientRect();
    const a = $('tL').children[tF + 1].getBoundingClientRect();
    const b = $('tR').children[tT + 1].getBoundingClientRect();
    l.setAttribute('x1', a.right - R.left);
    l.setAttribute('y1', a.top + a.height / 2 - R.top);
    l.setAttribute('x2', b.left - R.left);
    l.setAttribute('y2', b.top + b.height / 2 - R.top);
    l.style.opacity = 1;
  }

  function rp() {
    $('tL').innerHTML = `<small><i class="tN">1</i>${L('送る人', 'Sender')}</small>` + row('L', tF, tT);
    $('tR').innerHTML = `<small><i class="tN">2</i>${L('受け取る人', 'Receiver')}</small>` + row('R', tT, tF);
    tHint();
    line();
  }

  function tx(from, to, a) {
    const li = document.createElement('li');
    if (from === to || !(a > 0)) {
      li.className = 'ng';
      li.textContent = L(
        `❌ ${from}→${to} ${a}: おかしな取引です`,
        `❌ ${nm(from)}→${nm(to)} ${a}: invalid transaction`
      );
    } else if (bal[from] < a) {
      li.className = 'ng';
      li.textContent = L(
        `❌ ${from}→${to} ${a}コイン: 台帳を見たら${from}は${bal[from]}コインしか持っていません。却下!`,
        `❌ ${nm(from)}→${nm(to)} ${a} coins: the ledger shows ${nm(from)} has only ${bal[from]}. Rejected!`
      );
    } else {
      bal[from] -= a;
      bal[to] += a;
      li.className = 'ok';
      li.textContent = L(
        `✅ ${from}→${to} ${a}コイン: みんなで確認してOK。台帳に記録しました`,
        `✅ ${nm(from)}→${nm(to)} ${a} coins: verified by everyone and recorded`
      );
    }
    const lg = $('log');
    lg.prepend(li);
    while (lg.children.length > 50) lg.lastElementChild.remove();
    rp();
    if (li.className === 'ng') {
      const pEl = document.querySelectorAll('.p')[ppl.findIndex((p) => p[0] === from)];
      if (pEl) pEl.classList.add('bump');
    }
    return li.className === 'ok';
  }

  const pins = $('ldPins');
  const ns = $('ldNs');
  if (pins && ns) {
    const POS = [
      [22, 46],
      [40, 26],
      [72, 30],
      [58, 72],
    ];
    pins.innerHTML = POS.map(
      ([x, y], i) =>
        `<span class="ldPin" style="left:${x}%;top:${y}%" data-i="${i}"><i class="ldPd">${ND()}</i><b>${'ABCD'[i]}</b></span>`
    ).join('');
    ns.innerHTML = [0, 1, 2, 3]
      .map(
        (i) =>
          `<div class="ldN" data-i="${i}"><span class="ldHd"><b>${L('ノード', 'Node')} ${'ABCD'[i]}</b><i class="ldMk" aria-hidden="true"></i></span><ul class="ldBook"></ul></div>`
      )
      .join('');
    ldPaint(bal);
    const cap = $('ldCap');
    if (cap) {
      cap.innerHTML =
        L('世界中のノードが、', 'Nodes worldwide each hold ') +
        '<br class="ldBr">' +
        L('同じ台帳のコピーを持っています', 'the same copy of the ledger');
    }
  }

  async function ldSync(ok) {
    const net = $('ldNet');
    if (!net) return;
    const g = ++ldG;
    const nodes = ldNodes();
    const pinEls = ldPins();
    const box = $('ldPkts');
    const world = document.querySelector('.ldWorld') || net;
    nodes.forEach((n) => (n.className = 'ldN'));
    pinEls.forEach((p) => (p.className = 'ldPin'));

    const snap = { ...bal };
    const changed = new Set(ppl.filter(([n]) => ldPrev[n] !== snap[n]).map(([n]) => n));
    const okT = L('全員の台帳が同じになりました', 'Every node now has the same ledger');
    const ngT = L('台帳を見たら足りないので、全員が却下', 'The ledgers showed it would not work, so every node rejected it');

    if (rmNow()) {
      if (ok) {
        ldPaint(snap, null, changed);
        ldPrev = { ...snap };
      }
      nodes.forEach((n) => n.classList.add(ok ? 'ok' : 'ng'));
      pinEls.forEach((p) => p.classList.add(ok ? 'ok' : 'ng'));
      ldMsg(ok ? okT : ngT, ok);
      return;
    }

    if (box && world) {
      box.innerHTML = '';
      const wr = world.getBoundingClientRect();
      const O = { x: wr.width / 2, y: wr.height * 0.18 };
      const targets = pinEls.length ? pinEls : nodes;
      targets.forEach(() => {
        const p = document.createElement('i');
        p.className = 'ldPkt cub ' + (ok ? 'new' : 'bad') + ' flash';
        p.style.left = O.x + 'px';
        p.style.top = O.y + 'px';
        box.appendChild(p);
      });
      void box.offsetWidth;
      targets.forEach((n, i) => {
        const r = n.getBoundingClientRect();
        const p = box.children[i];
        if (!p) return;
        p.classList.remove('flash');
        p.style.left = r.left + r.width / 2 - wr.left + 'px';
        p.style.top = r.top + r.height / 2 - wr.top + 'px';
      });
      await ldWait(420);
      if (g !== ldG) return;
      box.innerHTML = '';
    }

    for (let i = 0; i < nodes.length; i++) {
      if (g !== ldG) return;
      const n = nodes[i];
      const p = pinEls[i];
      n.classList.add('chk');
      if (p) p.classList.add('chk');
      await ldWait(160);
      if (g !== ldG) return;
      if (ok) ldPaint(snap, n, changed);
      n.classList.remove('chk');
      n.classList.add(ok ? 'ok' : 'ng');
      if (p) {
        p.classList.remove('chk');
        p.classList.add(ok ? 'ok' : 'ng');
      }
      await ldWait(120);
    }

    if (g !== ldG) return;
    if (ok) {
      ldPrev = { ...snap };
      nodes.forEach((n) => n.classList.add('sync'));
    }
    ldMsg(ok ? okT : ngT, ok);
  }

  addEventListener('resize', () => line());

  $('tAmtC').innerHTML = [1, 3, 5]
    .map((a) => `<button type="button" class="ghost${a === tA ? ' on' : ''}" data-a="${a}">${a} ${L('コイン', a > 1 ? 'coins' : 'coin')}</button>`)
    .join('');

  $('tAmtC').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    tA = +b.dataset.a;
    $('tAmtC')
      .querySelectorAll('button')
      .forEach((x) => x.classList.toggle('on', x === b));
    buzz(8);
    tHint();
  };

  const fly = (A, B, a) => {
    if (rmNow()) return;
    A = A.getBoundingClientRect();
    B = B.getBoundingClientRect();
    const c = document.createElement('div');
    c.className = 'tFly';
    c.textContent = a;
    c.style.left = A.left + A.width / 2 + 'px';
    c.style.top = A.top + A.height / 2 + 'px';
    document.body.appendChild(c);
    requestAnimationFrame(() => {
      c.style.transform = `translate(${B.left - A.left}px,${B.top - A.top}px)`;
    });
    setTimeout(() => c.remove(), 560);
  };

  $('people').onclick = (e) => {
    const b = e.target.closest('button.p');
    if (!b || b.disabled) return;
    const i = +b.dataset.i;
    buzz(8);
    if (b.dataset.s === 'L') tF = tF === i ? -1 : i;
    else tT = tT === i ? -1 : i;
    rp();
  };

  $('tSend').onclick = () => {
    if (tF < 0 || tT < 0 || tBusy) return;
    const fIdx = tF;
    const tIdx = tT;
    const amt = tA;
    const ok = bal[ppl[fIdx][0]] >= amt;
    const A = $('tL').children[fIdx + 1];
    const B = $('tR').children[tIdx + 1];
    if (ok) fly(A, B, amt);
    tBusy = 1;
    tHint();
    const t1 = setTimeout(() => {
      const accepted = tx(ppl[fIdx][0], ppl[tIdx][0], amt);
      rp();
      const r = $('tR').children[tIdx + 1];
      const l = $('tL').children[fIdx + 1];
      if (accepted) {
        r.classList.add('got');
        l.classList.add('fr');
        burst(r, 10);
        buzz(15);
      } else {
        l.classList.add('ng');
        buzz(60);
      }
      ldSync(accepted);
      const t2 = setTimeout(() => {
        tBusy = 0;
        tF = -1;
        tT = -1;
        tA = 1;
        tAgain = 1;
        $('tAmtC')
          .querySelectorAll('button')
          .forEach((x) => x.classList.toggle('on', x.dataset.a === '1'));
        rp();
      }, 1100);
      tSendT.push(t2);
    }, ok ? 480 : 0);
    tSendT.push(t1);
  };

  rp();
  onLeave(() => {
    ldG++;
    ldClr();
    const box = $('ldPkts');
    if (box) box.innerHTML = '';
    tBusy = 0;
    document.querySelectorAll('.tFly').forEach((e) => e.remove());
    ldNodes().forEach((n) => (n.className = 'ldN'));
    ldPins().forEach((p) => (p.className = 'ldPin'));
    ldPaint(bal);
    ldPrev = { ...bal };
    ldMsg('');
    ldHold(false);
  });
}

function initUtxo() {
  const root = $('ux');
  if (!root) return;

  let seq = 3;
  let sel = [];
  let sendU = null;
  let lastTx = null;
  const coins = [
    { id: 1, u: 5, who: 'アリス', state: 'live' },
    { id: 2, u: 2, who: 'アリス', state: 'live' },
    { id: 3, u: 1, who: 'アリス', state: 'live' },
  ];

  const face = (u) => {
    const n = u / 2;
    return n.toLocaleString(LOC, {
      maximumFractionDigits: 1,
      minimumFractionDigits: Number.isInteger(n) ? 0 : 1,
    });
  };
  const canon = (u) => {
    const n = u / 2;
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  };
  const pj = (u) => `${face(u)}コイン玉`;
  const pe = (u) => `${face(u)}-coin piece`;
  const piece = (u) => (EN ? pe(u) : pj(u));
  const wj = (w) => w;
  const we = (w) => (w === 'アリス' ? 'Alice' : w === 'ボブ' ? 'Bob' : w);

  const fit = () =>
    requestAnimationFrame(() => {
      ['uxMsg', 'uxTx', 'uxGo'].some((id) => {
        const e = $(id);
        if (!e || e.hidden || !e.getClientRects().length) return false;
        const foot = document.querySelector('#app footer');
        if (!foot) return false;
        if (e.getBoundingClientRect().bottom > foot.getBoundingClientRect().top - 12) {
          keepClear(e);
          return true;
        }
        return false;
      });
    });

  function line(u, who, change) {
    const nmText = EN ? pe(u) : pj(u);
    const pn = EN ? we(who) : wj(who);
    const whoT = EN
      ? change
        ? ` (back to <span class="pn">${pn}</span> as change)`
        : ` (<span class="pn">${pn}</span>)`
      : change
        ? `（おつりとして<span class="pn">${pn}</span>へ）`
        : `（<span class="pn">${pn}</span>）`;
    return `<span class="line"><span class="nm">${nmText}</span><span class="who">${whoT}</span></span>`;
  }

  function paintTx() {
    const box = $('uxTx');
    if (!lastTx) {
      box.hidden = true;
      $('uxTxB').innerHTML = '';
      return;
    }
    box.hidden = false;
    const t = lastTx;
    let outs = line(t.give, t.to, false);
    if (t.change) outs += line(t.change, t.from, true);
    const ins = t.inputs.map((u) => line(u, t.from, false)).join('');
    $('uxTxB').innerHTML = `<div class="uxOut">${ins}</div><span class="uxArr" aria-hidden="true">→</span><div class="uxOut">${outs}</div>`;
  }

  function paint() {
    const old = new Map();
    if (!rmNow()) {
      document.querySelectorAll('#uxPs .tama').forEach((el) => {
        old.set(+el.dataset.id, { r: el.getBoundingClientRect(), s: el.dataset.state });
      });
    }

    const pile = (who) => {
      const list = coins.filter((c) => c.who === who);
      const el = $(who === 'アリス' ? 'uxA' : 'uxB');
      el.innerHTML = list.length
        ? list
            .map((c) => {
              const spent = c.state === 'spent';
              const label = spent
                ? L(`${pj(c.u)}、使用済み`, `${pe(c.u)}, spent`)
                : piece(c.u) + (c.chg ? L('（おつり）', ' (change)') : '');
              return `<button type="button" class="tama${sel.includes(c.id) ? ' on' : ''}${spent ? ' spent' : ''}${
                c.chg ? ' chg' : ''
              }" style="--u:${c.u}" data-id="${c.id}" data-u="${c.u}" data-amt="${canon(c.u)}" data-state="${
                c.state
              }" data-who="${c.who}" aria-pressed="${sel.includes(c.id)}" aria-label="${label}"><span class="disc"><b>${face(
                c.u
              )}</b></span>${
                c.chg
                  ? '<i class="chgB" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8.6 4.6 4.2 9l4.4 4.4"/><path d="M4.2 9h7.3a4.5 4.5 0 0 1 4.5 4.5v1.6"/></svg></i>'
                  : ''
              }${spent ? `<em class="use">${L('使用済み', 'Spent')}</em>` : ''}</button>`;
            })
            .join('')
        : `<div class="uxEmpty">${L('まだありません', 'None yet')}</div>`;
    };
    pile('アリス');
    pile('ボブ');

    const sc = sel.map((id) => coins.find((x) => x.id === id)).filter(Boolean);
    const spentSel = sc.find((x) => x.state === 'spent');
    const total = sc.reduce((acc, x) => acc + (x.state === 'live' ? x.u : 0), 0);
    if (sendU != null && sendU > total) sendU = null;

    const max = total > 0 ? total : 5;
    const steps = [];
    for (let i = 1; i <= max; i++) steps.push(i);
    if (sendU != null && !steps.includes(sendU)) sendU = null;

    $('uxAmt').innerHTML =
      `<span>${L('送る額', 'Amount to send')}</span>` +
      steps
        .map(
          (u) =>
            `<button type="button" data-u="${u}"${sendU != null && u === sendU ? ' class="on"' : ''}>${face(u)}</button>`
        )
        .join('');

    const go = $('uxGo');
    if (!sc.length) {
      go.disabled = true;
      go.textContent = L('玉を選ぶ', 'Pick a coin');
    } else if (spentSel) {
      go.disabled = false;
      go.textContent = L('この玉をもう一度使う', 'Try this coin again');
    } else if (sendU == null) {
      go.disabled = true;
      go.textContent = L('額を選ぶ', 'Pick an amount');
    } else {
      const to = sc[0].who === 'アリス' ? 'ボブ' : 'アリス';
      go.disabled = sendU > total;
      go.textContent = L(`${wj(to)}へ ${face(sendU)} 送る`, `Send ${face(sendU)} to ${we(to)}`);
    }

    const hint = $('uxHint');
    if (hint) {
      hint.textContent = !sc.length
        ? L('送るコイン玉をタップ', 'Tap a coin to send')
        : spentSel
          ? L('使用済みの玉です。ボタンを押してみよう', 'This coin is spent — press the button to see')
          : sendU == null
            ? L('次に、送る額を選んでください', 'Next, pick an amount')
            : L('あとはボタンを押して送るだけ', 'Now just press the button to send');
    }
    root.dataset.step = !sc.length ? 'coins' : spentSel || sendU != null ? 'go' : 'amt';

    paintTx();

    if (!rmNow()) {
      requestAnimationFrame(() => {
        document.querySelectorAll('#uxPs .tama').forEach((el) => {
          const o = old.get(+el.dataset.id);
          const r = el.getBoundingClientRect();
          if (!r.width) return;
          if (o && o.r.width) {
            const dx = o.r.left - r.left;
            const dy = o.r.top - r.top;
            if (o.s !== el.dataset.state) {
              el.animate([{ transform: 'scale(1.14)' }, { transform: 'scale(1)' }], {
                duration: 280,
                easing: 'ease-out',
              });
            } else if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
              el.animate(
                [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }],
                { duration: 340, easing: 'cubic-bezier(.2,.7,.3,1)' }
              );
            }
          } else {
            el.animate(
              [{ transform: 'scale(.3)', opacity: '0' }, { transform: 'scale(1)', opacity: '1' }],
              { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1.15)' }
            );
          }
        });
      });
    }
  }

  function say(kind, text) {
    const m = $('uxMsg');
    m.className = 'uxMsg hold ' + kind;
    m.textContent = text;
  }

  function act() {
    const sc = sel.map((id) => coins.find((x) => x.id === id)).filter(Boolean);
    if (!sc.length) return;
    const sp = sc.find((x) => x.state === 'spent');
    if (sp) {
      say(
        'ng',
        L(
          `この${pj(sp.u)}は使用済みです。同じ玉を二度使おうとするのは二重払いなので、送れません。`,
          `This ${pe(sp.u)} is already spent. Trying to use the same piece twice is a double spend, so it cannot be sent.`
        )
      );
      fit();
      return;
    }
    if (sendU == null) return;
    const from = sc[0].who;
    const to = from === 'アリス' ? 'ボブ' : 'アリス';
    const whole = sc.reduce((acc, x) => acc + x.u, 0);
    const give = sendU;
    const change = whole - give;
    if (give > whole || give < 1) return;

    sc.forEach((x) => {
      x.state = 'spent';
    });
    coins.forEach((x) => {
      delete x.chg;
    });
    coins.push({ id: ++seq, u: give, who: to, state: 'live' });
    if (change > 0) {
      const ix = Math.max(...sc.map((x) => coins.indexOf(x)));
      coins.splice(ix + 1, 0, { id: ++seq, u: change, who: from, state: 'live', chg: true });
    }
    lastTx = { inputs: sc.map((x) => x.u), from, to, give, change };
    sel = [];

    say(
      'ok',
      change > 0
        ? sc.length > 1
          ? L(
              `選んだ玉は、送るときもまるごと使います。余った${face(change)}は、おつりとして新しいコイン玉になり、${wj(from)}のところに戻ります。`,
              `The pieces you picked are spent whole, too. The leftover ${face(change)} comes back to ${we(from)} as a new coin, as change.`
            )
          : L(
              `${pj(whole)}は、${face(give)}だけ送るときもまるごと使います。余った${face(change)}は、おつりとして新しいコイン玉になり、${wj(from)}のところに戻ります。`,
              `You spend the whole ${pe(whole)} even when you send only ${face(give)}. The leftover ${face(change)} comes back to ${we(from)} as a new coin, as change.`
            )
        : sc.length > 1
          ? L(
              `選んだ玉はまるごと使われ、${wj(to)}の新しいコイン玉になります。`,
              `The pieces you picked are spent whole, and they become ${we(to)}’s new coin.`
            )
          : L(
              `${pj(whole)}はまるごと使われ、${wj(to)}の新しいコイン玉になります。`,
              `The whole ${pe(whole)} is spent, and it becomes ${we(to)}’s new coin.`
            )
    );

    paint();
    fit();
  }

  $('uxAmt').setAttribute('aria-label', L('送る額', 'Amount to send'));
  $('uxAmt').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    sendU = +b.dataset.u;
    paint();
  };

  $('uxPs').onclick = (e) => {
    const b = e.target.closest('.tama');
    if (!b) return;
    const id = +b.dataset.id;
    const cn = coins.find((x) => x.id === id);
    if (!cn) return;
    if (cn.state === 'spent') {
      sel = sel.length === 1 && sel[0] === id ? [] : [id];
    } else if (sel.some((x) => {
      const y = coins.find((z) => z.id === x);
      return y && y.state === 'spent';
    })) {
      sel = [id];
    } else if (!sel.length) {
      sel = [id];
    } else {
      const f = coins.find((x) => x.id === sel[0]);
      if (f && f.who !== cn.who) sel = [id];
      else sel = sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id];
    }
    paint();
  };

  $('uxGo').onclick = act;
  paint();
  onEnter(() => {
    if (currentChapterName() === 'かたまり') fit();
  });
}

export function initStage1() {
  initSignatures();
  initEntropy();
  initLedger();
  initUtxo();
}
