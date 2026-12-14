import { $, L, SITE_URL, T, bStack, confetti, rmNow } from '../core.js';
import { burst, buzz, shareText } from '../feedback.js';
import { currentChapterName, goByTitle, onLeave } from '../nav.js';

function initFlowShow() {
  const f = $('flow');
  if (!f) return;

  const L2 = [...f.children];
  const S = $('fStage');
  const ti = $('fTitle');
  const de = $('fDesc');
  const mo = $('fMore');
  const pb = $('fPlay');
  let k = -1;
  let timer = null;
  let tm = [];
  let stageW = 0;
  let resizeTimer = null;
  let currentK = null;
  let capFitTimer = null;

  const SP = 1.12;
  const rate = () => {
    if (!rmNow()) S.getAnimations({ subtree: true }).forEach((x) => (x.playbackRate = 1 / SP));
  };
  const at = (ms, fn) =>
    tm.push(
      setTimeout(() => {
        if (currentChapterName() !== '全体の流れ') return;
        fn();
        rate();
      }, rmNow() ? 0 : ms * SP)
    );
  const clr = () => {
    tm.forEach(clearTimeout);
    tm = [];
  };
  const hx = (n) => [...Array(n)].map(() => '0123456789abcdef'[(Math.random() * 16) | 0]).join('');
  const NX = [9, 25.4, 41.8, 58.2, 74.6, 91];

  const build = () => {
    S.innerHTML = `<div class="fsn">
<div class="fo fpp fA" id="fA"><span>👩</span><b>${L('アリス', 'Alice')}</b></div>
<div class="fo fpp fB" id="fB"><span>👨</span><b>${L('ボブ', 'Bob')}</b><code id="fBal">0 BTC</code></div>
<div class="fo fkey" id="fK"><small>${L('秘密鍵', 'Private key')}</small><code id="fKc"></code></div>
<div class="fo fpub" id="fPub"><span class="fbk">${L('秘密鍵', 'Private key')}</span><i>→</i><span>${L('公開鍵', 'Public key')}</span><i>→<small>${L('一方通行', 'one-way')}</small></i><span class="fad">${L('ボブのアドレス', "Bob's address")}</span></div>
${NX.map(
  (x, i) =>
    `<div class="fo fnd" id="fN${i}" style="left:${x}%;top:63%"><svg viewBox="3 4 18 17"><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M9 20h6M12 16v4"/><path class="ck" d="M7.6 10.6l2.8 2.6 5-5.2"/></svg></div>`
).join('')}
<div class="fo fmp" id="fMp"><small>${L('メンプール', 'Mempool')}</small><i></i><i></i><i></i></div>
<div class="fo fch fc1" id="fC1">#1</div><div class="fo fch fc2" id="fC2">#2</div>
<div class="fo fblk" id="fBk"><small id="fBn">${L('新しいブロック', 'New block')}</small><code id="fNn"></code><span class="ftx">0.01 BTC</span></div>
<div class="fo fslip" id="fS"><small>${L('取引', 'Transaction')}</small><b id="fSt"></b><span class="fseal" id="fSe">${L('署名', 'Signed')} ✓</span></div>
<div class="fo fcf" id="fCf"></div>
<div class="fo fdv" id="fDv"></div><div class="fo fcr" id="fCr"></div>
</div>`;
  };

  const P = (id, x, y, o = 1, s = 1) => {
    const e = $(id);
    if (x != null) {
      e.style.left = x + '%';
      e.style.top = y + '%';
    }
    e.style.opacity = o;
    e.style.transform = `translate(-50%,-50%) scale(${s})`;
  };

  const TX = L('→ ボブのアドレス 0.01 BTC', "→ Bob's address 0.01 BTC");

  const fitH = () => {
    const B = $('fB');
    const Pb = $('fPub');
    const st = $('fStage');
    const W = S.firstChild.clientWidth;
    const ad = Pb.querySelector('.fad');
    Pb.classList.add('fv', 'fsd');
    Pb.style.transform = 'none';
    Pb.style.setProperty('--bw', B.offsetWidth + 'px');
    ad.style.marginTop = '0';
    for (let r = 0; r < 3; r++) {
      const H = parseFloat(st.style.height) || st.clientHeight;
      const bt = 0.05 * H;
      Pb.style.top = bt + 2 + 'px';
      ad.style.marginTop = '0';
      const d = bt + B.offsetHeight + 6 - (bt + 2 + ad.offsetTop);
      if (d > 0) ad.style.marginTop = d + 'px';
      let x = B.offsetLeft - (ad.offsetLeft + ad.offsetWidth / 2);
      x = Math.max(4, Math.min(W - 4 - Pb.offsetWidth, x));
      Pb.style.left = x + 'px';
      const need = bt + 2 + Pb.offsetHeight + 14 + $('fN0').offsetHeight / 2;
      if (need > 0.63 * H + 1) st.style.height = Math.ceil(need / 0.63) + 'px';
      else break;
    }
  };

  const pose = (stepIdx) => {
    currentK = stepIdx;
    if (!S.querySelector('.fsn')) build();
    const F = S.firstChild;
    F.className = 'fsn s' + stepIdx;
    P('fA', 18, 5);
    P('fB', 82, 5);
    $('fA').style.transform = $('fB').style.transform = 'translate(-50%,0)';
    $('fBal').textContent = stepIdx >= 8 ? '0.01 BTC' : '0 BTC';
    P('fK', 18, 33, 1, stepIdx >= 2 ? 0.8 : 1);

    if (stepIdx === 0) {
      const c = $('fKc');
      let n = 0;
      const st = () => {
        c.textContent = hx(12);
        if (++n < 14 && !rmNow()) at(70, st);
      };
      st();
    } else if (!$('fKc').textContent) {
      $('fKc').textContent = hx(12);
    }

    P('fPub', null, null, stepIdx === 1 ? 1 : 0);
    fitH();
    requestAnimationFrame(() => {
      const st = $('fStage');
      if (!st) return;
      const W = st.clientWidth;
      ['fK', 'fMp', 'fS'].forEach((id) => {
        const e = $(id);
        if (!e || !e.style.left.endsWith('%')) return;
        const c = (parseFloat(e.style.left) / 100) * W;
        const h = e.offsetWidth / 2 + 4;
        if (c < h) e.style.left = h + 'px';
        else if (c > W - h) e.style.left = W - h + 'px';
      });
    });

    P('fS', stepIdx <= 4 ? 50 : stepIdx === 5 ? 24 : 42, stepIdx <= 4 ? 45 : stepIdx === 5 ? 87 : 85, stepIdx >= 2 && stepIdx <= 5 ? 1 : 0, stepIdx >= 5 ? 0.6 : 1);
    const st = $('fSt');
    if (stepIdx === 2 && !rmNow()) {
      let n = 0;
      st.textContent = '';
      const ty = () => {
        st.textContent = TX.slice(0, ++n);
        if (n < TX.length) at(60, ty);
      };
      at(400, ty);
    } else {
      st.textContent = TX;
    }

    $('fSe').classList.toggle('on', stepIdx >= 3);
    NX.forEach((x, i) => {
      const e = $('fN' + i);
      e.classList.remove('ok', 'led');
      if (stepIdx >= 4) {
        if (stepIdx === 4 && !rmNow()) {
          at(700 + Math.abs(i - 2.5) * 350, () => {
            e.classList.add('ok');
            buzz(6);
          });
        } else {
          e.classList.add('ok');
        }
      }
      if (stepIdx >= 8) {
        if (rmNow()) e.classList.add('led');
        else at(1800 + i * 200, () => e.classList.add('led'));
      }
    });

    P('fMp', stepIdx === 5 ? 24 : 17, stepIdx === 5 ? 83 : 84, stepIdx === 5 ? 1 : stepIdx > 5 ? 0.25 : 0);
    $('fMp').classList.toggle('hold', stepIdx === 5);
    P('fC1', 89, 85, stepIdx >= 6 ? 1 : 0);
    P('fC2', 77, 85, stepIdx >= 6 ? 1 : 0);
    P('fBk', stepIdx >= 7 ? 61 : 42, 85, stepIdx >= 6 ? 1 : 0);
    $('fBk').classList.toggle('fnd2', stepIdx >= 7);
    $('fBk').classList.toggle('lk', stepIdx >= 7);

    if (stepIdx === 6 || stepIdx === 7) {
      requestAnimationFrame(() => {
        const bk = $('fBk');
        const c2 = $('fC2');
        const c1 = $('fC1');
        const W = bk.parentNode.clientWidth;
        const leftPx = (e) => (parseFloat(e.style.left) / 100) * W;
        const bx = Math.min(leftPx(bk), W - 4 - c1.offsetWidth - 8 - c2.offsetWidth - 8 - bk.offsetWidth / 2);
        bk.style.left = (bx / W) * 100 + '%';
        const x2 = Math.max(leftPx(c2), leftPx(bk) + bk.offsetWidth / 2 + 8 + c2.offsetWidth / 2);
        const x1 = Math.max(leftPx(c1), x2 + c2.offsetWidth / 2 + 8 + c1.offsetWidth / 2);
        const ov = Math.max(0, x1 + c1.offsetWidth / 2 + 4 - W);
        c2.style.left = ((x2 - ov) / W) * 100 + '%';
        c1.style.left = ((x1 - ov) / W) * 100 + '%';
      });
    }

    const nn = $('fNn');
    if (stepIdx === 6 && !rmNow()) {
      let n = 0;
      const sp = () => {
        nn.textContent = hx(8);
        nn.classList.remove('ok');
        if (++n < 28) at(70, sp);
        else {
          nn.textContent = '0000' + hx(4);
          nn.classList.add('ok');
          burst($('fBk'), 10);
          buzz([10, 30, 10]);
        }
      };
      at(600, sp);
    } else {
      nn.textContent = stepIdx >= 6 ? '0000' + hx(4) : '';
      nn.classList.toggle('ok', stepIdx >= 6);
    }

    $('fBn').textContent = L('ブロック #3', 'Block #3');
    $('fBk').classList.toggle('htx', stepIdx >= 6);
    P('fCf', 50, 50, 0);
    const cr = $('fCr');
    P('fCr', 50, 85, stepIdx >= 8 ? 1 : 0);

    const bk = $('fBk');
    const mp = $('fMp');
    const L0 = bk.offsetLeft - bk.offsetWidth / 2;
    const mr = mp.offsetLeft + mp.offsetWidth / 2;
    const dv = $('fDv');
    dv.style.left = Math.min((mr + L0) / 2, mr + 12) + 'px';
    dv.style.top = bk.offsetTop + 'px';
    dv.style.opacity = stepIdx >= 7 ? 1 : 0;

    if (stepIdx >= 8) {
      ['fC1', 'fC2', 'fBk'].forEach((i) => {
        const e = $(i);
        e.style.transition = 'none';
        e.style.opacity = 0;
        void e.offsetWidth;
        setTimeout(() => (e.style.transition = ''), 60);
      });
      cr.style.transition = 'none';
      setTimeout(() => (cr.style.transition = ''), 60);
      cr.classList.remove('cmp', 'cmp2', 'cmp3');
      const D0 = Math.min((mr + L0) / 2, mr + 12);
      cr.style.left = D0 + 8 + 'px';
      cr.style.right = '0';
      cr.style.top = bk.offsetTop + 'px';
      cr.style.transform = 'translateY(calc(-50% - 11px))';
      const ba = $('fBal');
      ba.classList.add('pend');
      cr.innerHTML = `<div class="fwr">${[8, 7, 6, 5, 4]
        .map((n) => `<div class="fch lk fh">#${n}</div>`)
        .join('')}<div class="fblk htx lk"><small>${L('ブロック #3', 'Block #3')}</small><code class="ok">${
        nn.textContent
      }</code><span class="ftx">0.01 BTC</span><em id="fCn">${L('承認 1', '1 conf')}</em></div><div class="fch lk">#2</div><div class="fch">#1</div></div>`;
      const wr = cr.firstChild;
      const b3 = wr.querySelector('.fblk');
      const hs = [...wr.querySelectorAll('.fh')].reverse();
      const L0r = L0 - (D0 + 8);
      let s = 0;
      let f3 = 0;
      for (const c of ['', 'cmp', 'cmp2', 'cmp3']) {
        cr.classList.remove('cmp', 'cmp2', 'cmp3');
        if (c) cr.classList.add(...(c === 'cmp' ? ['cmp'] : c === 'cmp2' ? ['cmp', 'cmp2'] : ['cmp', 'cmp2', 'cmp3']));
        s = Math.abs(hs[1].offsetLeft - hs[0].offsetLeft);
        f3 = b3.offsetLeft;
        if (Math.max(L0r, 5 * s) + b3.offsetWidth <= cr.clientWidth - 2) break;
      }
      const txPos = (m) => Math.min(Math.max(L0r, m * s), cr.clientWidth - 2 - b3.offsetWidth) - f3;
      cr.style.setProperty('--mk', txPos(5) + f3 + b3.offsetWidth + 2 + 'px');
      wr.style.transition = 'none';
      wr.style.transform = `translateX(${txPos(0)}px)`;
      void wr.offsetWidth;
      wr.style.transition = '';
      let n = 1;
      const up = () => {
        n++;
        hs[n - 2].classList.add('on');
        wr.style.transform = `translateX(${txPos(n - 1)}px)`;
        $('fCn').textContent = L(`承認 ${n}`, `${n} conf`);
        buzz(6);
        if (n >= 6) {
          $('fCn').classList.add('ok');
          at(rmNow() ? 0 : 220, () => {
            ba.classList.remove('pend');
            const bb = $('fB');
            bb.classList.remove('got');
            void bb.offsetWidth;
            bb.classList.add('got');
            burst(bb, 12);
            buzz(20);
          });
        } else if (rmNow()) {
          up();
        } else {
          at(380, up);
        }
      };
      at(rmNow() ? 0 : 420, up);
    } else {
      cr.innerHTML = '';
      cr.style.right = '';
      cr.classList.remove('cmp', 'cmp2', 'cmp3');
      cr.style.removeProperty('--mk');
      $('fBal').classList.remove('pend');
    }
  };

  new ResizeObserver(() => {
    const w = S.clientWidth;
    if (!w || Math.abs(w - stageW) < 2) return;
    const first = !stageW;
    stageW = w;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const s = $('fStage');
      if (!s) return;
      s.style.height = '';
      if (currentK != null) pose(currentK);
      else if (!S.querySelector('.fsn')) {
        const kp = S.innerHTML;
        build();
        fitH();
        S.innerHTML = kp;
      }
    }, first ? 0 : 250);
  }).observe(S);

  const capFit = () => {
    const c = $('fCap');
    if (!c || !c.offsetWidth) return;
    const s = [ti.textContent, de.textContent, mo.textContent, mo.hidden];
    c.style.minHeight = '';
    let m = c.offsetHeight;
    L2.forEach((l) => {
      ti.textContent = `${L2.length}. ${T(l.querySelector('b').textContent)}`;
      de.textContent = T(l.querySelector('p').textContent);
      mo.textContent = T(l.querySelector('.more').textContent);
      mo.hidden = false;
      m = Math.max(m, c.offsetHeight);
    });
    [ti.textContent, de.textContent, mo.textContent, mo.hidden] = s;
    c.style.minHeight = m + 'px';
  };
  addEventListener('resize', () => {
    clearTimeout(capFitTimer);
    capFitTimer = setTimeout(capFit, 120);
  });
  new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && capFit()).observe($('fCap'));

  const A = [0.8, 2.4, 1.8, 2.1, 2.4, 1.8, 1.9, 0.9, 2.3];
  const dw = () => (rmNow() ? 4000 : Math.max(SP > 1 ? 6000 : 4500, A[k] * 1000 * SP + (SP > 1 ? 4500 : 3000)));
  const fb = $('fBar');
  const bar = (d) => {
    fb.style.transition = 'none';
    fb.style.width = '0';
    if (d) {
      fb.offsetWidth;
      fb.style.transition = `width ${d}ms linear`;
      fb.style.width = '100%';
    }
  };
  const stop = () => {
    clearTimeout(timer);
    timer = null;
    pb.textContent = T('▶ 再生');
    bar(0);
  };
  onLeave(() => {
    stop();
    clr();
  });

  const SPK =
    '<svg viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg>';

  const undone = () => {
    const d = $('fDone');
    if (d) d.remove();
    S.querySelectorAll('.fspk').forEach((e) => e.remove());
    $('fCap').hidden = false;
    document.querySelector('.fctl').hidden = false;
    document.querySelector('.fopt').hidden = false;
    S.classList.remove('fwin');
  };

  const set = (n) => {
    clr();
    if ($('fDone')) undone();
    k = n;
    L2.forEach((l, i) => {
      l.classList.toggle('on', i === k);
      l.classList.toggle('done', i < k);
    });
    if (k < 0) {
      currentK = null;
      S.innerHTML = '<div class="idle">₿</div>';
      ti.textContent = T('▶ 再生を押すと、最初から順番に進みます');
      de.textContent = '';
      mo.hidden = true;
      return;
    }
    const l = L2[k];
    pose(k);
    rate();
    ti.textContent = `${k + 1}. ${T(l.querySelector('b').textContent)}`;
    de.textContent = T(l.querySelector('p').textContent);
    mo.textContent = T(l.querySelector('.more').textContent);
    mo.hidden = false;
    mo.onclick = (e) => {
      e.preventDefault();
      stop();
      goByTitle(l.dataset.g);
    };
    if (k >= L2.length - 1 && timer) {
      const d = dw();
      stop();
      bar(d);
      tm.push(setTimeout(() => done(), d));
    }
  };

  const done = () => {
    if (currentChapterName() !== '全体の流れ') return;
    stop();
    if (k !== L2.length - 1) set(L2.length - 1);
    undone();
    L2.forEach((l) => {
      l.classList.remove('on');
      l.classList.add('done');
    });
    S.classList.add('fwin');
    for (let i = 0; i < 14; i++) {
      const e = document.createElement('i');
      e.className = 'fspk';
      e.innerHTML = SPK;
      e.style.left = 5 + Math.random() * 90 + '%';
      e.style.top = 5 + Math.random() * 85 + '%';
      e.style.animationDelay = Math.random() * 1.2 + 's';
      e.style.setProperty('--s', (0.5 + Math.random() * 0.9).toFixed(2));
      S.appendChild(e);
    }
    const d = document.createElement('div');
    d.id = 'fDone';
    d.className = 'fdone';
    d.setAttribute('role', 'status');
    d.innerHTML = `<div class="fdk">${SPK}<span>${L('全9ステップ完了', 'All 9 steps done')}</span>${SPK}</div><h3>${L(
      'おめでとう!<br>全体の流れをマスター',
      'Congratulations!<br>You mastered the whole flow'
    )}</h3><p>${L(
      '鍵・署名・ハッシュ・マイニング・承認。ボブに 0.01 BTC が届くまでを、ぜんぶ自分の手で進めました。',
      'Keys, signatures, hashing, mining and confirmations: you walked a 0.01 BTC payment all the way to Bob.'
    )}</p><div class="fdb"><button type="button" class="ghost" id="fdR">${L('最初から', 'Start over')}</button><button type="button" id="fdG">${L('ゲームで試す', 'Try the games')}</button><button type="button" id="fdN">${L('おわりにへ', 'To the closing')} →</button></div>`;
    const cap = $('fCap');
    cap.hidden = true;
    document.querySelector('.fctl').hidden = true;
    document.querySelector('.fopt').hidden = true;
    cap.after(d);
    $('fdR').onclick = () => {
      undone();
      set(0);
    };
    $('fdG').onclick = () => {
      undone();
      goByTitle('ゲーム');
    };
    $('fdN').onclick = () => {
      undone();
      goByTitle('おわりに');
    };
    confetti();
    buzz([30, 60, 30, 60, 120]);
    burst($('fB'), 18);
    d.querySelector('h3').setAttribute('tabindex', '-1');
    d.querySelector('h3').focus({ preventScroll: true });
  };

  const tick = () => {
    const d = dw();
    bar(d);
    timer = setTimeout(() => {
      set(k + 1);
      if (timer) tick();
    }, d);
  };

  pb.onclick = () => {
    if (timer) return stop();
    if (k >= L2.length - 1) k = -1;
    pb.textContent = T('⏸ 停止');
    timer = 1;
    set(k + 1);
    if (timer) tick();
  };

  $('fNext').onclick = () => {
    stop();
    if (k >= L2.length - 1) return done();
    set(k + 1);
  };
  $('fPrev').onclick = () => {
    stop();
    set(Math.max(0, k - 1));
  };
  $('fReset').onclick = () => {
    stop();
    set(-1);
  };

  L2.forEach((l, i) => {
    l.tabIndex = 0;
    l.setAttribute('role', 'button');
    l.onclick = (e) => {
      e.preventDefault();
      stop();
      set(i);
    };
    l.onkeydown = (e) => {
      if (e.target !== l) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        stop();
        set(i);
      }
    };
  });

  set(-1);
}

function initClosing() {
  const st = () =>
    L(
      '「さわってわかるビットコイン」\n4つのステージと3つのゲームをぜんぶクリアしました！\nハッシュもマイニングも署名も、さわってみると意外とわかります ₿',
      '“Touch & Learn Bitcoin”\nI finished all 4 stages and 3 games!\nHashing, mining and signatures make sense once you try them ₿'
    ) +
    '\n' +
    SITE_URL;
  $('share').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(st());
  $('share2').onclick = () => shareText(st());

  const trophy = document.querySelector('.trophy');
  if (trophy) {
    trophy.textContent = '';
    trophy.appendChild(bStack('big'));
  }
}

export function initStage4() {
  initFlowShow();
  initClosing();
}
