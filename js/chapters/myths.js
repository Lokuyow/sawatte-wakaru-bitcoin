import { $, L, LOC, T } from '../core.js';

export function initMyths() {
  // 51% myth: catch-up chance (q/p)^z
  const z = $('zN');
  if (z) {
    const updateCatchUp = () => {
      const q = +$('aP').value / 100;
      const p = 1 - q;
      const n = +z.value;
      const prob = q >= p ? 1 : Math.pow(q / p, n);
      $('zV').textContent = n;
      $('zB').style.width = prob * 100 + '%';
      $('zT').textContent =
        T('計算力') +
        ` ${Math.round(q * 100)}% ` +
        T('で追いつける確率') +
        `: ${prob >= 0.9995 ? '100' : prob < 0.0001 ? '0.01' + T('未満') : (prob * 100).toFixed(prob < 0.1 ? 2 : 1)}%`;
    };
    z.oninput = updateCatchUp;
    $('aP').addEventListener('input', updateCatchUp);
    updateCatchUp();
  }

  // Halving myth: miner income ratio
  const hmSlider = $('hmS');
  if (hmSlider) {
    const eras = [
      [L('2009年ごろ', 'around 2009'), 100],
      [L('2016年ごろ', 'around 2016'), 97],
      [L('2024年ごろ', 'around 2024'), 90],
      [L('ずっと先', 'far future'), 55],
      [L('2140年ごろ以降', 'after ~2140'), 0],
    ];
    const updateIncome = () => {
      const [era, rewardPct] = eras[+hmSlider.value];
      $('hmE').textContent = era;
      $('hmR').style.width = rewardPct + '%';
      $('hmF').style.width = 100 - rewardPct + '%';
      $('hmR').textContent = rewardPct > 12 ? L('報酬', 'Reward') + ' ' + rewardPct + '%' : '';
      $('hmF').textContent = 100 - rewardPct > 12 ? L('手数料', 'Fee') + ' ' + (100 - rewardPct) + '%' : '';
    };
    hmSlider.oninput = updateIncome;
    updateIncome();
  }

  // Sats myth: JPY -> sats / BTC converter
  const yenInput = $('ymY');
  if (yenInput) {
    const updateYen = () => {
      const v = Math.max(0, Math.min(1e7, +yenInput.value || 0));
      const sat = Math.round((v * 1e8) / 1.5e7);
      $('ymS').textContent = sat.toLocaleString(LOC);
      $('ymB').textContent = (sat / 1e8).toFixed(8);
      $('ymP').style.width = Math.max(0.5, (sat / 1e8) * 100) + '%';
    };
    yenInput.oninput = updateYen;
    updateYen();
  }

  // Quantum myth tabs
  const qOut = $('qOut');
  if (qOut) {
    const showQuantum = (isFuture) => {
      $('qNow').className = isFuture ? 'ghost' : 'on';
      $('qFut').className = isFuture ? 'on' : 'ghost';
      qOut.innerHTML = isFuture
        ? `<span class="qi">🛠️</span><b>${L('対策を準備中', 'Preparing countermeasures')}</b><small>${L(
            'もし十分に強い量子コンピュータができたら、表に出た公開鍵から秘密鍵を逆算されるおそれがあります。そのため、量子に強い新しい署名への切りかえが話し合われています。',
            'If a strong enough quantum computer is ever built, private keys could be worked out from public keys that are already exposed. That’s why a switch to quantum-resistant signatures is being discussed.'
          )}</small>`
        : `<span class="qi">🛡️</span><b>${L('鍵は安全', 'Keys are safe')}</b><small>${L(
            '今の量子コンピュータは、ビットコインの鍵を破れる力にはまだほど遠いです。',
            'Today’s quantum computers are still far from able to break Bitcoin keys.'
          )}</small>`;
    };
    $('qNow').onclick = () => showQuantum(0);
    $('qFut').onclick = () => showQuantum(1);
    showQuantum(0);
  }
}
