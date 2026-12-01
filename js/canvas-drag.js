(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const dragState = {
    svg: null,
    layerDraggables: null,
    layerGhosts: null,
    layerAnchors: null,
    layerRotationGuide: null,
    pieces: [],
    selectedId: null,
    activeDrag: null,
    explodeRatio: 0,
    rotRafId: null,
    rotDurationMs: 1800,
    onSnapCallback: null,
    onExplodeCallback: null,
    onInteractCallback: null,
    onWrongDropCallback: null,
    toastTimer: null
  };

  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    }
    return el;
  }

  function clientToSvg(clientX, clientY) {
    const svg = dragState.svg;
    if (!svg) return { x: 0, y: 0 };
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    return pt.matrixTransform(ctm.inverse());
  }

  /** 依畫布縮放比例與輸入裝置類型動態計算磁吸距離 */
  function svgDistToScreenPx(dx, dy) {
    const svg = dragState.svg;
    if (!svg) return Math.hypot(dx, dy);
    const ctm = svg.getScreenCTM();
    if (!ctm) return Math.hypot(dx, dy);
    const scale = Math.hypot(ctm.a, ctm.b);
    return Math.hypot(dx, dy) * scale;
  }

  function getSnapThresholdPx(pointerType) {
    return pointerType === 'touch' ? 38 : 26;
  }

  function showSnapToast(msg) {
    const toast = document.getElementById('snap-toast');
    if (!toast) return;
    toast.textContent = msg || '✨ 已對齊目標位置！';
    toast.hidden = false;
    clearTimeout(dragState.toastTimer);
    dragState.toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 1500);
  }

  function cancelRotationAnim() {
    if (dragState.rotRafId) {
      cancelAnimationFrame(dragState.rotRafId);
      dragState.rotRafId = null;
    }
    if (dragState.layerRotationGuide) {
      dragState.layerRotationGuide.innerHTML = '';
    }
  }

  function applyPieceTransform(piece) {
    if (!piece.el) return;
    const explodeShiftX = (piece.explodeX || 0) * dragState.explodeRatio;
    const explodeShiftY = (piece.explodeY || 0) * dragState.explodeRatio;
    const tx = piece.x + explodeShiftX;
    const ty = piece.y + explodeShiftY;
    const cx = piece.pivotX || 0;
    const cy = piece.pivotY || 0;
    piece.el.setAttribute(
      'transform',
      `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${piece.rotation}, ${cx}, ${cy})`
    );

    if (piece.id === dragState.selectedId) {
      piece.el.classList.add('is-selected');
      piece.el.setAttribute('filter', piece.snapped ? 'url(#snap-glow)' : 'url(#piece-shadow)');
    } else {
      piece.el.classList.remove('is-selected');
      piece.el.setAttribute('filter', 'url(#piece-shadow)');
    }
  }

  /** 在所有移動過的圖形原位置保留灰色虛線輪廓 */
  function renderGhosts() {
    const layer = dragState.layerGhosts;
    if (!layer) return;
    layer.innerHTML = '';

    dragState.pieces.forEach((p) => {
      if (!p.ghostPath) return;
      const moved = Math.hypot(p.x - p.homeX, p.y - p.homeY) > 3 || dragState.explodeRatio > 0.02 || p.rotation !== p.homeRotation;
      if (!moved) return;

      const g = createSvgEl('g', {
        transform: `translate(${p.homeX}, ${p.homeY}) rotate(${p.homeRotation || 0}, ${p.pivotX || 0}, ${p.pivotY || 0})`,
        'pointer-events': 'none'
      });
      g.appendChild(createSvgEl('path', {
        d: p.ghostPath,
        fill: 'none',
        stroke: '#94a3b8',
        'stroke-width': 2.4,
        'stroke-dasharray': '6 4'
      }));
      layer.appendChild(g);
    });
  }

  function renderAnchors(piece, show, wrongDir) {
    const layer = dragState.layerAnchors;
    if (!layer) return;
    layer.innerHTML = '';
    if (!show || !piece || !piece.snapTargets) return;

    piece.snapTargets.forEach((a) => {
      if (piece.ghostPath) {
        layer.appendChild(createSvgEl('path', {
          d: piece.ghostPath,
          transform: `translate(${a.x}, ${a.y})`,
          fill: 'rgba(21, 128, 61, 0.08)',
          stroke: '#15803d',
          'stroke-width': 2.5,
          'stroke-dasharray': '7 4'
        }));
      }
      layer.appendChild(createSvgEl('circle', {
        cx: a.x,
        cy: a.y,
        r: 9,
        fill: 'rgba(21, 128, 61, 0.25)',
        stroke: '#15803d',
        'stroke-width': 2.5
      }));

      // 錯誤拖曳時提供溫和方向箭頭提示（無刺耳音效）
      if (wrongDir) {
        layer.appendChild(createSvgEl('line', {
          x1: piece.x + (piece.pivotX || 0),
          y1: piece.y + (piece.pivotY || 0),
          x2: a.x + (piece.pivotX || 0),
          y2: a.y + (piece.pivotY || 0),
          stroke: '#d97706',
          'stroke-width': 3,
          'stroke-dasharray': '6 4'
        }));
      }
    });
  }

  function setPieces(pieceDefs) {
    cancelRotationAnim();
    dragState.pieces = pieceDefs.map((p) => ({
      ...p,
      homeX: p.homeX !== undefined ? p.homeX : p.x,
      homeY: p.homeY !== undefined ? p.homeY : p.y,
      homeRotation: p.homeRotation !== undefined ? p.homeRotation : (p.rotation || 0),
      rotation: p.rotation || 0,
      snapped: Boolean(p.snapped),
      el: null
    }));
    dragState.selectedId = dragState.pieces.length ? dragState.pieces[0].id : null;
    renderAllPieces();
    renderGhosts();
  }

  function renderAllPieces() {
    const layer = dragState.layerDraggables;
    if (!layer) return;
    layer.innerHTML = '';

    dragState.pieces.forEach((piece) => {
      const g = createSvgEl('g', {
        class: 'draggable-piece',
        'data-piece-id': piece.id,
        style: piece.mixBlend ? `mix-blend-mode: ${piece.mixBlend};` : ''
      });
      piece.renderContent(g, createSvgEl);

      // 身分標記徽章 A / B / C（旋轉或平移後仍保持清楚辨識）
      if (piece.badge) {
        const bx = piece.badgeX !== undefined ? piece.badgeX : (piece.pivotX || 40);
        const by = piece.badgeY !== undefined ? piece.badgeY : (piece.pivotY || 40);
        const badgeG = createSvgEl('g', { 'pointer-events': 'none' });
        badgeG.appendChild(createSvgEl('circle', {
          cx: bx,
          cy: by,
          r: 14,
          fill: '#ffffff',
          stroke: '#1e293b',
          'stroke-width': 2
        }));
        const t = createSvgEl('text', {
          x: bx,
          y: by + 1,
          'font-size': 15,
          'font-weight': 800,
          fill: '#0f172a',
          'text-anchor': 'middle',
          'dominant-baseline': 'middle'
        });
        t.textContent = piece.badge;
        badgeG.appendChild(t);
        g.appendChild(badgeG);
      }

      piece.el = g;
      applyPieceTransform(piece);

      g.addEventListener('pointerdown', (e) => onPointerDown(e, piece));
      layer.appendChild(g);
    });
  }

  function onPointerDown(e, piece) {
    e.stopPropagation();
    cancelRotationAnim();
    if (typeof dragState.onInteractCallback === 'function') {
      dragState.onInteractCallback();
    }
    dragState.selectedId = piece.id;
    if (piece.el && piece.el.parentNode) {
      piece.el.parentNode.appendChild(piece.el);
    }

    const pt = clientToSvg(e.clientX, e.clientY);
    dragState.activeDrag = {
      piece,
      pointerType: e.pointerType || 'mouse',
      startMouseX: pt.x,
      startMouseY: pt.y,
      startPieceX: piece.x,
      startPieceY: piece.y
    };

    piece.el.classList.add('is-dragging');
    if (piece.el.setPointerCapture) {
      try {
        piece.el.setPointerCapture(e.pointerId);
      } catch (_) {}
    }

    renderAnchors(piece, true, false);
    applyPieceTransform(piece);
  }

  function onPointerMove(e) {
    if (!dragState.activeDrag) return;
    const { piece, pointerType, startMouseX, startMouseY, startPieceX, startPieceY } = dragState.activeDrag;
    const pt = clientToSvg(e.clientX, e.clientY);
    let nextX = startPieceX + (pt.x - startMouseX);
    let nextY = startPieceY + (pt.y - startMouseY);
    let didSnap = false;

    const thresholdPx = getSnapThresholdPx(pointerType);
    if (piece.snapTargets && piece.snapTargets.length) {
      for (let i = 0; i < piece.snapTargets.length; i++) {
        const target = piece.snapTargets[i];
        const pxDist = svgDistToScreenPx(target.x - nextX, target.y - nextY);
        if (pxDist <= thresholdPx) {
          nextX = target.x;
          nextY = target.y;
          didSnap = true;
          break;
        }
      }
    }

    const wasSnapped = piece.snapped;
    piece.x = nextX;
    piece.y = nextY;
    piece.snapped = didSnap;
    applyPieceTransform(piece);
    renderGhosts();

    if (didSnap && !wasSnapped) {
      showSnapToast('✨ 已對齊目標位置！');
      if (typeof dragState.onSnapCallback === 'function') {
        dragState.onSnapCallback(piece, getSnappedIds());
      }
    }
  }

  function onPointerUp() {
    if (!dragState.activeDrag) return;
    const { piece } = dragState.activeDrag;
    if (piece.el) piece.el.classList.remove('is-dragging');

    // 若未對齊任何目標，顯示溫和方向與輪廓提示
    if (!piece.snapped && piece.snapTargets && piece.snapTargets.length) {
      renderAnchors(piece, true, true);
      if (typeof dragState.onWrongDropCallback === 'function') {
        dragState.onWrongDropCallback(piece);
      }
    } else {
      renderAnchors(null, false, false);
    }

    dragState.activeDrag = null;
  }

  function getSnappedIds() {
    return dragState.pieces.filter((p) => p.snapped).map((p) => p.id);
  }

  /**
   * 6 步驟慢速旋轉引導（嚴格與平移分離，絕不鏡射或縮放）
   * 1. 顯示目前圖形 -> 2. 標示旋轉中心與角點 -> 3. 顯示旋轉後目標虛線輪廓 ->
   * 4. 顯示旋轉方向箭頭 -> 5. 慢速旋轉動畫 (1.5s–2.5s) -> 6. 完成後標亮對應位置
   */
  function rotateSelectedSlowly() {
    const piece = dragState.pieces.find((p) => p.id === dragState.selectedId) || dragState.pieces[0];
    if (!piece) return;

    cancelRotationAnim();
    const guide = dragState.layerRotationGuide;
    const startRot = piece.rotation;
    const targetRot = startRot + 90;
    const cx = piece.x + (piece.pivotX || 0);
    const cy = piece.y + (piece.pivotY || 0);

    if (guide) {
      // 步驟 2：標示旋轉中心與角點
      guide.appendChild(createSvgEl('circle', {
        cx, cy, r: 7, fill: '#dc2626', stroke: '#ffffff', 'stroke-width': 2
      }));
      // 步驟 3：顯示旋轉後目標虛線輪廓
      if (piece.ghostPath) {
        guide.appendChild(createSvgEl('path', {
          d: piece.ghostPath,
          transform: `translate(${piece.x}, ${piece.y}) rotate(${targetRot}, ${piece.pivotX || 0}, ${piece.pivotY || 0})`,
          fill: 'rgba(21, 128, 61, 0.12)',
          stroke: '#15803d',
          'stroke-width': 2.5,
          'stroke-dasharray': '7 4'
        }));
      }
      // 步驟 4：顯示旋轉方向弧形箭頭
      guide.appendChild(createSvgEl('path', {
        d: `M ${cx + 32} ${cy - 18} A 36 36 0 0 1 ${cx + 32} ${cy + 22}`,
        fill: 'none',
        stroke: '#0284c7',
        'stroke-width': 3.5,
        'stroke-linecap': 'round'
      }));
    }

    // 步驟 5：停頓 450ms 看清楚目標輪廓後再執行慢速旋轉動畫
    const t0 = performance.now() + 450;
    const dur = dragState.rotDurationMs;

    function tick(now) {
      if (now < t0) {
        dragState.rotRafId = requestAnimationFrame(tick);
        return;
      }
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      piece.rotation = startRot + 90 * eased;
      applyPieceTransform(piece);

      if (p < 1) {
        dragState.rotRafId = requestAnimationFrame(tick);
      } else {
        piece.rotation = targetRot % 360;
        applyPieceTransform(piece);
        renderGhosts();
        showSnapToast('↻ 旋轉 90° 完成（面積不變）');
        setTimeout(() => {
          if (dragState.layerRotationGuide) dragState.layerRotationGuide.innerHTML = '';
        }, 700);
      }
    }

    dragState.rotRafId = requestAnimationFrame(tick);
  }

  function applyStepPoses(poses) {
    if (!poses) return;
    dragState.pieces.forEach((p) => {
      const pose = poses[p.id];
      if (!pose) return;
      if (pose.x !== undefined) p.x = pose.x;
      if (pose.y !== undefined) p.y = pose.y;
      if (pose.rotation !== undefined) p.rotation = pose.rotation;
      if (pose.snapped !== undefined) p.snapped = pose.snapped;
      applyPieceTransform(p);
    });
    renderGhosts();
  }

  function highlightShape(shapeId) {
    dragState.pieces.forEach((p) => {
      if (!p.el) return;
      if (!shapeId || shapeId === 'target' || shapeId === 'overlap' || p.id === shapeId) {
        p.el.style.opacity = '1';
      } else {
        p.el.style.opacity = '0.28';
      }
    });
  }

  function resetAll() {
    cancelRotationAnim();
    dragState.pieces.forEach((p) => {
      p.x = p.homeX;
      p.y = p.homeY;
      p.rotation = p.homeRotation;
      p.snapped = false;
      if (p.el) p.el.style.opacity = '1';
      applyPieceTransform(p);
    });
    setExplodeRatio(0, true);
    renderGhosts();
    renderAnchors(null, false, false);
  }

  function setExplodeRatio(ratio, silent) {
    dragState.explodeRatio = Math.max(0, Math.min(1, ratio));
    const slider = document.getElementById('explode-slider');
    if (slider) slider.value = String(Math.round(dragState.explodeRatio * 100));

    // 同步高亮固定階段大按鈕
    document.querySelectorAll('.explode-stage-btns .explode-big-btn').forEach((btn) => {
      const st = parseFloat(btn.dataset.stage);
      btn.classList.toggle('is-active', Math.abs(st - dragState.explodeRatio) < 0.12);
    });

    const baseLayer = document.getElementById('layer-base');
    if (baseLayer) {
      baseLayer.querySelectorAll('[data-explode-x]').forEach((node) => {
        const maxShift = parseFloat(node.getAttribute('data-explode-x')) || 0;
        node.setAttribute('transform', `translate(${(maxShift * dragState.explodeRatio).toFixed(1)}, 0)`);
      });
    }

    dragState.pieces.forEach(applyPieceTransform);
    renderGhosts();

    if (!silent && typeof dragState.onExplodeCallback === 'function') {
      dragState.onExplodeCallback(dragState.explodeRatio);
    }
  }

  function init(options) {
    dragState.svg = document.getElementById('main-svg');
    dragState.layerDraggables = document.getElementById('layer-draggables');
    dragState.layerGhosts = document.getElementById('layer-ghosts');
    dragState.layerAnchors = document.getElementById('layer-anchors');
    dragState.layerRotationGuide = document.getElementById('layer-rotation-guide');
    dragState.onSnapCallback = options && options.onSnap ? options.onSnap : null;
    dragState.onExplodeCallback = options && options.onExplode ? options.onExplode : null;
    dragState.onInteractCallback = options && options.onInteract ? options.onInteract : null;
    dragState.onWrongDropCallback = options && options.onWrongDrop ? options.onWrongDrop : null;

    if (dragState.svg) {
      dragState.svg.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    }

    const btnRotate = document.getElementById('btn-rotate-piece');
    const btnReset = document.getElementById('btn-reset-pieces');
    const slider = document.getElementById('explode-slider');

    if (btnRotate) btnRotate.addEventListener('click', rotateSelectedSlowly);
    if (btnReset) btnReset.addEventListener('click', resetAll);
    if (slider) {
      slider.addEventListener('input', (e) => setExplodeRatio(Number(e.target.value) / 100));
    }

    document.querySelectorAll('.explode-stage-btns .explode-big-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setExplodeRatio(parseFloat(btn.dataset.stage) || 0);
      });
    });
  }

  window.CanvasDrag = {
    init,
    setPieces,
    resetAll,
    setExplodeRatio,
    applyStepPoses,
    highlightShape,
    getSnappedIds,
    createSvgEl
  };
})();
