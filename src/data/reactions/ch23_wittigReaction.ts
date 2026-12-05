import { AtomDef, ReactionData } from '../../types/reaction';

/**
 * 第23章 23.2节：Wittig 反应 — 磷叶立德与醛酮反应精准构建碳碳双键
 * Me3P⁺-CH2⁻ (Ph3P=CH2 教学简化模型) + CH3CHO → [氧磷杂环丁烷四元环] → CH3CH=CH2 + Me3P=O
 *
 * 严格呈现双峰势能面与四元环中间体立体演变（全程精确守恒 21 个原子）：
 * - 采用甲基磷叶立德 Me₃P⁺—CH₂⁻ 替代三个庞大苯环，毫无遮挡地亮出核心反应四元环 (P—C—C—O)
 * - #1 叶立德内盐共振型强亲核碳 (C⁻ HOMO) 对准乙醛羰基 (C=O π*)
 * - #2 亲核加成并伴随氧磷配位（异步 [2+2] 环合过渡态 TS₁‡）
 * - #3 标志性的四元环「氧磷杂环丁烷 (Oxaphosphetane)」中间体（五配位磷，势能低谷）
 * - #4 顺式协同环消除过渡态 TS₂‡（同步断裂 C—P 键与 C—O 键）
 * - #5 强 P=O 键能驱动不可逆生成位置专一的丙烯与氧化膦
 */

type Vec3 = [number, number, number];

function methylH(mPos: Vec3, parentPos: Vec3, prefix: string, rScale = 0.95): Record<string, Vec3> {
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

// 磷原子左上外侧伞状展开的三个甲基 (不遮挡正面 P-C-C-O 四元环)
function phosphineMethyls(pPos: Vec3): Record<string, Vec3> {
  const cp1: Vec3 = [pPos[0] - 1.52, pPos[1] + 0.85, pPos[2] + 0.45];
  const cp2: Vec3 = [pPos[0] - 1.38, pPos[1] + 0.55, pPos[2] - 1.05];
  const cp3: Vec3 = [pPos[0] - 0.15, pPos[1] + 1.62, pPos[2] - 0.65];
  return {
    P1: pPos,
    C_p1: cp1,
    ...methylH(cp1, pPos, 'Hp1', 0.88),
    C_p2: cp2,
    ...methylH(cp2, pPos, 'Hp2', 0.88),
    C_p3: cp3,
    ...methylH(cp3, pPos, 'Hp3', 0.88),
  };
}

const STATIC_BONDS = [
  // PMe3 骨架不变键
  { from: 'P1', to: 'C_p1', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_p1', to: 'Hp1a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_p1', to: 'Hp1b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_p1', to: 'Hp1c', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'P1', to: 'C_p2', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_p2', to: 'Hp2a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_p2', to: 'Hp2b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_p2', to: 'Hp2c', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'P1', to: 'C_p3', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_p3', to: 'Hp3a', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_p3', to: 'Hp3b', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_p3', to: 'Hp3c', order: 1 as const, style: 'solid' as const, opacity: 1 },

  // 叶立德亚甲基与乙醛骨架不变单键
  { from: 'C_yl', to: 'H_y1', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_yl', to: 'H_y2', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_al', to: 'H_al', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_al', to: 'C_me', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_me', to: 'H_ma', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_me', to: 'H_mb', order: 1 as const, style: 'solid' as const, opacity: 1 },
  { from: 'C_me', to: 'H_mc', order: 1 as const, style: 'solid' as const, opacity: 1 },
];

const ATOMS: AtomDef[] = [
  // 磷叶立德 Me3P⁺-CH2⁻ (Ph3P=CH2 教学简化模型)
  { id: 'P1', element: 'P', label: 'P⁺(Me₃)' },
  { id: 'C_yl', element: 'C', label: 'CH₂⁻(叶立德)' },
  { id: 'H_y1', element: 'H', radius: 0.21 },
  { id: 'H_y2', element: 'H', radius: 0.21 },
  { id: 'C_p1', element: 'C' },
  { id: 'Hp1a', element: 'H', radius: 0.18 },
  { id: 'Hp1b', element: 'H', radius: 0.18 },
  { id: 'Hp1c', element: 'H', radius: 0.18 },
  { id: 'C_p2', element: 'C' },
  { id: 'Hp2a', element: 'H', radius: 0.18 },
  { id: 'Hp2b', element: 'H', radius: 0.18 },
  { id: 'Hp2c', element: 'H', radius: 0.18 },
  { id: 'C_p3', element: 'C' },
  { id: 'Hp3a', element: 'H', radius: 0.18 },
  { id: 'Hp3b', element: 'H', radius: 0.18 },
  { id: 'Hp3c', element: 'H', radius: 0.18 },

  // 乙醛 CH3CHO
  { id: 'C_al', element: 'C', label: '醛C' },
  { id: 'O_al', element: 'O', label: '醛O' },
  { id: 'H_al', element: 'H', radius: 0.21 },
  { id: 'C_me', element: 'C', label: 'CH₃' },
  { id: 'H_ma', element: 'H', radius: 0.2 },
  { id: 'H_mb', element: 'H', radius: 0.2 },
  { id: 'H_mc', element: 'H', radius: 0.2 },
];

export const ch23WittigReaction: ReactionData = {
  id: 'ch23-wittig-reaction',
  chapter: 23,
  textbookSection: '第23章 23.2节',
  title: 'Wittig 反应（磷叶立德与乙醛经四元环合成丙烯）',
  equation: 'Me₃P⁺-CH₂⁻ (Ph₃P=CH₂ 简化模型) + CH₃CHO → [氧磷杂环丁烷] → CH₃CH=CH₂ + Me₃P=O',
  equationNote: '磷叶立德 + 乙醛 ──▶ 四元环氧磷杂环丁烷中间体 ──▶ 顺式环消除生成丙烯 + 氧化膦',
  mechanismType: '叶立德反应',
  cameraDistance: 10.2,
  cameraTargetY: 0.25,
  atoms: ATOMS,
  keyframes: [
    {
      t: 0.0,
      stageName: '反应物态：磷叶立德碳负离子 (HOMO) 对准乙醛羰基',
      description:
        '本模型采用 Me₃P⁺—CH₂⁻ 作为经典 Ph₃P=CH₂ 的精简教学模型（避免三个苯环遮挡中心四元环）。由于碳 (2p) 与磷 (3d/σ*) 轨道能量与尺寸匹配较弱，磷叶立德主要以偶极内盐形式 R₃P⁺—C⁻H₂ 存在！强亲核性的叶立德碳靠近乙醛缺电子羰基碳，高亲氧性的 P⁺ 朝向醛基氧。',
      energy: 38,
      positions: {
        // 左上方磷叶立德
        ...phosphineMethyls([-0.92, 0.88, 0]),
        C_yl: [-0.88, -0.82, 0.12],
        H_y1: [-1.45, -1.28, 0.92],
        H_y2: [-1.32, -1.28, -0.78],

        // 右侧乙醛
        C_al: [1.38, -0.78, 0.08],
        O_al: [1.28, 0.44, 0.02],
        H_al: [1.88, -1.26, -0.76],
        C_me: [2.08, -1.42, 1.26],
        ...methylH([2.08, -1.42, 1.26], [1.38, -0.78, 0.08], 'H_m'),
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'P1', to: 'C_yl', order: 2, style: 'solid', opacity: 1 },
        { from: 'C_al', to: 'O_al', order: 2, style: 'solid', opacity: 1 },
        { from: 'C_yl', to: 'C_al', order: 1, style: 'dashed', opacity: 0 },
        { from: 'P1', to: 'O_al', order: 1, style: 'dashed', opacity: 0 },
      ],
      arrows: [
        { from: 'C_yl', to: 'C_al', type: 'double', activeRange: [0.04, 0.46], curveHeight: 0.55 },
        { from: ['C_al', 'O_al'], to: 'P1', type: 'double', activeRange: [0.08, 0.46], curveHeight: 0.55 },
      ],
      orbitals: [
        { atomId: 'C_yl', type: 'sp3', axis: [0.98, 0.1, 0], invertPhase: false, scale: 1.0, opacity: 0.68 },
        { atomId: 'C_al', type: 'p', axis: [-0.98, -0.1, 0], invertPhase: false, scale: 1.02, opacity: 0.65 },
        { atomId: 'O_al', type: 'p', axis: [-0.98, -0.1, 0], invertPhase: true, scale: 0.85, opacity: 0.5 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C_yl', 'C_al'],
          label: 'C⁻···C(醛) 距离',
          labelOffset: [0, -0.62, 0.2],
        },
        {
          type: 'distance',
          atomIds: ['P1', 'O_al'],
          label: 'P⁺···O 距离',
          labelOffset: [0.15, 0.62, 0.2],
        },
      ],
    },
    {
      t: 0.26,
      stageName: '第一过渡态 TS₁‡：亲核加成与异步 [2+2] 环合',
      description:
        '双峰势能面第一峰（TS₁‡）：叶立德亲核碳率先向醛羰基碳发起加成形成新 C—C 半键，同时带负电趋势的羰基氧迅速向亲氧性的正电磷原子弯曲配位（低温核磁证实活泼叶立德经异步过渡态直接闭环生成四元环，而不停留于开链甜菜碱）。',
      energy: 74,
      positions: {
        ...phosphineMethyls([-0.86, 0.84, 0]),
        C_yl: [-0.72, -0.88, 0.1],
        H_y1: [-1.32, -1.36, 0.88],
        H_y2: [-1.2, -1.36, -0.78],

        C_al: [1.02, -0.85, 0.08],
        O_al: [0.98, 0.52, -0.02],
        H_al: [1.56, -1.28, -0.78],
        C_me: [1.72, -1.42, 1.3],
        ...methylH([1.72, -1.42, 1.3], [1.02, -0.85, 0.08], 'H_m'),
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'P1', to: 'C_yl', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_al', to: 'O_al', order: 1, style: 'dashed', opacity: 0.85 },
        { from: 'C_yl', to: 'C_al', order: 1, style: 'dashed', opacity: 0.68 },
        { from: 'P1', to: 'O_al', order: 1, style: 'dashed', opacity: 0.55 },
      ],
      arrows: [
        { from: 'C_yl', to: 'C_al', type: 'double', activeRange: [0.04, 0.46], curveHeight: 0.55 },
        { from: ['C_al', 'O_al'], to: 'P1', type: 'double', activeRange: [0.08, 0.46], curveHeight: 0.55 },
      ],
      orbitals: [
        { atomId: 'O_al', type: 'sp3', axis: [-0.95, 0.25, 0], invertPhase: false, scale: 0.92, opacity: 0.58 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C_yl', 'C_al'],
          label: 'C···C 成键中',
          labelOffset: [0, -0.62, 0.25],
        },
        {
          type: 'distance',
          atomIds: ['P1', 'O_al'],
          label: 'P···O 配位中',
          labelOffset: [0.15, 0.62, 0.25],
        },
      ],
    },
    {
      t: 0.52,
      stageName: '四元环中间体：氧磷杂环丁烷 (Oxaphosphetane · 势能低谷)',
      description:
        '生成 Wittig 反应的核心标志性中间体——四元环「氧磷杂环丁烷（Oxaphosphetane）」！中心磷原子扩展价层形成五配位三角双锥构型，P—C—C—O 四元环闭合处于两个过渡态之间的势能凹谷（低温 -78℃ 下可通过 ³¹P NMR 直接观测到该中间体信号！）。',
      energy: 44,
      positions: {
        // 标准闭合四元环：P1 [-0.78, 0.78, 0], C_yl [-0.72, -1.02, 0.05], C_al [0.82, -0.96, 0.05], O_al [0.88, 0.52, 0]
        ...phosphineMethyls([-0.78, 0.78, 0]),
        C_yl: [-0.72, -1.02, 0.05],
        H_y1: [-1.28, -1.48, 0.88],
        H_y2: [-1.22, -1.48, -0.82],

        C_al: [0.82, -0.96, 0.05],
        O_al: [0.88, 0.52, 0],
        H_al: [1.34, -1.42, -0.8],
        C_me: [1.5, -1.48, 1.32],
        ...methylH([1.5, -1.48, 1.32], [0.82, -0.96, 0.05], 'H_m'),
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'P1', to: 'C_yl', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_yl', to: 'C_al', order: 1, style: 'solid', opacity: 1 },
        { from: 'C_al', to: 'O_al', order: 1, style: 'solid', opacity: 1 },
        { from: 'P1', to: 'O_al', order: 1, style: 'solid', opacity: 1 },
      ],
      arrows: [
        { from: ['P1', 'C_yl'], to: ['C_yl', 'C_al'], type: 'double', activeRange: [0.56, 0.94], curveHeight: 0.55 },
        { from: ['C_al', 'O_al'], to: ['P1', 'O_al'], type: 'double', activeRange: [0.58, 0.94], curveHeight: 0.55 },
      ],
      orbitals: [],
      measurements: [
        {
          type: 'distance',
          atomIds: ['P1', 'O_al'],
          label: '四元环 P-O 键',
          labelOffset: [0.15, 0.62, 0.3],
        },
        {
          type: 'distance',
          atomIds: ['P1', 'C_yl'],
          label: '四元环 P-C 键',
          labelOffset: [-1.15, -0.1, 0.2],
        },
        {
          type: 'distance',
          atomIds: ['C_yl', 'C_al'],
          label: '四元环 C-C 键',
          labelOffset: [0.05, -0.68, 0.3],
        },
      ],
    },
    {
      t: 0.76,
      stageName: '第二过渡态 TS₂‡：顺式协同 [2+2] 环消除（断 C—P 与 C—O）',
      description:
        '升温至室温时四元环发生顺式协同裂解（TS₂‡）：P—C 键成键电子转向 C—C 形成碳碳 π 键，同时 C—O 键断裂将电子转向 P—O 形成极高键能的磷氧双键（P=O 键能高达 ~540 kJ/mol），两个片段上下分离！',
      energy: 66,
      positions: {
        ...phosphineMethyls([-0.75, 1.15, 0]),
        O_al: [0.82, 0.92, 0],

        C_yl: [-0.68, -1.25, 0.05],
        H_y1: [-1.28, -1.35, 0.95],
        H_y2: [-1.25, -1.35, -0.88],

        C_al: [0.76, -1.22, 0.05],
        H_al: [1.32, -1.3, -0.88],
        C_me: [1.54, -1.32, 1.32],
        ...methylH([1.54, -1.32, 1.32], [0.76, -1.22, 0.05], 'H_m'),
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'P1', to: 'O_al', order: 2, style: 'dashed', opacity: 0.88 },
        { from: 'C_yl', to: 'C_al', order: 2, style: 'dashed', opacity: 0.86 },
        { from: 'P1', to: 'C_yl', order: 1, style: 'dashed', opacity: 0.42 },
        { from: 'C_al', to: 'O_al', order: 1, style: 'dashed', opacity: 0.42 },
      ],
      arrows: [
        { from: ['P1', 'C_yl'], to: ['C_yl', 'C_al'], type: 'double', activeRange: [0.56, 0.94], curveHeight: 0.55 },
        { from: ['C_al', 'O_al'], to: ['P1', 'O_al'], type: 'double', activeRange: [0.58, 0.94], curveHeight: 0.55 },
      ],
      orbitals: [
        { atomId: 'C_yl', type: 'p', axis: [0, 1, 0], invertPhase: false, scale: 0.95, opacity: 0.58 },
        { atomId: 'C_al', type: 'p', axis: [0, 1, 0], invertPhase: false, scale: 0.95, opacity: 0.58 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['P1', 'C_yl'],
          label: 'C···P 断裂中',
          labelOffset: [-1.15, -0.05, 0.2],
        },
        {
          type: 'distance',
          atomIds: ['C_al', 'O_al'],
          label: 'C···O 断裂中',
          labelOffset: [1.05, -0.1, 0.2],
        },
      ],
    },
    {
      t: 1.0,
      stageName: '产物分离态：位置专一的丙烯 (CH₃CH=CH₂) + 氧化膦 (Me₃P=O)',
      description:
        'Wittig 反应圆满完成！形成异常坚固的 P=O 键提供强大热力学驱动力（能量深降至 E = 6，反应彻底不可逆）。与醇脱水或卤代烷消除常伴随双键移位不同，Wittig 反应生成的 C=C 双键 100% 精准锁定在原羰基位置（荣获 1979 年诺贝尔化学奖）！',
      energy: 6,
      positions: {
        // 上方三甲基氧化膦 Me3P=O
        ...phosphineMethyls([-0.75, 1.55, 0]),
        O_al: [0.74, 1.38, 0],

        // 下方水平展开的平面丙烯 CH2=CH-CH3
        C_yl: [-0.72, -1.55, 0.05],
        H_y1: [-1.3, -1.55, 0.97],
        H_y2: [-1.3, -1.55, -0.87],

        C_al: [0.62, -1.55, 0.05],
        H_al: [1.18, -1.55, -0.88],
        C_me: [1.42, -1.55, 1.32],
        ...methylH([1.42, -1.55, 1.32], [0.62, -1.55, 0.05], 'H_m'),
      },
      bonds: [
        ...STATIC_BONDS,
        { from: 'P1', to: 'O_al', order: 2, style: 'solid', opacity: 1 },
        { from: 'C_yl', to: 'C_al', order: 2, style: 'solid', opacity: 1 },
      ],
      orbitals: [
        { atomId: 'C_yl', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.86, opacity: 0.48 },
        { atomId: 'C_al', type: 'pi', axis: [0, 1, 0], invertPhase: false, scale: 0.86, opacity: 0.48 },
      ],
      measurements: [
        {
          type: 'distance',
          atomIds: ['C_yl', 'C_al'],
          label: '丙烯 C=C (1.34Å)',
          labelOffset: [-0.05, -0.62, 0.25],
        },
        {
          type: 'distance',
          atomIds: ['P1', 'O_al'],
          label: '氧化膦 P=O (1.50Å)',
          labelOffset: [0.25, 0.58, 0.25],
        },
      ],
    },
  ],
};
