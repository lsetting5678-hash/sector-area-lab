(function () {
  'use strict';

  /**
   * 統一數學功能色（全站一致，不隨主題配色改變）
   * - target: 目標面積（綠色、粗實線框）
   * - deduct: 需要扣除的面積（淡紅色、斜線填充及虛線框）
   * - active: 正在操作的基本圖形（淡藍色、實線框及身分編號）
   * - ghost: 原始位置（灰色虛線空框）
   */
  const MATH_COLORS = {
    targetFill: 'rgba(21, 128, 61, 0.28)',
    targetFillSolid: '#15803d',
    targetStroke: '#14532d',
    deductFill: 'rgba(239, 68, 68, 0.22)',
    deductStroke: '#dc2626',
    activeFill: 'rgba(59, 130, 246, 0.30)',
    activeStroke: '#2563eb',
    ghostStroke: '#94a3b8'
  };

  function round2(val) {
    return Math.round(val * 100) / 100;
  }

  /** 108 課綱 1/4 圓計算「約分刪除線」HTML */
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

  /**
   * 圖形算式迷你 SVG（每個元件帶有 data-shape-id，點選可同步標亮原圖與操作圖）
   */
  function miniShapeBtn(shapeId, label, innerSvg) {
    return `
      <button type="button" class="visual-shape-btn" data-shape-id="${shapeId}" title="點選標亮「${label}」">
        <svg class="mini-svg-icon" viewBox="0 0 40 40" aria-hidden="true">${innerSvg}</svg>
        <span class="visual-shape-tag">${label}</span>
      </button>`;
  }

  const MiniShape = {
    square(id, label) {
      return miniShapeBtn(id || 'S', label || '正方形 S', `
        <rect x="4" y="4" width="32" height="32" fill="rgba(59,130,246,0.22)" stroke="#2563eb" stroke-width="2.5"/>
        <path d="M 11 4 L 11 11 L 4 11" fill="none" stroke="#1e40af" stroke-width="1.5"/>
      `);
    },
    quarter(id, label, role) {
      const fill = role === 'deduct' ? 'rgba(239,68,68,0.25)' : 'rgba(59,130,246,0.32)';
      const stroke = role === 'deduct' ? '#dc2626' : '#2563eb';
      const dash = role === 'deduct' ? 'stroke-dasharray="3 2"' : '';
      return miniShapeBtn(id || 'A', label || '1/4 圓', `
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>
        <path d="M 4 4 L 36 4 A 32 32 0 0 1 4 36 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" ${dash}/>
      `);
    },
    corner(id, label, isTarget) {
      const fill = isTarget ? 'rgba(21,128,61,0.35)' : 'rgba(239,68,68,0.26)';
      const stroke = isTarget ? '#14532d' : '#dc2626';
      const dash = isTarget ? '' : 'stroke-dasharray="3 2"';
      return miniShapeBtn(id || 'C', label || '角落', `
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>
        <path d="M 4 4 L 36 4 L 36 36 A 32 32 0 0 0 4 4 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" ${dash}/>
      `);
    },
    leaf(id, label) {
      return miniShapeBtn(id || 'target', label || '目標葉子', `
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>
        <path d="M 4 36 A 32 32 0 0 1 36 4 A 32 32 0 0 1 4 36 Z" fill="rgba(21,128,61,0.45)" stroke="#14532d" stroke-width="2.5"/>
      `);
    },
    triangle(id, label) {
      return miniShapeBtn(id || 'T', label || '直角三角形', `
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>
        <polygon points="4,4 36,4 4,36" fill="rgba(239,68,68,0.25)" stroke="#dc2626" stroke-width="2" stroke-dasharray="3 2"/>
      `);
    },
    halfLeaf(id, label) {
      return miniShapeBtn(id || 'H', label || '半片葉子', `
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>
        <path d="M 4 36 L 36 4 A 32 32 0 0 1 4 36 Z" fill="rgba(21,128,61,0.42)" stroke="#14532d" stroke-width="2.2"/>
      `);
    },
    petal(id, label) {
      return miniShapeBtn(id || 'P1', label || '1 片花瓣', `
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>
        <path d="M 4 4 A 32 32 0 0 1 36 36 A 32 32 0 0 1 4 4 Z" fill="rgba(21,128,61,0.45)" stroke="#14532d" stroke-width="2.2"/>
      `);
    },
    petals4(id, label) {
      return miniShapeBtn(id || 'target', label || '四葉花瓣', `
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#0f172a" stroke-width="1.5"/>
        <path d="M 4 4 A 16 16 0 0 1 20 20 A 16 16 0 0 1 4 4 Z" fill="rgba(21,128,61,0.45)" stroke="#14532d" stroke-width="1.8"/>
        <path d="M 36 4 A 16 16 0 0 1 20 20 A 16 16 0 0 1 36 4 Z" fill="rgba(21,128,61,0.45)" stroke="#14532d" stroke-width="1.8"/>
        <path d="M 4 36 A 16 16 0 0 1 20 20 A 16 16 0 0 1 4 36 Z" fill="rgba(21,128,61,0.45)" stroke="#14532d" stroke-width="1.8"/>
        <path d="M 36 36 A 16 16 0 0 1 20 20 A 16 16 0 0 1 36 36 Z" fill="rgba(21,128,61,0.45)" stroke="#14532d" stroke-width="1.8"/>
      `);
    },
    twoCorners(id, label) {
      return miniShapeBtn(id || 'target', label || '兩塊角落', `
        <rect x="4" y="4" width="32" height="32" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>
        <path d="M 4 4 L 36 4 L 36 36 A 32 32 0 0 0 4 4 Z" fill="rgba(21,128,61,0.45)" stroke="#14532d" stroke-width="1.8"/>
        <path d="M 4 4 L 4 36 L 36 36 A 32 32 0 0 1 4 4 Z" fill="rgba(21,128,61,0.45)" stroke="#14532d" stroke-width="1.8"/>
      `);
    }
  };

  function eqHtml(parts) {
    return `<div class="visual-equation">${parts.join('')}</div>`;
  }

  function op(symbol) {
    return `<span class="eq-op">${symbol}</span>`;
  }

  /** 結構化填空元件（緊鄰等號或運算符號，無過大無效留白） */
  function blankInput(expected, widthPx) {
    const w = widthPx || 68;
    return `<input type="text" inputmode="decimal" class="step-blank-input" data-expected="${expected}" style="width:${w}px" aria-label="填入數字" placeholder="?" />`;
  }

  /**
   * 統一關卡數學資料與 7 步 SOP 定義
   */
  function getLevelData(levelId, sideCm, methodId) {
    const s = sideCm;

    if (levelId === 1) {
      const sqArea = s * s;
      const qArea = round2((s * s * 3.14) / 4);
      const twoQ = round2(qArea * 2);
      const cornerArea = round2(sqArea - qArea);
      const triArea = round2((s * s) / 2);
      const halfLeaf = round2(qArea - triArea);
      const leafArea = round2(twoQ - sqArea); // 與 sqArea - 2*cornerArea 嚴格一致

      const method = methodId || 'overlap';

      const overlapSteps = [
        {
          sop: 'STEP 1',
          title: '找出要求的面積',
          shortVoice: '第一步，先看綠色粗框，這就是我們要算的葉子面積。',
          desc: '綠色粗實線框起來的中間葉子，是我們要算的「目標面積」。',
          focusShape: 'target',
          visualHtml: eqHtml([MiniShape.leaf('target', '目標葉子')]),
          formulaHtml: `目標面積 ＝ 中間綠色葉子（邊長 <span class="num-link" data-shape-id="S">${s}</span> 公分）`,
          blankHtml: `目標面積 ＝ 中間綠色葉子`,
          answerText: '已鎖定目標：中間葉子',
          resultSummary: [
            { id: 'target', label: '目標：綠色葉子', value: '待計算', role: 'target' }
          ],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, B: { x: 60, y: 40, snapped: true } } }
        },
        {
          sop: 'STEP 2',
          title: '辨認包含哪些基本圖形',
          shortVoice: '第二步，正方形裡有兩個四分之一圓，分別是圖形A和圖形B。',
          desc: `原圖是由邊長 ${s} 公分的正方形 S，加上 A、B 兩個半徑 ${s} 公分的 1/4 圓拼成。`,
          focusShape: 'A',
          visualHtml: eqHtml([MiniShape.square('S', '正方形 S'), op('、'), MiniShape.quarter('A', '1/4圓 A'), op('、'), MiniShape.quarter('B', '1/4圓 B')]),
          formulaHtml: `正方形邊長 ＝ <span class="num-link" data-shape-id="S">${s}</span>，1/4 圓半徑 ＝ <span class="num-link" data-shape-id="A">${s}</span>`,
          blankHtml: `正方形邊長 ＝ ${blankInput(s, 54)} 公分，半徑 ＝ ${blankInput(s, 54)} 公分`,
          answerText: `半徑與邊長皆為 ${s} 公分`,
          resultSummary: [
            { id: 'S', label: '正方形 S', value: `${s}×${s}`, role: 'active' },
            { id: 'A', label: '1/4 圓 A', value: `半徑 ${s}`, role: 'active' },
            { id: 'B', label: '1/4 圓 B', value: `半徑 ${s}`, role: 'active' }
          ],
          demoAction: { explode: 0.45, poses: { A: { x: 60, y: 40, snapped: true }, B: { x: 60, y: 40, snapped: true } } }
        },
        {
          sop: 'STEP 3',
          title: '拆解並標示重疊關係（不需旋轉）',
          shortVoice: '第三步，把圖形A和圖形B合起來，中間葉子被重疊算了兩次。',
          desc: '當 A 和 B 疊進正方形 S 時，整個正方形都有覆蓋到，只有中間葉子重疊了 2 次！',
          focusShape: 'overlap',
          visualHtml: eqHtml([MiniShape.quarter('A', '1/4圓 A'), op('＋'), MiniShape.quarter('B', '1/4圓 B'), op('＝'), MiniShape.square('S', '正方形 S'), op('＋'), MiniShape.leaf('target', '重疊葉子')]),
          formulaHtml: 'A ＋ B 覆蓋了 1 個正方形 S，加上多算 1 次的葉子',
          blankHtml: 'A ＋ B － 正方形 S ＝ 重疊的葉子',
          answerText: '重疊部分 ＝ 葉子面積',
          resultSummary: [
            { id: 'A', label: 'A + B (聯集+交集)', value: '覆蓋 S + 重疊葉子', role: 'active' },
            { id: 'target', label: '交集 (重疊處)', value: '葉子', role: 'target' }
          ],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, B: { x: 60, y: 40, snapped: true } } }
        },
        {
          sop: 'STEP 4',
          title: '建立圖形算式',
          shortVoice: '第四步，把兩個四分之一圓相加，再扣掉正方形，就剩下葉子。',
          desc: '不需旋轉任何圖形！只要把「A ＋ B」減掉「正方形 S」，就會剛好留下重疊的葉子。',
          focusShape: 'S',
          visualHtml: eqHtml([MiniShape.quarter('A', '1/4圓 A'), op('＋'), MiniShape.quarter('B', '1/4圓 B'), op('－'), MiniShape.square('S', '正方形 S', 'deduct'), op('＝'), MiniShape.leaf('target', '目標葉子')]),
          formulaHtml: '葉子面積 ＝ 1/4 圓 A ＋ 1/4 圓 B － 正方形 S',
          blankHtml: '葉子 ＝ A ＋ B － S',
          answerText: '圖形算式建立完成',
          resultSummary: [
            { id: 'A', label: '1/4 圓 A', value: '加入', role: 'active' },
            { id: 'B', label: '1/4 圓 B', value: '加入', role: 'active' },
            { id: 'S', label: '正方形 S', value: '扣除', role: 'deduct' }
          ],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, B: { x: 60, y: 40, snapped: true } } }
        },
        {
          sop: 'STEP 5',
          title: '將每塊圖形轉換成數字算式',
          shortVoice: '第五步，寫出四分之一圓和正方形的數字算式。',
          desc: '先把正方形 S 和 1/4 圓 A、B 換成數字算式（1/4 圓可先約分）。',
          focusShape: 'A',
          visualHtml: eqHtml([MiniShape.quarter('A', '1/4圓 A'), op('：'), MiniShape.square('S', '正方形 S')]),
          formulaHtml: `A ＝ ${formatQuarterCircleCancel(s)}<br>S ＝ <span class="num-link" data-shape-id="S">${s}</span> × <span class="num-link" data-shape-id="S">${s}</span> ＝ ${sqArea}`,
          blankHtml: `1/4 圓 ＝ ${s}×${s}×3.14×1/4 ＝ ${blankInput(qArea, 72)}<br>正方形 ＝ ${s}×${s} ＝ ${blankInput(sqArea, 68)}`,
          answerText: `1/4 圓大約 ${qArea}，正方形 ${sqArea}`,
          resultSummary: [
            { id: 'A', label: '1/4 圓 A', value: `約 ${qArea} cm²`, role: 'active' },
            { id: 'B', label: '1/4 圓 B', value: `約 ${qArea} cm²`, role: 'active' },
            { id: 'S', label: '正方形 S', value: `${sqArea} cm²`, role: 'deduct' }
          ],
          demoAction: { explode: 0.45, poses: { A: { x: 60, y: 40, snapped: true }, B: { x: 60, y: 40, snapped: true } } }
        },
        {
          sop: 'STEP 6',
          title: '計算兩個 1/4 圓的總和',
          shortVoice: '第六步，算出兩個四分之一圓合起來是多少。',
          desc: 'A 和 B 兩片一樣大，先算 A ＋ B 合起來的面積。',
          focusShape: 'B',
          visualHtml: eqHtml([MiniShape.quarter('A', 'A'), op('＋'), MiniShape.quarter('B', 'B'), op('＝'), MiniShape.quarter('A', 'A×2')]),
          formulaHtml: `<span class="num-link" data-shape-id="A">${qArea}</span> × 2 ＝ ${twoQ}`,
          blankHtml: `${qArea} × 2 ＝ ${blankInput(twoQ, 74)}`,
          answerText: `兩個 1/4 圓大約 ${twoQ} 平方公分`,
          resultSummary: [
            { id: 'A', label: 'A + B', value: `約 ${twoQ} cm²`, role: 'active' },
            { id: 'S', label: '正方形 S', value: `${sqArea} cm²`, role: 'deduct' }
          ],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, B: { x: 60, y: 40, snapped: true } } }
        },
        {
          sop: 'STEP 7',
          title: '合併算式並完成答案',
          shortVoice: '第七步，減掉正方形面積，就得到大約答案。',
          desc: '扣除重疊覆蓋的正方形面積，剩下就是深綠色葉子面積！',
          focusShape: 'target',
          visualHtml: eqHtml([MiniShape.quarter('A', 'A+B'), op('－'), MiniShape.square('S', 'S'), op('＝'), MiniShape.leaf('target', '葉子')]),
          formulaHtml: `${twoQ} － <span class="num-link" data-shape-id="S">${sqArea}</span> ＝ ${leafArea}`,
          blankHtml: `${twoQ} － ${sqArea} ＝ ${blankInput(leafArea, 74)} 平方公分`,
          answerText: `答：大約 ${leafArea} 平方公分`,
          resultSummary: [
            { id: 'target', label: '深綠色葉子', value: `約 ${leafArea} cm²`, role: 'target' }
          ],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, B: { x: 60, y: 40, snapped: true } } }
        }
      ];

      const boySteps = [
        overlapSteps[0],
        overlapSteps[1],
        {
          sop: 'STEP 3',
          title: '拆解：正方形扣掉 1/4 圓 ＝ 1 塊角落',
          shortVoice: '第三步，正方形減掉四分之一圓，算出白色角落。',
          desc: '只看正方形 S 扣掉 1/4 圓 A，剩下的淡紅斜線就是 1 塊角落。',
          focusShape: 'C1',
          visualHtml: eqHtml([MiniShape.square('S', '正方形 S'), op('－'), MiniShape.quarter('A', '1/4圓 A'), op('＝'), MiniShape.corner('C1', '角落', false)]),
          formulaHtml: `角落面積 ＝ 正方形 S － 1/4 圓 A`,
          blankHtml: `${sqArea} － ${qArea} ＝ ${blankInput(cornerArea, 70)}`,
          answerText: `1 塊角落大約 ${cornerArea} 平方公分`,
          resultSummary: [{ id: 'C1', label: '1 塊角落', value: `約 ${cornerArea} cm²`, role: 'deduct' }],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, B: { x: 205, y: 185, snapped: false } } }
        },
        {
          sop: 'STEP 4',
          title: '合併算式：正方形扣掉 2 塊角落',
          shortVoice: '第四步，正方形減掉兩塊角落，就是中間的葉子。',
          desc: '左上和右下各有 1 塊相同角落，扣掉 2 塊就是中間綠色葉子！',
          focusShape: 'target',
          visualHtml: eqHtml([MiniShape.square('S', 'S'), op('－'), MiniShape.corner('C1', '角落', false), op('× 2 ＝'), MiniShape.leaf('target', '葉子')]),
          formulaHtml: `${sqArea} － ${cornerArea} × 2 ＝ ${leafArea}`,
          blankHtml: `${sqArea} － ${cornerArea} × 2 ＝ ${blankInput(leafArea, 74)}`,
          answerText: `答：大約 ${leafArea} 平方公分`,
          resultSummary: [{ id: 'target', label: '深綠色葉子', value: `約 ${leafArea} cm²`, role: 'target' }],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, B: { x: 60, y: 40, snapped: true } } }
        }
      ];

      const girlSteps = [
        overlapSteps[0],
        {
          sop: 'STEP 2',
          title: '辨認基本圖形：1/4 圓與等腰直角三角形',
          shortVoice: '第二步，用等腰直角三角形把葉子切成兩半。',
          desc: `半徑 ${s} 公分的 1/4 圓 A，扣掉底與高都是 ${s} 公分的等腰直角三角形 T。`,
          focusShape: 'T',
          visualHtml: eqHtml([MiniShape.quarter('A', '1/4圓 A'), op('－'), MiniShape.triangle('T', '三角形 T'), op('＝'), MiniShape.halfLeaf('H', '半片葉子')]),
          formulaHtml: `A ＝ ${formatQuarterCircleCancel(s)}<br>T ＝ ${s} × ${s} ÷ 2 ＝ ${triArea}`,
          blankHtml: `1/4 圓＝${blankInput(qArea, 68)}，三角形＝${blankInput(triArea, 64)}`,
          answerText: `1/4 圓大約 ${qArea}，三角形 ${triArea}`,
          resultSummary: [
            { id: 'A', label: '1/4 圓 A', value: `約 ${qArea} cm²`, role: 'active' },
            { id: 'T', label: '三角形 T', value: `${triArea} cm²`, role: 'deduct' }
          ],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, B: { x: 205, y: 185, snapped: false }, T: { x: 60, y: 40, snapped: true } } }
        },
        {
          sop: 'STEP 3',
          title: '算出半片葉子，再乘以 2',
          shortVoice: '第三步，算出半片葉子後乘以二，完成整片葉子。',
          desc: '半片葉子乘以 2 就是整片綠色葉子面積！',
          focusShape: 'target',
          visualHtml: eqHtml([MiniShape.halfLeaf('H', '半片葉子'), op('× 2 ＝'), MiniShape.leaf('target', '整片葉子')]),
          formulaHtml: `${qArea} － ${triArea} ＝ ${halfLeaf}；${halfLeaf} × 2 ＝ ${leafArea}`,
          blankHtml: `半片＝${blankInput(halfLeaf, 68)}，整片＝${blankInput(leafArea, 70)}`,
          answerText: `答：大約 ${leafArea} 平方公分`,
          resultSummary: [{ id: 'target', label: '深綠色葉子', value: `約 ${leafArea} cm²`, role: 'target' }],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, B: { x: 60, y: 40, snapped: true }, T: { x: -58, y: 200, snapped: false } } }
        }
      ];

      return {
        id: 1,
        tag: '課本第 6 題',
        title: '深綠色葉子面積',
        question: `用 2 個 1/4 圓的扇形合起來拼成邊長 ${s} 公分的正方形，重疊的深綠色葉子面積大約是多少平方公分？`,
        allowedSizes: [10, 20, 40],
        methods: [
          { id: 'overlap', label: '主要解法（不需旋轉：兩扇形－正方形）' },
          { id: 'boy', label: '其他解法（正方形－2 角落）' },
          { id: 'girl', label: '其他解法（三角形切半×2）' }
        ],
        steps: method === 'boy' ? boySteps : (method === 'girl' ? girlSteps : overlapSteps)
      };
    }

    if (levelId === 2) {
      const r = s / 2;
      const smallSq = r * r;
      const qArea = round2((r * r * 3.14) / 4);
      const triArea = round2((r * r) / 2);
      const halfPetal = round2(qArea - triArea);
      const onePetal = round2(halfPetal * 2);
      const totalArea = round2(onePetal * 4);

      return {
        id: 2,
        tag: '課本第 7 題',
        title: '四葉花瓣面積',
        question: `用 4 個 1/2 圓的扇形合起來拼成邊長 ${s} 公分的正方形，重疊的四葉花瓣面積大約是多少平方公分？`,
        allowedSizes: [4, 8, 20, 40],
        methods: [
          { id: 'petal4', label: '主要解法（先算 1 格花瓣 × 4）' }
        ],
        steps: [
          {
            sop: 'STEP 1',
            title: '找出要求的面積（4 片花瓣）',
            shortVoice: '第一步，先看完整圖形中綠色粗框的四片花瓣。',
            desc: '先呈現完整圖形，綠色粗框的四片花瓣就是要求算的目標面積。',
            focusShape: 'target',
            visualHtml: eqHtml([MiniShape.petals4('target', '四葉花瓣')]),
            formulaHtml: '目標 ＝ 4 片相同大小的花瓣',
            blankHtml: '目標 ＝ 4 片相同花瓣',
            answerText: '已鎖定 4 片花瓣',
            showGrid: false,
            zoomCell: false,
            highlightPetals: 4,
            resultSummary: [{ id: 'target', label: '目標：4 片花瓣', value: '待計算', role: 'target' }]
          },
          {
            sop: 'STEP 2',
            title: '加入田字分割線，放大左上 1 小格',
            shortVoice: '第二步，加入田字格線，只放大看左上角一小格。',
            desc: `加入田字分割線後，將大正方形平分成 4 小格，每格邊長 ${s} ÷ 2 ＝ ${r} 公分；其餘 3 格先淡化。`,
            focusShape: 'P1',
            visualHtml: eqHtml([MiniShape.square('S', '大正方形'), op('÷ 4 ＝'), MiniShape.petal('P1', '左上 1 格')]),
            formulaHtml: `小格邊長 ＝ <span class="num-link" data-shape-id="S">${s}</span> ÷ 2 ＝ ${r}（公分）`,
            blankHtml: `小格邊長 ＝ ${s} ÷ 2 ＝ ${blankInput(r, 54)} 公分`,
            answerText: `小格邊長為 ${r} 公分`,
            showGrid: true,
            zoomCell: true,
            highlightPetals: 1,
            resultSummary: [{ id: 'P1', label: '左上 1 小格', value: `邊長 ${r} cm`, role: 'active' }]
          },
          {
            sop: 'STEP 3',
            title: '拆解單片花瓣的組成',
            shortVoice: '第三步，左上角這一小格的花瓣，剛好就是兩個四分之一圓減掉小正方形。',
            desc: `只拆解左上角這 1 片花瓣：由 2 個半徑 ${r} 公分的 1/4 圓重疊在邊長 ${r} 公分的小正方形上。`,
            focusShape: 'P1',
            visualHtml: eqHtml([MiniShape.quarter('A', '小1/4圓'), op('＋'), MiniShape.quarter('B', '小1/4圓'), op('－'), MiniShape.square('S1', '小正方形', 'deduct'), op('＝'), MiniShape.petal('P1', '1片花瓣')]),
            formulaHtml: `1 片花瓣 ＝ 小 1/4 圓 × 2 － 小正方形`,
            blankHtml: '1 片花瓣 ＝ 2 個小 1/4 圓 － 小正方形',
            answerText: '單片花瓣關係確立',
            showGrid: true,
            zoomCell: true,
            highlightPetals: 1,
            resultSummary: [
              { id: 'A', label: '小 1/4 圓', value: `半徑 ${r}`, role: 'active' },
              { id: 'S1', label: '小正方形', value: `${r}×${r}`, role: 'deduct' }
            ]
          },
          {
            sop: 'STEP 4',
            title: '建立 4 片花瓣相加再轉乘法的圖形算式',
            shortVoice: '第四步，四片花瓣一樣大，四個相加就是乘以四。',
            desc: '完成 1 片花瓣後，依序標亮 4 片花瓣：4 個相同圖形相加，轉換成「× 4」。',
            focusShape: 'target',
            visualHtml: eqHtml([MiniShape.petal('P1', '花瓣1'), op('＋'), MiniShape.petal('P2', '花瓣2'), op('＋'), MiniShape.petal('P3', '花瓣3'), op('＋'), MiniShape.petal('P4', '花瓣4'), op('＝'), MiniShape.petal('P1', '1片'), op('× 4')]),
            formulaHtml: '總面積 ＝ 1 片花瓣 × 4',
            blankHtml: '總面積 ＝ 1 片花瓣 × 4',
            answerText: '相加轉為 × 4',
            showGrid: true,
            zoomCell: false,
            highlightPetals: 4,
            resultSummary: [{ id: 'target', label: '4 片花瓣', value: '1 片 × 4', role: 'target' }]
          },
          {
            sop: 'STEP 5',
            title: '轉換成數字算式並算出 1 片花瓣',
            shortVoice: '第五步，先算出小四分之一圓與小正方形，得到一片花瓣。',
            desc: `半徑 ${r} 公分的 1/4 圓約分後計算，再算出 1 片花瓣面積。`,
            focusShape: 'P1',
            visualHtml: eqHtml([MiniShape.quarter('A', '小1/4圓'), op('× 2 －'), MiniShape.square('S1', '小正方形'), op('＝'), MiniShape.petal('P1', '1片花瓣')]),
            formulaHtml: `小 1/4 圓 ＝ ${formatQuarterCircleCancel(r)}<br>1 片花瓣 ＝ ${qArea} × 2 － ${smallSq} ＝ ${onePetal}`,
            blankHtml: `小1/4圓＝${blankInput(qArea, 64)}，1片花瓣＝${blankInput(onePetal, 64)}`,
            answerText: `1 片花瓣大約 ${onePetal} 平方公分`,
            showGrid: true,
            zoomCell: true,
            highlightPetals: 1,
            resultSummary: [{ id: 'P1', label: '1 片花瓣', value: `約 ${onePetal} cm²`, role: 'target' }]
          },
          {
            sop: 'STEP 6',
            title: '合併算式：乘以 4 完成答案',
            shortVoice: '第六步，把一片花瓣乘以四，算出四葉花瓣總面積。',
            desc: '4 片花瓣依序標亮，乘以 4 即為總面積！',
            focusShape: 'target',
            visualHtml: eqHtml([MiniShape.petal('P1', '1片花瓣'), op('× 4 ＝'), MiniShape.petals4('target', '四葉花瓣')]),
            formulaHtml: `${onePetal} × 4 ＝ ${totalArea}`,
            blankHtml: `${onePetal} × 4 ＝ ${blankInput(totalArea, 74)} 平方公分`,
            answerText: `答：大約 ${totalArea} 平方公分`,
            showGrid: true,
            zoomCell: false,
            highlightPetals: 4,
            resultSummary: [{ id: 'target', label: '四葉花瓣總面積', value: `約 ${totalArea} cm²`, role: 'target' }]
          }
        ]
      };
    }

    if (levelId === 3) {
      const sqArea = s * s;
      const qArea = round2((s * s * 3.14) / 4);
      const cornerArea = round2(sqArea - qArea);
      const ansArea = round2(cornerArea * 2);

      return {
        id: 3,
        tag: '習作前導鷹架',
        title: '算式翻譯機（逐次扣除）',
        question: `邊長 ${s} 公分的正方形內有兩塊目標角落，請依序扣除不需要的區域，觀察下方算式如何一步一步長出來。`,
        allowedSizes: [10, 20, 40],
        methods: [{ id: 'translate', label: '逐次扣除翻譯法' }],
        steps: [
          {
            sop: 'STEP 1',
            title: '找出要求的面積（破除粉紅陷阱）',
            shortVoice: '第一步，先看綠色粗框的右上角與左下角，這才是要算的目標。',
            desc: '不要被中間的顏色騙了！點擊「修復顏色陷阱」，讓右上角與左下角顯示綠色粗框。',
            focusShape: 'target',
            visualHtml: eqHtml([MiniShape.twoCorners('target', '兩塊角落')]),
            formulaHtml: '目前算式：尚未扣除，先鎖定兩塊角落',
            blankHtml: '目標 ＝ 右上角 ＋ 左下角',
            answerText: '先鎖定外面 2 塊角落',
            deductCount: 0,
            resultSummary: [{ id: 'target', label: '兩塊目標角落', value: '等待扣除', role: 'target' }]
          },
          {
            sop: 'STEP 2',
            title: '第 1 次扣除：蓋上便利貼遮住左下角',
            shortVoice: '第二步，用便利貼遮住左下角，只留下右上角來計算。',
            desc: '蓋上黃色便利貼遮住左下角後，下方算式同步新增「－ 1/4 圓」來算出右上角！',
            focusShape: 'C1',
            visualHtml: eqHtml([MiniShape.square('S', '正方形 S'), op('－'), MiniShape.quarter('A', '1/4圓', 'deduct'), op('＝'), MiniShape.corner('C1', '右上角落', true)]),
            formulaHtml: `算式新增扣除：${sqArea} － ${qArea} ＝ ${cornerArea}`,
            blankHtml: `${sqArea} － ${blankInput(qArea, 70)} ＝ ${blankInput(cornerArea, 70)}`,
            answerText: `完成第 1 次扣除：右上角大約 ${cornerArea} 平方公分`,
            deductCount: 1,
            resultSummary: [
              { id: 'S', label: '正方形 S', value: `${sqArea} cm²`, role: 'active' },
              { id: 'A', label: '扣除 1/4 圓', value: `- ${qArea} cm²`, role: 'deduct' },
              { id: 'C1', label: '右上角落', value: `約 ${cornerArea} cm²`, role: 'target' }
            ]
          },
          {
            sop: 'STEP 3',
            title: '完成兩塊相等角落合併：× 2',
            shortVoice: '第三步，因為左下角和右上角一樣大，所以乘以二。',
            desc: '兩塊角落大小相等，把 1 塊角落面積乘以 2，完成最終算式！',
            focusShape: 'target',
            visualHtml: eqHtml([MiniShape.corner('C1', '1塊角落', true), op('× 2 ＝'), MiniShape.twoCorners('target', '兩塊角落')]),
            formulaHtml: `(${sqArea} － ${qArea}) × 2 ＝ ${ansArea}`,
            blankHtml: `${cornerArea} × 2 ＝ ${blankInput(ansArea, 74)} 平方公分`,
            answerText: `答：大約 ${ansArea} 平方公分`,
            deductCount: 2,
            resultSummary: [{ id: 'target', label: '兩塊角落總和', value: `約 ${ansArea} cm²`, role: 'target' }]
          }
        ]
      };
    }

    // 關卡四：兩塊起司角落
    const sqArea = s * s;
    const qArea = round2((s * s * 3.14) / 4);
    const oneCorner = round2(sqArea - qArea);
    const twoCorners = round2(oneCorner * 2);

    return {
      id: 4,
      tag: '習作應用題',
      title: '兩塊起司角落',
      question: `正方形邊長 ${s} 公分，內部有兩條弧線夾出中間白色葉子，求外面「右上角與左下角」兩塊鋪色起司角落的面積總和。`,
      allowedSizes: [10, 20, 40],
      methods: [
        { id: 'oneByTwo', label: '主要解法（先算 1 塊角落 × 2）' },
        { id: 'rotateJoin', label: '進階解法（旋轉拼合）' }
      ],
      steps: [
        {
          sop: 'STEP 1',
          title: '個別標示兩塊目標面積（T1 與 T2）',
          shortVoice: '第一步，先找出綠色粗框的右上角T1和左下角T2。',
          desc: '兩塊起司角落 T1（右上）和 T2（左下）形狀與大小完全相等。',
          focusShape: 'target',
          visualHtml: eqHtml([MiniShape.corner('C1', '起司 T1', true), op('＋'), MiniShape.corner('C2', '起司 T2', true), op('＝'), MiniShape.twoCorners('target', '兩塊起司')]),
          formulaHtml: 'T1 ＝ T2（兩塊面積相等，先算 1 塊再 × 2）',
          blankHtml: '兩塊相等 → 先算 T1，再 × 2',
          answerText: '已標示 T1 與 T2',
          resultSummary: [
            { id: 'C1', label: '起司 T1 (右上)', value: '相等', role: 'target' },
            { id: 'C2', label: '起司 T2 (左下)', value: '相等', role: 'target' }
          ],
          demoAction: { explode: 0, poses: { A: { x: -45, y: 40, snapped: false }, sticky: { x: -65, y: 195, snapped: false } } }
        },
        {
          sop: 'STEP 2',
          title: '辨認基本圖形並遮住左下角 T2',
          shortVoice: '第二步，用黃色便利貼遮住左下角，專心看正方形和四分之一圓。',
          desc: `先遮住 T2，只看邊長 ${s} 公分的正方形 S，與半徑 ${s} 公分的 1/4 圓 A。`,
          focusShape: 'A',
          visualHtml: eqHtml([MiniShape.square('S', '正方形 S'), op('－'), MiniShape.quarter('A', '1/4圓 A', 'deduct'), op('＝'), MiniShape.corner('C1', '起司 T1', true)]),
          formulaHtml: `S ＝ <span class="num-link" data-shape-id="S">${s}</span> × <span class="num-link" data-shape-id="S">${s}</span> ＝ ${sqArea}<br>A ＝ ${formatQuarterCircleCancel(s)}`,
          blankHtml: `正方形＝${blankInput(sqArea, 72)}，1/4 圓＝${blankInput(qArea, 72)}`,
          answerText: `正方形 ${sqArea}，1/4 圓大約 ${qArea}`,
          resultSummary: [
            { id: 'S', label: '正方形 S', value: `${sqArea} cm²`, role: 'active' },
            { id: 'A', label: '扣除 1/4 圓 A', value: `- ${qArea} cm²`, role: 'deduct' }
          ],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, sticky: { x: 60, y: 185, snapped: true } } }
        },
        {
          sop: 'STEP 3',
          title: '算出 1 塊起司角落 T1',
          shortVoice: '第三步，正方形減掉四分之一圓，得到一塊起司角落。',
          desc: '正方形扣掉 1/4 圓，剩下就是右上角 1 塊起司角落 T1。',
          focusShape: 'C1',
          visualHtml: eqHtml([MiniShape.square('S', 'S'), op('－'), MiniShape.quarter('A', 'A', 'deduct'), op('＝'), MiniShape.corner('C1', 'T1', true)]),
          formulaHtml: `${sqArea} － ${qArea} ＝ ${oneCorner}`,
          blankHtml: `${sqArea} － ${qArea} ＝ ${blankInput(oneCorner, 72)} 平方公分`,
          answerText: `1 塊起司角落大約 ${oneCorner} 平方公分`,
          resultSummary: [{ id: 'C1', label: '1 塊起司 T1', value: `約 ${oneCorner} cm²`, role: 'target' }],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, sticky: { x: 60, y: 185, snapped: true } } }
        },
        {
          sop: 'STEP 4',
          title: '合併算式：乘以 2 完成答案',
          shortVoice: '第四步，把一塊起司角落乘以二，算出總面積。',
          desc: '把 T1 乘以 2，就得到右上角與左下角兩塊起司角落的總和！',
          focusShape: 'target',
          visualHtml: eqHtml([MiniShape.corner('C1', 'T1', true), op('× 2 ＝'), MiniShape.twoCorners('target', '兩塊起司')]),
          formulaHtml: `${oneCorner} × 2 ＝ ${twoCorners}`,
          blankHtml: `${oneCorner} × 2 ＝ ${blankInput(twoCorners, 74)} 平方公分`,
          answerText: `答：大約 ${twoCorners} 平方公分`,
          resultSummary: [{ id: 'target', label: '兩塊起司總和', value: `約 ${twoCorners} cm²`, role: 'target' }],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, sticky: { x: -65, y: 195, snapped: false } } }
        }
      ]
    };
  }

  window.MathData = {
    MATH_COLORS,
    round2,
    formatQuarterCircleCancel,
    getLevelData
  };
})();
