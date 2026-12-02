(function () {
  'use strict';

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

  function miniShapeBtn(shapeId, label, innerSvg) {
    return `
      <button type="button" class="visual-shape-btn" data-shape-id="${shapeId}" title="點選標亮「${label}」">
        <svg class="mini-svg-icon" viewBox="0 0 40 40" aria-hidden="true">${innerSvg}</svg>
        <span class="visual-shape-tag">${label}</span>
      </button>`;
  }

  const MiniShape = {
    square(id, label, role) {
      const fill = role === 'deduct' ? 'rgba(239,68,68,0.22)' : 'rgba(59,130,246,0.22)';
      const stroke = role === 'deduct' ? '#dc2626' : '#2563eb';
      const dash = role === 'deduct' ? 'stroke-dasharray="3 2"' : '';
      return miniShapeBtn(id || 'S', label || '正方形 S', `
        <rect x="4" y="4" width="32" height="32" fill="${fill}" stroke="${stroke}" stroke-width="2.5" ${dash}/>
        <path d="M 11 4 L 11 11 L 4 11" fill="none" stroke="${stroke}" stroke-width="1.5"/>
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
    quarterBR(id, label) {
      return miniShapeBtn(id || 'B', label || '1/4 圓 B', `
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>
        <path d="M 36 36 L 4 36 A 32 32 0 0 1 36 4 Z" fill="rgba(21,128,61,0.34)" stroke="#14532d" stroke-width="2.2"/>
      `);
    },
    corner(id, label, isTarget) {
      const fill = isTarget ? 'rgba(21,128,61,0.35)' : 'rgba(239,68,68,0.26)';
      const stroke = isTarget ? '#14532d' : '#dc2626';
      const dash = isTarget ? '' : 'stroke-dasharray="3 2"';
      return miniShapeBtn(id || 'C1', label || '角落', `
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
      return miniShapeBtn(id || 'T', label || '等腰直角三角形', `
        <rect x="4" y="4" width="32" height="32" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>
        <polygon points="4,4 36,4 4,36" fill="rgba(239,68,68,0.25)" stroke="#dc2626" stroke-width="2" stroke-dasharray="3 2"/>
      `);
    },
    halfLeaf(id, label) {
      return miniShapeBtn(id || 'H1', label || '半片葉子(弓形)', `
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

  function blankInput(expected, widthPx) {
    const w = widthPx || 68;
    return `<input type="text" inputmode="decimal" class="step-blank-input" data-expected="${expected}" style="width:${w}px" aria-label="填入數字" placeholder="?" />`;
  }

  /**
   * V3.0 統一數學資料：各關卡依實際數學概念決定步驟數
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
      const leafArea = round2(twoQ - sqArea);
      const method = methodId || 'boy';

      // 1. 男孩法：正方形扣掉兩個角落（6 步動畫與概念順序）
      const boySteps = [
        {
          sop: '步驟 1',
          title: '完整正方形面積',
          shortVoice: `第一步，先看邊長 ${s} 公分的完整正方形。`,
          desc: `先算出整個正方形 S 的面積（${s} × ${s}）。`,
          focusShape: 'S',
          visualStage: 'boy-square',
          visualHtml: eqHtml([MiniShape.square('S', '正方形 S')]),
          formulaHtml: `<span class="num-link" data-shape-id="S">${s}</span> × <span class="num-link" data-shape-id="S">${s}</span> ＝ ${sqArea}`,
          blankHtml: `${s} × ${s} ＝ ${blankInput(sqArea, 68)}`,
          answerText: `正方形大約 ${sqArea} 平方公分`,
          resultSummary: [{ id: 'S', label: '正方形 S', value: `${sqArea} cm²`, role: 'active' }]
        },
        {
          sop: '步驟 2',
          title: '四分之一圓面積',
          shortVoice: `第二步，算出半徑 ${s} 公分的四分之一圓。`,
          desc: `將半徑 ${s} 公分的 1/4 圓 A 疊上來，先約分再計算。`,
          focusShape: 'A',
          visualStage: 'boy-quarter',
          visualHtml: eqHtml([MiniShape.quarter('A', '1/4圓 A', 'deduct')]),
          formulaHtml: formatQuarterCircleCancel(s),
          blankHtml: `${s} × ${s} × 3.14 × 1/4 ＝ ${blankInput(qArea, 70)}`,
          answerText: `1/4 圓大約 ${qArea} 平方公分`,
          resultSummary: [
            { id: 'S', label: '正方形 S', value: `${sqArea} cm²`, role: 'active' },
            { id: 'A', label: '1/4 圓 A', value: `約 ${qArea} cm²`, role: 'deduct' }
          ]
        },
        {
          sop: '步驟 3',
          title: '扣除扇形後的一個角落',
          shortVoice: '第三步，正方形減掉四分之一圓，得到一個角落。',
          desc: '從正方形扣掉 1/4 圓，剩下淡紅斜線的 1 個角落 C1。',
          focusShape: 'C1',
          visualStage: 'boy-corner1',
          visualHtml: eqHtml([MiniShape.square('S', '正方形'), op('－'), MiniShape.quarter('A', '1/4圓', 'deduct'), op('＝'), MiniShape.corner('C1', '角落 C1', false)]),
          formulaHtml: `${sqArea} － ${qArea} ＝ ${cornerArea}`,
          blankHtml: `${sqArea} － ${qArea} ＝ ${blankInput(cornerArea, 70)}`,
          answerText: `1 塊角落大約 ${cornerArea} 平方公分`,
          resultSummary: [{ id: 'C1', label: '角落 C1', value: `約 ${cornerArea} cm²`, role: 'deduct' }]
        },
        {
          sop: '步驟 4',
          title: '辨認另一個相同面積的角落',
          shortVoice: '第四步，對面還有一個面積完全相同的角落。',
          desc: '看原位置左下角的角落 C2，保持原本方向（不需旋轉），它和 C1 一樣大！',
          focusShape: 'C2',
          visualStage: 'boy-corner2',
          visualHtml: eqHtml([MiniShape.corner('C1', '角落 C1', false), op('＝'), MiniShape.corner('C2', '角落 C2', false)]),
          formulaHtml: `角落 C1 ＝ 角落 C2 ＝ ${cornerArea}（維持原位方向）`,
          blankHtml: `角落 C2 ＝ ${blankInput(cornerArea, 70)}`,
          answerText: `兩塊角落各約 ${cornerArea} 平方公分`,
          resultSummary: [
            { id: 'C1', label: '角落 C1 (右上)', value: `約 ${cornerArea} cm²`, role: 'deduct' },
            { id: 'C2', label: '角落 C2 (左下)', value: `約 ${cornerArea} cm²`, role: 'deduct' }
          ]
        },
        {
          sop: '步驟 5',
          title: '原位扣除兩個角落，留下完整葉片',
          shortVoice: '第五步，正方形減掉兩個角落，留下中間的深綠色葉子。',
          desc: '在原位置同時扣除 C1 與 C2 兩個角落，剩下的綠色區域就是完整葉片！',
          focusShape: 'target',
          visualStage: 'boy-leaf',
          visualHtml: eqHtml([MiniShape.square('S', '正方形'), op('－'), MiniShape.corner('C1', '角落', false), op('× 2 ＝'), MiniShape.leaf('target', '完整葉片')]),
          formulaHtml: `${sqArea} － ${cornerArea} × 2 ＝ ${leafArea}`,
          blankHtml: `${sqArea} － ${cornerArea} × 2 ＝ ${blankInput(leafArea, 74)}`,
          answerText: `答：大約 ${leafArea} 平方公分`,
          resultSummary: [{ id: 'target', label: '深綠色葉子', value: `約 ${leafArea} cm²`, role: 'target' }]
        }
      ];

      // 2. 女孩法：先算半片葉子（弓形），再乘以 2（6 步專屬動畫與圖形算式）
      const girlSteps = [
        {
          sop: '步驟 1',
          title: '完整葉片與對角線切分兩個相同半片',
          shortVoice: '第一步，用一條斜斜的對角線，把完整葉片分成兩個一樣大的半片。',
          desc: '沿著葉片兩端的對角線切開，葉片分成「半片 H1」與「半片 H2」。',
          focusShape: 'H1',
          visualStage: 'girl-split',
          visualHtml: eqHtml([MiniShape.leaf('target', '完整葉片'), op('＝'), MiniShape.halfLeaf('H1', '半片 H1'), op('＋'), MiniShape.halfLeaf('H2', '半片 H2')]),
          formulaHtml: '葉片 ＝ 半片葉子(弓形) × 2',
          blankHtml: '完整葉片 ＝ 半片葉子 × 2',
          answerText: '切成兩半（弓形），每半一樣大',
          resultSummary: [
            { id: 'H1', label: '半片 H1 (弓形)', value: '相等', role: 'target' },
            { id: 'H2', label: '半片 H2 (弓形)', value: '相等', role: 'target' }
          ]
        },
        {
          sop: '步驟 2',
          title: '聚焦四分之一圓（標示圓心與兩條半徑）',
          shortVoice: `第二步，聚焦其中一個四分之一圓，圓心在角落，兩條半徑都是 ${s} 公分。`,
          desc: `先聚焦其中 1 個 1/4 圓，看清楚「圓心」與兩條「半徑 ${s} 公分」。`,
          focusShape: 'A',
          visualStage: 'girl-sector',
          visualHtml: eqHtml([MiniShape.quarter('A', '1/4圓', 'active')]),
          formulaHtml: formatQuarterCircleCancel(s),
          blankHtml: `${s} × ${s} × 3.14 × 1/4 ＝ ${blankInput(qArea, 70)}`,
          answerText: `1/4 圓大約 ${qArea} 平方公分`,
          resultSummary: [{ id: 'A', label: '1/4 圓 (半徑 ' + s + ')', value: `約 ${qArea} cm²`, role: 'active' }]
        },
        {
          sop: '步驟 3',
          title: '標示要扣除的等腰直角三角形',
          shortVoice: `第三步，算出要扣掉的等腰直角三角形，底和高都是 ${s} 公分。`,
          desc: `從 1/4 圓裡標出要扣掉的等腰直角三角形 T（底 ${s}、高 ${s}）。`,
          focusShape: 'T',
          visualStage: 'girl-triangle',
          visualHtml: eqHtml([MiniShape.triangle('T', '三角形 T')]),
          formulaHtml: `${s} × ${s} ÷ 2 ＝ ${triArea}`,
          blankHtml: `${s} × ${s} ÷ 2 ＝ ${blankInput(triArea, 68)}`,
          answerText: `等腰直角三角形 ${triArea} 平方公分`,
          resultSummary: [
            { id: 'A', label: '1/4 圓', value: `約 ${qArea} cm²`, role: 'active' },
            { id: 'T', label: '扣除三角形 T', value: `${triArea} cm²`, role: 'deduct' }
          ]
        },
        {
          sop: '步驟 4',
          title: '原位扣除三角形，留下半片葉子（弓形）',
          shortVoice: '第四步，四分之一圓減掉三角形，剩下就是弓形的半片葉子。',
          desc: '注意：半片葉子是「弓形」，不是完整扇形，也不是角落！',
          focusShape: 'H1',
          visualStage: 'girl-half1',
          visualHtml: eqHtml([MiniShape.quarter('A', '1/4圓', 'active'), op('－'), MiniShape.triangle('T', '三角形'), op('＝'), MiniShape.halfLeaf('H1', '半片(弓形)')]),
          formulaHtml: `${qArea} － ${triArea} ＝ ${halfLeaf}`,
          blankHtml: `${qArea} － ${triArea} ＝ ${blankInput(halfLeaf, 70)}`,
          answerText: `半片葉子大約 ${halfLeaf} 平方公分`,
          resultSummary: [{ id: 'H1', label: '半片葉子(弓形)', value: `約 ${halfLeaf} cm²`, role: 'target' }]
        },
        {
          sop: '步驟 5',
          title: '標示另一個相同半片，合成完整葉片 × 2',
          shortVoice: '第五步，兩個一樣大的半片合起來，乘以二就是整片葉子。',
          desc: '標出另一半 H2，兩片弓形合成完整葉片，建立「× 2」的算式！',
          focusShape: 'target',
          visualStage: 'girl-combine',
          visualHtml: eqHtml([MiniShape.halfLeaf('H1', '半片'), op('× 2 ＝'), MiniShape.leaf('target', '完整葉片')]),
          formulaHtml: `${halfLeaf} × 2 ＝ ${leafArea}`,
          blankHtml: `${halfLeaf} × 2 ＝ ${blankInput(leafArea, 74)}`,
          answerText: `答：大約 ${leafArea} 平方公分`,
          resultSummary: [
            { id: 'H1', label: '半片 H1', value: `約 ${halfLeaf} cm²`, role: 'target' },
            { id: 'H2', label: '半片 H2', value: `約 ${halfLeaf} cm²`, role: 'target' },
            { id: 'target', label: '完整葉片', value: `約 ${leafArea} cm²`, role: 'target' }
          ]
        }
      ];

      // 3. 進階解法：兩個扇形扣掉正方形（圖形算式必呈現兩個扇形）
      const overlapSteps = [
        {
          sop: '步驟 1',
          title: '算出 1 個四分之一圓面積',
          shortVoice: `第一步，先算出一個四分之一圓的面積。`,
          desc: `半徑 ${s} 公分的 1/4 圓扇形面積是多少？`,
          focusShape: 'A',
          visualStage: 'adv-one',
          visualHtml: eqHtml([MiniShape.quarter('A', '1/4圓 A', 'active')]),
          formulaHtml: formatQuarterCircleCancel(s),
          blankHtml: `${s} × ${s} × 3.14 × 1/4 ＝ ${blankInput(qArea, 70)}`,
          answerText: `1 個 1/4 圓大約 ${qArea} 平方公分`,
          resultSummary: [{ id: 'A', label: '1/4 圓 A', value: `約 ${qArea} cm²`, role: 'active' }]
        },
        {
          sop: '步驟 2',
          title: '兩個扇形相加（葉片被重疊算了 2 次）',
          shortVoice: '第二步，兩個四分之一圓相加，中間葉片被重複計算兩次。',
          desc: '把 A 和 B 兩個 1/4 圓都放進正方形，整個正方形蓋滿，中間葉片重疊計算了 2 次！',
          focusShape: 'overlap',
          visualStage: 'adv-two',
          visualHtml: eqHtml([MiniShape.quarter('A', '1/4圓 A', 'active'), op('＋'), MiniShape.quarterBR('B', '1/4圓 B'), op('＝'), MiniShape.square('S', '正方形'), op('＋'), MiniShape.leaf('target', '多算的葉子')]),
          formulaHtml: `${qArea} × 2 ＝ ${twoQ}`,
          blankHtml: `${qArea} × 2 ＝ ${blankInput(twoQ, 74)}`,
          answerText: `兩個扇形合起來大約 ${twoQ} 平方公分`,
          resultSummary: [
            { id: 'A', label: '1/4 圓 A + B', value: `約 ${twoQ} cm²`, role: 'active' },
            { id: 'target', label: '重疊計算次數', value: '2 次', role: 'target' }
          ]
        },
        {
          sop: '步驟 3',
          title: '扣除 1 次完整正方形，留下葉片',
          shortVoice: '第三步，扣掉一次完整正方形面積，就留下中間葉片。',
          desc: `扣掉 1 次正方形面積（${sqArea}），剛好把重複覆蓋的正方形減掉，留下 1 次的葉片面積！`,
          focusShape: 'target',
          visualStage: 'adv-minus-sq',
          visualHtml: eqHtml([MiniShape.quarter('A', '1/4圓', 'active'), op('× 2 －'), MiniShape.square('S', '正方形', 'deduct'), op('＝'), MiniShape.leaf('target', '完整葉片')]),
          formulaHtml: `${twoQ} － ${sqArea} ＝ ${leafArea}`,
          blankHtml: `${twoQ} － ${sqArea} ＝ ${blankInput(leafArea, 74)}`,
          answerText: `答：大約 ${leafArea} 平方公分`,
          resultSummary: [{ id: 'target', label: '深綠色葉子', value: `約 ${leafArea} cm²`, role: 'target' }]
        }
      ];

      return {
        id: 1,
        tag: '課本第 6 題',
        title: '深綠色葉子面積',
        question: `用 2 個 1/4 圓的扇形合起來拼成邊長 ${s} 公分的正方形，重疊的深綠色葉子面積大約是多少平方公分？`,
        allowedSizes: [10, 20, 40],
        methods: [
          { id: 'boy', label: '1. 男孩法：正方形扣掉兩個角落' },
          { id: 'girl', label: '2. 女孩法：先算半片葉子，再乘以 2' },
          { id: 'overlap', label: '3. 進階解法：兩個扇形扣掉正方形' }
        ],
        steps: method === 'girl' ? girlSteps : (method === 'overlap' ? overlapSteps : boySteps)
      };
    }

    if (levelId === 2) {
      const r = s / 2;
      const qArea = round2((r * r * 3.14) / 4);
      const triArea = round2((r * r) / 2);
      const halfPetal = round2(qArea - triArea);
      const onePetal = round2(halfPetal * 2);
      const totalArea = round2(halfPetal * 8);
      const method = methodId || 'girl8';

      // 課本第 7 題預設解法：女孩法（1/4 圓 - 等腰直角三角形）× 8
      const girl8Steps = [
        {
          sop: '階段 1',
          title: '原始四葉花瓣與田字分割線',
          shortVoice: `第一階段，邊長 ${s} 公分的正方形裡有四片花瓣，加上田字格線分成四小格。`,
          desc: `大正方形邊長 ${s} 公分，加入田字分割線後建立 4 個小正方形。`,
          focusShape: 'S',
          visualStage: 'p-grid',
          visualHtml: eqHtml([MiniShape.petals4('target', '四葉花瓣'), op('→ 田字分割')]),
          formulaHtml: `小正方形邊長 ＝ ${s} ÷ 2 ＝ ${r}（公分），扇形半徑 ＝ ${r}（公分）`,
          blankHtml: `小格邊長與半徑 ＝ ${s} ÷ 2 ＝ ${blankInput(r, 56)} 公分`,
          answerText: `小正方形邊長與半徑皆為 ${r} 公分`,
          resultSummary: [{ id: 'S', label: '小正方形邊長／半徑', value: `${r} cm`, role: 'active' }]
        },
        {
          sop: '階段 2',
          title: '聚焦左上 1 小格，沿對角線分割成兩個半片',
          shortVoice: '第二階段，只看左上角一小格，其餘三格先淡化，沿對角線分成兩個半片。',
          desc: '聚焦左上 1 個小正方形（其餘 3 格淡化），沿這片花瓣的對角線分割成兩個相同半片。',
          focusShape: 'P1',
          visualStage: 'p-focus-split',
          visualHtml: eqHtml([MiniShape.petal('P1', '1片花瓣'), op('＝'), MiniShape.halfLeaf('H1', '半片1'), op('＋'), MiniShape.halfLeaf('H2', '半片2')]),
          formulaHtml: '1 片花瓣 ＝ 2 個相同半片花瓣',
          blankHtml: '4 片花瓣 ＝ 8 個相同半片花瓣',
          answerText: '聚焦 1 片花瓣的對角線切分',
          resultSummary: [{ id: 'P1', label: '左上 1 片花瓣', value: '分成 2 個半片', role: 'target' }]
        },
        {
          sop: '階段 3',
          title: '四分之一圓扣除等腰直角三角形',
          shortVoice: `第三階段，算半徑 ${r} 公分的四分之一圓，扣掉等腰直角三角形。`,
          desc: `用半徑 ${r} 公分的 1/4 圓，扣掉底與高都是 ${r} 公分的等腰直角三角形。`,
          focusShape: 'T',
          visualStage: 'p-deduct',
          visualHtml: eqHtml([MiniShape.quarter('A', '小1/4圓', 'active'), op('－'), MiniShape.triangle('T', '小三角形'), op('＝'), MiniShape.halfLeaf('H1', '半片花瓣')]),
          formulaHtml: `1/4 圓 ＝ ${formatQuarterCircleCancel(r)}<br>三角形 ＝ ${r} × ${r} ÷ 2 ＝ ${triArea}`,
          blankHtml: `1/4 圓＝${blankInput(qArea, 62)}，三角形＝${blankInput(triArea, 58)}`,
          answerText: `1/4 圓大約 ${qArea}，三角形 ${triArea}`,
          resultSummary: [
            { id: 'A', label: '小 1/4 圓', value: `約 ${qArea} cm²`, role: 'active' },
            { id: 'T', label: '小三角形', value: `${triArea} cm²`, role: 'deduct' }
          ]
        },
        {
          sop: '階段 4',
          title: '得到 1 個半片花瓣面積',
          shortVoice: `第四階段，相減得到一個半片花瓣面積大約 ${halfPetal} 平方公分。`,
          desc: '相減後得到 1 個半片花瓣（弓形）的面積！',
          focusShape: 'H1',
          visualStage: 'p-half',
          visualHtml: eqHtml([MiniShape.quarter('A', '小1/4圓', 'active'), op('－'), MiniShape.triangle('T', '小三角形'), op('＝'), MiniShape.halfLeaf('H1', '1個半片')]),
          formulaHtml: `${qArea} － ${triArea} ＝ ${halfPetal}`,
          blankHtml: `${qArea} － ${triArea} ＝ ${blankInput(halfPetal, 66)}`,
          answerText: `1 個半片大約 ${halfPetal} 平方公分`,
          resultSummary: [{ id: 'H1', label: '1 個半片花瓣', value: `約 ${halfPetal} cm²`, role: 'target' }]
        },
        {
          sop: '階段 5',
          title: '數一數：4 片花瓣 ＝ 8 個半片花瓣',
          shortVoice: '第五階段，請在畫面上點擊每個半片花瓣，數一數共有八個半片。',
          desc: '返回完整四葉花瓣，請依序點擊畫布上的每個半片花瓣（1 至 8），驗證共有 8 個相同半片！',
          focusShape: 'target',
          visualStage: 'p-count8',
          enableCount8: true,
          visualHtml: eqHtml([MiniShape.petals4('target', '4片花瓣'), op('＝'), MiniShape.halfLeaf('H1', '半片'), op('× 8')]),
          formulaHtml: '請點擊畫布上的半片花瓣進行點數：4 片花瓣 ＝ 8 個半片花瓣',
          blankHtml: '4 片花瓣 ＝ <span id="count8-blank">?</span> 個半片花瓣',
          answerText: '點選完成即可確認共有 8 個半片',
          resultSummary: [{ id: 'target', label: '半片計數', value: '請點擊 1~8', role: 'target' }]
        },
        {
          sop: '階段 6',
          title: '建立 × 8 算式完成答案',
          shortVoice: `第六階段，一個半片花瓣乘以八，答案大約是 ${totalArea} 平方公分。`,
          desc: '8 個相同半片合起來，乘以 8 就是四葉花瓣總面積！',
          focusShape: 'target',
          visualStage: 'p-final',
          visualHtml: eqHtml([MiniShape.halfLeaf('H1', '1個半片'), op('× 8 ＝'), MiniShape.petals4('target', '四葉花瓣')]),
          formulaHtml: `${halfPetal} × 8 ＝ ${totalArea}`,
          blankHtml: `${halfPetal} × 8 ＝ ${blankInput(totalArea, 74)} 平方公分`,
          answerText: `答：大約 ${totalArea} 平方公分`,
          resultSummary: [{ id: 'target', label: '四葉花瓣總面積', value: `約 ${totalArea} cm²`, role: 'target' }]
        }
      ];

      // 等價解法：1.14×2=2.28，2.28×4=9.12
      const equiv4Steps = [
        girl8Steps[0],
        girl8Steps[2],
        girl8Steps[3],
        {
          sop: '階段 4',
          title: '先算 1 片花瓣（2 個半片），再乘以 4',
          shortVoice: `先將半片花瓣乘以二得到一片花瓣，再乘以四得到總面積。`,
          desc: '1 片花瓣有 2 個半片，4 片花瓣共有 4 份！',
          focusShape: 'target',
          visualStage: 'p-final',
          visualHtml: eqHtml([MiniShape.halfLeaf('H1', '半片'), op('× 2 ＝'), MiniShape.petal('P1', '1片'), op('；'), MiniShape.petal('P1', '1片'), op('× 4 ＝'), MiniShape.petals4('target', '四葉花瓣')]),
          formulaHtml: `${halfPetal} × 2 ＝ ${onePetal}<br>${onePetal} × 4 ＝ ${totalArea}`,
          blankHtml: `1片＝${blankInput(onePetal, 64)}，4片＝${blankInput(totalArea, 68)}`,
          answerText: `答：大約 ${totalArea} 平方公分`,
          resultSummary: [
            { id: 'P1', label: '1 片花瓣', value: `約 ${onePetal} cm²`, role: 'active' },
            { id: 'target', label: '4 片花瓣', value: `約 ${totalArea} cm²`, role: 'target' }
          ]
        }
      ];

      return {
        id: 2,
        tag: '課本第 7 題',
        title: '四葉花瓣面積',
        question: `用 4 個 1/2 圓的扇形合起來拼成邊長 ${s} 公分的正方形，重疊的四葉花瓣面積大約是多少平方公分？`,
        allowedSizes: [4, 8, 20, 40],
        methods: [
          { id: 'girl8', label: '預設課本解法（女孩法 × 8）' },
          { id: 'petal4', label: '等價解法（先×2得1片，再×4）' }
        ],
        steps: method === 'petal4' ? equiv4Steps : girl8Steps
      };
    }

    if (levelId === 3) {
      const sqArea = s * s;
      const qArea = round2((s * s * 3.14) / 4);
      const cornerArea = round2(sqArea - qArea);
      const ansArea = round2(cornerArea * 2);

      return {
        id: 3,
        tag: '圖形算式雙向轉換',
        title: '算式翻譯機（逐次扣除）',
        question: `邊長 ${s} 公分的正方形內有兩塊目標角落，請依序扣除不需要的區域，觀察算式如何對應建立。`,
        allowedSizes: [10, 20, 40],
        methods: [{ id: 'translate', label: '逐次扣除翻譯法' }],
        steps: [
          {
            sop: '步驟 1',
            title: '鎖定兩塊綠色目標角落（尚未扣除）',
            shortVoice: '第一步，先看綠色粗框的右上角與左下角，尚未扣除前還沒有算式答案。',
            desc: '點擊「修復顏色陷阱」看清楚目標角落；尚未進行扣除前，算式不提前顯示答案。',
            focusShape: 'target',
            visualHtml: eqHtml([MiniShape.twoCorners('target', '兩塊角落')]),
            formulaHtml: '目前算式：尚未扣除，請先看目標位置',
            blankHtml: '目標 ＝ 右上角 ＋ 左下角',
            answerText: '尚未扣除（等待遮罩）',
            deductCount: 0,
            resultSummary: [{ id: 'target', label: '兩塊目標角落', value: '等待扣除', role: 'target' }]
          },
          {
            sop: '步驟 2',
            title: '第 1 次扣除：便利貼遮住左下角',
            shortVoice: '第二步，蓋上便利貼遮住左下角，用正方形減掉四分之一圓。',
            desc: '蓋上便利貼遮罩後，下方同步新增「－ 1/4 圓」圖形卡，算出 1 塊右上角落！',
            focusShape: 'C1',
            visualHtml: eqHtml([MiniShape.square('S', '正方形 S'), op('－'), MiniShape.quarter('A', '1/4圓', 'deduct'), op('＝'), MiniShape.corner('C1', '右上角落', true)]),
            formulaHtml: `${sqArea} － ${qArea} ＝ ${cornerArea}`,
            blankHtml: `${sqArea} － ${blankInput(qArea, 70)} ＝ ${blankInput(cornerArea, 70)}`,
            answerText: `右上角落大約 ${cornerArea} 平方公分`,
            deductCount: 1,
            resultSummary: [
              { id: 'S', label: '正方形 S', value: `${sqArea} cm²`, role: 'active' },
              { id: 'A', label: '扣除 1/4 圓', value: `- ${qArea} cm²`, role: 'deduct' },
              { id: 'C1', label: '右上角落', value: `約 ${cornerArea} cm²`, role: 'target' }
            ]
          },
          {
            sop: '步驟 3',
            title: '兩塊相同角落合併：× 2',
            shortVoice: '第三步，左下角和右上角一樣大，乘以二得到總面積。',
            desc: '兩塊角落相同，把 1 塊角落面積乘以 2！',
            focusShape: 'target',
            visualHtml: eqHtml([MiniShape.corner('C1', '1塊角落', true), op('× 2 ＝'), MiniShape.twoCorners('target', '兩塊角落')]),
            formulaHtml: `(${sqArea} － ${qArea}) × 2 ＝ ${ansArea}`,
            blankHtml: `${cornerArea} × 2 ＝ ${blankInput(ansArea, 74)}`,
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
          sop: '步驟 1',
          title: '個別標示兩塊相同目標面積（T1 與 T2）',
          shortVoice: '第一步，先找出右上角T1和左下角T2，兩塊面積一樣大。',
          desc: 'T1（右上）與 T2（左下）形狀與面積相等，先算 1 塊再 × 2。',
          focusShape: 'target',
          visualHtml: eqHtml([MiniShape.corner('C1', '起司 T1', true), op('＝'), MiniShape.corner('C2', '起司 T2', true)]),
          formulaHtml: 'T1 ＝ T2（兩塊相等）',
          blankHtml: '兩塊相等 → 先算 1 塊，再 × 2',
          answerText: '已標示 T1 與 T2',
          resultSummary: [
            { id: 'C1', label: '起司 T1', value: '相等', role: 'target' },
            { id: 'C2', label: '起司 T2', value: '相等', role: 'target' }
          ],
          demoAction: { explode: 0, poses: { A: { x: -45, y: 40, snapped: false }, sticky: { x: -65, y: 195, snapped: false } } }
        },
        {
          sop: '步驟 2',
          title: '遮住 T2，算正方形與 1/4 圓',
          shortVoice: `第二步，遮住左下角，算出邊長 ${s} 公分的正方形與四分之一圓。`,
          desc: `正方形 S ＝ ${s}×${s}，1/4 圓 A ＝ ${s}×${s}×3.14×1/4。`,
          focusShape: 'A',
          visualHtml: eqHtml([MiniShape.square('S', '正方形 S'), op('－'), MiniShape.quarter('A', '1/4圓 A', 'deduct')]),
          formulaHtml: `S ＝ ${s} × ${s} ＝ ${sqArea}<br>A ＝ ${formatQuarterCircleCancel(s)}`,
          blankHtml: `正方形＝${blankInput(sqArea, 72)}，1/4 圓＝${blankInput(qArea, 72)}`,
          answerText: `正方形 ${sqArea}，1/4 圓大約 ${qArea}`,
          resultSummary: [
            { id: 'S', label: '正方形 S', value: `${sqArea} cm²`, role: 'active' },
            { id: 'A', label: '扣除 1/4 圓 A', value: `- ${qArea} cm²`, role: 'deduct' }
          ],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, sticky: { x: 60, y: 185, snapped: true } } }
        },
        {
          sop: '步驟 3',
          title: '算出 1 塊起司角落 T1',
          shortVoice: `第三步，正方形減掉四分之一圓，得到一塊起司角落大約 ${oneCorner}。`,
          desc: '扣掉 1/4 圓，剩下右上角 1 塊起司角落 T1。',
          focusShape: 'C1',
          visualHtml: eqHtml([MiniShape.square('S', 'S'), op('－'), MiniShape.quarter('A', 'A', 'deduct'), op('＝'), MiniShape.corner('C1', 'T1', true)]),
          formulaHtml: `${sqArea} － ${qArea} ＝ ${oneCorner}`,
          blankHtml: `${sqArea} － ${qArea} ＝ ${blankInput(oneCorner, 72)}`,
          answerText: `1 塊起司大約 ${oneCorner} 平方公分`,
          resultSummary: [{ id: 'C1', label: '1 塊起司 T1', value: `約 ${oneCorner} cm²`, role: 'target' }],
          demoAction: { explode: 0, poses: { A: { x: 60, y: 40, snapped: true }, sticky: { x: 60, y: 185, snapped: true } } }
        },
        {
          sop: '步驟 4',
          title: '乘以 2 完成兩塊總面積',
          shortVoice: `第四步，乘以二得到兩塊起司角落總面積大約 ${twoCorners} 平方公分。`,
          desc: '把 1 塊起司乘以 2，得到兩塊起司角落總和！',
          focusShape: 'target',
          visualHtml: eqHtml([MiniShape.corner('C1', 'T1', true), op('× 2 ＝'), MiniShape.twoCorners('target', '兩塊起司')]),
          formulaHtml: `${oneCorner} × 2 ＝ ${twoCorners}`,
          blankHtml: `${oneCorner} × 2 ＝ ${blankInput(twoCorners, 74)}`,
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
