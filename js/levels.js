(function () {
  'use strict';

  const SQ_X = 60;
  const SQ_Y = 40;
  const SQ_SIZE = 280;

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
    addText(layer, SQ_X + SQ_SIZE + 46, SQ_Y + SQ_SIZE / 2, `${sideCm} 公分`, { size: 19, fill: '#0f172a' });
  }

  function drawBlankSquare(base, x, y, s) {
    const g = window.CanvasDrag.createSvgEl('g', { 'data-shape-id': 'S' });
    g.appendChild(window.CanvasDrag.createSvgEl('rect', {
      x, y, width: s, height: s,
      fill: '#ffffff', stroke: '#0f172a', 'stroke-width': 3
    }));
    const m = 14;
    [
      `M ${x + m} ${y} L ${x + m} ${y + m} L ${x} ${y + m}`,
      `M ${x + s - m} ${y} L ${x + s - m} ${y + m} L ${x + s} ${y + m}`,
      `M ${x + m} ${y + s} L ${x + m} ${y + s - m} L ${x} ${y + s - m}`,
      `M ${x + s - m} ${y + s} L ${x + s - m} ${y + s - m} L ${x + s} ${y + s - m}`
    ].forEach((d) => {
      g.appendChild(window.CanvasDrag.createSvgEl('path', {
        d, fill: 'none', stroke: '#64748b', 'stroke-width': 1.8
      }));
    });
    base.appendChild(g);
  }

  const paths = {
    qTopLeft: (x, y, s) => `M ${x} ${y} L ${x + s} ${y} A ${s} ${s} 0 0 1 ${x} ${y + s} Z`,
    qBottomRight: (x, y, s) => `M ${x + s} ${y + s} L ${x} ${y + s} A ${s} ${s} 0 0 1 ${x + s} ${y} Z`,
    qBottomLeft: (x, y, s) => `M ${x} ${y + s} L ${x} ${y} A ${s} ${s} 0 0 1 ${x + s} ${y + s} Z`,
    leafDiag: (x, y, s) => `M ${x} ${y + s} A ${s} ${s} 0 0 1 ${x + s} ${y} A ${s} ${s} 0 0 1 ${x} ${y + s} Z`,
    halfLeafUpper: (x, y, s) => `M ${x} ${y + s} L ${x + s} ${y} A ${s} ${s} 0 0 0 ${x} ${y + s} Z`,
    halfLeafLower: (x, y, s) => `M ${x} ${y + s} L ${x + s} ${y} A ${s} ${s} 0 0 1 ${x} ${y + s} Z`,
    cornerTopRight: (x, y, s) => `M ${x} ${y} L ${x + s} ${y} L ${x + s} ${y + s} A ${s} ${s} 0 0 0 ${x} ${y} Z`,
    cornerBottomLeft: (x, y, s) => `M ${x} ${y} L ${x} ${y + s} L ${x + s} ${y + s} A ${s} ${s} 0 0 1 ${x} ${y} Z`
  };

  function renderOriginalFigure(levelId, sideCm, highlightShapeId) {
    const svg = document.getElementById('original-svg');
    if (!svg) return;
    const el = window.CanvasDrag.createSvgEl;
    svg.innerHTML = '';

    const ox = 25;
    const oy = 20;
    const os = 150;

    addText(svg, ox + os / 2, oy - 13, `${sideCm} cm`, { size: 14, fill: '#0f172a' });
    addText(svg, ox + os + 26, oy + os / 2, `${sideCm} cm`, { size: 14, fill: '#0f172a' });

    svg.appendChild(el('rect', {
      x: ox, y: oy, width: os, height: os,
      fill: '#ffffff',
      stroke: highlightShapeId === 'S' ? '#2563eb' : '#0f172a',
      'stroke-width': highlightShapeId === 'S' ? 3.5 : 2.2
    }));

    if (levelId === 1) {
      svg.appendChild(el('path', {
        d: paths.leafDiag(ox, oy, os),
        fill: 'rgba(21, 128, 61, 0.35)',
        stroke: '#14532d',
        'stroke-width': 3
      }));
      addText(svg, ox + os / 2, oy + os / 2, '目標葉子', { size: 13, fill: '#14532d' });
    } else if (levelId === 2) {
      const h = os / 2;
      const cx = ox + h;
      const cy = oy + h;
      [
        `M ${ox} ${oy} A ${h} ${h} 0 0 1 ${cx} ${cy} A ${h} ${h} 0 0 1 ${ox} ${oy} Z`,
        `M ${ox + os} ${oy} A ${h} ${h} 0 0 1 ${cx} ${cy} A ${h} ${h} 0 0 1 ${ox + os} ${oy} Z`,
        `M ${ox} ${oy + os} A ${h} ${h} 0 0 1 ${cx} ${cy} A ${h} ${h} 0 0 1 ${ox} ${oy + os} Z`,
        `M ${ox + os} ${oy + os} A ${h} ${h} 0 0 1 ${cx} ${cy} A ${h} ${h} 0 0 1 ${ox + os} ${oy + os} Z`
      ].forEach((d, idx) => {
        const dimmed = highlightShapeId === 'P1' && idx !== 0;
        svg.appendChild(el('path', {
          d,
          fill: 'rgba(21, 128, 61, 0.38)',
          'fill-opacity': dimmed ? 0.25 : 1,
          stroke: '#14532d',
          'stroke-width': 2.2
        }));
      });
    } else {
      svg.appendChild(el('path', {
        d: paths.leafDiag(ox, oy, os),
        fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1.8, 'stroke-dasharray': '4 3'
      }));
      svg.appendChild(el('path', {
        d: paths.cornerTopRight(ox, oy, os),
        fill: 'rgba(21, 128, 61, 0.36)', stroke: '#14532d', 'stroke-width': 2.5
      }));
      svg.appendChild(el('path', {
        d: paths.cornerBottomLeft(ox, oy, os),
        fill: 'rgba(21, 128, 61, 0.36)', stroke: '#14532d', 'stroke-width': 2.5
      }));
      addText(svg, ox + os - 26, oy + 24, 'T1', { size: 13, fill: '#14532d' });
      addText(svg, ox + 26, oy + os - 24, 'T2', { size: 13, fill: '#14532d' });
    }
  }

  function renderOperationCanvas(levelId, state, step, callbacks) {
    const base = document.getElementById('layer-base');
    const grid = document.getElementById('layer-grid');
    const labels = document.getElementById('layer-labels');
    const count8Layer = document.getElementById('layer-count8');
    if (!base || !grid || !labels) return;

    base.innerHTML = '';
    grid.innerHTML = '';
    if (count8Layer) count8Layer.innerHTML = '';
    drawDimensionLabels(labels, state.sideCm);
    drawBlankSquare(base, SQ_X, SQ_Y, SQ_SIZE);

    const el = window.CanvasDrag.createSvgEl;
    const s = state.sideCm;
    const stage = (step && step.visualStage) || '';

    /* =======================================================
       關卡一：深綠色葉子（男孩法 / 女孩法 / 進階解法 各自獨立視覺）
       ======================================================= */
    if (levelId === 1) {
      if (state.method === 'boy') {
        // 男孩法：完整正方形 -> 1/4圓 -> 角落C1 -> 角落C2(不旋轉) -> 原位扣兩角落 -> 留下葉片
        if (stage === 'boy-square') {
          base.appendChild(el('rect', {
            x: SQ_X, y: SQ_Y, width: SQ_SIZE, height: SQ_SIZE,
            fill: 'rgba(59, 130, 246, 0.16)', stroke: '#2563eb', 'stroke-width': 3.5
          }));
        }
        if (stage === 'boy-corner1' || stage === 'boy-corner2' || stage === 'boy-leaf') {
          base.appendChild(el('path', {
            d: paths.cornerTopRight(SQ_X, SQ_Y, SQ_SIZE),
            fill: 'url(#pattern-deduct-red)', stroke: '#dc2626', 'stroke-width': 2.5, 'stroke-dasharray': '6 4'
          }));
          addText(labels, SQ_X + SQ_SIZE - 44, SQ_Y + 42, 'C1', { size: 17, fill: '#991b1b' });
        }
        if (stage === 'boy-corner2' || stage === 'boy-leaf') {
          base.appendChild(el('path', {
            d: paths.cornerBottomLeft(SQ_X, SQ_Y, SQ_SIZE),
            fill: 'url(#pattern-deduct-red)', stroke: '#dc2626', 'stroke-width': 2.5, 'stroke-dasharray': '6 4'
          }));
          addText(labels, SQ_X + 44, SQ_Y + SQ_SIZE - 42, 'C2', { size: 17, fill: '#991b1b' });
        }
        if (stage === 'boy-leaf') {
          base.appendChild(el('path', {
            d: paths.leafDiag(SQ_X, SQ_Y, SQ_SIZE),
            fill: 'rgba(21, 128, 61, 0.42)', stroke: '#14532d', 'stroke-width': 3.5
          }));
        }

        const pieces = [];
        if (stage === 'boy-quarter' || stage === 'boy-corner1') {
          pieces.push({
            id: 'A', badge: 'A', badgeX: 65, badgeY: 65, x: SQ_X, y: SQ_Y,
            pivotX: SQ_SIZE / 2, pivotY: SQ_SIZE / 2, explodeX: -120, mixBlend: 'multiply', snapped: true,
            ghostPath: paths.qTopLeft(0, 0, SQ_SIZE), snapTargets: [{ x: SQ_X, y: SQ_Y }],
            renderContent(g, svgEl) {
              g.appendChild(svgEl('path', {
                d: paths.qTopLeft(0, 0, SQ_SIZE),
                fill: stage === 'boy-quarter' ? 'rgba(59, 130, 246, 0.30)' : 'rgba(239, 68, 68, 0.14)',
                stroke: stage === 'boy-quarter' ? '#2563eb' : '#dc2626',
                'stroke-width': 3
              }));
            }
          });
        }
        window.CanvasDrag.setPieces(pieces);
        return;
      }

      if (state.method === 'girl') {
        // 女孩法專屬圖形與動畫：完整葉片+對角線 -> 聚焦1/4圓(圓心+2半徑) -> 標示直角三角形 -> 原位扣三角形留弓形半片 -> 另一半片 -> 合成×2
        if (stage === 'girl-split' || stage === 'girl-combine') {
          base.appendChild(el('path', {
            d: paths.halfLeafUpper(SQ_X, SQ_Y, SQ_SIZE),
            fill: 'rgba(21, 128, 61, 0.36)', stroke: '#14532d', 'stroke-width': 3
          }));
          base.appendChild(el('path', {
            d: paths.halfLeafLower(SQ_X, SQ_Y, SQ_SIZE),
            fill: 'rgba(21, 128, 61, 0.46)', stroke: '#14532d', 'stroke-width': 3
          }));
          grid.appendChild(el('line', {
            x1: SQ_X, y1: SQ_Y + SQ_SIZE, x2: SQ_X + SQ_SIZE, y2: SQ_Y,
            stroke: '#0284c7', 'stroke-width': 3, 'stroke-dasharray': '8 5'
          }));
          addText(labels, SQ_X + SQ_SIZE * 0.36, SQ_Y + SQ_SIZE * 0.36, 'H1', { size: 17, fill: '#14532d' });
          addText(labels, SQ_X + SQ_SIZE * 0.64, SQ_Y + SQ_SIZE * 0.64, 'H2', { size: 17, fill: '#14532d' });
        }

        if (stage === 'girl-sector' || stage === 'girl-triangle' || stage === 'girl-half1') {
          // 1/4 圓 A（標示圓心與兩條半徑）
          base.appendChild(el('path', {
            d: paths.qTopLeft(SQ_X, SQ_Y, SQ_SIZE),
            fill: stage === 'girl-half1' ? 'none' : 'rgba(59, 130, 246, 0.25)',
            stroke: '#2563eb', 'stroke-width': 3
          }));
          // 標示圓心與兩條半徑
          grid.appendChild(el('circle', { cx: SQ_X, cy: SQ_Y, r: 7, fill: '#dc2626', stroke: '#ffffff', 'stroke-width': 2 }));
          addText(labels, SQ_X - 24, SQ_Y - 12, '圓心', { size: 14, fill: '#b91c1c' });
          grid.appendChild(el('line', { x1: SQ_X, y1: SQ_Y, x2: SQ_X + SQ_SIZE, y2: SQ_Y, stroke: '#dc2626', 'stroke-width': 3.5 }));
          grid.appendChild(el('line', { x1: SQ_X, y1: SQ_Y, x2: SQ_X, y2: SQ_Y + SQ_SIZE, stroke: '#dc2626', 'stroke-width': 3.5 }));
          addText(labels, SQ_X - 30, SQ_Y + SQ_SIZE / 2, `半徑 ${s}`, { size: 14, fill: '#b91c1c' });
        }

        if (stage === 'girl-triangle' || stage === 'girl-half1') {
          // 標示扣除的等腰直角三角形 T
          base.appendChild(el('polygon', {
            points: `${SQ_X},${SQ_Y} ${SQ_X + SQ_SIZE},${SQ_Y} ${SQ_X},${SQ_Y + SQ_SIZE}`,
            fill: 'url(#pattern-deduct-red)', stroke: '#dc2626', 'stroke-width': 2.8, 'stroke-dasharray': '6 4'
          }));
          addText(labels, SQ_X + SQ_SIZE * 0.26, SQ_Y + SQ_SIZE * 0.26, '三角形 T', { size: 15, fill: '#991b1b' });
        }

        if (stage === 'girl-half1') {
          // 留下弓形半片葉子 H1（非扇形、非角落）
          base.appendChild(el('path', {
            d: paths.halfLeafLower(SQ_X, SQ_Y, SQ_SIZE),
            fill: 'rgba(21, 128, 61, 0.45)', stroke: '#14532d', 'stroke-width': 3.5
          }));
          addText(labels, SQ_X + SQ_SIZE * 0.62, SQ_Y + SQ_SIZE * 0.62, '半片 H1 (弓形)', { size: 15, fill: '#14532d' });
        }

        window.CanvasDrag.setPieces([]);
        return;
      }

      // 進階解法：兩個扇形 A 與 B 疊合（重疊區算 2 次），扣 1 次正方形
      const pieces = [
        {
          id: 'A', badge: 'A', badgeX: 65, badgeY: 65, x: SQ_X, y: SQ_Y,
          pivotX: SQ_SIZE / 2, pivotY: SQ_SIZE / 2, explodeX: -145, mixBlend: 'multiply', snapped: true,
          ghostPath: paths.qTopLeft(0, 0, SQ_SIZE), snapTargets: [{ x: SQ_X, y: SQ_Y }],
          renderContent(g, svgEl) {
            g.appendChild(svgEl('path', {
              d: paths.qTopLeft(0, 0, SQ_SIZE),
              fill: 'rgba(59, 130, 246, 0.34)', stroke: '#2563eb', 'stroke-width': 3
            }));
          }
        }
      ];
      if (stage === 'adv-two' || stage === 'adv-minus-sq') {
        pieces.push({
          id: 'B', badge: 'B', badgeX: SQ_SIZE - 65, badgeY: SQ_SIZE - 65, x: SQ_X, y: SQ_Y,
          pivotX: SQ_SIZE / 2, pivotY: SQ_SIZE / 2, explodeX: 145, mixBlend: 'multiply', snapped: true,
          ghostPath: paths.qBottomRight(0, 0, SQ_SIZE), snapTargets: [{ x: SQ_X, y: SQ_Y }],
          renderContent(g, svgEl) {
            g.appendChild(svgEl('path', {
              d: paths.qBottomRight(0, 0, SQ_SIZE),
              fill: 'rgba(21, 128, 61, 0.42)', stroke: '#14532d', 'stroke-width': 3
            }));
          }
        });
      }
      if (stage === 'adv-minus-sq') {
        grid.appendChild(el('rect', {
          x: SQ_X, y: SQ_Y, width: SQ_SIZE, height: SQ_SIZE,
          fill: 'none', stroke: '#dc2626', 'stroke-width': 3, 'stroke-dasharray': '7 4'
        }));
      }
      window.CanvasDrag.setPieces(pieces);
      return;
    }

    /* =======================================================
       關卡二：四葉花瓣（女孩法預設 + 「數一數 1~8」互動操作）
       ======================================================= */
    if (levelId === 2) {
      const half = SQ_SIZE / 2;
      const cx = SQ_X + half;
      const cy = SQ_Y + half;
      const r = s / 2;

      // 田字分割線（階段 1 起即顯示，或依工具開關）
      const showGrid = stage !== '' || state.showGrid;
      const focusTopLeft = stage === 'p-focus-split' || stage === 'p-deduct' || stage === 'p-half';

      // 4 片花瓣（每片分成 2 個半片，共 8 個半片）
      const halfPetals = [
        { x: SQ_X, y: SQ_Y, cell: 0, d: `M ${SQ_X} ${SQ_Y} L ${cx} ${cy} A ${half} ${half} 0 0 0 ${SQ_X} ${SQ_Y} Z`, tx: SQ_X + 46, ty: SQ_Y + 86 },
        { x: SQ_X, y: SQ_Y, cell: 0, d: `M ${SQ_X} ${SQ_Y} L ${cx} ${cy} A ${half} ${half} 0 0 1 ${SQ_X} ${SQ_Y} Z`, tx: SQ_X + 86, ty: SQ_Y + 46 },
        { x: cx, y: SQ_Y, cell: 1, d: `M ${SQ_X + SQ_SIZE} ${SQ_Y} L ${cx} ${cy} A ${half} ${half} 0 0 0 ${SQ_X + SQ_SIZE} ${SQ_Y} Z`, tx: cx + 52, ty: SQ_Y + 46 },
        { x: cx, y: SQ_Y, cell: 1, d: `M ${SQ_X + SQ_SIZE} ${SQ_Y} L ${cx} ${cy} A ${half} ${half} 0 0 1 ${SQ_X + SQ_SIZE} ${SQ_Y} Z`, tx: cx + 92, ty: SQ_Y + 86 },
        { x: SQ_X, y: cy, cell: 2, d: `M ${SQ_X} ${SQ_Y + SQ_SIZE} L ${cx} ${cy} A ${half} ${half} 0 0 0 ${SQ_X} ${SQ_Y + SQ_SIZE} Z`, tx: SQ_X + 86, ty: cy + 92 },
        { x: SQ_X, y: cy, cell: 2, d: `M ${SQ_X} ${SQ_Y + SQ_SIZE} L ${cx} ${cy} A ${half} ${half} 0 0 1 ${SQ_X} ${SQ_Y + SQ_SIZE} Z`, tx: SQ_X + 46, ty: cy + 52 },
        { x: cx, y: cy, cell: 3, d: `M ${SQ_X + SQ_SIZE} ${SQ_Y + SQ_SIZE} L ${cx} ${cy} A ${half} ${half} 0 0 0 ${SQ_X + SQ_SIZE} ${SQ_Y + SQ_SIZE} Z`, tx: cx + 92, ty: cy + 52 },
        { x: cx, y: cy, cell: 3, d: `M ${SQ_X + SQ_SIZE} ${SQ_Y + SQ_SIZE} L ${cx} ${cy} A ${half} ${half} 0 0 1 ${SQ_X + SQ_SIZE} ${SQ_Y + SQ_SIZE} Z`, tx: cx + 52, ty: cy + 92 }
      ];

      halfPetals.forEach((hp, idx) => {
        const dimmed = focusTopLeft && hp.cell !== 0;
        if (stage === 'p-count8' && count8Layer) {
          const countedNum = state.count8Order.indexOf(idx);
          const isCounted = countedNum !== -1;
          const p = el('path', {
            d: hp.d,
            class: 'count8-half',
            fill: isCounted ? 'rgba(21, 128, 61, 0.58)' : 'rgba(59, 130, 246, 0.28)',
            stroke: isCounted ? '#14532d' : '#2563eb',
            'stroke-width': isCounted ? 3 : 2,
            'data-half-idx': idx
          });
          p.addEventListener('click', () => callbacks && callbacks.onCountHalfPetal && callbacks.onCountHalfPetal(idx));
          count8Layer.appendChild(p);
          if (isCounted) {
            count8Layer.appendChild(el('circle', { cx: hp.tx, cy: hp.ty, r: 12, fill: '#fef08a', stroke: '#14532d', 'stroke-width': 2, 'pointer-events': 'none' }));
            addText(count8Layer, hp.tx, hp.ty + 1, String(countedNum + 1), { size: 13, fill: '#14532d' });
          }
        } else {
          base.appendChild(el('path', {
            d: hp.d,
            fill: dimmed ? 'rgba(148, 163, 184, 0.16)' : (stage === 'p-half' && idx > 0 ? 'rgba(148, 163, 184, 0.16)' : 'rgba(21, 128, 61, 0.38)'),
            stroke: dimmed ? '#94a3b8' : '#14532d',
            'stroke-width': dimmed ? 1.4 : 2.4
          }));
        }
      });

      if (showGrid) {
        grid.appendChild(el('line', { x1: cx, y1: SQ_Y, x2: cx, y2: SQ_Y + SQ_SIZE, stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }));
        grid.appendChild(el('line', { x1: SQ_X, y1: cy, x2: SQ_X + SQ_SIZE, y2: cy, stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }));
        addText(labels, SQ_X + half / 2, SQ_Y + 14, `小邊長 ${r}`, { size: 13, fill: '#1e40af' });
      }

      if (focusTopLeft) {
        // 沿左上花瓣對角線切分
        grid.appendChild(el('line', { x1: SQ_X, y1: SQ_Y, x2: cx, y2: cy, stroke: '#0284c7', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }));
      }

      if (stage === 'p-deduct' || stage === 'p-half') {
        const zx = SQ_X + SQ_SIZE + 14;
        const zy = SQ_Y + 36;
        const zs = 132;
        const zoomG = el('g', {});
        zoomG.appendChild(el('rect', { x: zx - 10, y: zy - 30, width: zs + 20, height: zs + 56, rx: 12, fill: '#f0fdf4', stroke: '#15803d', 'stroke-width': 2.5 }));
        addText(zoomG, zx + zs / 2, zy - 14, `放大左上 1 小格 (${r}cm)`, { size: 13, fill: '#14532d' });
        zoomG.appendChild(el('rect', { x: zx, y: zy, width: zs, height: zs, fill: '#ffffff', stroke: '#0f172a', 'stroke-width': 2 }));
        zoomG.appendChild(el('path', { d: paths.qTopLeft(zx, zy, zs), fill: 'rgba(59, 130, 246, 0.25)', stroke: '#2563eb', 'stroke-width': 2.2 }));
        zoomG.appendChild(el('polygon', { points: `${zx},${zy} ${zx + zs},${zy} ${zx},${zy + zs}`, fill: 'url(#pattern-deduct-red)', stroke: '#dc2626', 'stroke-width': 2, 'stroke-dasharray': '5 3' }));
        zoomG.appendChild(el('path', { d: `M ${zx + zs} ${zy} L ${zx} ${zy + zs} A ${zs} ${zs} 0 0 0 ${zx + zs} ${zy} Z`, fill: 'rgba(21, 128, 61, 0.45)', stroke: '#14532d', 'stroke-width': 2.5 }));
        addText(zoomG, zx + zs / 2, zy + zs + 14, '1/4圓 － 三角形 ＝ 1個半片', { size: 12, fill: '#14532d' });
        grid.appendChild(zoomG);
      }

      window.CanvasDrag.setPieces([]);
      return;
    }

    /* =======================================================
       關卡三 & 關卡四：保留既有完整扣除／便利貼／起司角落互動
       ======================================================= */
    if (levelId === 3) {
      base.appendChild(el('rect', {
        x: SQ_X, y: SQ_Y, width: SQ_SIZE, height: SQ_SIZE,
        fill: state.fixTrap ? '#ffffff' : '#fce7f3', stroke: '#0f172a', 'stroke-width': 3
      }));
      base.appendChild(el('path', {
        d: paths.leafDiag(SQ_X, SQ_Y, SQ_SIZE),
        fill: state.fixTrap ? '#f8fafc' : '#f472b6', 'fill-opacity': state.fixTrap ? 0.45 : 0.72,
        stroke: state.fixTrap ? '#94a3b8' : '#db2777', 'stroke-width': 2, 'stroke-dasharray': '7 4'
      }));
      base.appendChild(el('path', {
        d: paths.cornerTopRight(SQ_X, SQ_Y, SQ_SIZE),
        fill: state.fixTrap ? 'rgba(21, 128, 61, 0.35)' : 'url(#pattern-deduct-red)',
        stroke: state.fixTrap ? '#14532d' : '#dc2626', 'stroke-width': 3
      }));
      base.appendChild(el('path', {
        d: paths.cornerBottomLeft(SQ_X, SQ_Y, SQ_SIZE),
        fill: state.fixTrap ? 'rgba(21, 128, 61, 0.35)' : 'url(#pattern-deduct-red)',
        stroke: state.fixTrap ? '#14532d' : '#dc2626', 'stroke-width': 3
      }));

      const pieces = [{
        id: 'A', badge: 'A', badgeX: 60, badgeY: SQ_SIZE - 60, x: SQ_X, y: SQ_Y,
        pivotX: SQ_SIZE / 2, pivotY: SQ_SIZE / 2, explodeX: -100, mixBlend: 'normal', snapped: true,
        ghostPath: paths.qBottomLeft(0, 0, SQ_SIZE), snapTargets: [{ x: SQ_X, y: SQ_Y }],
        renderContent(g, svgEl) {
          g.appendChild(svgEl('path', {
            d: paths.qBottomLeft(0, 0, SQ_SIZE), fill: 'url(#pattern-deduct-red)',
            stroke: '#dc2626', 'stroke-width': 2.5, 'stroke-dasharray': '6 4'
          }));
        }
      }];

      if (state.showSticky || (step && step.deductCount >= 1)) {
        const w = SQ_SIZE * 0.48;
        pieces.push({
          id: 'sticky', badge: '遮', badgeX: w / 2, badgeY: w / 2,
          x: SQ_X, y: SQ_Y + SQ_SIZE - w, pivotX: w / 2, pivotY: w / 2, explodeX: 0,
          mixBlend: 'normal', snapped: true, ghostPath: `M 0 0 H ${w} V ${w} H 0 Z`,
          snapTargets: [{ x: SQ_X, y: SQ_Y + SQ_SIZE - w }],
          renderContent(g, svgEl) {
            g.appendChild(svgEl('rect', { x: 0, y: 0, width: w, height: w, rx: 8, fill: '#fef08a', 'fill-opacity': 0.92, stroke: '#ca8a04', 'stroke-width': 2.5 }));
            addText(g, w / 2, w / 2 + 24, '便利貼遮左下', { size: 12, fill: '#713f12' });
          }
        });
      }

      window.CanvasDrag.setPieces(pieces);
      return;
    }

    // 關卡四：兩塊起司角落
    base.appendChild(el('path', { d: paths.leafDiag(SQ_X, SQ_Y, SQ_SIZE), fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '6 4' }));
    base.appendChild(el('path', { d: paths.cornerTopRight(SQ_X, SQ_Y, SQ_SIZE), fill: 'rgba(21, 128, 61, 0.36)', stroke: '#14532d', 'stroke-width': 3 }));
    base.appendChild(el('path', { d: paths.cornerBottomLeft(SQ_X, SQ_Y, SQ_SIZE), fill: 'rgba(21, 128, 61, 0.36)', stroke: '#14532d', 'stroke-width': 3 }));
    addText(labels, SQ_X + SQ_SIZE - 42, SQ_Y + 38, 'T1', { size: 18, fill: '#14532d' });
    addText(labels, SQ_X + 42, SQ_Y + SQ_SIZE - 38, 'T2', { size: 18, fill: '#14532d' });

    const w = SQ_SIZE * 0.48;
    window.CanvasDrag.setPieces([
      {
        id: 'A', badge: 'A', badgeX: 60, badgeY: SQ_SIZE - 60, x: SQ_X, y: SQ_Y,
        pivotX: SQ_SIZE / 2, pivotY: SQ_SIZE / 2, explodeX: -120, mixBlend: 'normal', snapped: true,
        ghostPath: paths.qBottomLeft(0, 0, SQ_SIZE), snapTargets: [{ x: SQ_X, y: SQ_Y }],
        renderContent(g, svgEl) {
          g.appendChild(svgEl('path', { d: paths.qBottomLeft(0, 0, SQ_SIZE), fill: 'url(#pattern-deduct-red)', stroke: '#dc2626', 'stroke-width': 2.8, 'stroke-dasharray': '6 4' }));
          g.appendChild(svgEl('circle', { cx: 0, cy: SQ_SIZE, r: 6, fill: '#dc2626', stroke: '#ffffff', 'stroke-width': 2 }));
        }
      },
      {
        id: 'sticky', badge: '遮', badgeX: w / 2, badgeY: w / 2, x: -65, y: 195,
        pivotX: w / 2, pivotY: w / 2, explodeX: 0, mixBlend: 'normal', snapped: false,
        ghostPath: `M 0 0 H ${w} V ${w} H 0 Z`, snapTargets: [{ x: SQ_X, y: SQ_Y + SQ_SIZE - w }],
        renderContent(g, svgEl) {
          g.appendChild(svgEl('rect', { x: 0, y: 0, width: w, height: w, rx: 8, fill: '#fef08a', 'fill-opacity': 0.92, stroke: '#ca8a04', 'stroke-width': 2.5 }));
          addText(g, w / 2, w / 2 + 24, '遮住 T2', { size: 13, fill: '#713f12' });
        }
      }
    ]);
  }

  window.Levels = {
    renderOriginalFigure,
    renderOperationCanvas
  };
})();
