import { AtomDef, ReactionData } from '../../types/reaction';

/**
 * 第17章 17.3节：Hofmann 重排反应（酰胺降解重排制备少一碳伯胺）
 * CH3CONH2 + Br2 + 4 OH⁻ --(Δ)--> CH3NH2 + CO3²⁻ + 2 Br⁻ + 2 H2O
 * 微观重排核心历程：CH3CONHBr + OH⁻ → CH3CON⁻Br + H2O → [协同 1,2-迁移脱 Br⁻] → CH3-N=C=O + Br⁻ + H2O → CH3NH2 + CO2 + Br⁻
 *
 * 严格几何与原子守恒（全程精确追踪 11 个原子）：
 * - 完整展现：N-溴代酰胺去质子化 → 甲基向缺电子氮原子 1,2-协同迁移同时脱去 Br⁻（构型保持）
 * - 生成 180° 直线型累积双键中间体「甲基异氰酸酯 (CH₃—N=C=O)」
 * - 异氰酸酯就地与水加成并脱羧，最终得到碳链缩短一碳的甲胺 (CH₃NH₂)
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

  const dA = 0.36;
  const rP = 1.01;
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
  { from: 'C_me', to: 'H_ma', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_me', to: 'H_mb', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_me', to: 'H_mc', order: 1 as const, style: 'solid' as const, opacity: 1 },
];

const ATOMS: AtomDef[] = [
  // N-溴代乙酰胺 CH3-C(=O)-NH-Br (9 原子)
  { id: 'C_me', element: 'C', label: '迁移CH₃' },
  { id: 'H_ma', element: 'H', radius: 0.22 },
  { id: 'H_mb', element: 'H', radius: 0.22 },
  { id: 'H_mc', element: 'H', radius: 0.22 },
  { id: 'C_co', element: 'C', label: '羰基C' },
  { id: 'O_co', element: 'O', label: '=O' },
  { id: 'N1', element: 'N', label: 'N' },
  { id: 'H_n', element: 'H', label: 'H(N)' },
  { id: 'Br1', element: 'Br', label: 'Br' },

  // 碱性氢氧根 OH⁻（第一步夺质子成 H2O，第四步水解异氰酸酯）(2 原子)
  { id: 'O_oh', element: 'O', label: 'OH⁻/H₂O' },
  { id: 'H_oh', element: 'H', radius: 0.22 },
];

export const ch17HofmannRearrangement: ReactionData = {
  id: 'ch17-hofmann-rearrangement',
  chapter: 17,
  textbookSection: '第17章 17.3节',
  title: 'Hofmann 重排反应（N-溴代乙酰胺协同迁移与异氰酸酯水解）',
  equation: 'CH₃CONH₂ + Br₂ + 4 OH⁻ --(Δ)--> CH₃NH₂ + CO₃²⁻ + 2 Br⁻ + 2 H₂O',
  equationNote: 'N-溴代乙酰胺负离子 ──▶ 1,2-协同迁移脱 Br⁻ ──▶ 甲基异氰酸酯 (CH₃N=C=O) ──▶ 甲胺',
  mechanismType: '重排反应',
  cameraDistance: 9.6,
  cameraTargetY: 0.15,
  atoms: ATOMS,
  keyframes: [
    {
      t: 0.0,
      stageName: '前体态：N-溴代乙酰胺在强碱 OH⁻ 下准备脱质子',
      description:
        '乙酰胺先与 Br₂/OH⁻ 发生 N-溴代生成 N-溴代乙酰胺（CH₃CONHBr）。受吸电子羰基与电负性溴原子的双重诱导作用，氮原子上的 H(N) 呈现显著酸性，下方强碱 OH⁻ 靠近准备夺取该质子。',
      energy: 26,
      positions: {
        C_co: [-0.45, 0.25, 0],
        O_co: [-0.62, 1.47, 0],
        C_me: [-1.68, -0.64, 0],
        ...methylH([-1.68, -0.64, 0], [-0.45, 0.25, 0], 'H_m'),
        N1: [0.82, -0.32, 0],
        H_n: [0.92, -1.33, 0],
        Br1: [2.25, 0.72, 0],

        O_oh: [1.05, -2.95, 0],
        H_oh: [1.98, -3.18, 0],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C_co', to: 'O_co', order: 2, style: 'solid', opacity: 1 },
        { from: 'C_co', to: 'C_me', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_co', to: 'N1', order: 1, style: 'solid', opacity: 1 },
        { from: 'N1', to: 'H_n', order: 1, style: 'solid', opacity: 1 },
        { from: 'N1', to: 'Br1', order: 1, style: 'solid', opacity: 1 },
        { from: 'O_oh', to: 'H_oh', order: 1, style: 'solid', opacity: 1 },
      ],
      arrows: [
        { from: 'O_oh', to: 'H_n', type: 'double', activeRange: [0.03, 0.22] },
        { from: ['N1', 'H_n'], to: 'N1', type: 'double', activeRange: [0.05, 0.22] },
      ],
      orbitals: [
        { atomId: 'O_oh', type: 'sp3', axis: [-0.1, 0.99, 0], invertPhase: false, scale: 0.88, opacity: 0.55 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C_co', 'C_me'],
          label: 'C-CH₃ 键长',
          labelOffset: [-0.85, -0.55, 0],
        },
        {
          type: 'distance',
          atomIds: ['N1', 'Br1'],
          label: 'N-Br 键长',
          labelOffset: [0.45, 0.65, 0],
        },
      ],
    },
    {
      t: 0.24,
      stageName: 'N-溴代酰胺负离子生成（重排活性前体）',
      description:
        'OH⁻ 夺走质子形成水分子 H₂O，同时生成富电子的 N-溴代乙酰胺负离子（CH₃CON⁻Br）。氮原子携带高能孤对电子，而邻位连接着良好的离去基团 Br，为接下来的分子内重排创造了绝佳条件。',
      energy: 44,
      positions: {
        C_co: [-0.45, 0.28, 0],
        O_co: [-0.72, 1.48, 0],
        C_me: [-1.58, -0.68, 0],
        ...methylH([-1.58, -0.68, 0], [-0.45, 0.28, 0], 'H_m'),
        N1: [0.82, -0.22, 0],
        Br1: [2.28, 0.78, 0],

        // 生成的水分子暂驻左下方候场
        O_oh: [-0.35, -2.55, 0.55],
        H_n: [0.22, -1.88, 0.22],
        H_oh: [0.22, -3.32, 0.68],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C_co', to: 'O_co', order: 2, style: 'solid', opacity: 1 },
        { from: 'C_co', to: 'C_me', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_co', to: 'N1', order: 1, style: 'solid', opacity: 1 },
        { from: 'N1', to: 'Br1', order: 1, style: 'solid', opacity: 1 },
        { from: 'O_oh', to: 'H_n', order: 1, style: 'solid', opacity: 1 },
        { from: 'O_oh', to: 'H_oh', order: 1, style: 'solid', opacity: 1 },
      ],
      arrows: [
        { from: ['C_co', 'C_me'], to: 'N1', type: 'double', activeRange: [0.28, 0.68], curveHeight: 0.72 },
        { from: 'N1', to: ['C_co', 'N1'], type: 'double', activeRange: [0.28, 0.68] },
        { from: ['N1', 'Br1'], to: 'Br1', type: 'double', activeRange: [0.3, 0.68] },
      ],
      orbitals: [
        { atomId: 'N1', type: 'sp2', axis: [0.15, -0.98, 0], invertPhase: false, scale: 0.96, opacity: 0.65 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C_me', 'N1'],
          label: 'CH₃···N 距离',
          labelOffset: [-0.25, -0.68, 0],
        },
        {
          type: 'distance',
          atomIds: ['N1', 'Br1'],
          label: 'N-Br 待断裂',
          labelOffset: [0.55, 0.65, 0],
        },
      ],
    },
    {
      t: 0.5,
      stageName: '决速重排过渡态 TS‡：甲基 1,2-协同迁移同时脱去 Br⁻',
      description:
        '反应决速步！实验证实甲基带着成键电子对从羰基碳向氮原子发生分子内 1,2-亲核重排与 N—Br 键断裂是「一步协同」完成的（避免经过高能游离酰基乃春）！若迁移基团为手性碳，迁移前后手性构型 100% 保持不变！',
      energy: 84,
      positions: {
        C_co: [-0.52, 0.48, 0],
        O_co: [-1.42, 1.28, 0],
        // 甲基经过三元桥式过渡态平移滑向 N1，伞面方向始终朝外保持构型不翻转
        C_me: [-0.08, -0.88, 0],
        ...methylH([-0.08, -0.88, 0], [-0.2, 0.25, 0], 'H_m'),
        N1: [0.72, 0.02, 0],
        Br1: [2.78, 0.92, 0],

        O_oh: [-1.85, -2.15, 0.65],
        H_n: [-1.25, -1.52, 0.28],
        H_oh: [-1.32, -2.92, 0.85],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C_co', to: 'O_co', order: 2, style: 'solid', opacity: 1 },
        { from: 'C_co', to: 'N1', order: 2, style: 'dashed', opacity: 0.85 },
        { from: 'C_co', to: 'C_me', order: 1, style: 'dashed', opacity: 0.52 },
        { from: 'N1', to: 'C_me', order: 1, style: 'dashed', opacity: 0.58 },
        { from: 'N1', to: 'Br1', order: 1, style: 'dashed', opacity: 0.42 },
        { from: 'O_oh', to: 'H_n', order: 1, style: 'solid', opacity: 1 },
        { from: 'O_oh', to: 'H_oh', order: 1, style: 'solid', opacity: 1 },
      ],
      arrows: [
        { from: ['C_co', 'C_me'], to: 'N1', type: 'double', activeRange: [0.28, 0.68], curveHeight: 0.72 },
        { from: 'N1', to: ['C_co', 'N1'], type: 'double', activeRange: [0.28, 0.68] },
        { from: ['N1', 'Br1'], to: 'Br1', type: 'double', activeRange: [0.3, 0.68] },
      ],
      orbitals: [
        { atomId: 'C_me', type: 'sp3', axis: [0.25, 0.96, 0], invertPhase: false, scale: 0.95, opacity: 0.62 },
        { atomId: 'N1', type: 'p', axis: [-0.45, -0.89, 0], invertPhase: false, scale: 0.95, opacity: 0.62 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C_co', 'C_me'],
          label: 'C···CH₃ 断键',
          labelOffset: [-0.95, -0.25, 0],
        },
        {
          type: 'distance',
          atomIds: ['N1', 'C_me'],
          label: 'N···CH₃ 成键',
          labelOffset: [0.85, -0.55, 0],
        },
      ],
    },
    {
      t: 0.75,
      stageName: '关键可分离中间体：直线型甲基异氰酸酯 (CH₃—N=C=O)',
      description:
        '迁移与脱溴完成，生成可检测到的关键中间体——甲基异氰酸酯（CH₃—N=C=O）！中心碳采取 sp 杂化，N=C=O 累积双键呈严格的 180° 直线构型！在无水醇中反应可停留在氨基甲酸酯，而在水溶液中 H₂O 立即亲核进攻异氰酸酯碳引发水解脱羧。',
      energy: 36,
      positions: {
        // 严格 180° 直线型 O=C=N 骨架：O_co [-1.92, 1.05, 0] == C_co [-0.85, 0.58, 0] == N1 [0.24, 0.10, 0]
        O_co: [-1.92, 1.05, 0],
        C_co: [-0.85, 0.58, 0],
        N1: [0.24, 0.1, 0],
        C_me: [1.38, -0.78, 0],
        ...methylH([1.38, -0.78, 0], [0.24, 0.1, 0], 'H_m'),

        Br1: [3.45, 1.25, 0],

        // 水分子靠近异氰酸酯中心 sp 碳 C_co 准备亲核水解
        O_oh: [-1.42, -1.35, 0.25],
        H_n: [-0.62, -1.78, 0.15],
        H_oh: [-2.12, -1.98, 0.35],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'C_co', to: 'O_co', order: 2, style: 'solid', opacity: 1 },
        { from: 'C_co', to: 'N1', order: 2, style: 'solid', opacity: 1 },
        { from: 'N1', to: 'C_me', order: 1, style: 'solid', opacity: 1 },
        { from: 'O_oh', to: 'H_n', order: 1, style: 'solid', opacity: 1 },
        { from: 'O_oh', to: 'H_oh', order: 1, style: 'solid', opacity: 1 },
      ],
      arrows: [
        { from: 'O_oh', to: 'C_co', type: 'double', activeRange: [0.76, 0.95] },
        { from: ['C_co', 'N1'], to: 'N1', type: 'double', activeRange: [0.78, 0.95], curveHeight: 0.6 },
      ],
      orbitals: [
        { atomId: 'C_co', type: 'p', axis: [0.4, -0.91, 0], invertPhase: false, scale: 0.95, opacity: 0.58 },
      ],
      measurements: [
        {
          type: 'angle',
          atomIds: ['O_co', 'C_co', 'N1'],
          label: '异氰酸酯 ∠O=C=N',
          labelOffset: [0.25, 0.72, 0],
        },
        {
          type: 'distance',
          atomIds: ['N1', 'C_me'],
          label: '新 N-CH₃ 键',
          labelOffset: [0.95, 0.35, 0],
        },
      ],
    },
    {
      t: 1.0,
      stageName: '水解脱羧产物：甲胺 (CH₃NH₂) + CO₂ (→CO₃²⁻) + Br⁻',
      description:
        '异氰酸酯加水生成不稳定的甲氨基甲酸（CH₃NHCOOH），随即自发脱去原酰胺羰基碳（以 CO₂ / 碱液中 CO₃²⁻ 形式脱离），最终高产率得到比原乙酰胺少一个碳原子的纯伯胺——甲胺（CH₃NH₂）！',
      energy: 10,
      positions: {
        // 右下方生成少一碳的伯胺：甲胺 CH3NH2 (三角锥 N1)
        N1: [0.68, -0.35, 0],
        C_me: [1.92, -1.14, 0],
        ...methylH([1.92, -1.14, 0], [0.68, -0.35, 0], 'H_m'),
        H_n: [0.65, 0.25, 0.82],
        H_oh: [0.65, 0.25, -0.82],

        // 左上方脱离的原羰基碳：直线型 CO2 (在过量 OH⁻ 溶液中转化为 CO3²⁻)
        C_co: [-1.95, 0.65, 0],
        O_co: [-2.45, 1.7, 0],
        O_oh: [-1.45, -0.4, 0],

        // 右上方游离 Br⁻
        Br1: [3.55, 1.35, 0],
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'N1', to: 'C_me', order: 1, style: 'solid', opacity: 1 },
        { from: 'N1', to: 'H_n', order: 1, style: 'solid', opacity: 1 },
        { from: 'N1', to: 'H_oh', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_co', to: 'O_co', order: 2, style: 'solid', opacity: 1 },
        { from: 'C_co', to: 'O_oh', order: 2, style: 'solid', opacity: 1 },
      ],
      orbitals: [
        { atomId: 'N1', type: 'sp3', axis: [-0.85, -0.52, 0], invertPhase: false, scale: 0.88, opacity: 0.52 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['N1', 'C_me'],
          label: '甲胺 C-N (1.47Å)',
          labelOffset: [0.15, -0.78, 0],
        },
        {
          type: 'angle',
          atomIds: ['O_co', 'C_co', 'O_oh'],
          label: '脱去 CO₂ 键角',
          labelOffset: [-0.85, 0.1, 0],
        },
      ],
    },
  ],
};
