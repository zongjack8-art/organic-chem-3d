import { AtomDef, Keyframe, ReactionData } from '../../types/reaction';

/**
 * 第18章 18.1节：共轭多烯电环化反应 — (2E,4E)-2,4-己二烯加热顺旋闭环（Woodward–Hoffmann 规则）
 * (2E,4E)-CH3CH=CH-CH=CHCH3 --(Δ, 顺旋 conrotatory)--> trans-3,4-二甲基环丁烯
 *
 * 严格量子化学前线轨道对称性与参数化三维顺旋几何（全程精确守恒 16 个原子）：
 * - 4π 电子体系基态最高占有分子轨道为 ψ₂ (HOMO)，含 1 个垂直节面，两端 C2 与 C5 的 2p 轨道相位反对称
 * - 加热条件下两端碳必须按同一方向顺时针旋转 90°（顺旋 conrotatory），才能使两团天青蓝 ψ(+) 正相位波瓣面对面同相重叠成新 σ 键
 * - 左外侧甲基向上 (+Y) 翘起，右外侧甲基向下 (-Y) 折下，100% 立体专一生成反-3,4-二甲基环丁烯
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
  const rP = 0.99;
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

// 根据闭环归一化进度 s ∈ [0, 1] 精确生成同向顺旋 (0° → 90°) 的三维骨架与取代基坐标
function buildConrotatoryPositions(s: number): Record<string, Vec3> {
  const phi = (s * Math.PI) / 2; // 顺旋旋转角 0° -> 90°
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);

  // C3—C4 从单键 1.48Å 收缩为环丁烯双键 1.34Å；C2···C5 从 2.58Å 收拢为环丁烯新单键 1.56Å
  const c3x = -0.74 + 0.07 * s;
  const c4x = 0.74 - 0.07 * s;
  const backZ = -0.82;

  const c2x = -1.29 + 0.51 * s;
  const c5x = 1.29 - 0.51 * s;
  const frontZ = 0.52;

  const C3: Vec3 = [c3x, 0, backZ];
  const C4: Vec3 = [c4x, 0, backZ];
  const C2: Vec3 = [c2x, 0, frontZ];
  const C5: Vec3 = [c5x, 0, frontZ];

  // 后方烯碳氢 H3, H4 保持在环平面内向外侧伸展
  const H3: Vec3 = [c3x - 0.78, 0, backZ - 0.76];
  const H4: Vec3 = [c4x + 0.78, 0, backZ - 0.76];

  // 左端 C2 上的外侧甲基 C1 与内侧氢 H2：顺时针旋转 phi (左 -X 转向上 +Y，右内 +X 转向下方 -Y)
  const outZ = frontZ + 0.58;
  const C1: Vec3 = [
    c2x - 1.36 * cosP - 0.22 * sinP,
    1.34 * sinP,
    outZ,
  ];
  const H2: Vec3 = [
    c2x + 0.78 * cosP - 0.25 * sinP,
    -0.96 * sinP,
    frontZ + 0.62,
  ];

  // 右端 C5 上的外侧甲基 C6 与内侧氢 H5：同向顺时针旋转 phi (右 +X 转向下方 -Y，左内 -X 转向上 +Y)
  const C6: Vec3 = [
    c5x + 1.36 * cosP + 0.22 * sinP,
    -1.34 * sinP,
    outZ,
  ];
  const H5: Vec3 = [
    c5x - 0.78 * cosP + 0.25 * sinP,
    0.96 * sinP,
    frontZ + 0.62,
  ];

  return {
    C2,
    C3,
    C4,
    C5,
    H2,
    H3,
    H4,
    H5,
    C1,
    ...methylH(C1, C2, 'H1'),
    C6,
    ...methylH(C6, C5, 'H6'),
  };
}

const STATIC_BONDS = [
  { from: 'C2', to: 'C1', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C1', to: 'H1a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C1', to: 'H1b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C1', to: 'H1c', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C2', to: 'H2', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C3', to: 'H3', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C4', to: 'H4', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C5', to: 'H5', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C5', to: 'C6', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C6', to: 'H6a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C6', to: 'H6b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C6', to: 'H6c', order: 1 as const, style: 'solid' as const, opacity: 1 },
];

const ATOMS: AtomDef[] = [
  { id: 'C1', element: 'C', label: 'CH₃(左)' },
  { id: 'H1a', element: 'H', radius: 0.2 },
  { id: 'H1b', element: 'H', radius: 0.2 },
  { id: 'H1c', element: 'H', radius: 0.2 },
  { id: 'C2', element: 'C', label: 'C2' },
  { id: 'H2', element: 'H', radius: 0.22 },
  { id: 'C3', element: 'C', label: 'C3' },
  { id: 'H3', element: 'H', radius: 0.22 },
  { id: 'C4', element: 'C', label: 'C4' },
  { id: 'H4', element: 'H', radius: 0.22 },
  { id: 'C5', element: 'C', label: 'C5' },
  { id: 'H5', element: 'H', radius: 0.22 },
  { id: 'C6', element: 'C', label: 'CH₃(右)' },
  { id: 'H6a', element: 'H', radius: 0.2 },
  { id: 'H6b', element: 'H', radius: 0.2 },
  { id: 'H6c', element: 'H', radius: 0.2 },
];

function buildKeyframes(): Keyframe[] {
  const arrows: Keyframe['arrows'] = [
    { from: ['C2', 'C3'], to: ['C3', 'C4'], type: 'double', activeRange: [0.06, 0.86], curveHeight: 0.55 },
    { from: ['C4', 'C5'], to: ['C2', 'C5'], type: 'double', activeRange: [0.06, 0.86], curveHeight: 0.55 },
  ];

  return [
    {
      t: 0.0,
      stageName: '反应物态：s-cis (2E,4E)-2,4-己二烯与 4π 基态 HOMO (ψ₂)',
      description:
        '请开启上方「显示轨道相位」观察：4π 共轭二烯在加热（基态）条件下由最高占有轨道 HOMO (ψ₂) 控制立体选择性！ψ₂ 在 C3—C4 中间有一个节面：左侧 C2 上瓣为蓝(+)、下瓣为红(−)，右侧 C5 则相反（上红 −、下蓝 +）！两个端甲基均处于双键外侧 (2E,4E)。',
      energy: 24,
      positions: buildConrotatoryPositions(0.0),
      bonds: [
        ...STATIC_BONDS,
        { from: 'C2', to: 'C3', order: 2, style: 'solid', opacity: 1 },
        { from: 'C3', to: 'C4', order: 1, style: 'solid', opacity: 1 },
        { from: 'C4', to: 'C5', order: 2, style: 'solid', opacity: 1 },
        { from: 'C2', to: 'C5', order: 1, style: 'dashed', opacity: 0 },
      ],
      arrows,
      orbitals: [
        { atomId: 'C2', type: 'p', axis: [0, 1, 0], invertPhase: false, scale: 1.05, opacity: 0.72 },
        { atomId: 'C3', type: 'p', axis: [0, 1, 0], invertPhase: false, scale: 0.82, opacity: 0.5 },
        { atomId: 'C4', type: 'p', axis: [0, 1, 0], invertPhase: true, scale: 0.82, opacity: 0.5 },
        { atomId: 'C5', type: 'p', axis: [0, 1, 0], invertPhase: true, scale: 1.05, opacity: 0.72 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C2', 'C5'],
          label: '端碳 C2···C5',
          labelOffset: [0, -0.58, 0.3],
        },
        {
          type: 'dihedral',
          atomIds: ['C1', 'C2', 'C5', 'C6'],
          label: '端基扭转角 θ',
          labelOffset: [0, 0.65, 0.3],
        },
      ],
    },
    {
      t: 0.25,
      stageName: '顺旋启动 (旋转 25°)：两端碳同向顺时针扭转',
      description:
        '为了使 C2 与 C5 的同号波瓣（天青蓝 +）在环口中央发生成键同相重叠，C2 与 C5 必须按同一方向（顺时针）同步旋转（顺旋 conrotatory）！观察 C2 的上蓝瓣向右内倾倒，C5 的下蓝瓣向左内翻起！',
      energy: 54,
      positions: buildConrotatoryPositions(0.28),
      bonds: [
        ...STATIC_BONDS,
        { from: 'C2', to: 'C3', order: 2, style: 'solid', opacity: 1 },
        { from: 'C3', to: 'C4', order: 1, style: 'solid', opacity: 1 },
        { from: 'C4', to: 'C5', order: 2, style: 'solid', opacity: 1 },
        { from: 'C2', to: 'C5', order: 1, style: 'dashed', opacity: 0.22 },
      ],
      arrows,
      orbitals: [
        { atomId: 'C2', type: 'p', axis: [0.42, 0.91, 0], invertPhase: false, scale: 1.05, opacity: 0.72 },
        { atomId: 'C3', type: 'p', axis: [0, 1, 0], invertPhase: false, scale: 0.84, opacity: 0.52 },
        { atomId: 'C4', type: 'p', axis: [0, 1, 0], invertPhase: true, scale: 0.84, opacity: 0.52 },
        { atomId: 'C5', type: 'p', axis: [0.42, 0.91, 0], invertPhase: true, scale: 1.05, opacity: 0.72 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C2', 'C5'],
          label: 'C2···C5 靠近',
          labelOffset: [0, -0.58, 0.3],
        },
        {
          type: 'dihedral',
          atomIds: ['C1', 'C2', 'C5', 'C6'],
          label: '顺旋扭转角 θ',
          labelOffset: [0, 0.65, 0.3],
        },
      ],
    },
    {
      t: 0.52,
      stageName: '顺旋电环化过渡态 TS‡ (旋转 50° · 4π 莫比乌斯芳香性过渡态)',
      description:
        '单峰周环协同过渡态：C2 与 C5 顺旋过半，两团天青蓝 ψ(+) 波瓣开始头碰头同相交盖形成新 σ 半键，后方 C3—C4 缩短向双键过渡。左甲基 C1 已明显转向环平面上方，右甲基 C6 已明显转向环平面下方！',
      energy: 82,
      positions: buildConrotatoryPositions(0.56),
      bonds: [
        ...STATIC_BONDS,
        { from: 'C2', to: 'C3', order: 2, style: 'dashed', opacity: 0.82 },
        { from: 'C3', to: 'C4', order: 2, style: 'dashed', opacity: 0.82 },
        { from: 'C4', to: 'C5', order: 2, style: 'dashed', opacity: 0.82 },
        { from: 'C2', to: 'C5', order: 1, style: 'dashed', opacity: 0.62 },
      ],
      arrows,
      orbitals: [
        { atomId: 'C2', type: 'p', axis: [0.78, 0.62, 0], invertPhase: false, scale: 1.05, opacity: 0.75 },
        { atomId: 'C3', type: 'p', axis: [0, 1, 0], invertPhase: false, scale: 0.88, opacity: 0.55 },
        { atomId: 'C4', type: 'p', axis: [0, 1, 0], invertPhase: false, scale: 0.88, opacity: 0.55 },
        { atomId: 'C5', type: 'p', axis: [0.78, 0.62, 0], invertPhase: true, scale: 1.05, opacity: 0.75 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C2', 'C5'],
          label: 'C2···C5 半键',
          labelOffset: [0, -0.62, 0.35],
        },
        {
          type: 'dihedral',
          atomIds: ['C1', 'C2', 'C5', 'C6'],
          label: 'TS 端基扭转角',
          labelOffset: [0, 0.68, 0.35],
        },
      ],
    },
    {
      t: 0.78,
      stageName: '顺旋近完成 (旋转 76°) · σ 键锁合四元环',
      description:
        '两端 p 轨道正相位波瓣进一步水平对准锁合，C2 与 C5 重杂化为 sp³ 环丁烯碳原子，四元环骨架基本闭合，后方 C3=C4 π 键成型。',
      energy: 42,
      positions: buildConrotatoryPositions(0.84),
      bonds: [
        ...STATIC_BONDS,
        { from: 'C2', to: 'C3', order: 1, style: 'solid', opacity: 1 },
        { from: 'C3', to: 'C4', order: 2, style: 'solid', opacity: 1 },
        { from: 'C4', to: 'C5', order: 1, style: 'solid', opacity: 1 },
        { from: 'C2', to: 'C5', order: 1, style: 'solid', opacity: 0.88 },
      ],
      orbitals: [
        { atomId: 'C2', type: 'sp3', axis: [0.97, 0.24, 0], invertPhase: false, scale: 0.92, opacity: 0.6 },
        { atomId: 'C5', type: 'sp3', axis: [-0.97, -0.24, 0], invertPhase: false, scale: 0.92, opacity: 0.6 },
        { atomId: 'C3', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.88, opacity: 0.52 },
        { atomId: 'C4', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.88, opacity: 0.52 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C2', 'C5'],
          label: '环丁烯 C2-C5',
          labelOffset: [0, -0.62, 0.35],
        },
        {
          type: 'dihedral',
          atomIds: ['C1', 'C2', 'C5', 'C6'],
          label: '端基扭转角 θ',
          labelOffset: [0, 0.68, 0.35],
        },
      ],
    },
    {
      t: 1.0,
      stageName: '闭环产物：反-3,4-二甲基环丁烯 (100% 立体专一)',
      description:
        '90° 顺旋闭环完成！左碳甲基 C1 位于环平面正上方（+Y），右碳甲基 C6 位于环平面正下方（-Y），100% 立体专一地得到反-3,4-二甲基环丁烯（若改为光照 hν 激发至 ψ₃* 为 HOMO，则会发生对旋生成顺式异构体，完美印证轨道对称性守恒原理！）。',
      energy: 16,
      positions: buildConrotatoryPositions(1.0),
      bonds: [
        ...STATIC_BONDS,
        { from: 'C2', to: 'C3', order: 1, style: 'solid', opacity: 1 },
        { from: 'C3', to: 'C4', order: 2, style: 'solid', opacity: 1 },
        { from: 'C4', to: 'C5', order: 1, style: 'solid', opacity: 1 },
        { from: 'C2', to: 'C5', order: 1, style: 'solid', opacity: 1 },
      ],
      orbitals: [
        { atomId: 'C3', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.86, opacity: 0.48 },
        { atomId: 'C4', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.86, opacity: 0.48 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C2', 'C5'],
          label: '新 σ 键 C2-C5 (1.56Å)',
          labelOffset: [0, -0.65, 0.4],
        },
        {
          type: 'dihedral',
          atomIds: ['C1', 'C2', 'C5', 'C6'],
          label: '反式甲基二面角',
          labelOffset: [0, 0.72, 0.4],
        },
        {
          type: 'distance',
          atomIds: ['C3', 'C4'],
          label: '环内 C3=C4 (1.34Å)',
          labelOffset: [0, 0.65, -0.3],
        },
      ],
    },
  ];
}

export const ch18ElectrocyclicReaction: ReactionData = {
  id: 'ch18-electrocyclic',
  chapter: 18,
  textbookSection: '第18章 18.1节',
  title: '共轭多烯电环化反应（(2E,4E)-2,4-己二烯加热顺旋闭环）',
  equation: '(2E,4E)-CH₃CH=CH-CH=CHCH₃ --(Δ, 顺旋)--> 反-3,4-二甲基环丁烯',
  equationNote: '4π 电子共轭二烯 (基态 HOMO ψ₂) ──▶ 加热同向顺旋 90° ──▶ 反-3,4-二甲基环丁烯',
  mechanismType: '周环/协同反应',
  cameraDistance: 8.6,
  cameraTargetY: 0.05,
  atoms: ATOMS,
  keyframes: buildKeyframes(),
};
