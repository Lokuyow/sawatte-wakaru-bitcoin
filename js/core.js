export const SITE_URL = 'https://lokuyow.github.io/sawatte-wakaru-bitcoin/';

export const EN = document.documentElement.lang === 'en';
export const LOC = EN ? 'en' : 'ja';
export const L = (ja, en) => (EN ? en : ja);
export const T = (text) => (window.T ? window.T(text) : text);

const EN_NAMES = {
  アリス: 'Alice',
  ボブ: 'Bob',
  キャロル: 'Carol',
  デイブ: 'Dave',
};
export const nm = (name) => (EN ? EN_NAMES[name] || name : name);

export const $ = (id) => document.getElementById(id);
export const enc = new TextEncoder();

export const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
export const rmNow = () => RMQ.matches;

export const HAS_SUBTLE = !!(window.crypto && crypto.subtle);

export const subtleNote = (el) => {
  if (el) {
    el.textContent = L(
      'このデモは、HTTPSで開いたページでのみ動きます',
      'This demo only works on pages opened over HTTPS.'
    );
  }
};

export async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return hex(b);
}

export const hex = (b) =>
  [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

export const keepClear = (el) => {
  if (!el || el.hidden) return;
  const cs = getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden' || !el.getClientRects().length) {
    return;
  }
  const foot = document.querySelector('#app footer');
  if (!foot) return;
  const gap = 12;
  const fr = foot.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (r.bottom <= fr.top - gap || r.top >= fr.bottom) return;
  const dy = r.bottom - (fr.top - gap);
  if (dy > 1) scrollBy(0, dy);
};

export function confetti() {
  if (rmNow()) return;
  const w = document.createElement('div');
  w.className = 'confetti';
  const cs = getComputedStyle(document.documentElement);
  const colors = [
    cs.getPropertyValue('--accent').trim() || '#E07800',
    cs.getPropertyValue('--btnh').trim() || '#C46A00',
    cs.getPropertyValue('--line2').trim() || '#d9d6cf',
    cs.getPropertyValue('--ok').trim() || '#1f7a4d',
    cs.getPropertyValue('--ink').trim() || '#1f1d1a',
  ];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % 5]};animation-delay:${Math.random() * 0.3}s;--x:${(Math.random() - 0.5) * 160}px;--r:${Math.random() * 720}deg`;
    w.appendChild(p);
  }
  document.body.appendChild(w);
  setTimeout(() => w.remove(), 2200);
}

export const ND = (k = '') =>
  `<svg class="nd${k ? ' ' + k : ''}" viewBox="0 0 32 28" aria-hidden="true"><rect x="1" y="2.5" width="18.5" height="12.5" rx="1.8"/><path d="M7.2 15v2.8h6.2V15M5.2 20.2h10.2"/><path class="nd-l" d="M14.5 10h15.2v16H17a2.5 2.5 0 0 1-2.5-2.5V10z"/><path d="M14.5 10v13.5c0-1.4 1.1-2.5 2.5-2.5h12.7"/><path class="nd-r" d="M19 14.2h7.2M19 17.2h7.2M19 20.2h5"/>${
    k === 'miner'
      ? '<path class="nd-p" d="M3 .8l4.2 3.2-1.5 1.6L1.6 2.3zM6.6 5.2l2.8 5.6"/>'
      : ''
  }</svg>`;

export function bStack(cls) {
  const d = document.createElement('div');
  d.className = 'bst ' + (cls || '');
  d.setAttribute('aria-hidden', 'true');
  d.innerHTML =
    '<i style="--x:0;--y:4;--d:0"></i><i style="--x:1;--y:4;--d:1"></i><i style="--x:2;--y:4;--d:2"></i><i style="--x:0;--y:3;--d:3"></i><i style="--x:3;--y:3;--d:4"></i><i style="--x:0;--y:2;--d:5"></i><i style="--x:1;--y:2;--d:6"></i><i style="--x:2;--y:2;--d:7"></i><i style="--x:0;--y:1;--d:8"></i><i style="--x:3;--y:1;--d:9"></i><i style="--x:0;--y:0;--d:10"></i><i style="--x:1;--y:0;--d:11"></i><i style="--x:2;--y:0;--d:12"></i>' +
    '<b style="--x:.5;--y:-.75"></b><b style="--x:1.5;--y:-.75"></b><b style="--x:.5;--y:4.75"></b><b style="--x:1.5;--y:4.75"></b>';
  return d;
}

export function initRangeFill() {
  const proto = HTMLInputElement.prototype;
  const desc = Object.getOwnPropertyDescriptor(proto, 'value');
  const updateFill = (e) => {
    if (e.type !== 'range') return;
    const min = +e.min || 0;
    const max = e.max === '' ? 100 : +e.max;
    e.style.setProperty(
      '--fill',
      (max > min ? ((e.valueAsNumber - min) / (max - min)) * 100 : 0) + '%'
    );
  };

  Object.defineProperty(proto, 'value', {
    get() {
      return desc.get.call(this);
    },
    set(v) {
      desc.set.call(this, v);
      updateFill(this);
    },
    configurable: true,
  });

  document.addEventListener('input', (e) => updateFill(e.target), true);
  const updateAll = () => document.querySelectorAll('input[type=range]').forEach(updateFill);
  updateAll();
  addEventListener('load', updateAll);
}
