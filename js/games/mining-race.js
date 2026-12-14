import { $, HAS_SUBTLE, L, LOC, confetti, sha, subtleNote } from '../core.js';
import { renderScoreCard } from '../feedback.js';
import { gameBest, onLeave, saveGames } from '../nav.js';

export function initMiningRaceGame() {
  const M = [
    { n: 'あなた', e: '🙋' },
    { n: 'コンピューターA', e: '🤖', r: 45 },
    { n: 'コンピューターB', e: '👾', r: 70 },
  ];
  let run = false;
  let tm;
  let nonce = 0;
  let gen = 0;
  let t0 = 0;

  const draw = () => {
    $('rBoard').innerHTML = M.map(
      (m) =>
        `<div class="rm"><span>${m.e}</span><b>${L(
          m.n,
          { あなた: 'You', コンピューターA: 'Computer A', コンピューターB: 'Computer B' }[m.n]
        )}</b><small>${m.t.toLocaleString(LOC)}${L('回', ' tries')}</small><span class="blks">${'🧱'.repeat(m.b)}${
          '<i class="bp"></i>'.repeat(3 - m.b)
        }</span><code>${m.h || ''}</code></div>`
    ).join('');
  };

  const reset = () =>
    M.forEach((m) => {
      m.b = 0;
      m.t = 0;
      m.h = '';
      m.f = false;
    });

  onLeave(() => {
    if (!run) return;
    run = false;
    gen++;
    clearInterval(tm);
    tm = 0;
    reset();
    draw();
    $('rTap').disabled = true;
    $('rStart').disabled = false;
    $('rStart').textContent = L('スタート', 'Start');
    $('rRes').textContent = '';
    $('rCard').innerHTML = '';
  });

  reset();
  draw();

  const end = (m) => {
    if (!run) return;
    run = false;
    gen++;
    const sec = ((performance.now() - t0) / 1000).toFixed(1);
    const me = M[0].b;
    const win = m.e === '🙋';
    const rk = win
      ? sec < 10
        ? L('伝説のマイナー', 'Legendary miner')
        : L('一流マイナー', 'Pro miner')
      : me === 2
        ? L('おしい!見習いマイナー', 'So close! Apprentice')
        : me === 1
          ? L('見習いマイナー', 'Apprentice miner')
          : L('ひよっこマイナー', 'Rookie miner');
    const eg = gen;
    setTimeout(() => {
      if (eg !== gen) return;
      renderScoreCard($('rCard'), {
        k: 'mining',
        label: L('マイニング競争', 'Mining race'),
        big: `${me}/3 <small>${L('ブロック', 'blocks')}</small>`,
        rank: rk,
        sub: L(`${sec}秒・${M[0].t.toLocaleString(LOC)}回計算`, `${sec}s · ${M[0].t.toLocaleString(LOC)} hashes`),
        text: L(`マイニング競争で ${me}/3ブロック(${sec}秒)!称号「${rk}」`, `Mining race: ${me}/3 blocks in ${sec}s! “${rk}”`),
      });
    }, 300);

    clearInterval(tm);
    $('rTap').disabled = true;
    $('rStart').disabled = false;
    $('rStart').textContent = L('もう一回', 'Again');
    draw();
    $('rRes').innerHTML =
      m.e === '🙋'
        ? '<span style="color:var(--ok)">🏆 あなたの勝ち!</span>'
        : `<span style="color:var(--ng)">${L(
            m.n + 'の勝ち。もっと連打!',
            { コンピューターA: 'Computer A', コンピューターB: 'Computer B' }[m.n] + ' wins. Tap faster!'
          )}</span>`;
    if (m.e === '🙋') confetti();
    const rec = gameBest['マイニング競争'];
    if (!rec || me > rec.blocks || (me === rec.blocks && +sec <= +rec.sec)) {
      gameBest['マイニング競争'] = { blocks: me, sec, win };
      saveGames();
    }
  };

  const tryH = async (m, k) => {
    if (m.f) return;
    m.f = true;
    const g = gen;
    try {
      for (let i = 0; i < k && run && g === gen; i++) {
        const h = await sha(m.n + ':' + nonce++);
        if (!run || g !== gen) return;
        m.t++;
        m.h = h.slice(0, 10);
        if (h.startsWith('00')) {
          m.b++;
          m.h = L('00 見つけた!', '00 Found it!');
          if (m.b >= 3) return end(m);
        }
      }
    } finally {
      m.f = false;
    }
  };

  $('rStart').onclick = () => {
    if (!HAS_SUBTLE) {
      subtleNote($('rRes'));
      return;
    }
    gen++;
    clearInterval(tm);
    reset();
    run = true;
    t0 = performance.now();
    $('rRes').textContent = '';
    $('rCard').innerHTML = '';
    $('rStart').disabled = true;
    $('rTap').disabled = false;
    tm = setInterval(() => {
      M.slice(1).forEach((m) => tryH(m, Math.round((m.r / 10) * (0.6 + Math.random() * 0.8))));
      draw();
    }, 100);
  };

  $('rTap').onclick = () => {
    if (run) {
      tryH(M[0], 12);
      const b = $('rTap');
      b.classList.remove('pop');
      void b.offsetWidth;
      b.classList.add('pop');
    }
  };
}
