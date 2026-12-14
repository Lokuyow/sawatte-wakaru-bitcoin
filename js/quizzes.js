import { L, LOC, T, bStack, keepClear } from './core.js';
import { chs } from './nav.js';

export function initQuizzes() {
  const QD = [
    {
      t: 'ハッシュ',
      q: [
        '試してみよう: 「。」を1個足したら、ハッシュはどうなる?',
        ['ちょっとだけ変わる', 'まったく別のものになる', '変わらない'],
        1,
        '1文字でも変わると、指紋はほぼ全部入れかわります。だから改ざんがすぐバレます。',
      ],
    },
    {
      t: 'チェーン',
      q: [
        'ブロック#1のデータを書きかえたら、こわれるのはどこ?',
        ['ブロック#1だけ', '#1より前ぜんぶ', '#1の次から後ろぜんぶ'],
        2,
        '#1のハッシュが変わるので、それを「前のハッシュ」として持っている#2以降がつながらなくなります。',
      ],
    },
    {
      t: '署名',
      q: [
        '署名を確かめるのに必要なのはどれ?',
        ['公開鍵', '秘密鍵', 'パスワード'],
        0,
        '確認は公開鍵だけでできます。秘密鍵は署名する本人だけが持っておくものです。',
      ],
    },
    {
      t: '台帳',
      q: [
        '取引がとおったあと、世界のノードの台帳はどうなる?',
        ['みんな同じ内容になる', '送った人のノードだけ書きかわる', '中央のサーバーが1つにまとめて更新する'],
        0,
        '世界中のノードが、それぞれ同じ台帳のコピーを持っています。とおった取引は、全員の台帳に同じように記録されます。',
      ],
    },
    {
      t: '報酬半減',
      q: [
        '発行されるビットコインの合計は?',
        ['無限に増える', 'ぴったり2100万BTC', '2100万BTC少し手前で止まる'],
        2,
        '報酬が半分ずつになっていくので、合計は2100万BTCにじわじわ近づき、わずかに下回る約2099万9999.9769BTCで止まります。',
      ],
    },
    {
      t: '鍵の強さ',
      q: [
        '秘密鍵が他人に当てられないいちばんの理由は?',
        ['ひみつの計算式で作るから', '組み合わせが数えきれないほど多いから', '銀行が守っているから'],
        1,
        '秘密鍵はただのランダムな数。でも組み合わせが約10の77乗通りもあるので、総当たりでは当てられません。',
      ],
    },
    {
      t: '手数料',
      q: [
        '混んでいるとき、早くブロックに入れてもらうには?',
        ['手数料を高くする', '取引を何回も送る', '金額を小さくする'],
        0,
        'マイナーはサイズあたりの手数料(手数料率)が高い取引から順にブロックに入れます。',
      ],
    },
    {
      t: 'ライトニング',
      q: [
        'ライトニングで100回払ったら、ブロックに記録されるのは?',
        ['100回', '開く・閉じるの2回だけ', '0回'],
        1,
        'チャンネルの中の支払いはブロックの外。記録されるのは開くときと閉じるときだけです。',
      ],
    },
    {
      t: 'かたまり',
      q: [
        L('2.5コイン玉から1だけ送ると、その玉はどうなる?', 'If you send 1 from a 2.5-coin piece, what happens to that piece?'),
        [
          L('1.5コイン玉に小さくなる', 'It shrinks into a 1.5-coin piece'),
          L('使用済みになり、おつりの1.5は新しいコイン玉になる', 'It is spent, and the 1.5 of change is a new coin'),
          L('1玉と0.5玉が1.5に合体する', 'The 1-coin and the 0.5-coin merge into 1.5'),
        ],
        1,
        L(
          '玉は削れません。2.5コイン玉はまるごと使われ、ボブに新しい1コイン玉、アリスに新しい1.5コイン玉ができます。同じ額の玉が2枚あっても、それは2枚の別々の玉です。',
          'A piece cannot be shaved down. The 2.5-coin piece is spent whole. Bob gets a new 1-coin piece, and Alice gets a new 1.5-coin piece. Two pieces with the same amount are still two separate coins.'
        ),
      ],
    },
    {
      t: 'マイニング',
      q: [
        L(
          'マイナーが急に増えたとき、ブロックの間隔をおよそ10分に保つには?',
          'When the number of miners suddenly jumps, what keeps blocks about 10 minutes apart?'
        ),
        [
          L('採掘難易度を上げる', 'Difficulty goes up'),
          L('採掘難易度を下げる', 'Difficulty goes down'),
          L('採掘難易度は変えない', 'Difficulty stays the same'),
        ],
        0,
        L(
          `計算する人が増えると、調整しなければブロックは早く見つかります。採掘難易度を上げて、目標のおよそ10分に戻します。調整は${(2016).toLocaleString(LOC)}ブロックごとです。目標どおりならおよそ2週間に1回で、そのあいだに計算力が変わると実際の日数は前後します。`,
          `More miners would find blocks faster if difficulty stayed put. Difficulty is raised so the target returns to about 10 minutes. The adjustment happens every ${(2016).toLocaleString(LOC)} blocks. If blocks stay on target that is about once every two weeks, and if hashrate changes during those blocks the actual number of days varies.`
        ),
      ],
    },
    {
      t: 'ブロックが届く',
      q: [
        L(
          'ブロックの間隔が数秒しかなかったら、何が増える?',
          'If blocks came only seconds apart, what would increase?'
        ),
        [
          L('届く前に次が見つかり、枝分かれが増える', 'The next block is often found before the last one arrives, so forks increase'),
          L('手数料だけが増える', 'Only fees increase'),
          L('2100万枚の上限が増える', 'The 21 million cap increases'),
        ],
        0,
        L(
          '前のブロックが世界のノードに届く前に次が見つかると、チェーンが枝分かれ（フォーク）しやすくなります。およそ10分という間隔は、届く時間を確保するための目標です。その間隔を保つ調整は、2-3で見たとおりです。',
          'If the next block is found before the previous one has reached nodes around the world, the chain forks more often. The roughly 10-minute gap is the target that leaves time for a block to arrive. How that gap is kept is the adjustment from 2-3.'
        ),
      ],
    },
  ];

  QD.forEach(({ t, q: [q, o, k, e] }) => {
    const i = chs.findIndex((c) => c.dataset.t === t);
    if (i < 0) {
      console.warn('quiz skipped (chapter not found):', t);
      return;
    }
    try {
      const d = document.createElement('div');
      d.className = 'quiz';
      d.innerHTML = `<h3>💡 1問クイズ</h3><p>${q}</p><div class="opts">${o
        .map((x, j) => `<button data-j="${j}">${x}</button>`)
        .join('')}</div><div class="ans" hidden></div>`;
      chs[i].append(d);

      d.querySelectorAll('button').forEach((b) => {
        b.onclick = () => {
          if (d.dataset.done) return;
          d.dataset.done = '1';
          const ok = +b.dataset.j === k;
          d.querySelectorAll('button').forEach((x) => {
            x.disabled = true;
            if (+x.dataset.j === k) x.classList.add('right');
          });
          if (!ok) b.classList.add('wrong', 'shake');
          else if (!b.querySelector('.bst')) b.appendChild(bStack('mini'));

          const a = d.querySelector('.ans');
          a.hidden = false;
          a.innerHTML = '<span class="wic" aria-hidden="true">' + (ok ? '⭕' : '❌') + '</span>';
          a.append(document.createTextNode((ok ? L('せいかい! ', 'Correct! ') : L('ざんねん! ', 'Wrong! ')) + T(e)));
          requestAnimationFrame(() => keepClear(a));
        };
      });
    } catch (err) {
      console.warn('quiz attach failed:', t, err);
    }
  });
}
