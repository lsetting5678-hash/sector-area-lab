(function () {
  'use strict';

  /** 關卡五：A4 黑白省墨學習單（每頁固定排 2 題，4 題自動分 2 頁） */
  function buildSvgLeaf(sideCm, patternId) {
    return `
      <svg width="160" height="160" viewBox="-14 -20 164 154" aria-hidden="true">
        <defs>
          <pattern id="${patternId}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#000000" stroke-width="2" />
          </pattern>
        </defs>
        <rect x="10" y="10" width="100" height="100" fill="#ffffff" stroke="#000000" stroke-width="2.2" />
        <path d="M 10 110 A 100 100 0 0 1 110 10 A 100 100 0 0 1 10 110 Z" fill="url(#${patternId})" stroke="#000000" stroke-width="2.2" />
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
      scaffold: '鷹架 1：完整引導填空',
      title: '正方形邊長 10 公分，求中間斜線葉子的面積大約是多少？',
      svg: buildSvgLeaf(10, 'ws-pat-1'),
      workHtml: `
        <div>① 正方形面積：10 × 10 ＝ <span class="ws-blank-line">100</span></div>
        <div>② 1/4 圓面積：10 × 10 × 3.14 × 1/4 ＝ <span class="ws-blank-line">78.5</span></div>
        <div>③ 1 塊白色角落：100 － <span class="ws-blank-line">78.5</span> ＝ <span class="ws-blank-line">21.5</span></div>
        <div>④ 葉子面積：100 － 21.5 × 2 ＝ <span class="ws-blank-line">57</span></div>
        <div class="ws-ans-line">答：大約 <span class="ws-blank-line">57</span> 平方公分</div>
      `
    },
    {
      num: 2,
      scaffold: '鷹架 2：半引導填空',
      title: '正方形邊長 4 公分，求內部四葉斜線花瓣的面積大約是多少？',
      svg: buildSvgPetals(4, 'ws-pat-2'),
      workHtml: `
        <div>① 半徑（1 小格邊長）：4 ÷ 2 ＝ <span class="ws-blank-line">2</span></div>
        <div>② 小 1/4 圓 － 小三角形 ＝ <span class="ws-blank-line">3.14</span> － <span class="ws-blank-line">2</span> ＝ <span class="ws-blank-line">1.14</span></div>
        <div>③ 共有 8 個弓形：<span class="ws-blank-line">1.14</span> × 8 ＝ <span class="ws-blank-line">9.12</span></div>
        <div class="ws-ans-line">答：大約 <span class="ws-blank-line">9.12</span> 平方公分</div>
      `
    },
    {
      num: 3,
      scaffold: '鷹架 3：關鍵提示',
      title: '正方形邊長 40 公分，求外面兩塊斜線起司角落的面積總和大約是多少？',
      svg: buildSvgCheeseCorners(40, 'ws-pat-3'),
      workHtml: `
        <div>提示：先算正方形 → 再算 1/4 圓 → 減出 1 塊角落 → × 2</div>
        <div class="ws-free-box">
          <div class="ws-blank-line" style="border:none; width:100%; text-align:left;">
            40×40＝1600，40×40×3.14×1/4＝1256，1600－1256＝344，344×2＝688
          </div>
        </div>
        <div class="ws-ans-line">答：大約 <span class="ws-blank-line">688</span> 平方公分</div>
      `
    },
    {
      num: 4,
      scaffold: '鷹架 4：獨立挑戰',
      title: '正方形邊長 20 公分，請自己寫出算式，求出中間斜線葉子的面積大約是多少？',
      svg: buildSvgLeaf(20, 'ws-pat-4'),
      workHtml: `
        <div class="ws-free-box">
          <div class="ws-blank-line" style="border:none; width:100%; text-align:left;">
            20×20＝400，20×20×3.14×1/4＝314，400－314＝86，400－86×2＝228
          </div>
        </div>
        <div class="ws-ans-line">答：大約 <span class="ws-blank-line">228</span> 平方公分</div>
      `
    }
  ];

  let showAnswers = false;

  function render() {
    const container = document.getElementById('worksheet-pages');
    if (!container) return;

    // 每頁固定排 2 題，4 題分為 2 頁
    const pages = [QUESTIONS.slice(0, 2), QUESTIONS.slice(2, 4)];
    container.innerHTML = pages.map((pageQuestions, pageIdx) => `
      <article class="a4-page" aria-label="A4 學習單第 ${pageIdx + 1} 頁">
        <header class="ws-page-header">
          <h3 class="ws-page-title">六年級數學：複合扇形面積學習單（第 ${pageIdx + 1} 頁）</h3>
          <div class="ws-student-meta">班級：______ 姓名：__________</div>
        </header>
        <div class="ws-questions-list">
          ${pageQuestions.map((q) => `
            <section class="ws-question-card">
              <div class="ws-q-head">
                <h4 class="ws-q-title">第 ${q.num} 題：${q.title}</h4>
                <span class="ws-scaffold-tag">${q.scaffold}</span>
              </div>
              <div class="ws-q-body">
                <div class="ws-diagram">${q.svg}</div>
                <div class="ws-work-area ${showAnswers ? 'show-answers' : ''}">
                  ${q.workHtml}
                </div>
              </div>
            </section>
          `).join('')}
        </div>
        <footer class="ws-page-footer">圓周率用 3.14 計算｜第 ${pageIdx + 1} 頁 / 共 2 頁</footer>
      </article>
    `).join('');
  }

  function init() {
    const btnAns = document.getElementById('btn-ws-toggle-ans');
    const btnPrint = document.getElementById('btn-ws-print');

    if (btnAns) {
      btnAns.addEventListener('click', () => {
        showAnswers = !showAnswers;
        btnAns.textContent = showAnswers ? '🙈 隱藏參考答案' : '👁 顯示參考答案';
        render();
      });
    }

    if (btnPrint) {
      btnPrint.addEventListener('click', () => {
        window.print();
      });
    }

    render();
  }

  window.Worksheet = {
    init,
    render
  };
})();
