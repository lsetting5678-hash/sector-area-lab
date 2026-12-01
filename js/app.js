(function () {
  'use strict';

  const appState = {
    mode: 'guided', // 'guided' (完全引導) | 'semi' (半引導) | 'independent' (獨立操作)
    level: 1,
    sideCm: 10,
    stepIndex: 0,
    unlockedMaxStep: 0,
    method: 'overlap',
    showGrid: false,
    zoomCell: false,
    fixTrap: false,
    showSticky: false,
    isFullscreen: false,
    isAutoDemo: false,
    demoTimer: null,
    highlightShapeId: null
  };

  function getDefaultSideForLevel(levelId) {
    if (levelId === 2) return 4;
    if (levelId === 4) return 40;
    return 10;
  }

  function getDefaultMethodForLevel(levelId) {
    if (levelId === 1) return 'overlap';
    if (levelId === 2) return 'petal4';
    if (levelId === 3) return 'translate';
    return 'oneByTwo';
  }

  function stopAutoDemo() {
    if (appState.demoTimer) {
      clearTimeout(appState.demoTimer);
      appState.demoTimer = null;
    }
    appState.isAutoDemo = false;
    updateDemoButton();
  }

  function updateDemoButton() {
    const btn = document.getElementById('btn-auto-demo');
    if (!btn) return;
    btn.classList.toggle('is-playing', appState.isAutoDemo);
    btn.setAttribute('aria-pressed', String(appState.isAutoDemo));
    btn.textContent = appState.isAutoDemo ? '⏸ 暫停示範' : '▶ 一鍵示範';
  }

  function setMode(mode) {
    stopAutoDemo();
    window.TtsRuby.stopSpeak();
    appState.mode = mode;

    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mode === mode);
    });

    // 完全引導模式隱藏進階滑桿，只顯示固定階段大按鈕
    const sliderWrap = document.getElementById('explode-slider-wrap');
    if (sliderWrap) {
      sliderWrap.hidden = mode === 'guided';
    }

    if (appState.level >= 1 && appState.level <= 4) {
      renderFormalLevel(false);
    }
  }

  function setLevel(levelId) {
    stopAutoDemo();
    window.TtsRuby.stopSpeak();
    appState.level = levelId;
    appState.stepIndex = 0;
    appState.unlockedMaxStep = 0;
    appState.showGrid = false;
    appState.zoomCell = false;
    appState.fixTrap = false;
    appState.showSticky = false;
    appState.highlightShapeId = null;
    appState.method = getDefaultMethodForLevel(levelId);
    appState.sideCm = getDefaultSideForLevel(levelId);

    document.querySelectorAll('.level-pill').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.level) === levelId);
    });

    const workspace = document.getElementById('main-workspace');
    const l0Panel = document.getElementById('level0-container');
    const canvasPanel = document.getElementById('canvas-panel');
    const guidePanel = document.getElementById('guide-panel');
    const wsPanel = document.getElementById('worksheet-panel');

    const isLevel0 = levelId === 0;
    const isWorksheet = levelId === 5;
    const isFormal = !isLevel0 && !isWorksheet;

    if (workspace) workspace.classList.toggle('is-full-panel', !isFormal);
    if (l0Panel) l0Panel.hidden = !isLevel0;
    if (canvasPanel) canvasPanel.hidden = !isFormal;
    if (guidePanel) guidePanel.hidden = !isFormal;
    if (wsPanel) wsPanel.hidden = !isWorksheet;

    if (isLevel0) {
      setFullscreen(false);
      window.Level0.render();
      return;
    }

    if (isWorksheet) {
      setFullscreen(false);
      window.Worksheet.render();
      return;
    }

    renderFormalLevel(true);
  }

  function getCurrentData() {
    return window.MathData.getLevelData(appState.level, appState.sideCm, appState.method);
  }

  function renderFormalLevel(resetCanvas) {
    const translatorBox = document.getElementById('translator-box');
    if (translatorBox) {
      translatorBox.hidden = true;
      translatorBox.textContent = '';
    }

    const data = getCurrentData();
    const steps = data.steps;
    if (appState.stepIndex >= steps.length) appState.stepIndex = steps.length - 1;
    if (appState.stepIndex < 0) appState.stepIndex = 0;
    const currentStep = steps[appState.stepIndex];

    const qTag = document.getElementById('q-tag');
    const qText = document.getElementById('q-text');
    if (qTag) qTag.textContent = data.tag;
    if (qText) qText.textContent = data.question;

    // 邊長切換
    const sizeGroup = document.getElementById('size-btn-group');
    if (sizeGroup) {
      sizeGroup.innerHTML = data.allowedSizes.map((sz) => `
        <button type="button" class="chip-btn ${appState.sideCm === sz ? 'is-active' : ''}" data-size="${sz}">
          ${sz} 公分
        </button>
      `).join('');
      sizeGroup.querySelectorAll('.chip-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopAutoDemo();
          appState.sideCm = Number(btn.dataset.size);
          renderFormalLevel(true);
        });
      });
    }

    // 關卡專屬工具
    const levelTools = document.getElementById('level-tools');
    if (levelTools) {
      let toolsHtml = '';
      if (appState.level === 2) {
        toolsHtml += `<button type="button" class="tool-toggle-btn ${appState.showGrid ? 'is-active' : ''}" data-tool="grid">田字分割線</button>`;
        toolsHtml += `<button type="button" class="tool-toggle-btn ${appState.zoomCell ? 'is-active' : ''}" data-tool="zoom">放大左上 1 格</button>`;
      } else if (appState.level === 3) {
        toolsHtml += `<button type="button" class="tool-toggle-btn ${appState.fixTrap ? 'is-active' : ''}" data-tool="fixTrap">修復顏色陷阱</button>`;
        toolsHtml += `<button type="button" class="tool-toggle-btn ${appState.showSticky ? 'is-active' : ''}" data-tool="sticky">便利貼遮罩</button>`;
      }
      levelTools.innerHTML = toolsHtml;
      levelTools.querySelectorAll('.tool-toggle-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopAutoDemo();
          const t = btn.dataset.tool;
          if (t === 'grid') appState.showGrid = !appState.showGrid;
          if (t === 'zoom') appState.zoomCell = !appState.zoomCell;
          if (t === 'fixTrap') appState.fixTrap = !appState.fixTrap;
          if (t === 'sticky') appState.showSticky = !appState.showSticky;
          renderFormalLevel(true);
        });
      });
    }

    // 解法切換（禁止同時播放或混合）
    const strategySwitch = document.getElementById('strategy-switch');
    if (strategySwitch) {
      strategySwitch.innerHTML = data.methods.map((m) => `
        <button type="button" class="chip-btn ${appState.method === m.id ? 'is-active' : ''}" data-method="${m.id}">
          ${m.label}
        </button>
      `).join('');
      strategySwitch.querySelectorAll('.chip-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopAutoDemo();
          appState.method = btn.dataset.method;
          appState.stepIndex = 0;
          appState.unlockedMaxStep = 0;
          renderFormalLevel(true);
        });
      });
    }

    // 三區同步：1. 固定原圖區
    window.Levels.renderOriginalFigure(appState.level, appState.sideCm, appState.highlightShapeId || currentStep.focusShape);

    // 三區同步：2. 操作示範區
    if (resetCanvas || appState.level === 2 || appState.level === 3) {
      window.Levels.renderOperationCanvas(appState.level, appState, currentStep);
      window.CanvasDrag.setExplodeRatio(0, true);
    }

    // 三區同步：3. 拆解結果區
    renderResultZone(currentStep);

    // 步驟選擇列與畫布算式條
    renderStepQuickBar(steps);
    renderDemoFormulaBar(steps);
    renderStepCards(steps);
  }

  function renderResultZone(step) {
    const box = document.getElementById('result-items');
    if (!box) return;
    const list = step.resultSummary || [];
    box.innerHTML = list.map((item) => `
      <div class="result-pill role-${item.role}" data-shape-id="${item.id}" title="點選標亮對應圖形">
        <span>${item.label}</span>
        <strong>${item.value}</strong>
      </div>
    `).join('');

    box.querySelectorAll('[data-shape-id]').forEach((el) => {
      el.addEventListener('click', () => highlightShapeAcrossZones(el.dataset.shapeId));
    });
  }

  function highlightShapeAcrossZones(shapeId) {
    appState.highlightShapeId = shapeId;
    window.Levels.renderOriginalFigure(appState.level, appState.sideCm, shapeId);
    window.CanvasDrag.highlightShape(shapeId);
    document.querySelectorAll('.visual-shape-btn').forEach((b) => {
      b.classList.toggle('is-highlighted', b.dataset.shapeId === shapeId);
    });
  }

  function renderStepQuickBar(steps) {
    const pillsGroup = document.getElementById('step-pills-group');
    if (!pillsGroup) return;
    pillsGroup.innerHTML = steps.map((st, idx) => `
      <button type="button" class="step-pill-btn ${idx === appState.stepIndex ? 'is-active' : ''}" data-quick-step="${idx}">
        ${st.sop || `STEP ${idx + 1}`}
      </button>
    `).join('');

    pillsGroup.querySelectorAll('.step-pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoDemo();
        goToStep(Number(btn.dataset.quickStep));
      });
    });
  }

  function renderDemoFormulaBar(steps) {
    const head = document.getElementById('demo-formula-head');
    const body = document.getElementById('demo-formula-body');
    const st = steps[appState.stepIndex];
    if (!head || !body || !st) return;

    head.textContent = `${st.sop}（${appState.stepIndex + 1}/${steps.length}）`;
    body.innerHTML = `
      ${st.visualHtml || ''}
      <span>${st.formulaHtml}</span>
      <span class="demo-formula-ans">${st.answerText}</span>
    `;
    bindShapeLinkEvents(body);
  }

  function renderStepCards(steps) {
    const container = document.getElementById('steps-container');
    const counter = document.getElementById('step-counter');
    const btnPrev = document.getElementById('btn-prev-step');
    const btnNext = document.getElementById('btn-next-step');

    if (container) {
      container.innerHTML = steps.map((st, idx) => {
        const isCurrent = idx === appState.stepIndex;
        const isDone = idx < appState.stepIndex;
        // 完全引導模式：一次聚焦一個步驟，非目前步驟適度淡化
        const dimClass = appState.mode === 'guided' && !isCurrent ? 'is-dimmed' : '';
        const cls = isCurrent ? 'is-current' : (isDone ? 'is-done' : '');

        // 依教學模式調整呈現：完全引導提供結構化填空或完整算式；半引導/獨立操作提供填空驗證
        const showBlanks = appState.mode !== 'independent' ? st.blankHtml : st.blankHtml;

        return `
          <article class="step-card ${cls} ${dimClass}" data-step="${idx}">
            <div class="step-card-head">
              <span class="step-badge">${isDone ? '✅' : '👉'} ${st.sop}：${st.title}</span>
            </div>
            <p class="step-desc">${st.desc}</p>
            ${st.visualHtml || ''}
            <div class="step-formula">
              ${appState.mode === 'guided' ? st.formulaHtml : showBlanks}
            </div>
            ${appState.mode === 'guided' && st.blankHtml !== st.formulaHtml ? `
              <div class="step-formula" style="margin-top:6px;">練習填空：${st.blankHtml}</div>
            ` : ''}
            <div class="step-answer-pill">${appState.mode === 'independent' ? '請自行完成後對照' : st.answerText}</div>
          </article>
        `;
      }).join('');

      container.querySelectorAll('.step-card').forEach((card) => {
        card.addEventListener('click', (e) => {
          if (e.target.closest('input, button')) return;
          stopAutoDemo();
          goToStep(Number(card.dataset.step));
        });
      });

      // 結構化數字填空即時檢查（無刺耳音效，只用溫和綠色/黃色回饋）
      container.querySelectorAll('.step-blank-input').forEach((input) => {
        input.addEventListener('input', () => {
          const val = parseFloat(input.value.trim());
          const expected = parseFloat(input.dataset.expected);
          if (Number.isNaN(val)) {
            input.classList.remove('is-correct', 'is-wrong');
            return;
          }
          if (Math.abs(val - expected) < 0.05) {
            input.classList.add('is-correct');
            input.classList.remove('is-wrong');
          } else {
            input.classList.add('is-wrong');
            input.classList.remove('is-correct');
          }
        });
      });

      bindShapeLinkEvents(container);
    }

    if (counter) counter.textContent = `${steps[appState.stepIndex].sop} / 共 ${steps.length} 步`;
    if (btnPrev) btnPrev.disabled = appState.stepIndex <= 0;
    if (btnNext) btnNext.disabled = appState.stepIndex >= steps.length - 1;
  }

  function bindShapeLinkEvents(root) {
    root.querySelectorAll('.visual-shape-btn, .num-link').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        highlightShapeAcrossZones(el.dataset.shapeId);
      });
    });
  }

  function goToStep(idx) {
    window.TtsRuby.stopSpeak();
    const data = getCurrentData();
    const clamped = Math.max(0, Math.min(data.steps.length - 1, idx));
    appState.stepIndex = clamped;
    if (clamped > appState.unlockedMaxStep) appState.unlockedMaxStep = clamped;
    appState.highlightShapeId = null;

    if (appState.level === 3 && clamped >= 1) {
      appState.fixTrap = true;
      appState.showSticky = true;
    }

    renderFormalLevel(appState.level === 2 || appState.level === 3);

    const step = data.steps[clamped];
    if (step && step.demoAction) {
      if (step.demoAction.poses) {
        window.CanvasDrag.applyStepPoses(step.demoAction.poses);
      }
      if (step.demoAction.explode !== undefined) {
        window.CanvasDrag.setExplodeRatio(step.demoAction.explode, true);
      }
    }
  }

  function runDemoStep(idx) {
    if (!appState.isAutoDemo || appState.level === 0 || appState.level === 5) return;
    const data = getCurrentData();
    if (idx >= data.steps.length) {
      stopAutoDemo();
      return;
    }
    goToStep(idx);

    if (idx < data.steps.length - 1) {
      appState.demoTimer = setTimeout(() => runDemoStep(idx + 1), 2200);
    } else {
      appState.demoTimer = setTimeout(() => stopAutoDemo(), 1600);
    }
  }

  function toggleAutoDemo() {
    if (appState.level === 0 || appState.level === 5) return;
    if (appState.isAutoDemo) {
      stopAutoDemo();
      return;
    }
    appState.isAutoDemo = true;
    updateDemoButton();
    runDemoStep(0);
  }

  function finishCurrentStepInstant() {
    stopAutoDemo();
    const data = getCurrentData();
    const step = data.steps[appState.stepIndex];
    if (step && step.demoAction) {
      if (step.demoAction.poses) window.CanvasDrag.applyStepPoses(step.demoAction.poses);
      if (step.demoAction.explode !== undefined) window.CanvasDrag.setExplodeRatio(step.demoAction.explode, true);
    }
  }

  function setFullscreen(flag) {
    appState.isFullscreen = Boolean(flag);
    const panel = document.getElementById('canvas-panel');
    const fsControls = document.getElementById('fs-floating-controls');
    if (panel) panel.classList.toggle('is-fullscreen', appState.isFullscreen);
    if (fsControls) fsControls.hidden = !appState.isFullscreen;
  }

  function getCurrentSpeechText() {
    if (appState.level === 0) return '關卡零，先備圖形概念練習。';
    if (appState.level === 5) return 'A4 黑白省墨學習單，可切換 A、B、C 三種版本與每頁一題放大版。';
    const data = getCurrentData();
    const step = data.steps[appState.stepIndex];
    return step ? step.shortVoice : data.question;
  }

  function initTheme() {
    const saved = localStorage.getItem('sector_lab_theme') || 'dopamine-blue';
    applyTheme(saved);
    const btnTheme = document.getElementById('btn-theme');
    if (btnTheme) {
      btnTheme.addEventListener('click', () => {
        const next = document.body.dataset.theme === 'forest' ? 'dopamine-blue' : 'forest';
        applyTheme(next);
      });
    }
  }

  function applyTheme(theme) {
    document.body.dataset.theme = theme;
    localStorage.setItem('sector_lab_theme', theme);
    const label = document.getElementById('theme-label');
    if (label) label.textContent = theme === 'forest' ? '配色：森林' : '配色：粉藍';
  }

  function bindEvents() {
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });

    document.querySelectorAll('.level-pill').forEach((btn) => {
      btn.addEventListener('click', () => setLevel(Number(btn.dataset.level)));
    });

    const btnAutoDemo = document.getElementById('btn-auto-demo');
    if (btnAutoDemo) btnAutoDemo.addEventListener('click', toggleAutoDemo);

    const btnInstant = document.getElementById('btn-demo-instant');
    if (btnInstant) btnInstant.addEventListener('click', finishCurrentStepInstant);

    const btnPrev = document.getElementById('btn-prev-step');
    const btnNext = document.getElementById('btn-next-step');
    if (btnPrev) btnPrev.addEventListener('click', () => { stopAutoDemo(); goToStep(appState.stepIndex - 1); });
    if (btnNext) btnNext.addEventListener('click', () => { stopAutoDemo(); goToStep(appState.stepIndex + 1); });

    const btnFs = document.getElementById('btn-fullscreen');
    const btnExitFs = document.getElementById('btn-exit-fullscreen');
    const btnFsSpeak = document.getElementById('btn-fs-speak');
    const btnFsNext = document.getElementById('btn-fs-next');
    const stageWrap = document.getElementById('svg-stage-wrap');

    if (btnFs) btnFs.addEventListener('click', () => setFullscreen(true));
    if (btnExitFs) btnExitFs.addEventListener('click', () => setFullscreen(false));
    if (btnFsSpeak) btnFsSpeak.addEventListener('click', () => window.TtsRuby.replayCurrent());
    if (btnFsNext) btnFsNext.addEventListener('click', () => { stopAutoDemo(); goToStep(appState.stepIndex + 1); });
    if (stageWrap) {
      stageWrap.addEventListener('dblclick', (e) => {
        if (e.target.closest('.draggable-piece')) return;
        setFullscreen(!appState.isFullscreen);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && appState.isFullscreen) setFullscreen(false);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    window.TtsRuby.init({ getSpeechText: getCurrentSpeechText });
    window.Level0.init({ onEnterFormal: () => setLevel(1) });
    window.CanvasDrag.init({
      onInteract: stopAutoDemo,
      onWrongDrop() {
        const box = document.getElementById('translator-box');
        if (box) {
          box.textContent = '💡 溫和提示：請沿著橘色方向虛線，把圖形拖到綠色虛線輪廓對齊喔！';
          box.hidden = false;
        }
      }
    });
    window.Worksheet.init();
    bindEvents();
    setMode('guided');
    setLevel(1);
  });
})();
