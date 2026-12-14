import { $, EN, L, LOC, confetti, rmNow } from '../core.js';
import { onLeave } from '../nav.js';

function initFeeAuction() {
  let pool;
  const mk = () => {
    pool = Array.from({ length: 11 }, () => ({ f: 1 + Math.floor(Math.random() ** 1.6 * 50), me: false }));
  };
  mk();

  const sh = () => {
    $('fV').textContent = $('fee').value;
    $('fPool').innerHTML = [...pool, { f: +$('fee').value, me: true }]
      .map((t) => `<span class="${t.me ? 'me' : ''}">${t.me ? '🙋' : '📨'} ${t.f}</span>`)
      .join('');
  };
  $('fee').oninput = sh;
  sh();

  $('fGo').onclick = () => {
    const all = [...pool, { f: +$('fee').value, me: true }].sort((a, b) => b.f - a.f || (a.me ? 1 : -1));
    const inb = all.slice(0, 5);
    const ok = inb.some((t) => t.me);
    $('fPool').innerHTML = all
      .map((t, i) => `<span class="${t.me ? 'me ' : ''}${i < 5 ? 'in' : 'out'}">${t.me ? '🙋' : '📨'} ${t.f}</span>`)
      .join('');
    $('fRes').innerHTML = ok
      ? '<span style="color:var(--ok)">✅ ブロックに入りました!</span>'
      : `<span style="color:var(--ng)">${L(
          `⏳ 入れませんでした。手数料が ${inb[4].f} satsより高ければ入れました。`,
          `⏳ Didn’t make it. A fee above ${inb[4].f} sats would have.`
        )}</span>`;
    if (ok) confetti();
    mk();
  };
}

function initHalving() {
  function supplySat(h) {
    let s = 0;
    const n = Math.floor(h / 210000);
    for (let i = 0; i <= n && i < 64; i++) {
      const sat = Math.floor(5e9 / 2 ** i);
      const b = i < n ? 210000 : h - i * 210000 + 1;
      s += sat * b;
    }
    return s;
  }
  const supply = (h) => supplySat(h) / 1e8;

  let hC = null;
  function drawC(h) {
    const W = 320;
    const H = 150;
    const P = 24;
    const mx = 7e6;
    const x = (v) => P + (v / mx) * (W - P - 6);
    const y = (v) => H - 18 - (v / 21e6) * (H - 34);
    if (!hC) {
      let d = '';
      for (let v = 0; v <= mx; v += 25000) {
        d += (v ? 'L' : 'M') + x(v).toFixed(1) + ' ' + y(supply(v)).toFixed(1);
      }
      const sv = $('hCurve');
      sv.innerHTML = `<defs><clipPath id="hClip"><rect id="hClipR" x="${P}" y="0" width="0" height="${H}"/></clipPath></defs><line x1="${P}" x2="${
        W - 6
      }" y1="${y(21e6)}" y2="${y(21e6)}" class="cap"/><text x="${W - 6}" y="${
        y(21e6) - 4
      }" text-anchor="end">2100万</text><path d="${d}" class="ln0"/><path d="${d}" class="ln1" clip-path="url(#hClip)"/><circle id="hDot" cx="0" cy="0" r="5"/>${[
        2009, 2050, 2100, 2140,
      ]
        .map((yr) => `<text x="${x((yr - 2009) * 52596)}" y="${H - 4}" text-anchor="middle">${yr}</text>`)
        .join('')}`;
      hC = { r: $('hClipR'), c: $('hDot') };
    }
    const X = x(h);
    const Yd = y(supply(h));
    hC.r.setAttribute('width', Math.max(0, X - P));
    hC.r.setAttribute('y', Yd);
    hC.r.setAttribute('height', Math.max(0, H - Yd));
    hC.c.style.transform = `translate(${X.toFixed(2)}px,${y(supply(h)).toFixed(2)}px)`;
  }

  function hv(q) {
    const h = +$('hgt').value;
    const n = Math.floor(h / 210000);
    const r = n < 64 ? Math.floor(5e9 / 2 ** n) : 0;
    const s = supplySat(h);
    $('hH').textContent = h.toLocaleString(LOC);
    $('hTimes').textContent = L(`報酬半減 ${n.toLocaleString(LOC)}回`, `Cut in half ${n.toLocaleString(LOC)} ${n === 1 ? 'time' : 'times'}`);
    $('hR').textContent = (r / 1e8).toLocaleString(LOC, { maximumFractionDigits: 8 });
    $('hS').textContent = (s / 1e8).toLocaleString(LOC, { maximumFractionDigits: 8 });
    if (!q) drawC(h);
    const k = h / 210000;
    const Y = [2009, 2012, 2016, 2020, 2024];
    const e = h > 840000;
    const i = Math.min(Math.floor(k), 3);
    const yr = Math.round(e ? 2024 + (k - 4) * 4 : Y[i] + (Y[i + 1] - Y[i]) * (k - i));
    const exact = !e && h % 210000 === 0 && h > 0;
    $('hY').innerHTML = EN
      ? ` (<b>${e ? '~' + yr + ' est.' : exact ? yr : 'around ' + yr}</b>)`
      : `(<b>${e ? '約' + yr + '年・推定' : exact ? yr + '年' : yr + '年ごろ'}</b>)`;
  }

  let hT = 0;
  $('hgt').oninput = () => {
    cancelAnimationFrame(hT);
    document.querySelectorAll('#hCurve .hBadge').forEach((e) => e.remove());
    hv();
  };
  hv();

  onLeave(() => cancelAnimationFrame(hT));
  $('hPlay').onclick = () => {
    cancelAnimationFrame(hT);
    const g = $('hgt');
    const M = +g.max;
    const MV = 10000;
    const PZ = 900;
    const sv = $('hCurve');
    const NS = 'http://www.w3.org/2000/svg';
    const W = 320;
    const H = 150;
    const P = 24;
    const xs = (v) => P + (v / 7e6) * (W - P - 6);
    g.value = 0;
    hv();
    sv.querySelectorAll('.hMk,.hBadge').forEach((e) => e.remove());
    const YR = [2012, 2016, 2020, 2024];
    const st = performance.now();
    let off = 0;
    let pzEnd = 0;
    let last = 0;
    let lt = 0;

    const mark = (k) => {
      const X = xs(k * 210000);
      const ln = document.createElementNS(NS, 'line');
      ln.setAttribute('class', 'hMk');
      ln.setAttribute('x1', X);
      ln.setAttribute('x2', X);
      ln.setAttribute('y1', 16);
      ln.setAttribute('y2', H - 18);
      sv.insertBefore(ln, sv.querySelector('.ln0'));
      const gg = document.createElementNS(NS, 'g');
      gg.setAttribute('class', 'hBadge');
      const a = 50 / 2 ** (k - 1);
      const b2 = 50 / 2 ** k;
      const tx = document.createElementNS(NS, 'text');
      tx.setAttribute('x', W / 2 + 20);
      tx.setAttribute('y', 36);
      tx.setAttribute('text-anchor', 'middle');
      tx.textContent = L(`報酬半減! ${a}→${b2} BTC(${YR[k - 1]}年)`, `Reward halved! ${a}→${b2} BTC (${YR[k - 1]})`);
      gg.appendChild(tx);
      sv.appendChild(gg);
      const bb = tx.getBBox();
      const r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', bb.x - 8);
      r.setAttribute('y', bb.y - 4);
      r.setAttribute('width', bb.width + 16);
      r.setAttribute('height', bb.height + 8);
      r.setAttribute('rx', 8);
      gg.insertBefore(r, tx);
      if (!rmNow()) {
        gg.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], {
          duration: 220,
          easing: 'ease-out',
        });
        ln.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
        $('hR').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], {
          duration: 450,
          easing: 'ease-out',
        });
      }
      return gg;
    };

    let badge = null;
    const f = (now) => {
      if (pzEnd) {
        if (now < pzEnd) {
          hT = requestAnimationFrame(f);
          return;
        }
        off += now - pzEnd + PZ - 16;
        pzEnd = 0;
        if (badge) {
          const bd = badge;
          badge = null;
          if (rmNow()) bd.remove();
          else bd.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).onfinish = () => bd.remove();
        }
      }
      const t = Math.min(1, (now - st - off) / MV);
      let h = M * t * t;
      const k = Math.floor(h / 210000);
      if (k > last && last < 4) {
        last++;
        h = last * 210000;
        const tt = Math.sqrt(h / M);
        off = now - st - tt * MV;
        drawC(h);
        g.value = Math.round(h);
        hv(1);
        badge = mark(last);
        pzEnd = now + PZ;
        hT = requestAnimationFrame(f);
        return;
      }
      drawC(h);
      if (now - lt > 100 || t >= 1) {
        lt = now;
        g.value = Math.round(h);
        hv(1);
      }
      if (t < 1) hT = requestAnimationFrame(f);
    };
    hT = requestAnimationFrame(f);
  };
}

function initLightning() {
  let aOn = 100000;
  let bOn = 0;
  let A = 0;
  let B = 0;
  let open = false;
  let who = false;
  let busy = false;
  let off = 0;
  let on = 0;
  let lTm = 0;

  const nm = (b) => (b ? L('ボブ', 'Bob') : L('アリス', 'Alice'));
  const f = (n) => n.toLocaleString(LOC);
  const log = (t) => {
    const li = document.createElement('li');
    li.innerHTML = t;
    const el = $('lLog');
    el.prepend(li);
    while (el.children.length > 50) el.lastElementChild.remove();
  };

  const ui = () => {
    $('lA').textContent = f(open ? A : aOn);
    $('lB').textContent = f(open ? B : bOn);
    document.querySelectorAll('.ln .lp small').forEach((s) => {
      s.innerHTML = 'sats<i class="lsub">' + (open ? L('(チャンネル内)', ' (in channel)') : L('(手元)', ' (on-chain)')) + '</i>';
    });
    $('lOff').textContent = f(off);
    $('lOn').textContent = on;
    [
      [$('lOpen'), false, aOn],
      [$('lOpenB'), true, bOn],
    ].forEach(([b, me, v]) => {
      const cl = open && who === me;
      b.querySelector('.lo').hidden = cl;
      b.querySelector('.lc').hidden = !cl;
      b.classList.toggle('ghost', cl);
      b.disabled = busy || (open ? !cl : v < 100);
    });
    $('lPay').disabled = $('lPay100').disabled = !open || busy || A < 100;
    $('lPayB').disabled = $('lPayB100').disabled = !open || busy || B < 100;
    ['lS1', 'lS2'].forEach((i) => ($(i).style.visibility = open ? '' : 'hidden'));
    $('lCh').classList.toggle('on', open);
    $('lHint').textContent =
      !open && !busy && bOn < 100
        ? L(
            'ボブは手元が0 sats。受け取って閉じたあと、ボブも開けます。',
            'Bob has 0 sats on-chain. Once he receives some and the channel closes, he can open one too.'
          )
        : '';
  };

  const pay = (n, bb) => {
    let k = 0;
    while (k < n && (bb ? B : A) >= 100) {
      if (bb) {
        B -= 100;
        A += 100;
      } else {
        A -= 100;
        B += 100;
      }
      off++;
      k++;
    }
    const b = $('lBolt');
    b.classList.remove('zap');
    void b.offsetWidth;
    b.classList.add('zap');
    $('lSt').textContent = k
      ? L(`${nm(bb)}→${nm(!bb)}: 一瞬で${k}回送りました`, `${nm(bb)}→${nm(!bb)}: sent ${k}× instantly`)
      : L('残高が足りません', 'Not enough balance');
    ui();
  };

  const opn = (bb) => {
    busy = true;
    ui();
    $('lSt').textContent = L('ブロックに記録中…(本物は約10分)', 'Recording in a block… (about 10 min in reality)');
    lTm = setTimeout(() => {
      let d;
      if (bb) {
        d = bOn;
        B = d;
        A = 0;
        bOn = 0;
      } else {
        d = aOn;
        A = d;
        B = 0;
        aOn = 0;
      }
      open = true;
      who = bb;
      busy = false;
      on++;
      off = 0;
      log(
        L(
          `⛓ ブロックに記録: チャンネルを開く(${nm(bb)}が${f(d)} sats預ける)`,
          `⛓ On-chain: open channel (${nm(bb)} locks ${f(d)} sats)`
        )
      );
      $('lSt').textContent = L(`${nm(bb)}がチャンネルを開きました`, `${nm(bb)} opened the channel`);
      ui();
    }, 900);
  };

  const cls = () => {
    busy = true;
    ui();
    $('lSt').textContent = L('ブロックに記録中…', 'Recording in a block…');
    lTm = setTimeout(() => {
      on++;
      log(
        L(
          `⛓ ブロックに記録: チャンネルを閉じる(チャンネル内のアリス ${f(A)} / ボブ ${f(B)} がそれぞれの手元へ)`,
          `⛓ On-chain: close channel (in-channel Alice ${f(A)} / Bob ${f(B)} each to their own wallet)`
        )
      );
      $('lSt').textContent = L(`${off}回の支払いが、記録2回ですみました`, `${off} payments, only 2 on-chain records`);
      aOn += A;
      bOn += B;
      A = B = 0;
      open = false;
      busy = false;
      ui();
    }, 900);
  };

  $('lPay').onclick = () => pay(1, false);
  $('lPay100').onclick = () => pay(100, false);
  $('lPayB').onclick = () => pay(1, true);
  $('lPayB100').onclick = () => pay(100, true);
  $('lOpen').onclick = () => (open ? cls() : opn(false));
  $('lOpenB').onclick = () => (open ? cls() : opn(true));
  ui();

  onLeave(() => {
    if (!busy) return;
    clearTimeout(lTm);
    lTm = 0;
    busy = false;
    $('lSt').textContent = '';
    ui();
  });
}

export function initStage3() {
  initFeeAuction();
  initHalving();
  initLightning();
}
