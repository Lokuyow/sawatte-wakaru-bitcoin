import { $, L } from '../core.js';
import { renderScoreCard } from '../feedback.js';
import { gameBest, onLeave, saveGames } from '../nav.js';

export function initAttack51Game() {
  const sim = (p) => {
    let h = 0;
    let x = 0;
    const steps = [];
    while (steps.length < 80) {
      const a = Math.random() < p;
      if (a) x++;
      else h++;
      steps.push(a);
      if (h >= 6 && x > h) return { ok: true, steps };
      if (h - x >= 8) return { ok: false, steps };
    }
    return { ok: false, steps };
  };

  let tm;
  let tries = (gameBest['51%攻撃'] && gameBest['51%攻撃'].tries) || 0;
  let best = (gameBest['51%攻撃'] && gameBest['51%攻撃'].best) || 0;

  onLeave(() => {
    if (!tm) return;
    clearInterval(tm);
    tm = 0;
    if ($('aGo').disabled) {
      $('aGo').disabled = false;
      $('aP').disabled = false;
      $('aMany').disabled = false;
      $('aRes').textContent = '';
      $('aH').innerHTML = $('aX').innerHTML = '';
    }
  });

  $('aP').oninput = () => ($('aV').textContent = $('aP').value);

  $('aGo').onclick = () => {
    clearInterval(tm);
    const pw = +$('aP').value;
    const p = pw / 100;
    const r = sim(p);
    let i = 0;
    $('aRes').textContent = '';
    $('aCard').innerHTML = '';
    $('aGo').disabled = true;
    $('aP').disabled = true;
    $('aMany').disabled = true;
    $('aH').innerHTML = $('aX').innerHTML = '';

    tm = setInterval(() => {
      if (i >= r.steps.length) {
        clearInterval(tm);
        $('aRes').innerHTML = r.ok
          ? '<span style="color:var(--ng)">😈 追い抜きました。二重払い成功…</span>'
          : '<span style="color:var(--ok)">🛡 追いつけず失敗。みんなのチェーンが勝ちました</span>';
        tries++;
        if (r.ok && (!best || pw < best)) best = pw;
        gameBest['51%攻撃'] = {
          best: best || null,
          tries,
          ok: !!((gameBest['51%攻撃'] && gameBest['51%攻撃'].ok) || r.ok),
        };
        saveGames();
        $('aGo').disabled = false;
        $('aP').disabled = false;
        $('aMany').disabled = false;

        const rk = r.ok
          ? pw <= 35
            ? L('奇跡の大逆転(超ラッキー)', 'Miracle comeback (super lucky)')
            : pw <= 50
              ? L('運のいい攻撃者', 'Lucky attacker')
              : L('力ずくの51%', 'Brute-force 51%')
          : L('みんなのチェーンが守った', 'The network held');

        renderScoreCard($('aCard'), {
          k: '51',
          label: L('51%攻撃', '51% attack'),
          big: r.ok ? L(`成功 <small>計算力${pw}%</small>`, `Success <small>${pw}% power</small>`) : L(`失敗 <small>計算力${pw}%</small>`, `Failed <small>${pw}% power</small>`),
          rank: rk,
          sub:
            L(
              `挑戦${tries}回・最小の成功 ${best ? best + '%' : '—'}`,
              `${tries} ${tries > 1 ? 'tries' : 'try'} · lowest success ${best ? best + '%' : '—'}`
            ) +
            '<br>' +
            L('少ない計算力で成功させてみよう', 'Try to win with less power'),
          text: r.ok
            ? L(
                `51%攻撃に計算力${pw}%で成功!(${tries}回目)「${rk}」`,
                `Pulled off a 51% attack with ${pw}% power (try ${tries})! “${rk}”`
              )
            : L(
                `51%攻撃、計算力${pw}%では失敗…みんなのチェーンは強い`,
                `51% attack failed with ${pw}% power. The network is strong`
              ),
        });
        return;
      }
      const a = r.steps[i++];
      const el = document.createElement('i');
      el.textContent = a ? '😈' : '🧱';
      (a ? $('aX') : $('aH')).appendChild(el);
    }, 180);
  };

  $('aMany').onclick = () => {
    const p = $('aP').value / 100;
    let k = 0;
    for (let i = 0; i < 100; i++) {
      if (sim(p).ok) k++;
    }
    $('aRes').innerHTML = L(
      `100回中 <b>${k}回</b> 成功(計算力 ${$('aP').value}%)`,
      `<b>${k}</b> of 100 succeeded (power ${$('aP').value}%)`
    );
  };
}
