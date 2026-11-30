(function () {
  'use strict';

  const SQ_X = 60;
  const SQ_Y = 40;
  const SQ_SIZE = 280; // SVG 基準正方形邊長 280px

  function round2(val) {
    return Math.round(val * 100) / 100;
  }

  /** 108 課綱 1/4 圓計算「約分刪除線」HTML 產生器 */
  function formatQuarterCircleCancel(r) {
    const area = round2((r * r * 3.14) / 4);
    if (r % 4 === 0) {
      const q = r / 4;
      return `<span class="cancel-num">${r}</span><span class="cancel-res">${q}</span> × ${r} × 3.14 × 1/<span class="cancel-num">4</span><span class="cancel-res">1</span> ＝ ${area}`;
    }
    if (r % 2 === 0) {
      const h = r / 2;
      return `<span class="cancel-num">${r}</span><span class="cancel-res">${h}</span> × <span class="cancel-num">${r}</span><span class="cancel-res">${h}</span> × 3.14 × 1/<span class="cancel-num">4</span><span class="cancel-res">1</span> ＝ ${area}`;
    }
    return `${r} × ${r} × 3.14 × 1/4 ＝ ${area}`;
  }

  function addText(parent, x, y, text, opts) {
    const o = opts || {};
    const el = window.CanvasDrag.createSvgEl('text', {
      x,
      y,
      'font-size': o.size || 18,
      'font-weight': o.weight || 700,
      fill: o.fill || '#0f172a',
      'text-anchor': o.anchor || 'middle',
      'dominant-baseline': o.baseline || 'middle',
      'pointer-events': 'none'
    });
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  function drawDimensionLabels(layer, sideCm) {
    layer.innerHTML = '';
    addText(layer, SQ_X + SQ_SIZE / 2, SQ_Y - 22, `${sideCm} 公分`, { size: 19, fill: '#0f172a' });
    addText(layer, SQ_X + SQ_SIZE + 44, SQ_Y + SQ_SIZE / 2, `${sideCm} 公分`, { size: 19, fill: '#0f172a' });
  }

  /** 繪製「純空白正方形外框（含 4 個直角記號）」，絕不預先畫任何葉子或弧線 */
  function drawBlankSquare(base, x, y, s, explodeX) {
    const g = window.CanvasDrag.createSvgEl('g', explodeX ? { 'data-explode-x': explodeX } : {});
    g.appendChild(window.CanvasDrag.createSvgEl('rect', {
      x,
      y,
      width: s,
      height: s,
      fill: '#ffffff',
      stroke: '#0f172a',
      'stroke-width': 3
    }));

    // 四個角落直角記號
    const m = 14;
    const marks = [
      `M ${x + m} ${y} L ${x + m} ${y + m} L ${x} ${y + m}`,
      `M ${x + s - m} ${y} L ${x + s - m} ${y + m} L ${x + s} ${y + m}`,
      `M ${x + m} ${y + s} L ${x + m} ${y + s - m} L ${x} ${y + s - m}`,
      `M ${x + s - m} ${y + s} L ${x + s - m} ${y + s - m} L ${x + s} ${y + s - m}`
    ];
    marks.forEach((d) => {
      g.appendChild(window.CanvasDrag.createSvgEl('path', {
        d,
        fill: 'none',
        stroke: '#64748b',
        'stroke-width': 1.8
      }));
    });
    base.appendChild(g);
  }

  /** 課本式迷你 SVG 圖示產生器（36px × 36px 高對比統一色系） */
  const MiniSvg = {
    wrap(inner) {
      return `<svg class="mini-svg-icon" viewBox="0 0 40 40" aria-hidden="true">${inner}</svg>`;
    },
    square() {
      return this.wrap(`
        <rect x="4" y="4" width="32" height="32" fill="#fef3c7" stroke="#0f172a" stroke-width="2.5"/>
        <path d="M 11 4 L 11 11 L 4 11" fill="none" stroke="#64748b" stroke-width="1.5"/>
      `);
    },
    quarter(color) {
      const c = color || '#15803d';
      return this.wrap(`
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="3 2"/>
        <path d="M 4 4 L 36 4 A 32 32 0 0 1 4 36 Z" fill="${c}" fill-opacity="0.82" stroke="#0f172a" stroke-width="2"/>
      `);
    },
    corner(isTarget) {
      const fill = isTarget ? '#ea580c' : '#3b82f6';
      return this.wrap(`
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="3 2"/>
        <path d="M 4 4 L 36 4 L 36 36 A 32 32 0 0 0 4 4 Z" fill="${fill}" fill-opacity="0.85" stroke="#0f172a" stroke-width="2"/>
      `);
    },
    leaf() {
      return this.wrap(`
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="3 2"/>
        <path d="M 4 36 A 32 32 0 0 1 36 4 A 32 32 0 0 1 4 36 Z" fill="#15803d" stroke="#14532d" stroke-width="2"/>
      `);
    },
    triangle() {
      return this.wrap(`
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="3 2"/>
        <polygon points="4,4 36,4 4,36" fill="#3b82f6" fill-opacity="0.65" stroke="#1e40af" stroke-width="2"/>
      `);
    },
    halfLeaf() {
      return this.wrap(`
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="3 2"/>
        <path d="M 4 36 L 36 4 A 32 32 0 0 1 4 36 Z" fill="#15803d" stroke="#14532d" stroke-width="2"/>
      `);
    },
    semiCircle() {
      return this.wrap(`
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="3 2"/>
        <path d="M 4 4 A 16 16 0 0 0 36 4 Z" fill="#ea580c" fill-opacity="0.8" stroke="#9a3412" stroke-width="2"/>
      `);
    },
    petals() {
      return this.wrap(`
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#0f172a" stroke-width="1.8"/>
        <path d="M 4 4 A 16 16 0 0 1 20 20 A 16 16 0 0 1 4 4 Z" fill="#ea580c" stroke="#9a3412" stroke-width="1.5"/>
        <path d="M 36 4 A 16 16 0 0 1 20 20 A 16 16 0 0 1 36 4 Z" fill="#ea580c" stroke="#9a3412" stroke-width="1.5"/>
        <path d="M 4 36 A 16 16 0 0 1 20 20 A 16 16 0 0 1 4 36 Z" fill="#ea580c" stroke="#9a3412" stroke-width="1.5"/>
        <path d="M 36 36 A 16 16 0 0 1 20 20 A 16 16 0 0 1 36 36 Z" fill="#ea580c" stroke="#9a3412" stroke-width="1.5"/>
      `);
    },
    twoCorners() {
      return this.wrap(`
        <rect x="4" y="4" width="32" height="32" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
        <path d="M 4 4 L 36 4 L 36 36 A 32 32 0 0 0 4 4 Z" fill="#ea580c" stroke="#9a3412" stroke-width="1.5"/>
        <path d="M 4 4 L 4 36 L 36 36 A 32 32 0 0 1 4 4 Z" fill="#ea580c" stroke="#9a3412" stroke-width="1.5"/>
      `);
    }
  };

  function eqHtml(parts) {
    return `<div class="visual-equation">${parts.join('')}</div>`;
  }

  function op(symbol) {
    return `<span class="eq-op">${symbol}</span>`;
  }

  /** 幾何路徑小幫手 */
  const paths = {
    qTopLeft(x, y, s) {
      return `M ${x} ${y} L ${x + s} ${y} A ${s} ${s} 0 0 1 ${x} ${y + s} Z`;
    },
    qBottomRight(x, y, s) {
      return `M ${x + s} ${y + s} L ${x} ${y + s} A ${s} ${s} 0 0 1 ${x + s} ${y} Z`;
    },
    qBottomLeft(x, y, s) {
      return `M ${x} ${y + s} L ${x} ${y} A ${s} ${s} 0 0 1 ${x + s} ${y + s} Z`;
    },
    leafDiag(x, y, s) {
      return `M ${x} ${y + s} A ${s} ${s} 0 0 1 ${x + s} ${y} A ${s} ${s} 0 0 1 ${x} ${y + s} Z`;
    },
    cornerTopRight(x, y, s) {
      return `M ${x} ${y} L ${x + s} ${y} L ${x + s} ${y + s} A ${s} ${s} 0 0 0 ${x} ${y} Z`;
    },
    cornerBottomLeft(x, y, s) {
      return `M ${x} ${y} L ${x} ${y + s} L ${x + s} ${y + s} A ${s} ${s} 0 0 1 ${x} ${y} Z`;
    }
  };

  /** 建立可拖曳的 1/4 圓扇形透明片（標示圓心與半徑） */
  function makeQuarterSheetPiece(id, initX, initY, size, fill, stroke, label, sideCm, explodeX, snapped) {
    return {
      id,
      x: initX,
      y: initY,
      homeX: initX,
      homeY: initY,
      pivotX: size / 2,
      pivotY: size / 2,
      anchorOffsetX: 0,
      anchorOffsetY: 0,
      explodeX: explodeX || 0,
      mixBlend: 'multiply',
      snapped: Boolean(snapped),
      snapTargets: [
        { x: SQ_X, y: SQ_Y },
        { x: SQ_X + SQ_SIZE - size, y: SQ_Y },
        { x: SQ_X, y: SQ_Y + SQ_SIZE - size },
        { x: SQ_X + SQ_SIZE - size, y: SQ_Y + SQ_SIZE - size }
      ],
      renderContent(g, el) {
        g.appendChild(el('path', {
          d: paths.qTopLeft(0, 0, size),
          fill,
          stroke,
          'stroke-width': 3
        }));
        g.appendChild(el('circle', { cx: 0, cy: 0, r: 6, fill: '#dc2626', stroke: '#ffffff', 'stroke-width': 2 }));
        if (size >= 200) {
          addText(g, 24, 18, '圓心', { size: 13, fill: '#b91c1c' });
          addText(g, size * 0.48, 16, `半徑 ${sideCm}`, { size: 13, fill: '#1e293b' });
        } else {
          addText(g, 22, 16, '圓心', { size: 12, fill: '#b91c1c' });
          addText(g, size * 0.68, 16, `r=${sideCm}`, { size: 12, fill: '#1e293b' });
        }
        addText(g, size * 0.38, size * 0.42, label, { size: size >= 200 ? 15 : 13, fill: '#0f172a' });
      }
    };
  }

  /** 建立可拖曳的等腰直角三角形透明片 */
  function makeTrianglePiece(id, initX, initY, size, explodeX) {
    return {
      id,
      x: initX,
      y: initY,
      pivotX: size / 2,
      pivotY: size / 2,
      anchorOffsetX: 0,
      anchorOffsetY: 0,
      explodeX: explodeX || 0,
      mixBlend: 'normal',
      snapTargets: [{ x: SQ_X, y: SQ_Y }],
      renderContent(g, el) {
        g.appendChild(el('polygon', {
          points: `0,0 ${size},0 0,${size}`,
          fill: 'url(#pattern-deduct)',
          stroke: '#2563eb',
          'stroke-width': 2.5,
          'stroke-dasharray': '6 4'
        }));
        addText(g, size * 0.28, size * 0.28, '等腰直角\n三角形', { size: 14, fill: '#1e40af' });
      }
    };
  }

  /** 建立可拖曳的黃色便利貼遮罩 */
  function makeStickyNotePiece(id, initX, initY, w, h, label) {
    return {
      id,
      x: initX,
      y: initY,
      pivotX: w / 2,
      pivotY: h / 2,
      anchorOffsetX: 0,
      anchorOffsetY: 0,
      explodeX: 0,
      mixBlend: 'normal',
      snapTargets: [
        { x: SQ_X, y: SQ_Y },
        { x: SQ_X, y: SQ_Y + SQ_SIZE - h },
        { x: SQ_X + SQ_SIZE - w, y: SQ_Y }
      ],
      renderContent(g, el) {
        g.appendChild(el('rect', {
          x: 0, y: 0, width: w, height: h, rx: 8,
          fill: '#fef08a', 'fill-opacity': 0.92,
          stroke: '#ca8a04', 'stroke-width': 2.5
        }));
        g.appendChild(el('rect', {
          x: 0, y: 0, width: w, height: 16, rx: 4, fill: '#facc15'
        }));
        addText(g, w / 2, h / 2 + 6, label || '黃色便利貼\n(拖曳遮住空白)', { size: 14, fill: '#713f12' });
      }
    };
  }

  /** 建立關卡二用的 1/2 圓半圓透明片（四片疊合自然產生四葉花瓣） */
  function makeSemiCirclePiece(id, dir, half, explodeX, explodeY) {
    let d = '';
    if (dir === 'top') d = `M 0 0 L ${half * 2} 0 A ${half} ${half} 0 0 1 0 0 Z`;
    if (dir === 'bottom') d = `M 0 ${half * 2} L ${half * 2} ${half * 2} A ${half} ${half} 0 0 0 0 ${half * 2} Z`;
    if (dir === 'left') d = `M 0 0 L 0 ${half * 2} A ${half} ${half} 0 0 0 0 0 Z`;
    if (dir === 'right') d = `M ${half * 2} 0 L ${half * 2} ${half * 2} A ${half} ${half} 0 0 1 ${half * 2} 0 Z`;

    return {
      id,
      x: SQ_X,
      y: SQ_Y,
      pivotX: half,
      pivotY: half,
      anchorOffsetX: 0,
      anchorOffsetY: 0,
      explodeX: explodeX || 0,
      explodeY: explodeY || 0,
      mixBlend: 'multiply',
      snapped: true,
      snapTargets: [{ x: SQ_X, y: SQ_Y }],
      renderContent(g, el) {
        g.appendChild(el('path', {
          d,
          fill: 'rgba(251, 146, 60, 0.52)',
          stroke: '#c2410c',
          'stroke-width': 2.5
        }));
      }
    };
  }

  /* =========================================================
     關卡 1～4 定義
     ========================================================= */
  function getLevelConfig(levelId, state) {
    const s = state.sideCm;

    if (levelId === 1) {
      const sqArea = s * s;
      const qArea = round2((s * s * 3.14) / 4);
      const cornerArea = round2(sqArea - qArea);
      const triArea = round2((s * s) / 2);
      const halfLeaf = round2(qArea - triArea);
      const leafArea = round2(s * s * 0.57);

      const boySteps = [
        {
          title: '步驟 1：先算整個正方形面積',
          desc: `底板是一個純空白、邊長 ${s} 公分的正方形，先算出整塊面積。`,
          visualHtml: eqHtml([MiniSvg.square()]),
          formula: `${s} × ${s} ＝ ${sqArea}`,
          answer: `大約 ${sqArea} 平方公分`,
          demoPoses: { q1: { x: -55, y: 185, snapped: false }, q2: { x: 205, y: 185, snapped: false } }
        },
        {
          title: '步驟 2：算 1 個 1/4 圓扇形',
          desc: `把半徑 ${s} 公分的 1/4 圓透明片貼進正方形，先約分再算！`,
          waitPrompt: '請將綠色 1/4 圓透明片拖進正方形對齊（或點此示範）',
          visualHtml: eqHtml([MiniSvg.quarter('#15803d')]),
          formula: formatQuarterCircleCancel(s),
          answer: `大約 ${qArea} 平方公分`,
          demoPoses: { q1: { x: SQ_X, y: SQ_Y, snapped: true }, q2: { x: 205, y: 185, snapped: false } }
        },
        {
          title: '步驟 3：扣掉扇形，算出 1 塊角落',
          desc: '正方形減掉 1/4 圓，剩下 1 塊藍白斜線角落。',
          waitPrompt: '請再疊上另一片透明片，或點此顯示扣角落算式',
          visualHtml: eqHtml([MiniSvg.square(), op('－'), MiniSvg.quarter('#15803d'), op('＝'), MiniSvg.corner(false)]),
          formula: `${sqArea} － ${qArea} ＝ ${cornerArea}`,
          answer: `1 塊角落大約 ${cornerArea} 平方公分`,
          demoPoses: { q1: { x: SQ_X, y: SQ_Y, snapped: true }, q2: { x: SQ_X, y: SQ_Y, snapped: true } }
        },
        {
          title: '步驟 4：正方形減掉 2 塊角落 ＝ 深綠色葉子',
          desc: '兩片 1/4 圓疊合出中間深綠色葉子！扣掉 2 塊角落就是葉子面積。',
          waitPrompt: '兩片透明片都貼齊正方形後，即可解鎖最終葉子算式！',
          visualHtml: eqHtml([MiniSvg.square(), op('－'), MiniSvg.corner(false), op('× 2 ＝'), MiniSvg.leaf()]),
          formula: `${sqArea} － ${cornerArea} × 2 ＝ ${leafArea}`,
          answer: `答：大約 ${leafArea} 平方公分`,
          demoPoses: { q1: { x: SQ_X, y: SQ_Y, snapped: true }, q2: { x: SQ_X, y: SQ_Y, snapped: true } }
        }
      ];

      const girlSteps = [
        {
          title: '步驟 1：先算 1 個 1/4 圓扇形',
          desc: `將半徑 ${s} 公分的 1/4 圓透明片貼進正方形，先約分更簡單！`,
          visualHtml: eqHtml([MiniSvg.quarter('#15803d')]),
          formula: formatQuarterCircleCancel(s),
          answer: `大約 ${qArea} 平方公分`,
          demoPoses: { q1: { x: SQ_X, y: SQ_Y, snapped: true }, q2: { x: 205, y: 185, snapped: false }, tri1: { x: -58, y: 200, snapped: false } }
        },
        {
          title: '步驟 2：算等腰直角三角形',
          desc: '拖曳藍白斜線三角形貼齊正方形，底和高都是正方形邊長。',
          waitPrompt: '請拖曳「等腰直角三角形」貼齊正方形左上角（或點此示範）',
          visualHtml: eqHtml([MiniSvg.triangle()]),
          formula: `${s} × ${s} ÷ 2 ＝ ${triArea}`,
          answer: `大約 ${triArea} 平方公分`,
          demoPoses: { q1: { x: SQ_X, y: SQ_Y, snapped: true }, q2: { x: 205, y: 185, snapped: false }, tri1: { x: SQ_X, y: SQ_Y, snapped: true } }
        },
        {
          title: '步驟 3：1/4 圓 － 三角形 ＝ 半片葉子(弓形)',
          desc: '扇形扣掉三角形，剩下的弧形就是半片葉子。',
          waitPrompt: '請貼齊三角形與 1/4 圓，解鎖半片葉子算式',
          visualHtml: eqHtml([MiniSvg.quarter('#15803d'), op('－'), MiniSvg.triangle(), op('＝'), MiniSvg.halfLeaf()]),
          formula: `${qArea} － ${triArea} ＝ ${halfLeaf}`,
          answer: `半片葉子大約 ${halfLeaf} 平方公分`,
          demoPoses: { q1: { x: SQ_X, y: SQ_Y, snapped: true }, q2: { x: 205, y: 185, snapped: false }, tri1: { x: SQ_X, y: SQ_Y, snapped: true } }
        },
        {
          title: '步驟 4：半片葉子 × 2 ＝ 整片深綠色葉子',
          desc: '疊合兩片 1/4 圓，兩半合起來就是完整的深綠色葉子！',
          waitPrompt: '請將兩片 1/4 圓都貼齊正方形，看整片葉子合體！',
          visualHtml: eqHtml([MiniSvg.halfLeaf(), op('× 2 ＝'), MiniSvg.leaf()]),
          formula: `${halfLeaf} × 2 ＝ ${leafArea}`,
          answer: `答：大約 ${leafArea} 平方公分`,
          demoPoses: { q1: { x: SQ_X, y: SQ_Y, snapped: true }, q2: { x: SQ_X, y: SQ_Y, snapped: true }, tri1: { x: -58, y: 200, snapped: false } }
        }
      ];

      return {
        tag: '課本第 6 題',
        question: `用 2 個 1/4 圓的扇形合起來拼成邊長 ${s} 公分的正方形，重疊的深綠色葉子面積大約是多少平方公分？`,
        allowedSizes: [10, 20, 40],
        strategies: [
          { id: 'boy', label: '男孩法（扣角落）' },
          { id: 'girl', label: '女孩法（切半片）' }
        ],
        steps: state.strategy === 'girl' ? girlSteps : boySteps,
        renderCanvas(layers) {
          const { base, grid, labels } = layers;
          base.innerHTML = '';
          grid.innerHTML = '';
          drawDimensionLabels(labels, s);

          // 修正 1：#layer-base 只畫純空白正方形外框（含直角記號），絕不預先畫葉子或弧線！
          drawBlankSquare(base, SQ_X, SQ_Y, SQ_SIZE, 0);

          if (state.strategy === 'girl' && state.stepIndex >= 1) {
            grid.appendChild(window.CanvasDrag.createSvgEl('line', {
              x1: SQ_X, y1: SQ_Y + SQ_SIZE, x2: SQ_X + SQ_SIZE, y2: SQ_Y,
              stroke: '#ea580c', 'stroke-width': 2.5, 'stroke-dasharray': '8 5'
            }));
          }

          // 由兩片可拖曳 1/4 圓透過 mix-blend-mode: multiply 即時疊合出深綠色葉子
          const pieces = [
            makeQuarterSheetPiece('q1', SQ_X, SQ_Y, SQ_SIZE, 'rgba(52, 211, 153, 0.60)', '#15803d', '1/4 圓透明片 A', s, -145, true),
            {
              id: 'q2',
              x: SQ_X,
              y: SQ_Y,
              homeX: SQ_X,
              homeY: SQ_Y,
              pivotX: SQ_SIZE / 2,
              pivotY: SQ_SIZE / 2,
              anchorOffsetX: 0,
              anchorOffsetY: 0,
              explodeX: 145,
              mixBlend: 'multiply',
              snapped: true,
              snapTargets: [{ x: SQ_X, y: SQ_Y }],
              renderContent(g, el) {
                g.appendChild(el('path', {
                  d: paths.qBottomRight(0, 0, SQ_SIZE),
                  fill: 'rgba(21, 128, 61, 0.58)',
                  stroke: '#14532d',
                  'stroke-width': 3
                }));
                g.appendChild(el('circle', { cx: SQ_SIZE, cy: SQ_SIZE, r: 6, fill: '#dc2626', stroke: '#ffffff', 'stroke-width': 2 }));
                addText(g, SQ_SIZE - 26, SQ_SIZE - 18, '圓心', { size: 13, fill: '#b91c1c' });
                addText(g, SQ_SIZE * 0.62, SQ_SIZE * 0.62, '1/4 圓透明片 B', { size: 15, fill: '#0f172a' });
              }
            }
          ];

          if (state.strategy === 'girl') {
            pieces.push(makeTrianglePiece('tri1', -58, 200, SQ_SIZE, 0));
          }

          window.CanvasDrag.setPieces(pieces);
        }
      };
    }

    if (levelId === 2) {
      const r = s / 2;
      const qArea = round2((r * r * 3.14) / 4);
      const triArea = round2((r * r) / 2);
      const halfPetal = round2(qArea - triArea);
      const totalArea = round2(halfPetal * 8);
      const oneLeafArea = round2(halfPetal * 2);

      return {
        tag: '課本第 7 題',
        question: `用 4 個 1/2 圓的扇形合起來拼成邊長 ${s} 公分的正方形，重疊的深橘色四葉花瓣面積大約是多少平方公分？`,
        allowedSizes: [4, 8, 20, 40],
        tools: [
          { id: 'grid4', label: state.showGrid ? '✓ 已開啟田字格線' : '田字格線', active: state.showGrid },
          { id: 'zoom1', label: state.zoomCell ? '✓ 已放大左上 1 小格' : '拉出放大左上 1 小格', active: state.zoomCell }
        ],
        strategies: [
          { id: 'petal8', label: '單片弓形 × 8' },
          { id: 'leaf4', label: '單格葉子 × 4' }
        ],
        steps: state.strategy === 'leaf4'
          ? [
            {
              title: '步驟 1：先切出田字格，看左上角 1 小格',
              desc: `大正方形邊長 ${s} 公分，平分後 1 小格邊長是 ${s} ÷ 2 ＝ ${r} 公分。`,
              visualHtml: eqHtml([MiniSvg.square(), op('÷ 4 ＝ 小格')]),
              formula: `${s} ÷ 2 ＝ ${r}`,
              answer: `小格邊長 ${r} 公分`
            },
            {
              title: '步驟 2：左上 1 小格剛好就是關卡一的葉子！',
              desc: '開啟「拉出放大左上 1 小格」，算出 1 片花瓣（葉子）面積。',
              waitPrompt: '請拖曳半圓或點擊「拉出放大左上 1 小格」觀察（或點此示範）',
              visualHtml: eqHtml([MiniSvg.halfLeaf(), op('× 2 ＝'), MiniSvg.leaf()]),
              formula: `${r} × ${r} × 0.57 ＝ ${oneLeafArea}（或單片弓形 × 2）`,
              answer: `1 片葉子大約 ${oneLeafArea} 平方公分`
            },
            {
              title: '步驟 3：四葉花瓣共 4 片葉子 → 乘以 4',
              desc: '把 1 片花瓣面積乘以 4，就是全部深橘色面積！',
              waitPrompt: '請合起 4 片半圓透明片，檢視完整四葉花瓣',
              visualHtml: eqHtml([MiniSvg.leaf(), op('× 4 ＝'), MiniSvg.petals()]),
              formula: `${oneLeafArea} × 4 ＝ ${totalArea}`,
              answer: `答：大約 ${totalArea} 平方公分`
            }
          ]
          : [
            {
              title: '步驟 1：先算半圓的半徑（也是 1 小格邊長）',
              desc: `直徑是 ${s} 公分，先除以 2 算出半徑。`,
              visualHtml: eqHtml([MiniSvg.semiCircle()]),
              formula: `${s} ÷ 2 ＝ ${r}`,
              answer: `半徑 ${r} 公分`
            },
            {
              title: '步驟 2：算 1 塊小 1/4 圓面積',
              desc: `開啟「田字格線」，看左上角半徑 ${r} 公分的 1/4 圓。`,
              waitPrompt: '請拖曳任一半圓透明片或開啟田字格線（或點此示範）',
              visualHtml: eqHtml([MiniSvg.quarter('#ea580c')]),
              formula: formatQuarterCircleCancel(r),
              answer: `大約 ${qArea} 平方公分`
            },
            {
              title: '步驟 3：算 1 塊小等腰直角三角形',
              desc: `扣掉底和高都是 ${r} 公分的等腰直角三角形。`,
              waitPrompt: '請觀察小格內的三角形切割（或點此示範）',
              visualHtml: eqHtml([MiniSvg.triangle()]),
              formula: `${r} × ${r} ÷ 2 ＝ ${triArea}`,
              answer: `大約 ${triArea} 平方公分`
            },
            {
              title: '步驟 4：相減得 1 片弓形，再乘以 8',
              desc: '1 片花瓣有 2 個弓形，4 片花瓣共有 8 個弓形！',
              waitPrompt: '將 4 片半圓合起來，解鎖最終乘以 8 算式',
              visualHtml: eqHtml([MiniSvg.quarter('#ea580c'), op('－'), MiniSvg.triangle(), op('＝'), MiniSvg.halfLeaf(), op('× 8 ＝'), MiniSvg.petals()]),
              formula: `${qArea} － ${triArea} ＝ ${halfPetal}；${halfPetal} × 8 ＝ ${totalArea}`,
              answer: `答：大約 ${totalArea} 平方公分`
            }
          ],
        renderCanvas(layers) {
          const { base, grid, labels } = layers;
          base.innerHTML = '';
          grid.innerHTML = '';
          drawDimensionLabels(labels, s);

          // 修正 1：#layer-base 只畫純空白正方形外框（含直角記號），花瓣完全由 4 片半圓透明片疊合產生
          drawBlankSquare(base, SQ_X, SQ_Y, SQ_SIZE, 0);

          const half = SQ_SIZE / 2;
          const cx = SQ_X + half;
          const cy = SQ_Y + half;

          if (state.showGrid || state.zoomCell) {
            grid.appendChild(window.CanvasDrag.createSvgEl('line', {
              x1: cx, y1: SQ_Y, x2: cx, y2: SQ_Y + SQ_SIZE,
              stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-dasharray': '7 5'
            }));
            grid.appendChild(window.CanvasDrag.createSvgEl('line', {
              x1: SQ_X, y1: cy, x2: SQ_X + SQ_SIZE, y2: cy,
              stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-dasharray': '7 5'
            }));
          }

          if (state.zoomCell) {
            const zx = SQ_X + SQ_SIZE + 12;
            const zy = SQ_Y + 40;
            const zs = 130;
            const zoomG = window.CanvasDrag.createSvgEl('g', {});
            zoomG.appendChild(window.CanvasDrag.createSvgEl('rect', {
              x: zx - 10, y: zy - 32, width: zs + 20, height: zs + 56, rx: 12,
              fill: '#fff7ed', stroke: '#ea580c', 'stroke-width': 2.5
            }));
            addText(zoomG, zx + zs / 2, zy - 14, `左上 1 小格放大 (${r}cm)`, { size: 13, fill: '#9a3412' });
            zoomG.appendChild(window.CanvasDrag.createSvgEl('rect', {
              x: zx, y: zy, width: zs, height: zs, fill: '#ffffff', stroke: '#0f172a', 'stroke-width': 2
            }));
            zoomG.appendChild(window.CanvasDrag.createSvgEl('path', {
              d: `M ${zx} ${zy} A ${zs} ${zs} 0 0 1 ${zx + zs} ${zy + zs} A ${zs} ${zs} 0 0 1 ${zx} ${zy} Z`,
              fill: '#ea580c', 'fill-opacity': 0.85, stroke: '#9a3412', 'stroke-width': 2
            }));
            zoomG.appendChild(window.CanvasDrag.createSvgEl('line', {
              x1: zx, y1: zy, x2: zx + zs, y2: zy + zs,
              stroke: '#2563eb', 'stroke-width': 2, 'stroke-dasharray': '5 4'
            }));
            addText(zoomG, zx + zs / 2, zy + zs + 14, '1 片葉子 ＝ 2 個弓形', { size: 12, fill: '#15803d' });
            grid.appendChild(zoomG);
          }

          // 4 片可拖曳半圓透明片：疊合時自然產生深橘色四葉花瓣，拉開時底層是純空白正方形
          const pieces = [
            makeSemiCirclePiece('semi-top', 'top', half, 0, -45),
            makeSemiCirclePiece('semi-bottom', 'bottom', half, 0, 45),
            makeSemiCirclePiece('semi-left', 'left', half, -55, 0),
            makeSemiCirclePiece('semi-right', 'right', half, 55, 0)
          ];
          window.CanvasDrag.setPieces(pieces);
        }
      };
    }

    if (levelId === 3) {
      const sqArea = s * s;
      const qArea = round2((s * s * 3.14) / 4);
      const cornerArea = round2(sqArea - qArea);
      const ansArea = round2(cornerArea * 2);

      return {
        tag: '習作前導鷹架',
        question: `算式翻譯機：為什麼「兩塊空白角落」可以寫成（正方形 − 1/4 圓）× 2？點擊圖形或算式看白話翻譯！`,
        allowedSizes: [10, 20, 40],
        tools: [
          {
            id: 'fixTrap',
            label: state.fixTrap ? '✓ 已修復顏色陷阱（高對比）' : '🎨 一鍵修復顏色陷阱',
            active: state.fixTrap
          },
          {
            id: 'stickyCover',
            label: state.showSticky ? '✓ 已放便利貼遮罩' : '🟨 拿出便利貼遮罩',
            active: state.showSticky
          }
        ],
        steps: [
          {
            title: '視覺陷阱 1：習作把中間畫成粉紅色葉子',
            desc: '眼睛容易被中間吸走！點上方「一鍵修復顏色陷阱」，讓目標角落變深橘色。',
            visualHtml: eqHtml([MiniSvg.twoCorners()]),
            formula: '目標 ＝ 右上角 ＋ 左下角（共 2 塊角落）',
            answer: '先鎖定「外面 2 塊角落」'
          },
          {
            title: '翻譯算式前半段：正方形 － 1/4 圓',
            desc: '拿黃色便利貼遮住左下角，只看「正方形」扣掉「1/4 圓」。',
            waitPrompt: '請拿出便利貼遮住左下角，或拖曳 1/4 圓對齊（或點此示範）',
            visualHtml: eqHtml([MiniSvg.square(), op('－'), MiniSvg.quarter('#2563eb'), op('＝'), MiniSvg.corner(true)]),
            formula: `${sqArea} － ${qArea} ＝ ${cornerArea}`,
            answer: `算出右上角 1 塊角落大約 ${cornerArea} 平方公分`
          },
          {
            title: '翻譯算式後半段：為什麼要 × 2？',
            desc: '因為「右上角」和「左下角」一模一樣，算好 1 塊再 × 2！',
            waitPrompt: '點擊上方算式或貼齊透明片，解鎖完整算式',
            visualHtml: eqHtml([MiniSvg.corner(true), op('× 2 ＝'), MiniSvg.twoCorners()]),
            formula: `(${sqArea} － ${qArea}) × 2 ＝ ${ansArea}`,
            answer: `答：大約 ${ansArea} 平方公分`
          }
        ],
        renderCanvas(layers) {
          const { base, grid, labels } = layers;
          base.innerHTML = '';
          grid.innerHTML = '';
          drawDimensionLabels(labels, s);

          base.appendChild(window.CanvasDrag.createSvgEl('rect', {
            x: SQ_X, y: SQ_Y, width: SQ_SIZE, height: SQ_SIZE,
            fill: state.fixTrap ? '#ffffff' : '#fce7f3',
            stroke: '#0f172a', 'stroke-width': 3
          }));

          const leafEl = window.CanvasDrag.createSvgEl('path', {
            d: paths.leafDiag(SQ_X, SQ_Y, SQ_SIZE),
            fill: state.fixTrap ? '#f8fafc' : '#f472b6',
            'fill-opacity': state.fixTrap ? 0.5 : 0.75,
            stroke: state.fixTrap ? '#94a3b8' : '#db2777',
            'stroke-width': 2.5,
            'stroke-dasharray': '7 5',
            style: 'cursor:pointer;'
          });
          leafEl.addEventListener('click', () => {
            state.showTranslator('中間葉子：這塊「不是」這題要算的！如果被顏色騙了，請按「一鍵修復顏色陷阱」。');
          });
          base.appendChild(leafEl);

          const c1 = window.CanvasDrag.createSvgEl('path', {
            d: paths.cornerTopRight(SQ_X, SQ_Y, SQ_SIZE),
            fill: state.fixTrap ? '#ea580c' : 'url(#pattern-deduct)',
            'fill-opacity': state.fixTrap ? 0.88 : 0.7,
            stroke: '#ea580c', 'stroke-width': 3, style: 'cursor:pointer;'
          });
          c1.addEventListener('click', () => {
            state.showTranslator(`右上角：正方形(${sqArea}) − 1/4 圓(${qArea}) ＝ 1 塊角落(${cornerArea})！`);
          });

          const c2 = window.CanvasDrag.createSvgEl('path', {
            d: paths.cornerBottomLeft(SQ_X, SQ_Y, SQ_SIZE),
            fill: state.fixTrap ? '#ea580c' : 'url(#pattern-deduct)',
            'fill-opacity': state.fixTrap ? 0.88 : 0.7,
            stroke: '#ea580c', 'stroke-width': 3, style: 'cursor:pointer;'
          });
          c2.addEventListener('click', () => {
            state.showTranslator('左下角：和右上角一模一樣，所以最後只要「× 2」就好！');
          });
          base.appendChild(c1);
          base.appendChild(c2);

          const pieces = [
            makeQuarterSheetPiece('q-trap', SQ_X, SQ_Y, SQ_SIZE, 'rgba(37, 99, 235, 0.25)', '#2563eb', '1/4 圓透明片', s, -40, true)
          ];
          if (state.showSticky) {
            pieces.push(makeStickyNotePiece('sticky-trap', SQ_X, SQ_Y + SQ_SIZE / 2, SQ_SIZE / 2, SQ_SIZE / 2, '便利貼遮罩\n(先遮住左下角)'));
          }
          window.CanvasDrag.setPieces(pieces);
        }
      };
    }

    // 關卡四：兩塊起司角落（習作應用題）
    const sqArea = s * s;
    const qArea = round2((s * s * 3.14) / 4);
    const oneCorner = round2(sqArea - qArea);
    const twoCorners = round2(oneCorner * 2);

    return {
      tag: '習作應用題',
      question: `正方形邊長 ${s} 公分，內部有兩條弧線夾出中間白色葉子，求外面「右上角與左下角」兩塊鋪色起司角落的面積總和。`,
      allowedSizes: [10, 20, 40],
      steps: [
        {
          title: 'SOP 步驟 1：算整個正方形面積',
          desc: `邊長 ${s} 公分的正方形面積是多少？`,
          visualHtml: eqHtml([MiniSvg.square()]),
          formula: `${s} × ${s} ＝ ${sqArea}`,
          answer: `大約 ${sqArea} 平方公分`,
          demoPoses: { 'q-cheese': { x: SQ_X - 40, y: SQ_Y, snapped: false }, 'sticky-cheese': { x: -65, y: 195, snapped: false } }
        },
        {
          title: 'SOP 步驟 2：算 1 個 1/4 圓面積',
          desc: '拖曳 1/4 圓透明片貼齊正方形左下角，先約分再計算！',
          waitPrompt: '請將藍色 1/4 圓透明片拖進正方形對齊（或點此示範）',
          visualHtml: eqHtml([MiniSvg.quarter('#2563eb')]),
          formula: formatQuarterCircleCancel(s),
          answer: `大約 ${qArea} 平方公分`,
          demoPoses: { 'q-cheese': { x: SQ_X, y: SQ_Y, snapped: true }, 'sticky-cheese': { x: -65, y: 195, snapped: false } }
        },
        {
          title: 'SOP 步驟 3：減出 1 塊起司角落',
          desc: '拖曳黃色便利貼遮罩蓋住左下角，正方形減 1/4 圓 ＝ 右上角 1 塊起司！',
          waitPrompt: '請將左下角的「黃色便利貼」拖曳蓋住左下角（或點此示範）',
          visualHtml: eqHtml([MiniSvg.square(), op('－'), MiniSvg.quarter('#2563eb'), op('＝'), MiniSvg.corner(true)]),
          formula: `${sqArea} － ${qArea} ＝ ${oneCorner}`,
          answer: `1 塊起司角落大約 ${oneCorner} 平方公分`,
          demoPoses: { 'q-cheese': { x: SQ_X, y: SQ_Y, snapped: true }, 'sticky-cheese': { x: SQ_X, y: SQ_Y + SQ_SIZE - SQ_SIZE * 0.48, snapped: true } }
        },
        {
          title: 'SOP 步驟 4：兩塊起司角落 → 乘以 2',
          desc: '右上角和左下角一樣大，乘以 2 就是答案！',
          waitPrompt: '完成遮罩與減法後，即可乘以 2 算出兩塊起司！',
          visualHtml: eqHtml([MiniSvg.corner(true), op('× 2 ＝'), MiniSvg.twoCorners()]),
          formula: `${oneCorner} × 2 ＝ ${twoCorners}`,
          answer: `答：大約 ${twoCorners} 平方公分`,
          demoPoses: { 'q-cheese': { x: SQ_X, y: SQ_Y, snapped: true }, 'sticky-cheese': { x: -65, y: 195, snapped: false } }
        }
      ],
      renderCanvas(layers) {
        const { base, grid, labels } = layers;
        base.innerHTML = '';
        grid.innerHTML = '';
        drawDimensionLabels(labels, s);

        drawBlankSquare(base, SQ_X, SQ_Y, SQ_SIZE, -50);

        base.appendChild(window.CanvasDrag.createSvgEl('path', {
          d: paths.leafDiag(SQ_X, SQ_Y, SQ_SIZE),
          fill: '#ffffff', stroke: '#64748b', 'stroke-width': 2.5, 'stroke-dasharray': '6 4'
        }));

        base.appendChild(window.CanvasDrag.createSvgEl('path', {
          d: paths.cornerTopRight(SQ_X, SQ_Y, SQ_SIZE),
          fill: '#ea580c', 'fill-opacity': 0.9, stroke: '#9a3412', 'stroke-width': 3
        }));
        base.appendChild(window.CanvasDrag.createSvgEl('path', {
          d: paths.cornerBottomLeft(SQ_X, SQ_Y, SQ_SIZE),
          fill: '#ea580c', 'fill-opacity': 0.9, stroke: '#9a3412', 'stroke-width': 3,
          'data-explode-x': 45
        }));

        const pieces = [
          {
            id: 'q-cheese',
            x: SQ_X,
            y: SQ_Y,
            homeX: SQ_X,
            homeY: SQ_Y,
            pivotX: SQ_SIZE / 2,
            pivotY: SQ_SIZE / 2,
            anchorOffsetX: 0,
            anchorOffsetY: 0,
            explodeX: -25,
            mixBlend: 'multiply',
            snapped: true,
            snapTargets: [{ x: SQ_X, y: SQ_Y }],
            renderContent(g, el) {
              g.appendChild(el('path', {
                d: paths.qBottomLeft(0, 0, SQ_SIZE),
                fill: 'rgba(37, 99, 235, 0.28)',
                stroke: '#2563eb',
                'stroke-width': 3
              }));
              g.appendChild(el('circle', { cx: 0, cy: SQ_SIZE, r: 6, fill: '#dc2626', stroke: '#ffffff', 'stroke-width': 2 }));
              addText(g, 26, SQ_SIZE - 18, '圓心', { size: 13, fill: '#b91c1c' });
            }
          },
          makeStickyNotePiece('sticky-cheese', -65, 195, SQ_SIZE * 0.48, SQ_SIZE * 0.48, '黃色便利貼\n(遮住左下角)')
        ];
        window.CanvasDrag.setPieces(pieces);
      }
    };
  }

  window.Levels = {
    getLevelConfig
  };
})();
