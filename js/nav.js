import { $, EN, L, LOC, T, confetti, rmNow } from './core.js';

export const chs = [...document.querySelectorAll('.ch')];
let cur = 0;
const seen = new Set();
const leaveH = [];
const enterH = [];

export const gameBest = {};

export const getCur = () => cur;
export const currentChapterName = () => chs[cur]?.dataset.t || '';
export const onLeave = (f) => leaveH.push(f);
export const onEnter = (f) => enterH.push(f);

const PT = [
  ['👋', 'はじめに'],
  ['1', 'お金の持ち主'],
  ['2', '記録のしくみ'],
  ['3', 'お金のルール'],
  ['🎮', 'ゲーム'],
  ['4', '総まとめ'],
];

const mq = matchMedia('(min-width:1024px)');
let pts = [];

export function go(i) {
  const nxt = Math.max(0, Math.min(chs.length - 1, i));
  const moved = nxt !== cur;
  if (moved) {
    leaveH.forEach((f) => {
      try {
        f();
      } catch (e) {}
    });
  }
  cur = nxt;
  seen.add(cur);
  if (!$('app').hidden) {
    try {
      localStorage.setItem(
        'sw-btc2',
        JSON.stringify({
          cur: chs[cur].dataset.t,
          seen: [...seen].map((j) => chs[j].dataset.t),
          games: gameBest,
        })
      );
    } catch (e) {}
  }
  if (moved && cur === chs.length - 1) confetti();
  chs.forEach((c, j) => c.classList.toggle('on', j === cur));

  const cp = +chs[cur].dataset.p;
  pts.forEach((p, k) => {
    const ids = chs.map((c, j) => (+c.dataset.p === k ? j : -1)).filter((j) => j >= 0);
    const dn = ids.filter((j) => seen.has(j)).length;
    p.w.className = 'pt' + (k === cp ? ' on open' : dn === ids.length ? ' seen' : '');
    p.w.style.setProperty('--f', k === cp ? (ids.indexOf(cur) + 1) / ids.length : dn === ids.length ? 1 : 0);
    p.h.querySelector('small').textContent = ids.length > 1 ? dn + '/' + ids.length : '';
    p.h.setAttribute('aria-expanded', k === cp);
    p.h.toggleAttribute('aria-current', k === cp);
  });

  chs.forEach((c, j) => {
    const sp = pts[+c.dataset.p].c.children[[...chs].filter((x) => x.dataset.p === c.dataset.p).indexOf(c)];
    sp.className = (j === cur ? 'on' : seen.has(j) ? 'seen' : '') + (sp.dataset.gm ? ' gm' : '');
    sp.toggleAttribute('aria-current', j === cur);
  });

  const stageIds = chs.filter((c) => +c.dataset.p === cp);
  $('pcap').textContent =
    pts[cp].nm + (stageIds.length > 1 ? '  ' + (stageIds.indexOf(chs[cur]) + 1) + ' / ' + stageIds.length : '');
  $('prev').disabled = cur === 0;
  $('next').style.visibility = cur === chs.length - 1 ? 'hidden' : 'visible';
  $('pos').textContent =
    stageIds.length > 1 ? stageIds.indexOf(chs[cur]) + 1 + ' / ' + stageIds.length : '';

  scrollTo(0, 0);
  if (moved) {
    enterH.forEach((f) => {
      try {
        f();
      } catch (e) {}
    });
  }
}

export function goByTitle(title) {
  const idx = chs.findIndex((c) => c.dataset.t === title);
  if (idx >= 0) go(idx);
}

export function paintHub() {
  document.querySelectorAll('.games .rm0').forEach((b) => {
    const g = b.dataset.g;
    const d = gameBest[g];
    const el = b.querySelector('.gbadge');
    if (!el) return;
    if (!d) {
      el.textContent = '';
      el.classList.remove('on');
      return;
    }
    el.classList.add('on');
    if (g === 'ニセ取引') {
      el.textContent = L(`クリア · ${d.score.toLocaleString(LOC)} pt`, `Clear · ${d.score.toLocaleString(LOC)} pt`);
    } else if (g === 'マイニング競争') {
      el.textContent = L(`ベスト ${d.blocks}/3`, `Best ${d.blocks}/3`);
    } else {
      el.textContent = d.best != null ? L(`成功 ${d.best}%`, `Won at ${d.best}%`) : L('挑戦済み', 'Played');
    }
  });
}

export function saveGames() {
  try {
    const d = JSON.parse(localStorage.getItem('sw-btc2') || '{}');
    d.games = gameBest;
    localStorage.setItem('sw-btc2', JSON.stringify(d));
  } catch (e) {}
  paintHub();
}

export function initNav() {
  pts = PT.map((p, k) => {
    const w = document.createElement('div');
    w.className = 'pt';
    const h = document.createElement('button');
    h.type = 'button';
    h.className = 'ph';
    const name = (/\d/.test(p[0]) ? L('ステージ', 'Stage ') + p[0] + ' ' : '') + T(p[1]);
    h.title = name;
    h.innerHTML = `<b>${p[0]}</b><i>${p[1]}</i><small></small>`;
    h.setAttribute('aria-expanded', 'false');
    const c = document.createElement('div');
    c.className = 'pc';
    w.append(h, c);
    $('prog').append(w);
    h.onclick = () => {
      if (!mq.matches || (!w.classList.contains('on') && !w.classList.contains('open'))) {
        go(chs.findIndex((x) => +x.dataset.p === k));
      } else {
        w.classList.toggle('open');
        h.setAttribute('aria-expanded', w.classList.contains('open'));
      }
    };
    return { w, h, c, nm: name };
  });

  chs.forEach((c, i) => {
    const s = document.createElement('span');
    const em = c.querySelector('h2 em');
    const n = em ? em.textContent : '·';
    if (n === '🎮') s.dataset.gm = 1;
    s.title = n + ' ' + c.dataset.t;
    s.innerHTML = '<b>' + (n === '🎮' ? '🎮' : n.replace(/^\d-/, '')) + '</b><i>' + c.dataset.t + '</i>';
    s.onclick = () => go(i);
    s.tabIndex = 0;
    s.setAttribute('role', 'button');
    s.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go(i);
      }
    };
    pts[+c.dataset.p].c.append(s);
  });

  $('prev').onclick = () => go(cur - 1);
  $('next').onclick = () => go(cur + 1);
  $('again').onclick = () => go(0);

  let SAVED;
  try {
    const ix = (t) =>
      chs.findIndex((c) => c.dataset.t === (t === '半減期' ? '報酬半減' : t === 'まとめ' ? 'おわりに' : t));
    const d = JSON.parse(localStorage.getItem('sw-btc2'));
    if (d) {
      SAVED = { cur: ix(d.cur), seen: (d.seen || []).map(ix).filter((j) => j >= 0) };
      if (d.games) Object.assign(gameBest, d.games);
    } else {
      const o = JSON.parse(localStorage.getItem('sw-btc'));
      if (o) {
        const U = [
          'はじめに', 'ハッシュ', 'チェーン', 'マイニング', 'ブロックが届く',
          '署名', '鍵の強さ', '台帳', '手数料', '半減期', 'ライトニング',
          'ゲーム', 'ニセ取引', 'マイニング競争', '51%攻撃', '全体の流れ', 'まとめ',
        ];
        const T0 = U.filter((x) => x !== 'ゲーム');
        const Q = [o.cur, ...(o.seen || [])].some((j) => j === 15) ? U : T0;
        const m = (j) => ix(Q[j]);
        SAVED = { cur: m(o.cur), seen: (o.seen || []).map(m).filter((j) => j >= 0) };
      }
    }
    if (SAVED && !(SAVED.cur >= 0)) SAVED.cur = 0;
  } catch (e) {
    SAVED = null;
  }

  go(0);

  $('start').onclick = () => {
    $('hero').hidden = true;
    $('app').hidden = false;
    go(0);
  };

  if (SAVED && SAVED.cur > 0) {
    const r = $('resume');
    r.hidden = false;
    r.textContent = L(
      '▶ 続きから(' + chs[SAVED.cur].dataset.t + ')',
      '▶ Continue (' + T(chs[SAVED.cur].dataset.t) + ')'
    );
    (SAVED.seen || []).forEach((j) => seen.add(j));
    r.onclick = () => {
      $('hero').hidden = true;
      $('app').hidden = false;
      go(SAVED.cur);
    };
  }

  // Hero coin 5-tap easter egg
  let taps = 0;
  const coin = document.querySelector('.hero .coin');
  coin.onclick = () => {
    if (++taps % 5 === 0) {
      coin.classList.remove('spin');
      void coin.offsetWidth;
      coin.classList.add('spin');
      confetti();
    }
  };
  coin.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      coin.click();
    }
  };

  // Theme toggle
  const root = document.documentElement;
  const themeBtn = $('theme');
  const isDark = () =>
    root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const syncThemeBtn = () => themeBtn.classList.toggle('dk', isDark());
  syncThemeBtn();
  themeBtn.onclick = () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try {
      localStorage.setItem('sw-theme', root.dataset.theme);
    } catch (e) {}
    syncThemeBtn();
  };

  // Home link
  const home = $('home');
  if (home) {
    home.addEventListener('click', (e) => {
      e.preventDefault();
      location.href = location.pathname;
    });
  }

  // Intro myth -> 51% attack myth deep link
  const go51 = document.querySelector('.go51');
  if (go51) {
    go51.onclick = (e) => {
      e.preventDefault();
      goByTitle('51%攻撃');
      scrollTo(0, 0);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const m = $('aMyth');
          if (!m) return;
          m.open = true;
          const h = document.querySelector('header');
          const hb = h && getComputedStyle(h).position === 'sticky' ? h.getBoundingClientRect().bottom : 0;
          const y = m.getBoundingClientRect().top + scrollY - Math.max(hb, 0) - 20;
          scrollTo({ top: Math.max(y, 0), behavior: rmNow() ? 'auto' : 'smooth' });
        })
      );
    };
  }

  window.go = go;
}

export function initLangAndDeepLinks() {
  const langBox = $('lang');
  langBox.querySelectorAll('button').forEach((x) => {
    const on = (x.dataset.l === 'en') === EN;
    x.setAttribute('aria-pressed', on);
    x.onclick = () => {
      if (on) return;
      try {
        localStorage.setItem('sw-lang', EN ? 'ja' : 'en');
        if (!$('app').hidden) sessionStorage.setItem('sw-go', cur);
      } catch (e) {}
      location.reload();
    };
  });

  let restored = null;
  try {
    restored = sessionStorage.getItem('sw-go');
    sessionStorage.removeItem('sw-go');
  } catch (e) {}
  if (restored !== null) {
    $('hero').hidden = true;
    $('app').hidden = false;
    go(+restored);
  }

  const getKey = () => {
    const s = new URLSearchParams(location.search).get('s');
    if (s) return s;
    try {
      return decodeURIComponent(location.hash.slice(1));
    } catch (e) {
      return '';
    }
  };

  const SLUGS = {
    mining: 'マイニング競争',
    '51': '51%攻撃',
    flow: '全体の流れ',
    quiz: 'ニセ取引',
    nodes: 'ブロックが届く',
    intro: 'はじめに',
    sign: '署名',
    keys: '鍵の強さ',
    ledger: '台帳',
    chunks: 'かたまり',
    mine: 'マイニング',
    fee: '手数料',
    halving: '報酬半減',
  };

  const goDeep = (target) => {
    const cs = [...document.querySelectorAll('section.ch')];
    const i = cs.findIndex((c) => c.dataset.t === target);
    if (i < 0) return;
    try {
      history.replaceState(null, '', location.pathname);
    } catch (e) {}
    const st = $('start');
    if (st && st.offsetParent) st.click();
    const sp = document.querySelectorAll('#prog span')[i];
    sp && sp.click();
    requestAnimationFrame(() => {
      const h = document.querySelector('header');
      const o = h && getComputedStyle(h).position.match(/sticky|fixed/) ? h.offsetHeight : 0;
      scrollTo(0, Math.max(0, cs[i].getBoundingClientRect().top + scrollY - o - 8));
    });
  };

  addEventListener('hashchange', () => {
    const t = SLUGS[getKey()];
    t && goDeep(t);
  });

  const initialTarget = SLUGS[getKey()];
  const run = () => initialTarget && goDeep(initialTarget);
  if (document.readyState === 'complete') setTimeout(run, 0);
  else addEventListener('load', () => setTimeout(run, 0));
}
