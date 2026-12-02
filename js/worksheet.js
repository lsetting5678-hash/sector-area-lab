(function () {
  'use strict';

  function buildSvgLeaf(sideCm, patternId) {
    return `
      <svg width="160" height="160" viewBox="-14 -20 164 154" aria-hidden="true">
        <defs>
          <pattern id="${patternId}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#000000" stroke-width="2" />
          </pattern>
        </defs>
        <rect x="10" y="10" width="100" height="100" fill="#ffffff" stroke="#000000" stroke-width="2.2" />
        <path d="M 10 110 A 100 100 0 0 1 110 10 A 100 100 0 0 1 10 110 Z" fill="url(#${patternId})" stroke="#000000" stroke-width="2.5" />
        <text x="60" y="-2" font-size="13" font-weight="700" text-anchor="middle">${sideCm} cm</text>
        <text x="124" y="65" font-size="13" font-weight="700" text-anchor="middle">${sideCm} cm</text>
      </svg>`;
  }

  function buildSvgPetals(sideCm, patternId) {
    return `
      <svg width="160" height="160" viewBox="-14 -20 164 154" aria-hidden="true">
        <defs>
          <pattern id="${patternId}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#000000" stroke-width="2" />
          </pattern>
        </defs>
        <rect x="10" y="10" width="100" height="100" fill="#ffffff" stroke="#000000" stroke-width="2.2" />
        <path d="M 10 10 A 50 50 0 0 1 60 60 A 50 50 0 0 1 10 10 Z" fill="url(#${patternId})" stroke="#000000" stroke-width="2" />
        <path d="M 110 10 A 50 50 0 0 1 60 60 A 50 50 0 0 1 110 10 Z" fill="url(#${patternId})" stroke="#000000" stroke-width="2" />
        <path d="M 10 110 A 50 50 0 0 1 60 60 A 50 50 0 0 1 10 110 Z" fill="url(#${patternId})" stroke="#000000" stroke-width="2" />
        <path d="M 110 110 A 50 50 0 0 1 60 60 A 50 50 0 0 1 110 110 Z" fill="url(#${patternId})" stroke="#000000" stroke-width="2" />
        <line x1="60" y1="10" x2="60" y2="110" stroke="#000000" stroke-width="1.2" stroke-dasharray="4 3" />
        <line x1="10" y1="60" x2="110" y2="60" stroke="#000000" stroke-width="1.2" stroke-dasharray="4 3" />
        <text x="60" y="-2" font-size="13" font-weight="700" text-anchor="middle">${sideCm} cm</text>
        <text x="124" y="65" font-size="13" font-weight="700" text-anchor="middle">${sideCm} cm</text>
      </svg>`;
  }

  function buildSvgCheeseCorners(sideCm, patternId) {
    return `
      <svg width="160" height="160" viewBox="-14 -20 164 154" aria-hidden="true">
        <defs>
          <pattern id="${patternId}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#000000" stroke-width="2" />
          </pattern>
        </defs>
        <rect x="10" y="10" width="100" height="100" fill="#ffffff" stroke="#000000" stroke-width="2.2" />
        <path d="M 10 10 L 110 10 L 110 110 A 100 100 0 0 0 10 10 Z" fill="url(#${patternId})" stroke="#000000" stroke-width="2" />
        <path d="M 10 10 L 10 110 L 110 110 A 100 100 0 0 1 10 10 Z" fill="url(#${patternId})" stroke="#000000" stroke-width="2" />
        <text x="60" y="-2" font-size="13" font-weight="700" text-anchor="middle">${sideCm} cm</text>
        <text x="124" y="65" font-size="13" font-weight="700" text-anchor="middle">${sideCm} cm</text>
      </svg>`;
  }

  const QUESTIONS = [
    {
      num: 1,
      title: '正方形邊長 10 公分，求中間斜線葉子的面積大約是多少？',
      svg: buildSvgLeaf(10, 'ws-pat-1'),
      ans: '57',
      versions: {
        A: `
          <div class="ws-free-box"><span class="ws-blank-line" style="border:none; text-align:left;">10×10×3.14×1/4＝78.5；78.5×2－10×10＝57</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">57</span> 平方公分</div>`,
        B: `
          <div>提示：葉子 ＝ 2 個 1/4 圓 － 正方形</div>
          <div class="ws-free-box"><span class="ws-blank-line" style="border:none; text-align:left;">78.5×2－100＝57</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">57</span> 平方公分</div>`,
        C: `
          <div>① 1/4 圓：10×10×3.14×1/4＝<span class="ws-blank-line">78.5</span></div>
          <div>② 兩個 1/4 圓：78.5×2＝<span class="ws-blank-line">157</span></div>
          <div>③ 正方形：10×10＝<span class="ws-blank-line">100</span></div>
          <div>④ 扣掉重疊正方形：157－100＝<span class="ws-blank-line">57</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">57</span> 平方公分</div>`
      }
    },
    {
      num: 2,
      title: '正方形邊長 4 公分，求內部四葉斜線花瓣的面積大約是多少？',
      svg: buildSvgPetals(4, 'ws-pat-2'),
      ans: '9.12',
      versions: {
        A: `
          <div class="ws-free-box"><span class="ws-blank-line" style="border:none; text-align:left;">4÷2＝2；(2×2×3.14×1/4×2－2×2)×4＝9.12</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">9.12</span> 平方公分</div>`,
        B: `
          <div>提示：先算 1 個半片花瓣（小 1/4 圓 － 小三角形），再 × 8</div>
          <div class="ws-free-box"><span class="ws-blank-line" style="border:none; text-align:left;">(3.14－2)×8＝1.14×8＝9.12</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">9.12</span> 平方公分</div>`,
        C: `
          <div>① 半徑（小格邊長）：4÷2＝<span class="ws-blank-line">2</span></div>
          <div>② 小 1/4 圓：2×2×3.14×1/4＝<span class="ws-blank-line">3.14</span></div>
          <div>③ 1 個半片花瓣：3.14－2×2÷2＝<span class="ws-blank-line">1.14</span></div>
          <div>④ 8 個半片花瓣：1.14×8＝<span class="ws-blank-line">9.12</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">9.12</span> 平方公分</div>`
      }
    },
    {
      num: 3,
      title: '正方形邊長 40 公分，求外面兩塊斜線起司角落的面積總和大約是多少？',
      svg: buildSvgCheeseCorners(40, 'ws-pat-3'),
      ans: '688',
      versions: {
        A: `
          <div class="ws-free-box"><span class="ws-blank-line" style="border:none; text-align:left;">40×40＝1600；40×40×3.14×1/4＝1256；(1600－1256)×2＝688</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">688</span> 平方公分</div>`,
        B: `
          <div>提示：兩塊角落一樣大，先算 1 塊（正方形 － 1/4 圓），再 × 2</div>
          <div class="ws-free-box"><span class="ws-blank-line" style="border:none; text-align:left;">1600－1256＝344；344×2＝688</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">688</span> 平方公分</div>`,
        C: `
          <div>① 正方形：40×40＝<span class="ws-blank-line">1600</span></div>
          <div>② 1/4 圓：40×40×3.14×1/4＝<span class="ws-blank-line">1256</span></div>
          <div>③ 1 塊角落：1600－1256＝<span class="ws-blank-line">344</span></div>
          <div>④ 兩塊角落：344×2＝<span class="ws-blank-line">688</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">688</span> 平方公分</div>`
      }
    },
    {
      num: 4,
      title: '正方形邊長 20 公分，求中間斜線葉子的面積大約是多少？',
      svg: buildSvgLeaf(20, 'ws-pat-4'),
      ans: '228',
      versions: {
        A: `
          <div class="ws-free-box"><span class="ws-blank-line" style="border:none; text-align:left;">20×20×3.14×1/4×2－20×20＝228</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">228</span> 平方公分</div>`,
        B: `
          <div>提示：兩個 1/4 圓相加，減掉重疊的 1 個正方形</div>
          <div class="ws-free-box"><span class="ws-blank-line" style="border:none; text-align:left;">314×2－400＝228</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">228</span> 平方公分</div>`,
        C: `
          <div>① 1/4 圓：20×20×3.14×1/4＝<span class="ws-blank-line">314</span></div>
          <div>② 兩個 1/4 圓：314×2＝<span class="ws-blank-line">628</span></div>
          <div>③ 正方形：20×20＝<span class="ws-blank-line">400</span></div>
          <div>④ 葉子面積：628－400＝<span class="ws-blank-line">228</span></div>
          <div class="ws-ans-line">答：大約 <span class="ws-blank-line">228</span> 平方公分</div>`
      }
    }
  ];

  const wsState = {
    version: 'C',   // 'A' | 'B' | 'C'
    perPage: 2,     // 2 | 1 (18pt-20pt 放大版)
    showAnswers: false
  };

  function render() {
    const container = document.getElementById('worksheet-pages');
    if (!container) return;

    const pages = [];
    for (let i = 0; i < QUESTIONS.length; i += wsState.perPage) {
      pages.push(QUESTIONS.slice(i, i + wsState.perPage));
    }

    const verLabel = wsState.version === 'A' ? 'A版：獨立作答' : (wsState.version === 'B' ? 'B版：部分提示' : 'C版：完整鷹架');
    const modeLabel = wsState.showAnswers ? '【教師解答版】' : '';

    container.innerHTML = pages.map((pageQuestions, pageIdx) => `
      <article class="a4-page ${wsState.perPage === 1 ? 'is-large-layout' : ''}" aria-label="A4 學習單第 ${pageIdx + 1} 頁">
        <header class="ws-page-header">
          <h3 class="ws-page-title">六年級數學：複合扇形面積學習單（${verLabel}）${modeLabel}</h3>
          <div class="ws-student-meta">班級：______ 姓名：__________</div>
        </header>
        <div class="ws-questions-list">
          ${pageQuestions.map((q) => `
            <section class="ws-question-card">
              <div class="ws-q-head">
                <h4 class="ws-q-title">第 ${q.num} 題：${q.title}</h4>
                <span class="ws-scaffold-tag">${verLabel}</span>
              </div>
              <div class="ws-q-body">
                <div class="ws-diagram">${q.svg}</div>
                <div class="ws-work-area ${wsState.showAnswers ? 'show-answers' : ''}">
                  ${q.versions[wsState.version]}
                </div>
              </div>
            </section>
          `).join('')}
        </div>
        <footer class="ws-page-footer">圓周率用 3.14 計算｜第 ${pageIdx + 1} 頁 / 共 ${pages.length} 頁</footer>
      </article>
    `).join('');
  }

  function init() {
    document.querySelectorAll('[data-ws-ver]').forEach((btn) => {
      btn.addEventListener('click', () => {
        wsState.version = btn.dataset.wsVer;
        document.querySelectorAll('[data-ws-ver]').forEach((b) => b.classList.toggle('is-active', b === btn));
        render();
      });
    });

    document.querySelectorAll('[data-ws-layout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        wsState.perPage = Number(btn.dataset.wsLayout);
        document.querySelectorAll('[data-ws-layout]').forEach((b) => b.classList.toggle('is-active', b === btn));
        render();
      });
    });

    const btnAns = document.getElementById('btn-ws-toggle-ans');
    const btnPrint = document.getElementById('btn-ws-print');

    if (btnAns) {
      btnAns.addEventListener('click', () => {
        wsState.showAnswers = !wsState.showAnswers;
        btnAns.textContent = wsState.showAnswers ? '👁 教師解答版：開' : '👁 教師解答版：關';
        render();
      });
    }

    if (btnPrint) {
      btnPrint.addEventListener('click', () => window.print());
    }

    render();
  }

  window.Worksheet = {
    init,
    render
  };
})();
