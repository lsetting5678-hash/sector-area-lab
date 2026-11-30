(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SNAP_PX_THRESHOLD = 25;

  const dragState = {
    svg: null,
    layerDraggables: null,
    layerAnchors: null,
    pieces: [],
    selectedId: null,
    activeDrag: null,
    explodeRatio: 0,
    onSnapCallback: null,
    onExplodeCallback: null,
    onInteractCallback: null,
    toastTimer: null
  };

  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    }
    return el;
  }

  /** 將滑鼠／觸控螢幕座標轉換為 SVG 邏輯座標 */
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

  /** 將 SVG 距離換算為螢幕像素距離（用於精準 25px 磁吸判斷） */
  function svgDistToScreenPx(dx, dy) {
    const svg = dragState.svg;
    if (!svg) return Math.hypot(dx, dy);
    const ctm = svg.getScreenCTM();
    if (!ctm) return Math.hypot(dx, dy);
    const scale = Math.hypot(ctm.a, ctm.b);
    return Math.hypot(dx, dy) * scale;
  }

  function showSnapToast(msg) {
    const toast = document.getElementById('snap-toast');
    if (!toast) return;
    toast.textContent = msg || '✨ 已磁吸對齊！';
    toast.hidden = false;
    clearTimeout(dragState.toastTimer);
    dragState.toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 1200);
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

  function renderAnchors(anchors, show) {
    const layer = dragState.layerAnchors;
    if (!layer) return;
    layer.innerHTML = '';
    if (!show || !anchors) return;

    anchors.forEach((a) => {
      const ring = createSvgEl('circle', {
        cx: a.x,
        cy: a.y,
        r: 9,
        fill: 'rgba(245, 158, 11, 0.25)',
        stroke: '#d97706',
        'stroke-width': 2.5,
        'stroke-dasharray': '4 3'
      });
      layer.appendChild(ring);
    });
  }

  function setPieces(pieceDefs) {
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
      piece.el = g;
      applyPieceTransform(piece);

      g.addEventListener('pointerdown', (e) => onPointerDown(e, piece));
      layer.appendChild(g);
    });
  }

  function onPointerDown(e, piece) {
    e.stopPropagation();
    if (typeof dragState.onInteractCallback === 'function') {
      dragState.onInteractCallback();
    }
    dragState.selectedId = piece.id;
    renderOrderBringToFront(piece);

    const pt = clientToSvg(e.clientX, e.clientY);
    dragState.activeDrag = {
      piece,
      startMouseX: pt.x,
      startMouseY: pt.y,
      startPieceX: piece.x,
      startPieceY: piece.y
    };

    piece.el.classList.add('is-dragging');
    if (piece.el.setPointerCapture) {
      try {
        piece.el.setPointerCapture(e.pointerId);
      } catch (_) {
        // ignore synthetic events
      }
    }

    renderAnchors(piece.snapTargets, true);
    applyPieceTransform(piece);
  }

  function renderOrderBringToFront(piece) {
    if (piece.el && piece.el.parentNode) {
      piece.el.parentNode.appendChild(piece.el);
    }
  }

  function onPointerMove(e) {
    if (!dragState.activeDrag) return;
    const { piece, startMouseX, startMouseY, startPieceX, startPieceY } = dragState.activeDrag;
    const pt = clientToSvg(e.clientX, e.clientY);
    let nextX = startPieceX + (pt.x - startMouseX);
    let nextY = startPieceY + (pt.y - startMouseY);
    let didSnap = false;

    if (piece.snapTargets && piece.snapTargets.length) {
      const anchorOffsetX = piece.anchorOffsetX || 0;
      const anchorOffsetY = piece.anchorOffsetY || 0;
      const curAnchorX = nextX + anchorOffsetX;
      const curAnchorY = nextY + anchorOffsetY;

      for (let i = 0; i < piece.snapTargets.length; i++) {
        const target = piece.snapTargets[i];
        const pxDist = svgDistToScreenPx(target.x - curAnchorX, target.y - curAnchorY);
        if (pxDist <= SNAP_PX_THRESHOLD) {
          nextX = target.x - anchorOffsetX;
          nextY = target.y - anchorOffsetY;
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

    if (didSnap && !wasSnapped) {
      showSnapToast('✨ 已磁吸對齊！');
      if (typeof dragState.onSnapCallback === 'function') {
        dragState.onSnapCallback(piece, getSnappedIds());
      }
    }
  }

  function onPointerUp() {
    if (!dragState.activeDrag) return;
    const { piece } = dragState.activeDrag;
    if (piece.el) {
      piece.el.classList.remove('is-dragging');
    }
    dragState.activeDrag = null;
    renderAnchors(null, false);
  }

  function getSnappedIds() {
    return dragState.pieces.filter((p) => p.snapped).map((p) => p.id);
  }

  /** 雙向連動：從右側步驟卡直接將透明片平滑移動到示範位置 */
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
  }

  function rotateSelected() {
    const piece = dragState.pieces.find((p) => p.id === dragState.selectedId) || dragState.pieces[0];
    if (!piece) return;
    piece.rotation = (piece.rotation + 90) % 360;
    applyPieceTransform(piece);
  }

  function resetAll() {
    dragState.pieces.forEach((p) => {
      p.x = p.homeX;
      p.y = p.homeY;
      p.rotation = p.homeRotation;
      p.snapped = false;
      applyPieceTransform(p);
    });
    setExplodeRatio(0, true);
  }

  function setExplodeRatio(ratio, silent) {
    dragState.explodeRatio = Math.max(0, Math.min(1, ratio));
    const slider = document.getElementById('explode-slider');
    if (slider) slider.value = String(Math.round(dragState.explodeRatio * 100));

    const baseLayer = document.getElementById('layer-base');
    if (baseLayer) {
      baseLayer.querySelectorAll('[data-explode-x]').forEach((node) => {
        const maxShift = parseFloat(node.getAttribute('data-explode-x')) || 0;
        node.setAttribute('transform', `translate(${(maxShift * dragState.explodeRatio).toFixed(1)}, 0)`);
      });
    }

    dragState.pieces.forEach(applyPieceTransform);

    if (!silent && typeof dragState.onExplodeCallback === 'function') {
      dragState.onExplodeCallback(dragState.explodeRatio);
    }
  }

  function init(options) {
    dragState.svg = document.getElementById('main-svg');
    dragState.layerDraggables = document.getElementById('layer-draggables');
    dragState.layerAnchors = document.getElementById('layer-anchors');
    dragState.onSnapCallback = options && options.onSnap ? options.onSnap : null;
    dragState.onExplodeCallback = options && options.onExplode ? options.onExplode : null;
    dragState.onInteractCallback = options && options.onInteract ? options.onInteract : null;

    if (dragState.svg) {
      dragState.svg.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    }

    const btnRotate = document.getElementById('btn-rotate-piece');
    const btnReset = document.getElementById('btn-reset-pieces');
    const slider = document.getElementById('explode-slider');
    const btnCollapse = document.getElementById('btn-explode-collapse');
    const btnExpand = document.getElementById('btn-explode-expand');

    if (btnRotate) btnRotate.addEventListener('click', rotateSelected);
    if (btnReset) btnReset.addEventListener('click', resetAll);
    if (slider) {
      slider.addEventListener('input', (e) => {
        setExplodeRatio(Number(e.target.value) / 100);
      });
    }
    if (btnCollapse) {
      btnCollapse.addEventListener('click', () => setExplodeRatio(0));
    }
    if (btnExpand) {
      btnExpand.addEventListener('click', () => setExplodeRatio(1));
    }
  }

  window.CanvasDrag = {
    init,
    setPieces,
    resetAll,
    setExplodeRatio,
    applyStepPoses,
    getSnappedIds,
    createSvgEl
  };
})();
