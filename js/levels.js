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

  /** 純空白正方形底板（含直角記號） */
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
    cornerTopRight: (x, y, s) => `M ${x} ${y} L ${x + s} ${y} L ${x + s} ${y + s} A ${s} ${s} 0 0 0 ${x} ${y} Z`,
    cornerBottomLeft: (x, y, s) => `M ${x} ${y} L ${x} ${y + s} L ${x + s} ${y + s} A ${s} ${s} 0 0 1 ${x} ${y} Z`
  };

  /** 渲染「原始題目區」固定原圖（與操作圖同比例對應標記，永不移動） */
  function renderOriginalFigure(levelId, sideCm, highlightShapeId) {
    const svg = document.getElementById('original-svg');
    if (!svg) return;
    const el = window.CanvasDrag.createSvgEl;
    svg.innerHTML = '';

    const ox = 25;
    const oy = 20;
    const os = 150;

    // 尺寸標註
    addText(svg, ox + os / 2, oy - 13, `${sideCm} cm`, { size: 14, fill: '#0f172a' });
    addText(svg, ox + os + 26, oy + os / 2, `${sideCm} cm`, { size: 14, fill: '#0f172a' });

    // 正方形外框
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
      // 關卡 3 & 4：右上 T1、左下 T2
      svg.appendChild(el('path', {
        d: paths.leafDiag(ox, oy, os),
        fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1.8, 'stroke-dasharray': '4 3'
      }));
      svg.appendChild(el('path', {
        d: paths.cornerTopRight(ox, oy, os),
        fill: 'rgba(21, 128, 61, 0.36)',
        stroke: '#14532d',
        'stroke-width': 2.5
      }));
      svg.appendChild(el('path', {
        d: paths.cornerBottomLeft(ox, oy, os),
        fill: 'rgba(21, 128, 61, 0.36)',
        stroke: '#14532d',
        'stroke-width': 2.5
      }));
      addText(svg, ox + os - 26, oy + 24, 'T1', { size: 13, fill: '#14532d' });
      addText(svg, ox + 26, oy + os - 24, 'T2', { size: 13, fill: '#14532d' });
    }
  }

  /** 渲染「操作示範區」主畫布 */
  function renderOperationCanvas(levelId, state, step) {
    const base = document.getElementById('layer-base');
    const grid = document.getElementById('layer-grid');
    const labels = document.getElementById('layer-labels');
    if (!base || !grid || !labels) return;

    base.innerHTML = '';
    grid.innerHTML = '';
    drawDimensionLabels(labels, state.sideCm);
    drawBlankSquare(base, SQ_X, SQ_Y, SQ_SIZE);

    const s = state.sideCm;

    if (levelId === 1) {
      // 關卡一：純空白正方形底板，A 與 B 兩片 1/4 圓透過 mix-blend-mode 疊合
      if (state.method === 'girl') {
        grid.appendChild(window.CanvasDrag.createSvgEl('line', {
          x1: SQ_X, y1: SQ_Y + SQ_SIZE, x2: SQ_X + SQ_SIZE, y2: SQ_Y,
          stroke: '#14532d', 'stroke-width': 2.5, 'stroke-dasharray': '7 4'
        }));
      }

      const pieces = [
        {
          id: 'A',
          badge: 'A',
          badgeX: SQ_X + 65 - SQ_X,
          badgeY: SQ_Y + 65 - SQ_Y,
          x: SQ_X,
          y: SQ_Y,
          pivotX: SQ_SIZE / 2,
          pivotY: SQ_SIZE / 2,
          explodeX: -145,
          mixBlend: 'multiply',
          snapped: true,
          ghostPath: paths.qTopLeft(0, 0, SQ_SIZE),
          snapTargets: [{ x: SQ_X, y: SQ_Y }],
          renderContent(g, el) {
            g.appendChild(el('path', {
              d: paths.qTopLeft(0, 0, SQ_SIZE),
              fill: 'rgba(59, 130, 246, 0.34)',
              stroke: '#2563eb',
              'stroke-width': 3
            }));
            g.appendChild(el('circle', { cx: 0, cy: 0, r: 6, fill: '#dc2626', stroke: '#ffffff', 'stroke-width': 2 }));
            addText(g, SQ_SIZE * 0.48, 16, `半徑 ${s}`, { size: 13, fill: '#1e40af' });
          }
        },
        {
          id: 'B',
          badge: 'B',
          badgeX: SQ_SIZE - 65,
          badgeY: SQ_SIZE - 65,
          x: SQ_X,
          y: SQ_Y,
          pivotX: SQ_SIZE / 2,
          pivotY: SQ_SIZE / 2,
          explodeX: 145,
          mixBlend: 'multiply',
          snapped: true,
          ghostPath: paths.qBottomRight(0, 0, SQ_SIZE),
          snapTargets: [{ x: SQ_X, y: SQ_Y }],
          renderContent(g, el) {
            g.appendChild(el('path', {
              d: paths.qBottomRight(0, 0, SQ_SIZE),
              fill: 'rgba(21, 128, 61, 0.42)',
              stroke: '#14532d',
              'stroke-width': 3
            }));
            g.appendChild(el('circle', { cx: SQ_SIZE, cy: SQ_SIZE, r: 6, fill: '#dc2626', stroke: '#ffffff', 'stroke-width': 2 }));
          }
        }
      ];

      if (state.method === 'girl') {
        pieces.push({
          id: 'T',
          badge: 'T',
          badgeX: 52,
          badgeY: 52,
          x: -58,
          y: 200,
          pivotX: SQ_SIZE / 2,
          pivotY: SQ_SIZE / 2,
          explodeX: 0,
          mixBlend: 'normal',
          ghostPath: `M 0 0 L ${SQ_SIZE} 0 L 0 ${SQ_SIZE} Z`,
          snapTargets: [{ x: SQ_X, y: SQ_Y }],
          renderContent(g, el) {
            g.appendChild(el('polygon', {
              points: `0,0 ${SQ_SIZE},0 0,${SQ_SIZE}`,
              fill: 'url(#pattern-deduct-red)',
              stroke: '#dc2626',
              'stroke-width': 2.5,
              'stroke-dasharray': '6 4'
            }));
          }
        });
      }

      window.CanvasDrag.setPieces(pieces);
      return;
    }

    if (levelId === 2) {
      // 關卡二：先呈現完整花瓣，步驟 2 加入田字分割線＋放大左上 1 格，其餘 3 格淡化
      const half = SQ_SIZE / 2;
      const cx = SQ_X + half;
      const cy = SQ_Y + half;
      const showGrid = Boolean((step && step.showGrid) || state.showGrid);
      const zoomCell = Boolean((step && step.zoomCell) || state.zoomCell);
      const highlightCount = step && step.highlightPetals ? step.highlightPetals : 4;

      const leafDefs = [
        { id: 'P1', d: `M ${SQ_X} ${SQ_Y} A ${half} ${half} 0 0 1 ${cx} ${cy} A ${half} ${half} 0 0 1 ${SQ_X} ${SQ_Y} Z` },
        { id: 'P2', d: `M ${SQ_X + SQ_SIZE} ${SQ_Y} A ${half} ${half} 0 0 1 ${cx} ${cy} A ${half} ${half} 0 0 1 ${SQ_X + SQ_SIZE} ${SQ_Y} Z` },
        { id: 'P3', d: `M ${SQ_X} ${SQ_Y + SQ_SIZE} A ${half} ${half} 0 0 1 ${cx} ${cy} A ${half} ${half} 0 0 1 ${SQ_X} ${SQ_Y + SQ_SIZE} Z` },
        { id: 'P4', d: `M ${SQ_X + SQ_SIZE} ${SQ_Y + SQ_SIZE} A ${half} ${half} 0 0 1 ${cx} ${cy} A ${half} ${half} 0 0 1 ${SQ_X + SQ_SIZE} ${SQ_Y + SQ_SIZE} Z` }
      ];

      leafDefs.forEach((lf, idx) => {
        const isDimmed = idx >= highlightCount;
        base.appendChild(window.CanvasDrag.createSvgEl('path', {
          d: lf.d,
          fill: isDimmed ? 'rgba(148, 163, 184, 0.18)' : 'rgba(21, 128, 61, 0.42)',
          stroke: isDimmed ? '#94a3b8' : '#14532d',
          'stroke-width': isDimmed ? 1.5 : 3
        }));
      });

      if (showGrid) {
        grid.appendChild(window.CanvasDrag.createSvgEl('line', {
          x1: cx, y1: SQ_Y, x2: cx, y2: SQ_Y + SQ_SIZE,
          stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-dasharray': '7 5'
        }));
        grid.appendChild(window.CanvasDrag.createSvgEl('line', {
          x1: SQ_X, y1: cy, x2: SQ_X + SQ_SIZE, y2: cy,
          stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-dasharray': '7 5'
        }));
      }

      if (zoomCell) {
        const zx = SQ_X + SQ_SIZE + 14;
        const zy = SQ_Y + 36;
        const zs = 132;
        const r = s / 2;
        const zoomG = window.CanvasDrag.createSvgEl('g', {});
        zoomG.appendChild(window.CanvasDrag.createSvgEl('rect', {
          x: zx - 10, y: zy - 30, width: zs + 20, height: zs + 56, rx: 12,
          fill: '#f0fdf4', stroke: '#15803d', 'stroke-width': 2.5
        }));
        addText(zoomG, zx + zs / 2, zy - 14, `放大左上 1 小格 (${r}cm)`, { size: 13, fill: '#14532d' });
        zoomG.appendChild(window.CanvasDrag.createSvgEl('rect', {
          x: zx, y: zy, width: zs, height: zs, fill: '#ffffff', stroke: '#0f172a', 'stroke-width': 2
        }));
        zoomG.appendChild(window.CanvasDrag.createSvgEl('path', {
          d: `M ${zx} ${zy} A ${zs} ${zs} 0 0 1 ${zx + zs} ${zy + zs} A ${zs} ${zs} 0 0 1 ${zx} ${zy} Z`,
          fill: 'rgba(21, 128, 61, 0.42)', stroke: '#14532d', 'stroke-width': 2.5
        }));
        addText(zoomG, zx + zs / 2, zy + zs + 14, '只算這 1 片花瓣', { size: 12, fill: '#14532d' });
        grid.appendChild(zoomG);
      }

      // 提供 1 個可拖曳的左上小 1/4 圓 A 供操作比對
      window.CanvasDrag.setPieces([{
        id: 'A',
        badge: 'A',
        badgeX: 44,
        badgeY: 44,
        x: SQ_X,
        y: SQ_Y,
        pivotX: half / 2,
        pivotY: half / 2,
        explodeX: -85,
        mixBlend: 'normal',
        snapped: true,
        ghostPath: paths.qTopLeft(0, 0, half),
        snapTargets: [{ x: SQ_X, y: SQ_Y }],
        renderContent(g, el) {
          g.appendChild(el('path', {
            d: paths.qTopLeft(0, 0, half),
            fill: 'rgba(59, 130, 246, 0.30)',
            stroke: '#2563eb',
            'stroke-width': 2.5
          }));
        }
      }]);
      return;
    }

    if (levelId === 3) {
      // 關卡三：算式翻譯機（便利貼對應實際要遮罩扣除的區域）
      base.appendChild(window.CanvasDrag.createSvgEl('rect', {
        x: SQ_X, y: SQ_Y, width: SQ_SIZE, height: SQ_SIZE,
        fill: state.fixTrap ? '#ffffff' : '#fce7f3',
        stroke: '#0f172a', 'stroke-width': 3
      }));
      base.appendChild(window.CanvasDrag.createSvgEl('path', {
        d: paths.leafDiag(SQ_X, SQ_Y, SQ_SIZE),
        fill: state.fixTrap ? '#f8fafc' : '#f472b6',
        'fill-opacity': state.fixTrap ? 0.45 : 0.72,
        stroke: state.fixTrap ? '#94a3b8' : '#db2777',
        'stroke-width': 2,
        'stroke-dasharray': '7 4'
      }));
      base.appendChild(window.CanvasDrag.createSvgEl('path', {
        d: paths.cornerTopRight(SQ_X, SQ_Y, SQ_SIZE),
        fill: state.fixTrap ? 'rgba(21, 128, 61, 0.35)' : 'url(#pattern-deduct-red)',
        stroke: state.fixTrap ? '#14532d' : '#dc2626',
        'stroke-width': 3
      }));
      base.appendChild(window.CanvasDrag.createSvgEl('path', {
        d: paths.cornerBottomLeft(SQ_X, SQ_Y, SQ_SIZE),
        fill: state.fixTrap ? 'rgba(21, 128, 61, 0.35)' : 'url(#pattern-deduct-red)',
        stroke: state.fixTrap ? '#14532d' : '#dc2626',
        'stroke-width': 3
      }));

      const pieces = [{
        id: 'A',
        badge: 'A',
        badgeX: 60,
        badgeY: SQ_SIZE - 60,
        x: SQ_X,
        y: SQ_Y,
        pivotX: SQ_SIZE / 2,
        pivotY: SQ_SIZE / 2,
        explodeX: -100,
        mixBlend: 'normal',
        snapped: true,
        ghostPath: paths.qBottomLeft(0, 0, SQ_SIZE),
        snapTargets: [{ x: SQ_X, y: SQ_Y }],
        renderContent(g, el) {
          g.appendChild(el('path', {
            d: paths.qBottomLeft(0, 0, SQ_SIZE),
            fill: 'url(#pattern-deduct-red)',
            stroke: '#dc2626',
            'stroke-width': 2.5,
            'stroke-dasharray': '6 4'
          }));
        }
      }];

      if (state.showSticky || (step && step.deductCount >= 1)) {
        const w = SQ_SIZE * 0.48;
        pieces.push({
          id: 'sticky',
          badge: '遮',
          badgeX: w / 2,
          badgeY: w / 2,
          x: SQ_X,
          y: SQ_Y + SQ_SIZE - w,
          pivotX: w / 2,
          pivotY: w / 2,
          explodeX: 0,
          mixBlend: 'normal',
          snapped: true,
          ghostPath: `M 0 0 H ${w} V ${w} H 0 Z`,
          snapTargets: [{ x: SQ_X, y: SQ_Y + SQ_SIZE - w }],
          renderContent(g, el) {
            g.appendChild(el('rect', {
              x: 0, y: 0, width: w, height: w, rx: 8,
              fill: '#fef08a', 'fill-opacity': 0.92, stroke: '#ca8a04', 'stroke-width': 2.5
            }));
            addText(g, w / 2, w / 2 + 24, '便利貼遮左下', { size: 12, fill: '#713f12' });
          }
        });
      }

      window.CanvasDrag.setPieces(pieces);
      return;
    }

    // 關卡四：兩塊起司角落 T1 & T2
    base.appendChild(window.CanvasDrag.createSvgEl('path', {
      d: paths.leafDiag(SQ_X, SQ_Y, SQ_SIZE),
      fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '6 4'
    }));
    base.appendChild(window.CanvasDrag.createSvgEl('path', {
      d: paths.cornerTopRight(SQ_X, SQ_Y, SQ_SIZE),
      fill: 'rgba(21, 128, 61, 0.36)', stroke: '#14532d', 'stroke-width': 3
    }));
    base.appendChild(window.CanvasDrag.createSvgEl('path', {
      d: paths.cornerBottomLeft(SQ_X, SQ_Y, SQ_SIZE),
      fill: 'rgba(21, 128, 61, 0.36)', stroke: '#14532d', 'stroke-width': 3
    }));
    addText(labels, SQ_X + SQ_SIZE - 42, SQ_Y + 38, 'T1', { size: 18, fill: '#14532d' });
    addText(labels, SQ_X + 42, SQ_Y + SQ_SIZE - 38, 'T2', { size: 18, fill: '#14532d' });

    const w = SQ_SIZE * 0.48;
    window.CanvasDrag.setPieces([
      {
        id: 'A',
        badge: 'A',
        badgeX: 60,
        badgeY: SQ_SIZE - 60,
        x: SQ_X,
        y: SQ_Y,
        pivotX: SQ_SIZE / 2,
        pivotY: SQ_SIZE / 2,
        explodeX: -120,
        mixBlend: 'normal',
        snapped: true,
        ghostPath: paths.qBottomLeft(0, 0, SQ_SIZE),
        snapTargets: [{ x: SQ_X, y: SQ_Y }],
        renderContent(g, el) {
          g.appendChild(el('path', {
            d: paths.qBottomLeft(0, 0, SQ_SIZE),
            fill: 'url(#pattern-deduct-red)',
            stroke: '#dc2626',
            'stroke-width': 2.8,
            'stroke-dasharray': '6 4'
          }));
          g.appendChild(el('circle', { cx: 0, cy: SQ_SIZE, r: 6, fill: '#dc2626', stroke: '#ffffff', 'stroke-width': 2 }));
        }
      },
      {
        id: 'sticky',
        badge: '遮',
        badgeX: w / 2,
        badgeY: w / 2,
        x: -65,
        y: 195,
        pivotX: w / 2,
        pivotY: w / 2,
        explodeX: 0,
        mixBlend: 'normal',
        snapped: false,
        ghostPath: `M 0 0 H ${w} V ${w} H 0 Z`,
        snapTargets: [{ x: SQ_X, y: SQ_Y + SQ_SIZE - w }],
        renderContent(g, el) {
          g.appendChild(el('rect', {
            x: 0, y: 0, width: w, height: w, rx: 8,
            fill: '#fef08a', 'fill-opacity': 0.92, stroke: '#ca8a04', 'stroke-width': 2.5
          }));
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
