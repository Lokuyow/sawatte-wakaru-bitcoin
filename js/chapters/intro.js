import { $, RMQ, T, rmNow } from '../core.js';
import { currentChapterName, goByTitle, onEnter, paintHub } from '../nav.js';

function initBankVsBitcoin() {
  const v = $('iView');
  if (!v) return;

  const show = (all) => {
    $('iBank').setAttribute('aria-pressed', !all);
    $('iAll').setAttribute('aria-pressed', all);
    v.innerHTML = all
      ? `<div class="net">${'👤📒 '.repeat(6).trim().split(' ').map((x) => `<span>${x}</span>`).join('')}</div><p>${T(
          '台帳はみんなが同じものを持っています。1人がズルしても、ほかの全員と合わないのでバレます。'
        )}</p>`
      : `<div class="net"><span>👤</span><span>👤</span><span class="big">🏦📒</span><span>👤</span><span>👤</span></div><p>${T(
          '台帳は銀行だけが持っています。銀行が書きかえたり、止めたりできます。'
        )}</p>`;
  };

  $('iBank').onclick = () => show(false);
  $('iAll').onclick = () => show(true);
  show(false);

  document.querySelectorAll('.rm0').forEach((b) => {
    b.onclick = () => goByTitle(b.dataset.g);
  });
  paintHub();
  onEnter(() => {
    if (currentChapterName() === 'ゲーム') paintHub();
  });
}

function initNetworkCanvas() {
  const cv = $('netC');
  if (!cv) return;
  const cx = cv.getContext('2d');
  let W = 0;
  let H = 0;
  let dpr = 1;
  let N = [];
  let B = [];
  let P = null;
  let S = [];
  let run = false;
  let raf = 0;
  let lastT = 0;
  let hop = 0;

  const col = () => {
    const g = getComputedStyle(document.documentElement);
    const v = (n) => g.getPropertyValue(n).trim();
    return {
      ln: v('--line2') || v('--line') || '#ddd',
      nd: v('--mut') || '#888',
      o: v('--accent') || v('--o') || '#E07800',
      bg: v('--soft') || 'transparent',
    };
  };
  let C = col();

  const rnd = (a, b) => a + Math.random() * (b - a);
  const size = () => {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    cv.width = W * dpr;
    cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const addNode = (x, y) => {
    N.push({ x, y, vx: rnd(-0.08, 0.08), vy: rnd(-0.08, 0.08), r: rnd(2.2, 3.4), b: 0 });
    if (N.length > 26) N.shift();
  };

  const BW = 22;
  const BG = 12;
  const layB = () => {
    const tot = B.length * (BW + BG) - BG;
    let x = (W - tot) / 2;
    B.forEach((b) => {
      b.tx = x;
      if (!b.x) b.x = x;
      x += BW + BG;
    });
  };
  const init = () => {
    size();
    N = [];
    const n = Math.round(Math.max(10, Math.min(18, W / 26)));
    for (let i = 0; i < n; i++) addNode(rnd(16, W - 16), rnd(16, H - 62));
    B = [];
    for (let i = 0; i < 4; i++) B.push({ x: 0, a: 1 });
    layB();
  };
  const addBlock = () => {
    B.push({ x: W + BW, a: 0, f: 1 });
    if (B.length > Math.floor((W - 40) / (BW + BG))) B.shift();
    layB();
  };
  const near = (a) => N.filter((b) => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < Math.min(110, W / 3));
  const spark = (x, y, n) => {
    if (RMQ.matches) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28;
      const s = rnd(0.6, 1.8);
      S.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1 });
    }
  };
  const nextHop = () => {
    const c = near(P.a).filter((n) => !P.seen.has(n));
    if (!c.length || P.hops >= 5) {
      P.a.b = 1;
      addBlock();
      spark(P.a.x, P.a.y, 6);
      P = null;
      return;
    }
    P.b = c[Math.floor(Math.random() * c.length)];
    P.t = 0;
  };
  const newPulse = (from) => {
    const a = from || N[Math.floor(Math.random() * N.length)];
    P = { a, b: null, t: 0, seen: new Set([a]), hops: 0 };
    nextHop();
  };

  const draw = () => {
    cx.clearRect(0, 0, W, H);
    for (let i = 0; i < N.length; i++) {
      for (let j = i + 1; j < N.length; j++) {
        const a = N[i];
        const b = N[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const m = Math.min(110, W / 3);
        if (d < m) {
          cx.globalAlpha = (1 - d / m) * 0.9;
          cx.strokeStyle = C.ln;
          cx.lineWidth = 1;
          cx.beginPath();
          cx.moveTo(a.x, a.y);
          cx.lineTo(b.x, b.y);
          cx.stroke();
        }
      }
    }
    cx.globalAlpha = 1;
    N.forEach((n) => {
      if (n.b > 0) {
        cx.globalAlpha = n.b * 0.35;
        cx.fillStyle = C.o;
        cx.beginPath();
        cx.arc(n.x, n.y, n.r + 8 * n.b, 0, 6.28);
        cx.fill();
        cx.globalAlpha = 1;
      }
      cx.fillStyle = n.b > 0.05 ? C.o : C.nd;
      cx.beginPath();
      cx.arc(n.x, n.y, n.r, 0, 6.28);
      cx.fill();
    });
    if (P && P.b) {
      const x = P.a.x + (P.b.x - P.a.x) * P.t;
      const y = P.a.y + (P.b.y - P.a.y) * P.t;
      cx.strokeStyle = C.o;
      cx.globalAlpha = 0.8;
      cx.lineWidth = 1.6;
      cx.beginPath();
      cx.moveTo(P.a.x, P.a.y);
      cx.lineTo(x, y);
      cx.stroke();
      cx.globalAlpha = 0.25;
      cx.fillStyle = C.o;
      cx.beginPath();
      cx.arc(x, y, 9, 0, 6.28);
      cx.fill();
      cx.globalAlpha = 1;
      cx.beginPath();
      cx.arc(x, y, 4, 0, 6.28);
      cx.fill();
    }
    const by = H - 30;
    cx.lineWidth = 1.5;
    B.forEach((b, i) => {
      if (i) {
        const p = B[i - 1];
        cx.globalAlpha = Math.min(b.a, p.a) * 0.8;
        cx.strokeStyle = C.nd;
        cx.beginPath();
        cx.moveTo(p.x + BW, by);
        cx.lineTo(b.x, by);
        cx.stroke();
      }
      cx.globalAlpha = b.a;
      cx.strokeStyle = b.f > 0 ? C.o : C.nd;
      cx.fillStyle = C.o;
      cx.beginPath();
      if (cx.roundRect) cx.roundRect(b.x, by - BW / 2, BW, BW, 5);
      else cx.rect(b.x, by - BW / 2, BW, BW);
      if (b.f > 0) {
        cx.globalAlpha = b.a * b.f * 0.5;
        cx.fill();
        cx.globalAlpha = b.a;
      }
      cx.stroke();
    });
    cx.globalAlpha = 1;
    S.forEach((s) => {
      cx.globalAlpha = s.l;
      cx.fillStyle = C.o;
      cx.beginPath();
      cx.arc(s.x, s.y, 1.6, 0, 6.28);
      cx.fill();
    });
    cx.globalAlpha = 1;
  };

  const step = (dt) => {
    const k = dt / 16.7;
    N.forEach((n) => {
      n.x += n.vx * k;
      n.y += n.vy * k;
      if (n.x < 10 || n.x > W - 10) n.vx *= -1;
      if (n.y < 10 || n.y > H - 60) n.vy *= -1;
      n.b = Math.max(0, n.b - 0.012 * k);
    });
    if (P && P.b) {
      P.t += 0.022 * k;
      if (P.t >= 1) {
        P.a = P.b;
        P.a.b = 0.8;
        P.seen.add(P.a);
        P.hops++;
        nextHop();
      }
    } else if (!P) {
      hop += dt;
      if (hop > 900) {
        hop = 0;
        newPulse();
      }
    }
    B.forEach((b) => {
      b.x += (b.tx - b.x) * Math.min(1, 0.08 * k);
      b.a = Math.min(1, b.a + 0.04 * k);
      if (b.f > 0) b.f = Math.max(0, b.f - 0.006 * k);
    });
    S.forEach((s) => {
      s.x += s.vx * k;
      s.y += s.vy * k;
      s.l -= 0.03 * k;
    });
    S = S.filter((s) => s.l > 0);
  };

  const loop = (t) => {
    const dt = Math.min(50, t - (lastT || t));
    lastT = t;
    step(dt);
    draw();
    if (run) raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (run || RMQ.matches) return;
    run = true;
    lastT = 0;
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    run = false;
    cancelAnimationFrame(raf);
  };
  const still = () => {
    for (let i = 0; i < 3; i++) N[(i * 3) % N.length].b = 0.6;
    B.forEach((b) => {
      b.x = b.tx;
      b.a = 1;
    });
    draw();
  };

  new IntersectionObserver((e) => {
    if (e[0].isIntersecting) {
      if (!W) init();
      if (RMQ.matches) still();
      else start();
    } else {
      stop();
    }
  }).observe(cv);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (cv.getClientRects().length && !rmNow()) start();
  });

  addEventListener('resize', () => {
    if (!W) return;
    const ow = W;
    size();
    if (Math.abs(W - ow) > 1) {
      N.forEach((n) => {
        n.x = Math.min((n.x * W) / ow, W - 10);
      });
      layB();
    }
    draw();
  });

  new MutationObserver(() => {
    C = col();
    draw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });

  cv.addEventListener('pointerdown', (e) => {
    if (!W) init();
    const r = cv.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = Math.min(e.clientY - r.top, H - 62);
    addNode(x, y);
    const n = N[N.length - 1];
    n.b = 1;
    spark(x, y, 10);
    try {
      navigator.vibrate && navigator.vibrate(12);
    } catch (_) {}
    if (RMQ.matches) {
      addBlock();
      B.forEach((b) => {
        b.x = b.tx;
        b.a = 1;
      });
      draw();
    } else if (!P || !P.b) {
      newPulse(n);
    }
  });
}

export function initIntro() {
  initBankVsBitcoin();
  initNetworkCanvas();
}
