(function () {
  'use strict';

  const appState = {
    level: 1,
    sideCm: 10,
    stepIndex: 0,
    unlockedMaxStep: 0,
    strategy: 'boy',
    showGrid: false,
    zoomCell: false,
    fixTrap: false,
    showSticky: false,
    isFullscreen: false,
    isAutoDemo: false,
    demoTimer: null
  };

  function getDefaultSideForLevel(levelId) {
    if (levelId === 2) return 4;
    if (levelId === 4) return 40;
    return 10;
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

  function runDemoStep(idx) {
    if (!appState.isAutoDemo || appState.level === 5) return;
    const cfg = getCurrentLevelConfig();
    const steps = cfg.steps;
    if (idx >= steps.length) {
      stopAutoDemo();
      return;
    }

    // 依關卡與步驟自動切換必要輔助視覺（如關卡二田字格線、關卡三顏色修復與便利貼）
    let needReRenderCanvas = false;
    if (appState.level === 2 && idx === 1 && !appState.showGrid) {
      appState.showGrid = true;
      needReRenderCanvas = true;
    }
    if (appState.level === 2 && idx === 2 && !appState.zoomCell) {
      appState.zoomCell = true;
      needReRenderCanvas = true;
    }
    if (appState.level === 3 && idx === 1) {
      if (!appState.fixTrap || !appState.showSticky) {
        appState.fixTrap = true;
        appState.showSticky = true;
        needReRenderCanvas = true;
      }
    }

    if (needReRenderCanvas) {
      renderCurrentLevel(true);
    }

    unlockStep(idx);
    syncCanvasToStep(idx);

    // 關卡二於第 3 步先拉開看再合起來展示花瓣疊合
    if (appState.level === 2 && idx === steps.length - 1) {
      window.CanvasDrag.setExplodeRatio(0.75, true);
      appState.demoTimer = setTimeout(() => {
        if (!appState.isAutoDemo) return;
        window.CanvasDrag.setExplodeRatio(0, true);
        appState.demoTimer = setTimeout(() => stopAutoDemo(), 1600);
      }, 1100);
      return;
    }

    if (idx < steps.length - 1) {
      appState.demoTimer = setTimeout(() => runDemoStep(idx + 1), 2200);
    } else {
      appState.demoTimer = setTimeout(() => stopAutoDemo(), 1500);
    }
  }

  function toggleAutoDemo() {
    if (appState.level === 5) return;
    if (appState.isAutoDemo) {
      stopAutoDemo();
      return;
    }
    appState.isAutoDemo = true;
    updateDemoButton();
    const cfg = getCurrentLevelConfig();
    const startIdx = appState.stepIndex >= cfg.steps.length - 1 ? 0 : 0;
    runDemoStep(startIdx);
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
    appState.strategy = levelId === 2 ? 'petal8' : 'boy';
    appState.sideCm = getDefaultSideForLevel(levelId);

    document.querySelectorAll('.level-pill').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.level) === levelId);
    });

    const workspace = document.getElementById('main-workspace');
    const canvasPanel = document.getElementById('canvas-panel');
    const guidePanel = document.getElementById('guide-panel');
    const wsPanel = document.getElementById('worksheet-panel');

    const isWorksheet = levelId === 5;
    if (workspace) workspace.classList.toggle('is-worksheet-mode', isWorksheet);
    if (canvasPanel) canvasPanel.hidden = isWorksheet;
    if (guidePanel) guidePanel.hidden = isWorksheet;
    if (wsPanel) wsPanel.hidden = !isWorksheet;

    if (isWorksheet) {
      setFullscreen(false);
      window.Worksheet.render();
      return;
    }

    renderCurrentLevel(true);
  }

  function getCurrentLevelConfig() {
    const translatorBox = document.getElementById('translator-box');
    return window.Levels.getLevelConfig(appState.level, {
      ...appState,
      showTranslator(msg) {
        if (!translatorBox) return;
        translatorBox.textContent = '💡 ' + msg;
        translatorBox.hidden = false;
      }
    });
  }

  function renderCurrentLevel(resetCanvas) {
    const translatorBox = document.getElementById('translator-box');
    if (translatorBox) {
      translatorBox.hidden = true;
      translatorBox.textContent = '';
    }

    const cfg = getCurrentLevelConfig();

    const qTag = document.getElementById('q-tag');
    const qText = document.getElementById('q-text');
    if (qTag) qTag.textContent = cfg.tag;
    if (qText) qText.textContent = cfg.question;

    const sizeGroup = document.getElementById('size-btn-group');
    if (sizeGroup) {
      sizeGroup.innerHTML = cfg.allowedSizes.map((sz) => `
        <button type="button" class="chip-btn ${appState.sideCm === sz ? 'is-active' : ''}" data-size="${sz}">
          ${sz} 公分
        </button>
      `).join('');

      sizeGroup.querySelectorAll('.chip-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopAutoDemo();
          appState.sideCm = Number(btn.dataset.size);
          renderCurrentLevel(true);
        });
      });
    }

    const levelTools = document.getElementById('level-tools');
    if (levelTools) {
      const tools = cfg.tools || [];
      levelTools.innerHTML = tools.map((t) => `
        <button type="button" class="tool-toggle-btn ${t.active ? 'is-active' : ''}" data-tool="${t.id}">
          ${t.label}
        </button>
      `).join('');

      levelTools.querySelectorAll('.tool-toggle-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopAutoDemo();
          const id = btn.dataset.tool;
          if (id === 'grid4') {
            appState.showGrid = !appState.showGrid;
            if (appState.showGrid) unlockStep(1);
          }
          if (id === 'zoom1') {
            appState.zoomCell = !appState.zoomCell;
            if (appState.zoomCell) unlockStep(1);
          }
          if (id === 'fixTrap') appState.fixTrap = !appState.fixTrap;
          if (id === 'stickyCover') {
            appState.showSticky = !appState.showSticky;
            if (appState.showSticky) unlockStep(1);
          }
          renderCurrentLevel(true);
        });
      });
    }

    const strategySwitch = document.getElementById('strategy-switch');
    if (strategySwitch) {
      const strategies = cfg.strategies || [];
      strategySwitch.innerHTML = strategies.map((st) => `
        <button type="button" class="chip-btn ${appState.strategy === st.id ? 'is-active' : ''}" data-strategy="${st.id}">
          ${st.label}
        </button>
      `).join('');

      strategySwitch.querySelectorAll('.chip-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopAutoDemo();
          appState.strategy = btn.dataset.strategy;
          appState.stepIndex = 0;
          appState.unlockedMaxStep = 0;
          renderCurrentLevel(true);
        });
      });
    }

    renderSteps(cfg.steps);

    if (resetCanvas) {
      cfg.renderCanvas({
        base: document.getElementById('layer-base'),
        grid: document.getElementById('layer-grid'),
        labels: document.getElementById('layer-labels')
      });
      window.CanvasDrag.setExplodeRatio(0, true);
    }
  }

  /** 雙向連動：從畫布操作自動解鎖步驟，或從步驟切換同步畫布透明片 */
  function unlockStep(targetIdx) {
    const cfg = getCurrentLevelConfig();
    const maxIdx = cfg.steps.length - 1;
    const clamped = Math.max(0, Math.min(maxIdx, targetIdx));
    if (clamped > appState.unlockedMaxStep) {
      appState.unlockedMaxStep = clamped;
    }
    appState.stepIndex = clamped;
    renderSteps(cfg.steps);
  }

  function syncCanvasToStep(stepIdx) {
    const cfg = getCurrentLevelConfig();
    const step = cfg.steps[stepIdx];
    if (step && step.demoPoses) {
      window.CanvasDrag.setExplodeRatio(0, true);
      window.CanvasDrag.applyStepPoses(step.demoPoses);
    }
  }

  function renderStepQuickBar(steps) {
    const pillsGroup = document.getElementById('step-pills-group');
    if (!pillsGroup) return;

    const cnNums = ['一', '二', '三', '四'];
    pillsGroup.innerHTML = steps.map((_, idx) => `
      <button type="button" class="step-pill-btn ${idx === appState.stepIndex ? 'is-active' : ''}" data-quick-step="${idx}">
        步驟${cnNums[idx] || (idx + 1)}
      </button>
    `).join('');

    pillsGroup.querySelectorAll('.step-pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoDemo();
        const idx = Number(btn.dataset.quickStep);
        unlockStep(idx);
        syncCanvasToStep(idx);
      });
    });
  }

  function renderDemoFormulaBar(steps) {
    const head = document.getElementById('demo-formula-head');
    const body = document.getElementById('demo-formula-body');
    const st = steps[appState.stepIndex];
    if (!head || !body || !st) return;

    head.textContent = `步驟 ${appState.stepIndex + 1} / ${steps.length}`;
    body.innerHTML = `
      ${st.visualHtml || ''}
      <span>${st.formula}</span>
      <span class="demo-formula-ans">${st.answer}</span>
    `;
  }

  function renderSteps(steps) {
    const container = document.getElementById('steps-container');
    const counter = document.getElementById('step-counter');
    const btnPrev = document.getElementById('btn-prev-step');
    const btnNext = document.getElementById('btn-next-step');

    if (appState.stepIndex >= steps.length) appState.stepIndex = steps.length - 1;
    if (appState.stepIndex < 0) appState.stepIndex = 0;

    renderStepQuickBar(steps);
    renderDemoFormulaBar(steps);

    if (container) {
      container.innerHTML = steps.map((st, idx) => {
        const isUnlocked = idx <= appState.unlockedMaxStep;
        const isCurrent = idx === appState.stepIndex;
        const cls = isCurrent ? 'is-current' : (isUnlocked && idx < appState.stepIndex ? 'is-done' : (!isUnlocked ? 'is-locked' : ''));
        const badgeIcon = isUnlocked ? (idx < appState.stepIndex ? '✅' : '👉') : '🔒';

        return `
          <article class="step-card ${cls}" data-step="${idx}">
            <div class="step-card-head">
              <span class="step-badge">${badgeIcon} ${st.title}</span>
            </div>
            <p class="step-desc">${st.desc}</p>
            ${st.visualHtml || ''}
            ${isUnlocked ? `
              <div class="step-formula">${st.formula}</div>
              <div class="step-answer-pill">${st.answer}</div>
            ` : `
              <div class="step-wait-box">
                <span>${st.waitPrompt || '等待左側畫布操作解鎖算式...'}</span>
                <button type="button" class="step-reveal-btn" data-reveal="${idx}">👁 示範並顯示算式</button>
              </div>
            `}
          </article>
        `;
      }).join('');

      container.querySelectorAll('.step-card').forEach((card) => {
        card.addEventListener('click', () => {
          stopAutoDemo();
          const idx = Number(card.dataset.step);
          unlockStep(idx);
          syncCanvasToStep(idx);
        });
      });
    }

    if (counter) counter.textContent = `步驟 ${appState.stepIndex + 1} / ${steps.length}`;
    if (btnPrev) btnPrev.disabled = appState.stepIndex <= 0;
    if (btnNext) btnNext.disabled = appState.stepIndex >= steps.length - 1;
  }

  function onCanvasSnap(piece, snappedIds) {
    if (appState.level === 5) return;
    const cfg = getCurrentLevelConfig();
    if (piece.id === 'sticky-cheese' || piece.id === 'sticky-trap') {
      unlockStep(2);
      return;
    }
    if (piece.id === 'tri1') {
      unlockStep(2);
      return;
    }
    if (snappedIds.length >= 2) {
      unlockStep(cfg.steps.length - 1);
    } else if (snappedIds.length >= 1) {
      unlockStep(Math.max(appState.unlockedMaxStep, 1));
    }
  }

  function onCanvasExplode(ratio) {
    if (appState.level === 5) return;
    if (ratio >= 0.3 && appState.unlockedMaxStep < 1) {
      unlockStep(1);
    }
  }

  function setFullscreen(flag) {
    appState.isFullscreen = Boolean(flag);
    const panel = document.getElementById('canvas-panel');
    const exitBtn = document.getElementById('btn-exit-fullscreen');
    if (panel) panel.classList.toggle('is-fullscreen', appState.isFullscreen);
    if (exitBtn) exitBtn.hidden = !appState.isFullscreen;
  }

  function getCurrentSpeechText() {
    if (appState.level === 5) {
      return 'A4 黑白省墨學習單，共有四題，每頁排版兩題，點擊右上角按鈕可以列印學習單。';
    }
    const cfg = getCurrentLevelConfig();
    const step = cfg.steps[appState.stepIndex];
    return `${cfg.question}。目前步驟：${step.title}。${step.desc}。${step.answer}`;
  }

  function bindEvents() {
    document.querySelectorAll('.level-pill').forEach((btn) => {
      btn.addEventListener('click', () => setLevel(Number(btn.dataset.level)));
    });

    const btnAutoDemo = document.getElementById('btn-auto-demo');
    if (btnAutoDemo) {
      btnAutoDemo.addEventListener('click', toggleAutoDemo);
    }

    const btnPrev = document.getElementById('btn-prev-step');
    const btnNext = document.getElementById('btn-next-step');
    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        stopAutoDemo();
        const nextIdx = Math.max(0, appState.stepIndex - 1);
        unlockStep(nextIdx);
        syncCanvasToStep(nextIdx);
      });
    }
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        stopAutoDemo();
        const nextIdx = appState.stepIndex + 1;
        unlockStep(nextIdx);
        syncCanvasToStep(nextIdx);
      });
    }

    const btnReset = document.getElementById('btn-reset-pieces');
    if (btnReset) {
      btnReset.addEventListener('click', stopAutoDemo);
    }

    const btnFs = document.getElementById('btn-fullscreen');
    const btnExitFs = document.getElementById('btn-exit-fullscreen');
    const stageWrap = document.getElementById('svg-stage-wrap');

    if (btnFs) btnFs.addEventListener('click', () => setFullscreen(true));
    if (btnExitFs) btnExitFs.addEventListener('click', () => setFullscreen(false));
    if (stageWrap) {
      stageWrap.addEventListener('dblclick', (e) => {
        if (e.target.closest('.draggable-piece')) return;
        setFullscreen(!appState.isFullscreen);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && appState.isFullscreen) {
        setFullscreen(false);
      }
    });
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
    if (label) {
      label.textContent = theme === 'forest' ? '配色：森林' : '配色：粉藍';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    window.TtsRuby.init({ getSpeechText: getCurrentSpeechText });
    window.CanvasDrag.init({
      onSnap: onCanvasSnap,
      onExplode: onCanvasExplode,
      onInteract: stopAutoDemo
    });
    window.Worksheet.init();
    bindEvents();
    setLevel(1);
  });
})();
