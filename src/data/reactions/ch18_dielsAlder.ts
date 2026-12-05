import { AtomDef, ReactionData } from '../../types/reaction';

/**
 * 第18章 18.2节：[4+2] Diels-Alder 环加成反应 — s-顺式 1,3-丁二烯 + 丙烯醛（内型 endo 规则与次级轨道相互作用）
 * CH2=CH-CH=CH2 + CH2=CH-CHO --(Δ)--> 3-环己烯-1-甲醛 (endo 内型主产物)
 *
 * 严格呈现前线分子轨道 [4s + 2s] 同面匹配与 Alder 内型规则（全程精确守恒 18 个原子）：
 * - 上层双烯体：s-cis 1,3-丁二烯 (HOMO ψ₂: C1+, C2+, C3−, C4−)
 * - 下层亲双烯体：丙烯醛 (LUMO ψ₃*: 成键端 C6+ 对 C1+, C5− 对 C4−；同时吸电子醛基碳 C_ald+ 折叠于丁二烯内部碳 C2+ 正下方)
 * - 直观可视化「次级轨道相互作用 (Secondary Orbital Interaction)」如何稳定内型 (endo) 过渡态，一步协同生成环己烯甲醛
 */

const STATIC_BONDS = [
  { from: 'C1', to: 'H1i', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C1', to: 'H1o', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C2', to: 'H2', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C3', to: 'H3', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C4', to: 'H4i', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C4', to: 'H4o', order: 1 as const, style: 'solid' as const, opacity: 1 },

  { from: 'C5', to: 'H5', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C5', to: 'C_ald', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_ald', to: 'O_ald', order: 2 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_ald', to: 'H_ald', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C6', to: 'H6a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C6', to: 'H6b', order: 1 as const, style: 'solid' as const, opacity: 1 },
];

const ATOMS: AtomDef[] = [
  // s-cis 1,3-丁二烯 (10 原子)
  { id: 'C1', element: 'C', label: 'C1' },
  { id: 'C2', element: 'C', label: 'C2' },
  { id: 'C3', element: 'C', label: 'C3' },
  { id: 'C4', element: 'C', label: 'C4' },
  { id: 'H1i', element: 'H', radius: 0.21 },
  { id: 'H1o', element: 'H', radius: 0.21 },
  { id: 'H2', element: 'H', radius: 0.21 },
  { id: 'H3', element: 'H', radius: 0.21 },
  { id: 'H4i', element: 'H', radius: 0.21 },
  { id: 'H4o', element: 'H', radius: 0.21 },

  // 丙烯醛亲双烯体 CH2=CH-CHO (8 原子)
  { id: 'C5', element: 'C', label: 'C5(α)' },
  { id: 'C6', element: 'C', label: 'C6(β)' },
  { id: 'H5', element: 'H', radius: 0.21 },
  { id: 'H6a', element: 'H', radius: 0.21 },
  { id: 'H6b', element: 'H', radius: 0.21 },
  { id: 'C_ald', element: 'C', label: 'CHO(内型)' },
  { id: 'O_ald', element: 'O', label: '=O' },
  { id: 'H_ald', element: 'H', radius: 0.21 },
];

export const ch18DielsAlder: ReactionData = {
  id: 'ch18-diels-alder-endo',
  chapter: 18,
  textbookSection: '第18章 18.2节',
  title: '[4+2] Diels-Alder 环加成（丙烯醛内型 endo 次级轨道作用）',
  equation: 'CH₂=CH-CH=CH₂ + CH₂=CH-CHO --(Δ)--> 3-环己烯-1-甲醛 (endo 主产物)',
  equationNote: 's-顺式 1,3-丁二烯 (HOMO) + 丙烯醛 (LUMO) ──▶ 内型 (endo) 协同过渡态 ──▶ 环己烯甲醛',
  mechanismType: '周环/协同反应',
  cameraDistance: 9.2,
  cameraTargetY: 0.05,
  atoms: ATOMS,
  keyframes: [
    {
      t: 0.0,
      stageName: '反应物态：双烯体 HOMO 与丙烯醛 LUMO 同面 [4s+2s] 内型对准',
      description:
        '正常电子需求的 Diels-Alder 反应由双烯体 HOMO (ψ₂) 与缺电子亲双烯体（丙烯醛）LUMO 主导！观察两端成键位点：上方 C1(+) 正对下方 C6(+)，上方 C4(−) 正对下方 C5(−)，同面-同面相位完全匹配；同时丙烯醛的醛基（-CHO）折叠朝向双烯体 π 体系正下方（内型 endo 取向）！',
      energy: 26,
      positions: {
        // 上层 s-cis 1,3-丁二烯 (Y = +1.15)
        C1: [-0.68, 1.15, 1.24],
        C2: [-1.42, 1.15, 0.08],
        C3: [-0.72, 1.15, -1.12],
        C4: [0.66, 1.15, -1.14],
        H1i: [0.36, 1.18, 1.28],
        H1o: [-1.2, 1.18, 2.18],
        H2: [-2.48, 1.18, 0.1],
        H3: [-1.25, 1.18, -2.04],
        H4i: [1.22, 1.18, -0.24],
        H4o: [1.18, 1.18, -2.08],

        // 下层丙烯醛 (Y = -1.25)：醛基 C_ald=O_ald 伸向左内侧 C2/C3 下方（endo 内型！）
        C5: [0.95, -1.25, -0.78],
        C6: [0.28, -1.25, 0.56],
        H5: [2.02, -1.28, -0.82],
        H6a: [-0.78, -1.28, 0.68],
        H6b: [0.85, -1.28, 1.46],
        C_ald: [0.22, -1.32, -2.02],
        O_ald: [-0.98, -1.35, -2.14],
        H_ald: [0.84, -1.36, -2.92],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C1', to: 'C2', order: 2, style: 'solid', opacity: 1 },
        { from: 'C2', to: 'C3', order: 1, style: 'solid', opacity: 1 },
        { from: 'C3', to: 'C4', order: 2, style: 'solid', opacity: 1 },
        { from: 'C5', to: 'C6', order: 2, style: 'solid', opacity: 1 },
        { from: 'C1', to: 'C6', order: 1, style: 'dashed', opacity: 0 },
        { from: 'C4', to: 'C5', order: 1, style: 'dashed', opacity: 0 },
      ],
      arrows: [
        { from: ['C1', 'C2'], to: ['C2', 'C3'], type: 'double', activeRange: [0.06, 0.78] },
        { from: ['C3', 'C4'], to: ['C4', 'C5'], type: 'double', activeRange: [0.06, 0.78] },
        { from: ['C5', 'C6'], to: ['C6', 'C1'], type: 'double', activeRange: [0.06, 0.78] },
      ],
      orbitals: [
        // 丁二烯 HOMO (ψ2): 朝下的下瓣为 C1(+), C2(+), C3(−), C4(−)
        { atomId: 'C1', type: 'p', axis: [0, -1, 0], invertPhase: false, scale: 0.98, opacity: 0.66 },
        { atomId: 'C2', type: 'p', axis: [0, -1, 0], invertPhase: false, scale: 0.78, opacity: 0.52 },
        { atomId: 'C3', type: 'p', axis: [0, -1, 0], invertPhase: true, scale: 0.78, opacity: 0.52 },
        { atomId: 'C4', type: 'p', axis: [0, -1, 0], invertPhase: true, scale: 0.98, opacity: 0.66 },
        // 丙烯醛 LUMO: 朝上的上瓣为 C6(+), C5(−)，且醛基碳 C_ald(+) 与上方 C3/C2 发生次级轨道吸引
        { atomId: 'C6', type: 'p', axis: [0, 1, 0], invertPhase: false, scale: 1.02, opacity: 0.68 },
        { atomId: 'C5', type: 'p', axis: [0, 1, 0], invertPhase: true, scale: 0.88, opacity: 0.58 },
        { atomId: 'C_ald', type: 'p', axis: [0, 1, 0], invertPhase: true, scale: 0.82, opacity: 0.52 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C1', 'C6'],
          label: 'C1···C6 距离',
          labelOffset: [-0.85, 0.0, 0.45],
        },
        {
          type: 'distance',
          atomIds: ['C4', 'C5'],
          label: 'C4···C5 距离',
          labelOffset: [1.05, 0.0, -0.25],
        },
      ],
    },
    {
      t: 0.25,
      stageName: '双分子靠近：次级轨道相互作用稳定内型 (endo) 叠合',
      description:
        '为什么吸电子基（-CHO）不朝向空间更空旷的环外侧（exo），反而挤在丁二烯下方（endo）？观察醛基碳 C_ald 的 LUMO 波瓣与上方丁二烯内部碳 C3 的 HOMO 波瓣（均为玫瑰红 − 相位）正面对齐，产生额外的非成键吸引稳定化——即「次级轨道相互作用（Alder 内型规则）」！',
      energy: 52,
      positions: {
        C1: [-0.64, 0.88, 1.22],
        C2: [-1.38, 0.92, 0.08],
        C3: [-0.7, 0.92, -1.1],
        C4: [0.68, 0.88, -1.12],
        H1i: [0.38, 1.05, 1.28],
        H1o: [-1.18, 1.05, 2.16],
        H2: [-2.44, 0.96, 0.1],
        H3: [-1.22, 0.96, -2.02],
        H4i: [1.24, 1.05, -0.22],
        H4o: [1.2, 1.05, -2.04],

        C5: [0.92, -0.95, -0.82],
        C6: [0.18, -0.95, 0.62],
        H5: [1.98, -1.05, -0.86],
        H6a: [-0.86, -1.05, 0.72],
        H6b: [0.76, -1.05, 1.52],
        C_ald: [0.18, -1.18, -2.02],
        O_ald: [-1.02, -1.22, -2.12],
        H_ald: [0.78, -1.28, -2.92],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C1', to: 'C2', order: 2, style: 'solid', opacity: 1 },
        { from: 'C2', to: 'C3', order: 1, style: 'solid', opacity: 1 },
        { from: 'C3', to: 'C4', order: 2, style: 'solid', opacity: 1 },
        { from: 'C5', to: 'C6', order: 2, style: 'solid', opacity: 1 },
        { from: 'C1', to: 'C6', order: 1, style: 'dashed', opacity: 0.25 },
        { from: 'C4', to: 'C5', order: 1, style: 'dashed', opacity: 0.22 },
      ],
      arrows: [
        { from: ['C1', 'C2'], to: ['C2', 'C3'], type: 'double', activeRange: [0.06, 0.78] },
        { from: ['C3', 'C4'], to: ['C4', 'C5'], type: 'double', activeRange: [0.06, 0.78] },
        { from: ['C5', 'C6'], to: ['C6', 'C1'], type: 'double', activeRange: [0.06, 0.78] },
      ],
      orbitals: [
        { atomId: 'C1', type: 'p', axis: [0, -1, 0], invertPhase: false, scale: 0.98, opacity: 0.68 },
        { atomId: 'C3', type: 'p', axis: [0, -1, 0], invertPhase: true, scale: 0.85, opacity: 0.58 },
        { atomId: 'C4', type: 'p', axis: [0, -1, 0], invertPhase: true, scale: 0.98, opacity: 0.68 },
        { atomId: 'C6', type: 'p', axis: [0, 1, 0], invertPhase: false, scale: 1.02, opacity: 0.68 },
        { atomId: 'C5', type: 'p', axis: [0, 1, 0], invertPhase: true, scale: 0.9, opacity: 0.6 },
        { atomId: 'C_ald', type: 'p', axis: [0, 1, 0], invertPhase: true, scale: 0.88, opacity: 0.58 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C1', 'C6'],
          label: 'C1···C6 靠近',
          labelOffset: [-0.85, 0.0, 0.45],
        },
        {
          type: 'distance',
          atomIds: ['C4', 'C5'],
          label: 'C4···C5 靠近',
          labelOffset: [1.05, 0.0, -0.25],
        },
      ],
    },
    {
      t: 0.5,
      stageName: '内型船式协同过渡态 endo-TS‡（6π 芳香性过渡态）',
      description:
        '单峰协同决速过渡态（无任何自由基或离子中间体）：3 对 π 电子在六元环状过渡态中环流，旧 π 键削弱的同时，两根新 σ 键（C1···C6 与 C4···C5）同步缩短至约 2.05 Å，C2—C3 转化为新环内双键！',
      energy: 78,
      positions: {
        C1: [-0.52, 0.62, 1.18],
        C2: [-1.34, 0.72, 0.08],
        C3: [-0.68, 0.72, -1.08],
        C4: [0.7, 0.62, -1.06],
        H1i: [0.36, 0.98, 1.32],
        H1o: [-1.14, 0.98, 2.08],
        H2: [-2.4, 0.78, 0.1],
        H3: [-1.2, 0.78, -2.0],
        H4i: [1.28, 0.98, -0.18],
        H4o: [1.22, 0.98, -1.96],

        C5: [0.88, -0.58, -0.92],
        C6: [0.02, -0.58, 0.82],
        H5: [1.94, -0.78, -0.96],
        H6a: [-0.88, -0.88, 1.05],
        H6b: [0.68, -0.88, 1.66],
        C_ald: [0.16, -1.18, -2.04],
        O_ald: [-1.02, -1.32, -2.14],
        H_ald: [0.76, -1.42, -2.92],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C1', to: 'C2', order: 2, style: 'dashed', opacity: 0.82 },
        { from: 'C2', to: 'C3', order: 2, style: 'dashed', opacity: 0.85 },
        { from: 'C3', to: 'C4', order: 2, style: 'dashed', opacity: 0.82 },
        { from: 'C5', to: 'C6', order: 2, style: 'dashed', opacity: 0.82 },
        { from: 'C1', to: 'C6', order: 1, style: 'dashed', opacity: 0.62 },
        { from: 'C4', to: 'C5', order: 1, style: 'dashed', opacity: 0.58 },
      ],
      arrows: [
        { from: ['C1', 'C2'], to: ['C2', 'C3'], type: 'double', activeRange: [0.06, 0.78] },
        { from: ['C3', 'C4'], to: ['C4', 'C5'], type: 'double', activeRange: [0.06, 0.78] },
        { from: ['C5', 'C6'], to: ['C6', 'C1'], type: 'double', activeRange: [0.06, 0.78] },
      ],
      orbitals: [
        { atomId: 'C1', type: 'p', axis: [0.2, -0.98, 0], invertPhase: false, scale: 0.95, opacity: 0.62 },
        { atomId: 'C6', type: 'p', axis: [-0.2, 0.98, 0], invertPhase: false, scale: 0.95, opacity: 0.62 },
        { atomId: 'C4', type: 'p', axis: [0.1, -0.99, 0], invertPhase: true, scale: 0.95, opacity: 0.62 },
        { atomId: 'C5', type: 'p', axis: [-0.1, 0.99, 0], invertPhase: true, scale: 0.95, opacity: 0.62 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C1', 'C6'],
          label: '新键 C1···C6',
          labelOffset: [-0.95, 0.0, 0.45],
        },
        {
          type: 'distance',
          atomIds: ['C4', 'C5'],
          label: '新键 C4···C5',
          labelOffset: [1.05, 0.0, -0.25],
        },
      ],
    },
    {
      t: 0.76,
      stageName: 'sp² → sp³ 金字塔化与六元环锁合',
      description:
        '两个新碳-碳 σ 单键迅速锁合，四个成键端碳（C1, C4, C5, C6）全部由平面 sp² 转为四面体 sp³ 构型；由于加成同面协同进行，亲双烯体原有的顺反构型在六元环产物中 100% 保持（顺式加成原理）！',
      energy: 32,
      positions: {
        C1: [-0.36, 0.38, 1.18],
        C2: [-1.32, 0.52, 0.12],
        C3: [-0.72, 0.52, -1.06],
        C4: [0.68, 0.38, -1.04],
        H1i: [0.22, 1.12, 1.72],
        H1o: [-0.92, -0.18, 1.94],
        H2: [-2.38, 0.62, 0.22],
        H3: [-1.28, 0.62, -1.98],
        H4i: [1.18, 1.12, -0.4],
        H4o: [1.14, -0.18, -1.86],

        C5: [0.85, -0.35, -0.96],
        C6: [-0.08, -0.35, 0.98],
        H5: [1.92, -0.45, -1.16],
        H6a: [-0.88, -0.92, 1.48],
        H6b: [0.78, -0.72, 1.54],
        C_ald: [0.22, -1.28, -1.98],
        O_ald: [-0.96, -1.46, -2.1],
        H_ald: [0.85, -1.78, -2.72],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C1', to: 'C2', order: 1, style: 'solid', opacity: 1 },
        { from: 'C2', to: 'C3', order: 2, style: 'solid', opacity: 1 },
        { from: 'C3', to: 'C4', order: 1, style: 'solid', opacity: 1 },
        { from: 'C5', to: 'C6', order: 1, style: 'solid', opacity: 1 },
        { from: 'C1', to: 'C6', order: 1, style: 'solid', opacity: 0.92 },
        { from: 'C4', to: 'C5', order: 1, style: 'solid', opacity: 0.92 },
      ],
      orbitals: [
        { atomId: 'C2', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.88, opacity: 0.5 },
        { atomId: 'C3', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.88, opacity: 0.5 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C1', 'C6'],
          label: 'C1-C6 成键',
          labelOffset: [-0.95, 0.0, 0.45],
        },
        {
          type: 'distance',
          atomIds: ['C4', 'C5'],
          label: 'C4-C5 成键',
          labelOffset: [1.05, 0.0, -0.25],
        },
      ],
    },
    {
      t: 1.0,
      stageName: '内型环加成产物：3-环己烯-1-甲醛 (endo-半椅式构象)',
      description:
        '两个高能 π 键转化为两个强键能 σ 单键（C1—C6 与 C4—C5 均为 1.54 Å），反应显著放热！生成半椅式构型的 3-环己烯-1-甲醛，醛基处于与新形成环内双键 C2=C3 同侧的内型（endo）取向，完美展现周环反应强大的成环效率与立体控制力！',
      energy: 8,
      positions: {
        // 标准半椅式环己烯骨架 (C1-C6 = 1.54Å, C4-C5 = 1.54Å, C2=C3 = 1.34Å)
        C2: [-1.32, 0.42, 0.14],
        C3: [-0.74, 0.42, -1.07],
        C1: [-0.52, 0.25, 1.4],
        C4: [0.74, 0.25, -1.24],
        C6: [0.56, -0.78, 1.02],
        C5: [1.18, -0.35, -0.35],

        H2: [-2.38, 0.54, 0.24],
        H3: [-1.34, 0.54, -1.96],
        H1i: [-0.08, 1.2, 1.72],
        H1o: [-1.18, -0.12, 2.19],
        H4i: [1.08, 1.22, -1.42],
        H4o: [1.24, -0.38, -2.08],

        H6a: [0.14, -1.78, 0.94],
        H6b: [1.34, -0.82, 1.79],
        H5: [2.26, -0.22, -0.42],

        // 内型朝下的醛基 -CHO
        C_ald: [0.85, -1.78, -0.76],
        O_ald: [-0.28, -2.22, -0.68],
        H_ald: [1.68, -2.42, -1.12],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C1', to: 'C2', order: 1, style: 'solid', opacity: 1 },
        { from: 'C2', to: 'C3', order: 2, style: 'solid', opacity: 1 },
        { from: 'C3', to: 'C4', order: 1, style: 'solid', opacity: 1 },
        { from: 'C5', to: 'C6', order: 1, style: 'solid', opacity: 1 },
        { from: 'C1', to: 'C6', order: 1, style: 'solid', opacity: 1 },
        { from: 'C4', to: 'C5', order: 1, style: 'solid', opacity: 1 },
      ],
      orbitals: [
        { atomId: 'C2', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.85, opacity: 0.46 },
        { atomId: 'C3', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.85, opacity: 0.46 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C1', 'C6'],
          label: '新 σ 键 C1-C6 (1.54Å)',
          labelOffset: [-1.05, -0.35, 0.45],
        },
        {
          type: 'distance',
          atomIds: ['C4', 'C5'],
          label: '新 σ 键 C4-C5 (1.54Å)',
          labelOffset: [1.15, 0.25, -0.15],
        },
        {
          type: 'distance',
          atomIds: ['C2', 'C3'],
          label: '新 π 键 C2=C3 (1.34Å)',
          labelOffset: [-1.05, 0.55, -0.35],
        },
      ],
    },
  ],
};
