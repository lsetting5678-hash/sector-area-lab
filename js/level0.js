(function () {
  'use strict';

  const CATEGORIES = [
    { id: 'recognize', name: '1. 辨認基本圖形' },
    { id: 'match', name: '2. 配對相同圖形' },
    { id: 'rotate', name: '3. 旋轉後相同圖形' },
    { id: 'invariance', name: '4. 移動旋轉面積不變' },
    { id: 'role', name: '5. 分辨目標與扣除' }
  ];

  function shapeSvg(type, opts) {
    const o = opts || {};
    const rot = o.rotate || 0;
    const fill = o.fill || 'rgba(59,130,246,0.28)';
    const stroke = o.stroke || '#2563eb';
    const dash = o.dash ? 'stroke-dasharray="5 3"' : '';
    const inner = (() => {
      if (type === 'square') {
        return `<rect x="18" y="18" width="64" height="64" fill="${fill}" stroke="${stroke}" stroke-width="3.5" ${dash}/>`;
      }
      if (type === 'triangle') {
        return `<polygon points="18,18 82,18 18,82" fill="${fill}" stroke="${stroke}" stroke-width="3.5" ${dash}/>`;
      }
      if (type === 'circle') {
        return `<circle cx="50" cy="50" r="34" fill="${fill}" stroke="${stroke}" stroke-width="3.5" ${dash}/>`;
      }
      if (type === 'quarter') {
        return `<path d="M 18 18 L 82 18 A 64 64 0 0 1 18 82 Z" fill="${fill}" stroke="${stroke}" stroke-width="3.5" ${dash}/>`;
      }
      if (type === 'leaf') {
        return `<path d="M 18 82 A 64 64 0 0 1 82 18 A 64 64 0 0 1 18 82 Z" fill="${fill}" stroke="${stroke}" stroke-width="3.5" ${dash}/>`;
      }
      return `<path d="M 18 18 L 82 18 L 82 82 A 64 64 0 0 0 18 18 Z" fill="${fill}" stroke="${stroke}" stroke-width="3.5" ${dash}/>`;
    })();

    return `<svg viewBox="0 0 100 100" class="l0-svg" aria-hidden="true">
      <g transform="rotate(${rot}, 50, 50)">${inner}</g>
    </svg>`;
  }

  /** 5 種練習 × 每種 3 題 ＝ 15 題 */
  const QUESTIONS = [
    // 1. 辨認基本圖形 (3 題)
    {
      cat: 'recognize',
      prompt: '請點選哪一個是「四分之一圓」？',
      voice: '請點選哪一個是四分之一圓。',
      options: [
        { id: 'a', label: '圖形 A', svg: shapeSvg('square') },
        { id: 'b', label: '圖形 B', svg: shapeSvg('quarter'), correct: true },
        { id: 'c', label: '圖形 C', svg: shapeSvg('triangle') }
      ],
      hint: '四分之一圓有兩條直直的半徑，加上一條彎彎的弧線。'
    },
    {
      cat: 'recognize',
      prompt: '請點選哪一個是「直角三角形」？',
      voice: '請點選哪一個是直角三角形。',
      options: [
        { id: 'a', label: '圖形 A', svg: shapeSvg('triangle'), correct: true },
        { id: 'b', label: '圖形 B', svg: shapeSvg('circle') },
        { id: 'c', label: '圖形 C', svg: shapeSvg('quarter') }
      ],
      hint: '三角形有三條直直的邊，沒有彎彎的弧線。'
    },
    {
      cat: 'recognize',
      prompt: '請點選哪一個是「正方形」？',
      voice: '請點選哪一個是正方形。',
      options: [
        { id: 'a', label: '圖形 A', svg: shapeSvg('circle') },
        { id: 'b', label: '圖形 B', svg: shapeSvg('quarter') },
        { id: 'c', label: '圖形 C', svg: shapeSvg('square'), correct: true }
      ],
      hint: '正方形有四條一樣長的直邊，和四個直角。'
    },

    // 2. 配對相同圖形 (3 題)
    {
      cat: 'match',
      prompt: '請找出和左邊「四分之一圓」一模一樣的圖形：',
      voice: '請找出和左邊四分之一圓一模一樣的圖形。',
      referenceSvg: shapeSvg('quarter', { fill: 'rgba(21,128,61,0.28)', stroke: '#14532d' }),
      options: [
        { id: 'a', label: '配對 A', svg: shapeSvg('quarter'), correct: true },
        { id: 'b', label: '配對 B', svg: shapeSvg('triangle') },
        { id: 'c', label: '配對 C', svg: shapeSvg('leaf') }
      ],
      hint: '仔細看弧線的彎度，跟左邊一樣有兩條直線和一條弧線！'
    },
    {
      cat: 'match',
      prompt: '請找出和左邊「起司角落」一模一樣的圖形：',
      voice: '請找出和左邊起司角落一模一樣的圖形。',
      referenceSvg: shapeSvg('corner', { fill: 'rgba(21,128,61,0.28)', stroke: '#14532d' }),
      options: [
        { id: 'a', label: '配對 A', svg: shapeSvg('square') },
        { id: 'b', label: '配對 B', svg: shapeSvg('corner'), correct: true },
        { id: 'c', label: '配對 C', svg: shapeSvg('circle') }
      ],
      hint: '起司角落有一個尖尖的直角，加上向內凹的弧線。'
    },
    {
      cat: 'match',
      prompt: '請找出和左邊「葉子」一模一樣的圖形：',
      voice: '請找出和左邊葉子一模一樣的圖形。',
      referenceSvg: shapeSvg('leaf', { fill: 'rgba(21,128,61,0.28)', stroke: '#14532d' }),
      options: [
        { id: 'a', label: '配對 A', svg: shapeSvg('quarter') },
        { id: 'b', label: '配對 B', svg: shapeSvg('corner') },
        { id: 'c', label: '配對 C', svg: shapeSvg('leaf'), correct: true }
      ],
      hint: '葉子是由兩條彎彎的弧線夾出來的形狀。'
    },

    // 3. 辨認旋轉後的相同圖形 (3 題)
    {
      cat: 'rotate',
      prompt: '先按「示範旋轉 90°」看圖形轉動，再選出轉動後一樣的圖形：',
      voice: '先按示範旋轉，看清楚方向後，選出轉動後一樣的圖形。',
      demoShape: 'quarter',
      demoRotate: 90,
      options: [
        { id: 'a', label: '選項 A', svg: shapeSvg('quarter', { rotate: 90 }), correct: true },
        { id: 'b', label: '選項 B', svg: shapeSvg('triangle', { rotate: 90 }) },
        { id: 'c', label: '選項 C', svg: shapeSvg('square', { rotate: 90 }) }
      ],
      hint: '四分之一圓轉了 90 度，形狀還是四分之一圓，只是開口換邊了！'
    },
    {
      cat: 'rotate',
      prompt: '先看「直角三角形」旋轉 180°，哪一個是轉動後的圖形？',
      voice: '先看直角三角形旋轉一百八十度，選出轉動後的圖形。',
      demoShape: 'triangle',
      demoRotate: 180,
      options: [
        { id: 'a', label: '選項 A', svg: shapeSvg('quarter', { rotate: 180 }) },
        { id: 'b', label: '選項 B', svg: shapeSvg('triangle', { rotate: 180 }), correct: true },
        { id: 'c', label: '選項 C', svg: shapeSvg('corner', { rotate: 180 }) }
      ],
      hint: '直角三角形轉 180 度後，三條直邊還是一樣長。'
    },
    {
      cat: 'rotate',
      prompt: '先看「起司角落」旋轉 90°，哪一個是轉動後的圖形？',
      voice: '先看起司角落旋轉九十度，選出轉動後的圖形。',
      demoShape: 'corner',
      demoRotate: 90,
      options: [
        { id: 'a', label: '選項 A', svg: shapeSvg('leaf', { rotate: 90 }) },
        { id: 'b', label: '選項 B', svg: shapeSvg('square') },
        { id: 'c', label: '選項 C', svg: shapeSvg('corner', { rotate: 90 }), correct: true }
      ],
      hint: '轉動後依然是外凸直角、內凹弧線的起司角落。'
    },

    // 4. 理解移動、旋轉不會改變面積 (3 題)
    {
      cat: 'invariance',
      prompt: '把「綠色四分之一圓」往右移動後，它的面積會改變嗎？',
      voice: '把綠色四分之一圓往右移動後，它的面積會改變嗎？',
      invarianceAction: 'move',
      demoShape: 'quarter',
      options: [
        { id: 'a', label: '變大了', textOnly: true },
        { id: 'b', label: '一樣大（不變）', textOnly: true, correct: true },
        { id: 'c', label: '變小了', textOnly: true }
      ],
      hint: '只是搬家換位置，圖形沒有剪掉也沒有變大，所以面積一樣大！'
    },
    {
      cat: 'invariance',
      prompt: '把「藍色三角形」旋轉 90 度後，它的面積會改變嗎？',
      voice: '把藍色三角形旋轉九十度後，它的面積會改變嗎？',
      invarianceAction: 'rotate',
      demoShape: 'triangle',
      options: [
        { id: 'a', label: '一樣大（不變）', textOnly: true, correct: true },
        { id: 'b', label: '變大了', textOnly: true },
        { id: 'c', label: '變小了', textOnly: true }
      ],
      hint: '轉動方向不會改變圖形的大小，面積完全一樣！'
    },
    {
      cat: 'invariance',
      prompt: '把兩塊分離的起司角落「合起來」，總面積會改變嗎？',
      voice: '把兩塊分離的起司角落合起來，總面積會改變嗎？',
      invarianceAction: 'move',
      demoShape: 'corner',
      options: [
        { id: 'a', label: '變小了', textOnly: true },
        { id: 'b', label: '變大了', textOnly: true },
        { id: 'c', label: '一樣大（不變）', textOnly: true, correct: true }
      ],
      hint: '拼合沒有重疊也沒有漏掉，總面積完全不會變！'
    },

    // 5. 分辨原圖、目標面積及需要扣掉的面積 (3 題)
    {
      cat: 'role',
      prompt: '看顏色與框線：哪一塊代表「要求算的目標面積」（綠色粗框）？',
      voice: '看顏色與框線，哪一塊代表要求算的目標面積？',
      options: [
        { id: 'a', label: '目標面積', svg: shapeSvg('leaf', { fill: 'rgba(21,128,61,0.35)', stroke: '#14532d' }), correct: true },
        { id: 'b', label: '扣掉的面積', svg: shapeSvg('corner', { fill: 'rgba(239,68,68,0.25)', stroke: '#dc2626', dash: true }) },
        { id: 'c', label: '原位虛線框', svg: shapeSvg('square', { fill: 'transparent', stroke: '#94a3b8', dash: true }) }
      ],
      hint: '綠色＋粗實線框，永遠代表「我們要算的目標面積」。'
    },
    {
      cat: 'role',
      prompt: '看顏色與框線：哪一塊代表「需要扣掉的面積」（淡紅虛線框）？',
      voice: '哪一塊代表需要扣掉的面積？',
      options: [
        { id: 'a', label: '綠色目標區', svg: shapeSvg('leaf', { fill: 'rgba(21,128,61,0.35)', stroke: '#14532d' }) },
        { id: 'b', label: '淡紅扣掉區', svg: shapeSvg('triangle', { fill: 'rgba(239,68,68,0.25)', stroke: '#dc2626', dash: true }), correct: true },
        { id: 'c', label: '藍色操作片', svg: shapeSvg('quarter', { fill: 'rgba(59,130,246,0.3)', stroke: '#2563eb' }) }
      ],
      hint: '淡紅色＋虛線框，代表「要減掉、不要的部分」。'
    },
    {
      cat: 'role',
      prompt: '圖形搬走後，留在原本位置的「灰色虛線空框」代表什麼？',
      voice: '圖形搬走後，留在原本位置的灰色虛線空框代表什麼？',
      options: [
        { id: 'a', label: '圖形原本的位置', svg: shapeSvg('quarter', { fill: 'transparent', stroke: '#94a3b8', dash: true }), correct: true },
        { id: 'b', label: '最後答案', svg: shapeSvg('leaf', { fill: 'rgba(21,128,61,0.35)', stroke: '#14532d' }) },
        { id: 'c', label: '要扣掉的面積', svg: shapeSvg('corner', { fill: 'rgba(239,68,68,0.25)', stroke: '#dc2626', dash: true }) }
      ],
      hint: '灰色虛線框幫助我們記得圖形「原本住在哪裡」，不會迷路！'
    }
  ];

  const state = {
    index: 0,
    completed: new Set(),
    demoRotated: false,
    onEnterFormal: null
  };

  function render() {
    const container = document.getElementById('level0-container');
    if (!container) return;

    const q = QUESTIONS[state.index];
    const catIdx = CATEGORIES.findIndex((c) => c.id === q.cat);

    container.innerHTML = `
      <div class="l0-header">
        <div class="l0-title-wrap">
          <span class="q-tag">關卡 0｜先備圖形概念</span>
          <h2 class="l0-title">第 ${state.index + 1} / ${QUESTIONS.length} 題：${CATEGORIES[catIdx].name}</h2>
        </div>
        <button type="button" id="btn-l0-skip" class="step-nav-btn step-nav-btn-primary">
          直接進入正式關卡 1 ➡
        </button>
      </div>

      <div class="l0-cat-tabs" role="tablist" aria-label="先備概念分類">
        ${CATEGORIES.map((c, idx) => {
          const firstIdx = QUESTIONS.findIndex((item) => item.cat === c.id);
          return `<button type="button" class="chip-btn ${c.id === q.cat ? 'is-active' : ''}" data-l0-start="${firstIdx}">${c.name}</button>`;
        }).join('')}
      </div>

      <div class="l0-card">
        <div class="l0-prompt-row">
          <p class="l0-prompt">${q.prompt}</p>
          <button type="button" id="btn-l0-speak" class="action-btn" title="朗讀這題">🔊 念這題</button>
        </div>

        ${q.referenceSvg ? `
          <div class="l0-demo-stage">
            <span class="l0-ref-label">標準圖形：</span>
            <div class="l0-ref-box">${q.referenceSvg}</div>
          </div>
        ` : ''}

        ${q.demoShape ? `
          <div class="l0-demo-stage">
            <div class="l0-ref-box ${state.demoRotated ? 'is-transformed' : ''}" id="l0-anim-box">
              ${shapeSvg(q.demoShape, {
                rotate: state.demoRotated ? (q.demoRotate || 90) : 0,
                fill: 'rgba(59,130,246,0.3)',
                stroke: '#2563eb'
              })}
            </div>
            <button type="button" id="btn-l0-animate" class="explode-big-btn explode-big-btn-accent">
              ${q.invarianceAction === 'move' ? (state.demoRotated ? '↺ 移回原位' : '➡ 示範移動看看') : (state.demoRotated ? '↺ 轉回原位' : `↻ 示範旋轉 ${q.demoRotate || 90}°`)}
            </button>
          </div>
        ` : ''}

        <div class="l0-options-grid">
          ${q.options.map((opt) => `
            <button type="button" class="l0-opt-btn" data-opt-id="${opt.id}" data-correct="${Boolean(opt.correct)}">
              ${opt.svg || ''}
              <span class="l0-opt-label">${opt.label}</span>
            </button>
          `).join('')}
        </div>

        <div class="l0-feedback" id="l0-feedback" hidden></div>
      </div>

      <div class="l0-footer">
        <button type="button" id="btn-l0-prev" class="step-nav-btn" ${state.index === 0 ? 'disabled' : ''}>⬅ 上一題</button>
        <span class="step-counter">已完成 ${state.completed.size} / ${QUESTIONS.length} 題</span>
        <button type="button" id="btn-l0-next" class="step-nav-btn step-nav-btn-primary">
          ${state.index < QUESTIONS.length - 1 ? '下一題 ➡' : '開始正式關卡 1 ➡'}
        </button>
      </div>
    `;

    // Bind events cleanly on newly rendered DOM
    const btnSkip = document.getElementById('btn-l0-skip');
    if (btnSkip) btnSkip.addEventListener('click', () => state.onEnterFormal && state.onEnterFormal());

    const btnSpeak = document.getElementById('btn-l0-speak');
    if (btnSpeak) btnSpeak.addEventListener('click', () => window.TtsRuby.speakText(q.voice));

    const btnAnim = document.getElementById('btn-l0-animate');
    if (btnAnim) {
      btnAnim.addEventListener('click', () => {
        state.demoRotated = !state.demoRotated;
        render();
      });
    }

    container.querySelectorAll('[data-l0-start]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.TtsRuby.stopSpeak();
        state.index = Number(btn.dataset.l0Start);
        state.demoRotated = false;
        render();
      });
    });

    container.querySelectorAll('.l0-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const isCorrect = btn.dataset.correct === 'true';
        const fb = document.getElementById('l0-feedback');
        container.querySelectorAll('.l0-opt-btn').forEach((b) => b.classList.remove('is-wrong', 'is-right'));
        if (isCorrect) {
          btn.classList.add('is-right');
          state.completed.add(state.index);
          if (fb) {
            fb.className = 'l0-feedback is-ok';
            fb.textContent = '✅ 答對了！你已經認識這個圖形概念。';
            fb.hidden = false;
          }
          window.TtsRuby.speakText('答對了！');
        } else {
          btn.classList.add('is-wrong');
          if (fb) {
            fb.className = 'l0-feedback is-hint';
            fb.textContent = `💡 提示：${q.hint}`;
            fb.hidden = false;
          }
          window.TtsRuby.speakText(q.hint);
        }
      });
    });

    const btnPrev = document.getElementById('btn-l0-prev');
    const btnNext = document.getElementById('btn-l0-next');
    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        window.TtsRuby.stopSpeak();
        state.index = Math.max(0, state.index - 1);
        state.demoRotated = false;
        render();
      });
    }
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        window.TtsRuby.stopSpeak();
        if (state.index < QUESTIONS.length - 1) {
          state.index += 1;
          state.demoRotated = false;
          render();
        } else if (state.onEnterFormal) {
          state.onEnterFormal();
        }
      });
    }
  }

  function init(options) {
    state.onEnterFormal = options && options.onEnterFormal ? options.onEnterFormal : null;
  }

  window.Level0 = {
    init,
    render
  };
})();
