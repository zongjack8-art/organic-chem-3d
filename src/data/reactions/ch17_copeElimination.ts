import { AtomDef, ReactionData } from '../../types/reaction';

/**
 * 第17章 17.4节：Cope 叔胺氧化物热消去反应（顺式五元环状过渡态 Ei 消去）
 * CH3CH2N⁺(O⁻)(CH3)2 --(100~150℃, Δ)--> CH2=CH2↑ + HON(CH3)2
 *
 * 严格立体化学与原子守恒（全程精确追踪 17 个原子）：
 * - 氧化叔胺中带负电的配位氧原子 O⁻ 直接充当「分子内内碱」
 * - 经平面顺式五元环状过渡态（0° 二面角 syn-periplanar）同步攫取同侧 β-H 并断裂 Cα—N 键
 * - 配置单峰协同势能面曲线与五元环 O⁻···Hβ 距离、顺式二面角实时测量
 */

type Vec3 = [number, number, number];

function methylH(mPos: Vec3, parentPos: Vec3, prefix: string): Record<string, Vec3> {
  let ux = mPos[0] - parentPos[0];
  let uy = mPos[1] - parentPos[1];
  let uz = mPos[2] - parentPos[2];
  const len = Math.hypot(ux, uy, uz) || 1;
  ux /= len;
  uy /= len;
  uz /= len;

  let e1x = 0;
  let e1y = 1;
  let e1z = 0;
  if (Math.abs(uy) > 0.9) {
    e1x = 1;
    e1y = 0;
  }
  const dot = e1x * ux + e1y * uy + e1z * uz;
  e1x -= dot * ux;
  e1y -= dot * uy;
  e1z -= dot * uz;
  const l1 = Math.hypot(e1x, e1y, e1z) || 1;
  e1x /= l1;
  e1y /= l1;
  e1z /= l1;

  const e2x = uy * e1z - uz * e1y;
  const e2y = uz * e1x - ux * e1z;
  const e2z = ux * e1y - uy * e1x;

  const dA = 0.35;
  const rP = 0.98;
  const pt = (a: number): Vec3 => [
    mPos[0] + ux * dA + (e1x * Math.cos(a) + e2x * Math.sin(a)) * rP,
    mPos[1] + uy * dA + (e1y * Math.cos(a) + e2y * Math.sin(a)) * rP,
    mPos[2] + uz * dA + (e1z * Math.cos(a) + e2z * Math.sin(a)) * rP,
  ];

  return {
    [`${prefix}a`]: pt(0),
    [`${prefix}b`]: pt((2 * Math.PI) / 3),
    [`${prefix}c`]: pt((4 * Math.PI) / 3),
  };
}

const STATIC_BONDS = [
  { from: 'N1', to: 'O_ox', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'N1', to: 'C_m1', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_m1', to: 'Hm1a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_m1', to: 'Hm1b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_m1', to: 'Hm1c', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'N1', to: 'C_m2', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_m2', to: 'Hm2a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_m2', to: 'Hm2b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_m2', to: 'Hm2c', order: 1 as const, style: 'solid' as const, opacity: 1 },

  { from: 'C_a', to: 'H_a1', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_a', to: 'H_a2', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_b', to: 'H_b1', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_b', to: 'H_b2', order: 1 as const, style: 'solid' as const, opacity: 1 },
];

const ATOMS: AtomDef[] = [
  // 氧化胺头基 -N⁺(O⁻)(CH3)2
  { id: 'N1', element: 'N', label: 'N⁺' },
  { id: 'O_ox', element: 'O', label: 'O⁻(内碱)' },
  { id: 'C_m1', element: 'C' },
  { id: 'Hm1a', element: 'H', radius: 0.2 },
  { id: 'Hm1b', element: 'H', radius: 0.2 },
  { id: 'Hm1c', element: 'H', radius: 0.2 },
  { id: 'C_m2', element: 'C' },
  { id: 'Hm2a', element: 'H', radius: 0.2 },
  { id: 'Hm2b', element: 'H', radius: 0.2 },
  { id: 'Hm2c', element: 'H', radius: 0.2 },

  // 乙基消除链 -CH2-CH3
  { id: 'C_a', element: 'C', label: 'Cα' },
  { id: 'H_a1', element: 'H', radius: 0.22 },
  { id: 'H_a2', element: 'H', radius: 0.22 },
  { id: 'C_b', element: 'C', label: 'Cβ' },
  { id: 'H_beta', element: 'H', label: '顺式β-H' },
  { id: 'H_b1', element: 'H', radius: 0.22 },
  { id: 'H_b2', element: 'H', radius: 0.22 },
];

export const ch17CopeElimination: ReactionData = {
  id: 'ch17-cope-elimination',
  chapter: 17,
  textbookSection: '第17章 17.4节',
  title: 'Cope 叔胺氧化物热消去（顺式五元环状过渡态 Ei）',
  equation: 'CH₃CH₂N⁺(O⁻)(CH₃)₂ --(100~150℃, Δ)--> CH₂=CH₂↑ + (CH₃)₂NOH',
  equationNote: 'N,N-二甲基乙胺氧化物 ──▶ 平面顺式五元环过渡态 (Ei) ──▶ 乙烯 + N,N-二甲基羟胺',
  mechanismType: '周环/协同反应',
  cameraDistance: 8.8,
  cameraTargetY: 0.15,
  atoms: ATOMS,
  keyframes: [
    {
      t: 0.0,
      stageName: '反应物态：氧化叔胺负氧内碱与同侧 β-H 顺叠对齐',
      description:
        '叔胺经 H₂O₂ 或过氧酸氧化可得叔胺氧化物。与需要外加 OH⁻ 走 180° 反式消除的 Hofmann 季铵碱不同，氧化胺自身携带着强亲核/碱性的负电氧原子 O⁻！分子绕单键旋转使 N⁺—O⁻ 与 Cβ—Hβ 处于 Cα—Cβ 键同一侧（0° 顺式共面）。',
      energy: 26,
      positions: {
        // 五元环原子 N1, O_ox, H_beta, C_b, C_a 严格共处 Z = 0 平面
        N1: [-0.95, -0.35, 0],
        O_ox: [-0.72, 1.02, 0],
        C_m1: [-1.78, -0.78, 1.16],
        ...methylH([-1.78, -0.78, 1.16], [-0.95, -0.35, 0], 'Hm1'),
        C_m2: [-1.78, -0.78, -1.16],
        ...methylH([-1.78, -0.78, -1.16], [-0.95, -0.35, 0], 'Hm2'),

        C_a: [0.48, -0.78, 0],
        H_a1: [0.76, -1.36, 0.89],
        H_a2: [0.76, -1.36, -0.89],
        C_b: [1.32, 0.5, 0],
        H_beta: [0.68, 1.4, 0],
        H_b1: [1.98, 0.58, 0.88],
        H_b2: [1.98, 0.58, -0.88],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'N1', to: 'C_a', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_a', to: 'C_b', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_b', to: 'H_beta', order: 1, style: 'solid', opacity: 1 },
      ],
      orbitals: [
        { atomId: 'O_ox', type: 'sp3', axis: [0.95, 0.25, 0], invertPhase: false, scale: 0.92, opacity: 0.6 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['O_ox', 'H_beta'],
          label: 'O⁻···β-H 距离',
          labelOffset: [0, 0.58, 0],
        },
        {
          type: 'dihedral',
          atomIds: ['N1', 'C_a', 'C_b', 'H_beta'],
          label: '顺式二面角 θ',
          labelOffset: [0.45, -0.58, 0.3],
        },
      ],
    },
    {
      t: 0.25,
      stageName: '温和受热环收拢（100～150℃ 分子内氢键牵引）',
      description:
        '由于氧化胺内盐 O⁻ 的碱性远高于酯羰基氧，Cope 消去在 100～150℃ 温和加热下即可顺利发生（比酯热裂解温度低约 300℃）！O⁻ 向同侧 Hβ 逼近，五元环（N—O···H—Cβ—Cα）张力极小、高度有序。',
      energy: 50,
      positions: {
        N1: [-1.0, -0.32, 0],
        O_ox: [-0.68, 1.06, 0],
        C_m1: [-1.84, -0.76, 1.16],
        ...methylH([-1.84, -0.76, 1.16], [-1.0, -0.32, 0], 'Hm1'),
        C_m2: [-1.84, -0.76, -1.16],
        ...methylH([-1.84, -0.76, -1.16], [-1.0, -0.32, 0], 'Hm2'),

        C_a: [0.54, -0.74, 0],
        H_a1: [0.82, -1.34, 0.9],
        H_a2: [0.82, -1.34, -0.9],
        C_b: [1.3, 0.52, 0],
        H_beta: [0.48, 1.28, 0],
        H_b1: [1.96, 0.64, 0.89],
        H_b2: [1.96, 0.64, -0.89],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'N1', to: 'C_a', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_a', to: 'C_b', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_b', to: 'H_beta', order: 1, style: 'solid', opacity: 1 },
        { from: 'O_ox', to: 'H_beta', order: 1, style: 'dashed', opacity: 0.32 },
      ],
      arrows: [
        { from: 'O_ox', to: 'H_beta', type: 'double', activeRange: [0.2, 0.72], curveHeight: 0.52 },
        { from: ['C_b', 'H_beta'], to: ['C_a', 'C_b'], type: 'double', activeRange: [0.22, 0.72], curveHeight: 0.52 },
        { from: ['C_a', 'N1'], to: 'N1', type: 'double', activeRange: [0.24, 0.72], curveHeight: 0.52 },
      ],
      orbitals: [
        { atomId: 'O_ox', type: 'sp3', axis: [0.96, 0.2, 0], invertPhase: false, scale: 0.95, opacity: 0.62 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['O_ox', 'H_beta'],
          label: 'O⁻···β-H 靠近',
          labelOffset: [0, 0.58, 0],
        },
        {
          type: 'distance',
          atomIds: ['N1', 'C_a'],
          label: 'Cα-N⁺ 键长',
          labelOffset: [-0.25, -0.62, 0],
        },
      ],
    },
    {
      t: 0.5,
      stageName: '平面顺式五元环状过渡态 TS‡（Ei 协同断裂 C—N 与 C—H）',
      description:
        '单峰协同决速过渡态：N⁺—O⁻···Hβ···Cβ—Cα 构成精确的平面五元环！负氧原子攫取 Hβ、Cβ—Hβ 电子内流形成烯烃 π 键、Cα—N⁺ 键同步断裂将电子对归还给氮原子，三步协同完成，严格遵循顺式消除立体化学！',
      energy: 78,
      positions: {
        N1: [-1.18, -0.28, 0],
        O_ox: [-0.82, 1.08, 0],
        C_m1: [-2.02, -0.72, 1.15],
        ...methylH([-2.02, -0.72, 1.15], [-1.18, -0.28, 0], 'Hm1'),
        C_m2: [-2.02, -0.72, -1.15],
        ...methylH([-2.02, -0.72, -1.15], [-1.18, -0.28, 0], 'Hm2'),

        C_a: [0.88, -0.66, 0],
        H_a1: [1.08, -1.24, 0.91],
        H_a2: [1.08, -1.24, -0.91],
        C_b: [1.46, 0.58, 0],
        H_beta: [0.22, 1.14, 0],
        H_b1: [1.92, 0.92, 0.91],
        H_b2: [1.92, 0.92, -0.91],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'N1', to: 'C_a', order: 1, style: 'dashed', opacity: 0.45 },
        { from: 'C_a', to: 'C_b', order: 2, style: 'dashed', opacity: 0.82 },
        { from: 'C_b', to: 'H_beta', order: 1, style: 'dashed', opacity: 0.45 },
        { from: 'O_ox', to: 'H_beta', order: 1, style: 'dashed', opacity: 0.68 },
      ],
      arrows: [
        { from: 'O_ox', to: 'H_beta', type: 'double', activeRange: [0.2, 0.72], curveHeight: 0.52 },
        { from: ['C_b', 'H_beta'], to: ['C_a', 'C_b'], type: 'double', activeRange: [0.22, 0.72], curveHeight: 0.52 },
        { from: ['C_a', 'N1'], to: 'N1', type: 'double', activeRange: [0.24, 0.72], curveHeight: 0.52 },
      ],
      orbitals: [
        { atomId: 'C_a', type: 'p', axis: [-0.9, 0.42, 0], invertPhase: false, scale: 0.95, opacity: 0.58 },
        { atomId: 'C_b', type: 'p', axis: [-0.9, 0.42, 0], invertPhase: false, scale: 0.95, opacity: 0.58 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['O_ox', 'H_beta'],
          label: 'O···Hβ 半键',
          labelOffset: [-0.25, 0.58, 0],
        },
        {
          type: 'distance',
          atomIds: ['N1', 'C_a'],
          label: 'Cα···N 断裂',
          labelOffset: [-0.15, -0.62, 0],
        },
      ],
    },
    {
      t: 0.76,
      stageName: '乙烯 π 键建立与 N,N-二甲基羟胺解离',
      description:
        '五元环裂解为两个电中性分子：右侧 Cα 与 Cβ 展平为 sp² 杂化形成 1.34 Å 乙烯双键；左侧正负电荷中和，生成中性 N,N-二甲基羟胺 (CH₃)₂N—OH。',
      energy: 34,
      positions: {
        N1: [-1.52, -0.22, 0],
        O_ox: [-1.12, 1.12, 0],
        H_beta: [-0.18, 1.18, 0],
        C_m1: [-2.34, -0.62, 1.15],
        ...methylH([-2.34, -0.62, 1.15], [-1.52, -0.22, 0], 'Hm1'),
        C_m2: [-2.34, -0.62, -1.15],
        ...methylH([-2.34, -0.62, -1.15], [-1.52, -0.22, 0], 'Hm2'),

        C_a: [1.85, -0.45, 0],
        H_a1: [1.85, -1.02, 0.92],
        H_a2: [1.85, -1.02, -0.92],
        C_b: [1.85, 0.89, 0],
        H_b1: [1.85, 1.46, 0.92],
        H_b2: [1.85, 1.46, -0.92],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'O_ox', to: 'H_beta', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_a', to: 'C_b', order: 2, style: 'solid', opacity: 1 },
      ],
      orbitals: [
        { atomId: 'C_a', type: 'pi', axis: [1, 0, 0], invertPhase: false, scale: 0.9, opacity: 0.52 },
        { atomId: 'C_b', type: 'pi', axis: [1, 0, 0], invertPhase: false, scale: 0.9, opacity: 0.52 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C_a', 'C_b'],
          label: '乙烯 C=C',
          labelOffset: [0.95, 0.0, 0],
        },
        {
          type: 'distance',
          atomIds: ['O_ox', 'H_beta'],
          label: '羟胺 O-H',
          labelOffset: [-0.15, 0.55, 0],
        },
      ],
    },
    {
      t: 1.0,
      stageName: '产物分离态：平面乙烯 (CH₂=CH₂) + N,N-二甲基羟胺',
      description:
        'Cope 热消去完成！右侧得到无异构化、无重排的纯净乙烯，左侧为水溶性的 N,N-二甲基羟胺（极易洗去提纯）。因条件温和、无需外加酸碱且 100% 顺式消除，Cope 消去在天然产物与敏感烯烃合成中价值极高！',
      energy: 12,
      positions: {
        // 左侧 N,N-二甲基羟胺 (CH3)2N-OH
        N1: [-1.78, -0.22, 0],
        O_ox: [-1.38, 1.12, 0],
        H_beta: [-0.43, 1.18, 0],
        C_m1: [-2.6, -0.62, 1.15],
        ...methylH([-2.6, -0.62, 1.15], [-1.78, -0.22, 0], 'Hm1'),
        C_m2: [-2.6, -0.62, -1.15],
        ...methylH([-2.6, -0.62, -1.15], [-1.78, -0.22, 0], 'Hm2'),

        // 右侧平面乙烯 CH2=CH2
        C_a: [2.35, -0.45, 0],
        H_a1: [2.35, -1.02, 0.93],
        H_a2: [2.35, -1.02, -0.93],
        C_b: [2.35, 0.89, 0],
        H_b1: [2.35, 1.46, 0.93],
        H_b2: [2.35, 1.46, -0.93],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'O_ox', to: 'H_beta', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_a', to: 'C_b', order: 2, style: 'solid', opacity: 1 },
      ],
      orbitals: [
        { atomId: 'N1', type: 'sp3', axis: [0.92, -0.35, 0], invertPhase: false, scale: 0.85, opacity: 0.48 },
        { atomId: 'C_a', type: 'pi', axis: [1, 0, 0], invertPhase: false, scale: 0.86, opacity: 0.48 },
        { atomId: 'C_b', type: 'pi', axis: [1, 0, 0], invertPhase: false, scale: 0.86, opacity: 0.48 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C_a', 'C_b'],
          label: '乙烯 C=C (1.34Å)',
          labelOffset: [1.05, 0.0, 0],
        },
        {
          type: 'distance',
          atomIds: ['N1', 'O_ox'],
          label: '羟胺 N-O (1.40Å)',
          labelOffset: [-1.15, 0.25, 0],
        },
      ],
    },
  ],
};
