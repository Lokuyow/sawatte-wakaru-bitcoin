import { L, SITE_URL, rmNow } from './core.js';
import { icRE } from './icons.js';

let toastTimer = null;

export const buzz = (p) => {
  try {
    navigator.vibrate && navigator.vibrate(p);
  } catch (e) {}
};

export function burst(el, n = 10) {
  if (rmNow() || !el) return;
  const r = el.getBoundingClientRect();
  if (!r.width) return;
  const w = document.createElement('div');
  w.className = 'spark';
  w.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + Math.min(r.height, 60) / 2}px`;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
    const d = 28 + Math.random() * 26;
    p.style.setProperty('--x', Math.cos(a) * d + 'px');
    p.style.setProperty('--y', Math.sin(a) * d + 'px');
    w.appendChild(p);
  }
  document.body.appendChild(w);
  setTimeout(() => w.remove(), 700);
}

export function toast(m) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.setAttribute('aria-live', 'polite');
    document.body.appendChild(t);
  }
  t.textContent = m;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2000);
}

export async function copyText(s) {
  try {
    await navigator.clipboard.writeText(s);
    return true;
  } catch (_) {
    try {
      const a = document.createElement('textarea');
      a.value = s;
      a.setAttribute('readonly', '');
      a.style.cssText = 'position:fixed;opacity:0;left:0;top:0';
      document.body.appendChild(a);
      a.select();
      const ok = document.execCommand('copy');
      a.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }
}

export function shareText(s) {
  const cp = async () => {
    const ok = await copyText(s);
    toast(ok ? L('コピーしました', 'Copied') : L('コピーできませんでした', 'Could not copy'));
  };
  if (!navigator.share) return cp();
  const m = s.match(/\n(https?:\/\/\S+)\s*$/);
  const d = {
    title: L('さわってわかるビットコイン', 'Touch & Learn Bitcoin'),
    text: m ? s.slice(0, m.index) : s,
  };
  if (m) d.url = m[1];
  let p;
  try {
    p = navigator.share(d);
  } catch (e) {
    console.error('share failed', e);
    return cp();
  }
  Promise.resolve(p).catch((e) => {
    if (e && e.name === 'AbortError') return;
    console.error('share failed', e);
    cp();
  });
}

export function renderScoreCard(el, o) {
  const u = SITE_URL + '#' + o.k;
  const tx = o.text + ' ' + L('#さわってわかるビットコイン', '#TouchLearnBitcoin');
  el.innerHTML = `<div class="scard"><small>${o.label}</small><b class="sbig">${o.big}</b><span class="srank">${o.rank}</span>${
    o.sub ? `<small class="ssub">${o.sub}</small>` : ''
  }<div class="sshare"><a class="btn sx" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${encodeURIComponent(
    tx + '\n' + u
  )}">${L('Xで共有', 'Share on X')}</a><button type="button" class="ghost ssh">${
    navigator.share ? L('共有', 'Share') : L('コピー', 'Copy')
  }</button></div></div>`;
  const c = el.firstChild;
  el.querySelector('.ssh').onclick = () => shareText(tx + '\n' + u);
  buzz([20, 40, 20, 40, 60]);
  burst(c, 18);
}

export function initFeel() {
  document.addEventListener(
    'pointerdown',
    (e) => {
      const b = e.target.closest('button');
      if (!b || rmNow()) return;
      let ripL = document.getElementById('ripL');
      if (!ripL) {
        ripL = document.createElement('div');
        ripL.id = 'ripL';
        ripL.setAttribute('aria-hidden', 'true');
        document.body.appendChild(ripL);
      }
      const r = b.getBoundingClientRect();
      const s = document.createElement('i');
      const d = Math.max(r.width, r.height);
      s.className = 'rip';
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - d / 2}px;top:${e.clientY - d / 2}px;color:${getComputedStyle(b).color}`;
      ripL.appendChild(s);
      setTimeout(() => s.remove(), 600);
    },
    { passive: true }
  );

  const seen = new WeakMap();
  new MutationObserver((ms) => {
    for (const m of ms) {
      const t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      if (!t) continue;
      const A = m.type === 'attributes';
      const res = A ? null : t.closest('.res,.qres,#eRes');
      if (res) {
        const raw = res.textContent;
        const x = raw.replace(icRE || /(?!)/g, '');
        if (seen.get(res) === x) continue;
        seen.set(res, x);
        const ic = (c) => res.querySelector(c);
        if (/✅|⭕/.test(raw) || ic('.ic-ok,.ic-o') || /正解|成功|Correct|Success|found|見つかった/.test(x)) {
          burst(res);
          buzz(12);
          res.classList.remove('pp');
          void res.offsetWidth;
          res.classList.add('pp');
        } else if (/❌/.test(raw) || ic('.ic-x') || /失敗|Wrong|fail/i.test(x)) {
          buzz([8, 40, 8]);
        }
      }
      const hs = A ? null : t.closest('.hash,.hh,.pv,#mHash');
      if (hs && !rmNow()) {
        hs.classList.remove('roll');
        void hs.offsetWidth;
        hs.classList.add('roll');
      }
      if (A && t.classList.contains('blk') && (m.oldValue || '').includes('bad') !== t.classList.contains('bad')) {
        const was = (m.oldValue || '').includes('bad');
        const is = t.classList.contains('bad');
        if (is && !was) {
          buzz(15);
          t.classList.remove('snap');
          void t.offsetWidth;
          t.classList.add('crack');
        } else if (was && !is) {
          t.classList.remove('crack');
          void t.offsetWidth;
          t.classList.add('snap');
        }
      }
    }
  }).observe(document.querySelector('main') || document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['class'],
    attributeOldValue: true,
  });

  document.addEventListener('input', (e) => {
    const r = e.target;
    if (r.type !== 'range') return;
    const v = r.closest('label')?.querySelector('b');
    if (v && !rmNow()) {
      v.classList.remove('vb');
      void v.offsetWidth;
      v.classList.add('vb');
    }
  });

  document.addEventListener('click', (e) => {
    const q = e.target.closest('.quiz button,.opts button,[data-ok]');
    if (q && q.classList.contains('ok')) burst(q, 8);
  });
}
