import { AtomDef, ReactionData } from '../../types/reaction';

/**
 * 第17章 17.4节：Hofmann 季铵碱热消去反应（反式共平面 E2 与 Hofmann 区域选择性规则）
 * CH3CH2CH(CH3)N⁺(CH3)3 OH⁻ --(100~200℃, Δ)--> CH3CH2CH=CH2 (95%) + (CH3)3N + H2O
 *
 * 严格立体化学与原子守恒（全程精确追踪 28 个原子）：
 * - 展现庞大离去基团 -N⁺(CH₃)₃ 的空间位阻效应与强吸电子诱导效应
 * - OH⁻ 选择性进攻空间无阻且酸性更强的末端 C1 β-氢，而非拥挤的内部 C3 β-氢
 * - 严格保持 180.0° 二面角反式共平面 (anti-periplanar) E2 协同消除，生成少取代烯烃 1-丁烯
 */

type Vec3 = [number, number, number];

function methylH(mPos: Vec3, parentPos: Vec3, prefix: string, rScale = 0.96): Record<string, Vec3> {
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

  const dA = 0.34;
  const pt = (a: number): Vec3 => [
    mPos[0] + ux * dA + (e1x * Math.cos(a) + e2x * Math.sin(a)) * rScale,
    mPos[1] + uy * dA + (e1y * Math.cos(a) + e2y * Math.sin(a)) * rScale,
    mPos[2] + uz * dA + (e1z * Math.cos(a) + e2z * Math.sin(a)) * rScale,
  ];

  return {
    [`${prefix}a`]: pt(0),
    [`${prefix}b`]: pt((2 * Math.PI) / 3),
    [`${prefix}c`]: pt((4 * Math.PI) / 3),
  };
}

// 生成庞大的三甲基铵伞状基团 -N⁺(CH3)3 的三维坐标
function trimethylAmmoniumCluster(nPos: Vec3): Record<string, Vec3> {
  const cN1: Vec3 = [nPos[0] - 1.18, nPos[1] + 0.62, nPos[2] + 0.65];
  const cN2: Vec3 = [nPos[0] + 1.22, nPos[1] + 0.62, nPos[2] + 0.58];
  const cN3: Vec3 = [nPos[0] + 0.02, nPos[1] + 0.68, nPos[2] - 1.32];
  return {
    N1: nPos,
    C_n1: cN1,
    ...methylH(cN1, nPos, 'Hn1', 0.9),
    C_n2: cN2,
    ...methylH(cN2, nPos, 'Hn2', 0.9),
    C_n3: cN3,
    ...methylH(cN3, nPos, 'Hn3', 0.9),
  };
}

const STATIC_BONDS = [
  // 丁基主链不变键
  { from: 'C1', to: 'H1a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C1', to: 'H1b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C2', to: 'H2', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C2', to: 'C3', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C3', to: 'H3a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C3', to: 'H3b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C3', to: 'C4', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C4', to: 'H4a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C4', to: 'H4b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C4', to: 'H4c', order: 1 as const, style: 'solid' as const, opacity: 1 },

  // 三甲胺基团内部不变单键
  { from: 'N1', to: 'C_n1', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_n1', to: 'Hn1a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_n1', to: 'Hn1b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_n1', to: 'Hn1c', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'N1', to: 'C_n2', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_n2', to: 'Hn2a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_n2', to: 'Hn2b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_n2', to: 'Hn2c', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'N1', to: 'C_n3', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_n3', to: 'Hn3a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_n3', to: 'Hn3b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_n3', to: 'Hn3c', order: 1 as const, style: 'solid' as const, opacity: 1 },

  // 氢氧根内部单键
  { from: 'O_oh', to: 'H_oh', order: 1 as const, style: 'solid' as const, opacity: 1 },
];

const ATOMS: AtomDef[] = [
  // 仲丁基骨架
  { id: 'C1', element: 'C', label: 'C1(端β)' },
  { id: 'H_beta', element: 'H', label: '末端β-H' },
  { id: 'H1a', element: 'H', radius: 0.21 },
  { id: 'H1b', element: 'H', radius: 0.21 },
  { id: 'C2', element: 'C', label: 'C2(α)' },
  { id: 'H2', element: 'H', radius: 0.21 },
  { id: 'C3', element: 'C', label: 'C3(内β)' },
  { id: 'H3a', element: 'H', radius: 0.21 },
  { id: 'H3b', element: 'H', radius: 0.21 },
  { id: 'C4', element: 'C' },
  { id: 'H4a', element: 'H', radius: 0.2 },
  { id: 'H4b', element: 'H', radius: 0.2 },
  { id: 'H4c', element: 'H', radius: 0.2 },

  // 庞大离去基团 -N⁺(CH3)3
  { id: 'N1', element: 'N', label: '-N⁺Me₃' },
  { id: 'C_n1', element: 'C' },
  { id: 'Hn1a', element: 'H', radius: 0.18 },
  { id: 'Hn1b', element: 'H', radius: 0.18 },
  { id: 'Hn1c', element: 'H', radius: 0.18 },
  { id: 'C_n2', element: 'C' },
  { id: 'Hn2a', element: 'H', radius: 0.18 },
  { id: 'Hn2b', element: 'H', radius: 0.18 },
  { id: 'Hn2c', element: 'H', radius: 0.18 },
  { id: 'C_n3', element: 'C' },
  { id: 'Hn3a', element: 'H', radius: 0.18 },
  { id: 'Hn3b', element: 'H', radius: 0.18 },
  { id: 'Hn3c', element: 'H', radius: 0.18 },

  // 进攻碱 OH⁻
  { id: 'O_oh', element: 'O', label: 'OH⁻' },
  { id: 'H_oh', element: 'H', radius: 0.21 },
];

export const ch17HofmannElimination: ReactionData = {
  id: 'ch17-hofmann-elimination',
  chapter: 17,
  textbookSection: '第17章 17.4节',
  title: 'Hofmann 季铵碱热消去（反式共平面 E2 与位阻规则）',
  equation: 'CH₃CH₂CH(CH₃)N⁺(CH₃)₃ OH⁻ --(Δ)--> CH₃CH₂CH=CH₂ (95%) + (CH₃)₃N + H₂O',
  equationNote: '仲丁基三甲基氢氧化铵 ──▶ 180° 反式共平面 E2 过渡态 ──▶ 1-丁烯（少取代烯烃主产物）',
  mechanismType: '亲核取代与消除',
  cameraDistance: 10.6,
  cameraTargetY: 0.2,
  atoms: ATOMS,
  keyframes: [
    {
      t: 0.0,
      stageName: '反应物态：180° 反式共平面构象与 -N⁺(CH₃)₃ 巨大空间位阻',
      description:
        '观察 C2 正上方庞大如伞盖的三甲基铵基 -N⁺(CH₃)₃：若要夺取后方内部仲碳 C3 上的 β-H，丁基链必须转入与 -N⁺(CH₃)₃ 严重排斥的邻位交叉构象；而末端甲基 C1 暴露在外，Hβ—C1—C2—N⁺ 轻松排成无位阻的 180.0° 反式共平面（anti-periplanar）构象！',
      energy: 26,
      positions: {
        // H_beta [-0.75, -1.09, 0] — C1 [-0.75, 0, 0] — C2 [0.75, 0, 0] — N1 [0.75, 1.54, 0] 严格共处 Z = 0 平面，反式二面角精确 180.0°
        C1: [-0.75, 0, 0],
        H_beta: [-0.75, -1.09, 0],
        H1a: [-1.18, 0.46, 0.89],
        H1b: [-1.18, 0.46, -0.89],

        C2: [0.75, 0, 0],
        H2: [1.14, -0.46, 0.91],
        C3: [1.34, -0.62, -1.26],
        H3a: [0.98, -1.65, -1.32],
        H3b: [0.95, -0.08, -2.13],
        C4: [2.86, -0.58, -1.3],
        ...methylH([2.86, -0.58, -1.3], [1.34, -0.62, -1.26], 'H4'),

        ...trimethylAmmoniumCluster([0.75, 1.54, 0]),

        O_oh: [-0.85, -2.88, 0],
        H_oh: [-1.78, -3.12, 0],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C1', to: 'C2', order: 1, style: 'solid', opacity: 1 },
        { from: 'C1', to: 'H_beta', order: 1, style: 'solid', opacity: 1 },
        { from: 'C2', to: 'N1', order: 1, style: 'solid', opacity: 1 },
      ],
      orbitals: [
        { atomId: 'O_oh', type: 'sp3', axis: [0.05, 0.99, 0], invertPhase: false, scale: 0.9, opacity: 0.56 },
      ],
      measurements: [
        {
          type: 'dihedral',
          atomIds: ['H_beta', 'C1', 'C2', 'N1'],
          label: '反式二面角 θ',
          labelOffset: [0, 0.48, 0.5],
        },
        {
          type: 'distance',
          atomIds: ['O_oh', 'H_beta'],
          label: 'OH⁻···β-H',
          labelOffset: [-1.05, -0.2, 0],
        },
      ],
    },
    {
      t: 0.25,
      stageName: '强碱逼近末端 β-H（诱导类碳负离子电子效应）',
      description:
        '除空间位阻因素外，-N⁺(CH₃)₃ 是强吸电子诱导基团但离去倾向弱于卤素，使过渡态带有显著「类碳负离子（E1cb-like）」特征：末端伯碳 C1 无给电子烷基削弱负电荷稳定性，故末端 β-H 酸性最强、最易被 OH⁻ 进攻！',
      energy: 52,
      positions: {
        C1: [-0.75, 0, 0],
        H_beta: [-0.75, -1.16, 0],
        H1a: [-1.22, 0.4, 0.9],
        H1b: [-1.22, 0.4, -0.9],

        C2: [0.75, 0, 0],
        H2: [1.16, -0.44, 0.92],
        C3: [1.36, -0.6, -1.26],
        H3a: [1.0, -1.63, -1.32],
        H3b: [0.97, -0.06, -2.13],
        C4: [2.88, -0.56, -1.3],
        ...methylH([2.88, -0.56, -1.3], [1.36, -0.6, -1.26], 'H4'),

        ...trimethylAmmoniumCluster([0.75, 1.58, 0]),

        O_oh: [-0.8, -2.46, 0],
        H_oh: [-1.74, -2.72, 0],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C1', to: 'C2', order: 1, style: 'solid', opacity: 1 },
        { from: 'C1', to: 'H_beta', order: 1, style: 'solid', opacity: 1 },
        { from: 'C2', to: 'N1', order: 1, style: 'solid', opacity: 1 },
        { from: 'O_oh', to: 'H_beta', order: 1, style: 'dashed', opacity: 0.28 },
      ],
      arrows: [
        { from: 'O_oh', to: 'H_beta', type: 'double', activeRange: [0.2, 0.72] },
        { from: ['C1', 'H_beta'], to: ['C1', 'C2'], type: 'double', activeRange: [0.22, 0.72], curveHeight: 0.6 },
        { from: ['C2', 'N1'], to: 'N1', type: 'double', activeRange: [0.24, 0.72] },
      ],
      orbitals: [
        { atomId: 'C1', type: 'p', axis: [0, -1, 0], invertPhase: false, scale: 0.88, opacity: 0.52 },
        { atomId: 'C2', type: 'p', axis: [0, 1, 0], invertPhase: true, scale: 0.85, opacity: 0.48 },
      ],
      measurements: [
        {
          type: 'dihedral',
          atomIds: ['H_beta', 'C1', 'C2', 'N1'],
          label: '反式二面角 θ',
          labelOffset: [0, 0.48, 0.5],
        },
        {
          type: 'distance',
          atomIds: ['O_oh', 'H_beta'],
          label: 'HO⁻···H 靠近',
          labelOffset: [-1.05, -0.2, 0],
        },
      ],
    },
    {
      t: 0.52,
      stageName: '反式共平面 E2 协同过渡态 TS‡（二面角 180.0° 平行重叠）',
      description:
        '决速过渡态：OH⁻ 夺取下方末端 Hβ、C1—Hβ 键电子填入 C2—N⁺ 反键轨道形成 π 键、上方 C2—N⁺ 键断裂推离中性三甲胺，三个过程在同一反式共平面（θ = 180.0°）内平行重叠协同完成！',
      energy: 82,
      positions: {
        C1: [-0.72, 0, 0],
        H_beta: [-0.74, -1.46, 0],
        H1a: [-1.28, 0.22, 0.91],
        H1b: [-1.28, 0.22, -0.91],

        C2: [0.7, 0, 0],
        H2: [1.22, -0.22, 0.93],
        C3: [1.42, -0.35, -1.24],
        H3a: [1.08, -1.38, -1.38],
        H3b: [1.05, 0.22, -2.09],
        C4: [2.94, -0.32, -1.26],
        ...methylH([2.94, -0.32, -1.26], [1.42, -0.35, -1.24], 'H4'),

        ...trimethylAmmoniumCluster([0.72, 2.08, 0]),

        O_oh: [-0.78, -2.62, 0],
        H_oh: [-1.72, -2.88, 0],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C1', to: 'C2', order: 2, style: 'dashed', opacity: 0.82 },
        { from: 'C1', to: 'H_beta', order: 1, style: 'dashed', opacity: 0.45 },
        { from: 'O_oh', to: 'H_beta', order: 1, style: 'dashed', opacity: 0.68 },
        { from: 'C2', to: 'N1', order: 1, style: 'dashed', opacity: 0.45 },
      ],
      arrows: [
        { from: 'O_oh', to: 'H_beta', type: 'double', activeRange: [0.2, 0.72] },
        { from: ['C1', 'H_beta'], to: ['C1', 'C2'], type: 'double', activeRange: [0.22, 0.72], curveHeight: 0.6 },
        { from: ['C2', 'N1'], to: 'N1', type: 'double', activeRange: [0.24, 0.72] },
      ],
      orbitals: [
        { atomId: 'C1', type: 'p', axis: [0, 1, 0], invertPhase: false, scale: 1.02, opacity: 0.65 },
        { atomId: 'C2', type: 'p', axis: [0, 1, 0], invertPhase: false, scale: 1.02, opacity: 0.65 },
      ],
      measurements: [
        {
          type: 'dihedral',
          atomIds: ['H_beta', 'C1', 'C2', 'N1'],
          label: 'TS 反式二面角',
          labelOffset: [0, 0.48, 0.55],
        },
        {
          type: 'distance',
          atomIds: ['C2', 'N1'],
          label: 'C2···NMe₃ 断裂',
          labelOffset: [1.15, 0.25, 0],
        },
      ],
    },
    {
      t: 0.78,
      stageName: '端烯 C1=C2 双键成型与三甲胺解离',
      description:
        'C1 与 C2 完成 sp³ → sp² 平面化，形成 1.34 Å 的末端碳碳双键；庞大的中性三甲胺 (CH₃)₃N 向上脱离释放空间张力，下方结合生成水分子 H₂O。',
      energy: 34,
      positions: {
        C1: [-0.68, -0.15, 0],
        H1a: [-1.26, -0.15, 0.92],
        H1b: [-1.26, -0.15, -0.92],

        C2: [0.66, -0.15, 0],
        H2: [1.22, -0.15, 0.93],
        C3: [1.42, -0.15, -1.28],
        H3a: [1.08, -1.04, -1.82],
        H3b: [1.12, 0.72, -1.87],
        C4: [2.94, -0.15, -1.12],
        ...methylH([2.94, -0.15, -1.12], [1.42, -0.15, -1.28], 'H4'),

        ...trimethylAmmoniumCluster([0.85, 2.75, 0]),

        O_oh: [-0.82, -2.55, 0],
        H_beta: [-0.76, -1.59, 0],
        H_oh: [-1.75, -2.8, 0],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C1', to: 'C2', order: 2, style: 'solid', opacity: 1 },
        { from: 'O_oh', to: 'H_beta', order: 1, style: 'solid', opacity: 1 },
      ],
      orbitals: [
        { atomId: 'C1', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.9, opacity: 0.52 },
        { atomId: 'C2', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.9, opacity: 0.52 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C1', 'C2'],
          label: '1-丁烯 C=C',
          labelOffset: [-0.15, 0.55, 0],
        },
      ],
    },
    {
      t: 1.0,
      stageName: 'Hofmann 产物：1-丁烯 (95%) + 三甲胺 (CH₃)₃N + H₂O',
      description:
        '消去完成！高达 95% 的主产物为双键碳上取代基最少的端烯烃——1-丁烯（Hofmann 规则，与卤代烷主产 2-丁烯的 Zaitsev 规则形成鲜明对比）。历史著名的「Hofmann 彻底甲基化降解法」正是利用该反应测定生物碱碳氮环结构！',
      energy: 12,
      positions: {
        // 中央水平 X-Z 平面的 1-丁烯 CH2=CH-CH2-CH3
        C1: [-0.7, -0.25, 0],
        H1a: [-1.28, -0.25, 0.93],
        H1b: [-1.28, -0.25, -0.93],

        C2: [0.64, -0.25, 0],
        H2: [1.2, -0.25, 0.94],
        C3: [1.42, -0.25, -1.28],
        H3a: [1.08, -1.14, -1.82],
        H3b: [1.12, 0.62, -1.87],
        C4: [2.94, -0.25, -1.12],
        ...methylH([2.94, -0.25, -1.12], [1.42, -0.25, -1.28], 'H4'),

        // 上方分离的三甲胺 (CH3)3N
        ...trimethylAmmoniumCluster([0.95, 3.05, 0]),

        // 下方分离的 H2O
        O_oh: [-0.95, -2.75, 0],
        H_beta: [-0.42, -1.96, 0],
        H_oh: [-1.86, -2.44, 0],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C1', to: 'C2', order: 2, style: 'solid', opacity: 1 },
        { from: 'O_oh', to: 'H_beta', order: 1, style: 'solid', opacity: 1 },
      ],
      orbitals: [
        { atomId: 'C1', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.86, opacity: 0.48 },
        { atomId: 'C2', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.86, opacity: 0.48 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C1', 'C2'],
          label: '端双键 C1=C2 (1.34Å)',
          labelOffset: [-0.15, 0.58, 0],
        },
        {
          type: 'angle',
          atomIds: ['H1a', 'C1', 'H1b'],
          label: 'sp² ∠H-C1-H',
          labelOffset: [-1.15, 0.35, 0],
        },
      ],
    },
  ],
};
