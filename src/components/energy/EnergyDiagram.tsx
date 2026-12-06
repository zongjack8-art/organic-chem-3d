import React, { useMemo, useRef } from 'react';
import { Keyframe } from '../../types/reaction';
import { evaluateEnergyAt } from '../../utils/interpolation';

interface EnergyDiagramProps {
  keyframes: Keyframe[];
  progress: number;
  currentEnergy: number;
  onSeek: (t: number) => void;
  allowTouchScroll?: boolean;
}

const WIDTH = 340;
const HEIGHT = 182;
const PAD_LEFT = 32;
const PAD_RIGHT = 16;
const PAD_TOP = 24;
const PAD_BOTTOM = 26;

export const EnergyDiagram: React.FC<EnergyDiagramProps> = ({
  keyframes,
  progress,
  currentEnergy,
  onSeek,
  allowTouchScroll = false,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const touchOrigin = useRef<{ x: number; y: number } | null>(null);
  const plotW = WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotH = HEIGHT - PAD_TOP - PAD_BOTTOM;

  const toX = (t: number) => PAD_LEFT + t * plotW;
  const toY = (energy: number) => PAD_TOP + plotH - (energy / 100) * plotH;

  const { linePath, areaPath, stationMarkers } = useMemo(() => {
    const samples = 144;
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const e = evaluateEnergyAt(keyframes, s);
      pts.push([toX(s), toY(e)]);
    }

    const dLine = pts
      .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
      .join(' ');

    const baselineY = PAD_TOP + plotH;
    const dArea = `${dLine} L ${toX(1).toFixed(1)} ${baselineY} L ${toX(0).toFixed(1)} ${baselineY} Z`;

    const markers: Array<{
      t: number;
      x: number;
      y: number;
      energy: number;
      tag: string;
      badgeColor: string;
    }> = [];

    keyframes.forEach((kf, idx) => {
      let tag = '';
      let badgeColor = '';
      const isLast = idx === keyframes.length - 1 && Math.abs(kf.t - 1) < 1e-4;
      if (idx === 0) {
        tag = '反应物';
        badgeColor = '#7dd3fc';
      } else if (isLast) {
        tag = '产物';
        badgeColor = '#f472b6';
      } else if (idx > 0 && idx < keyframes.length - 1) {
        const prevE = keyframes[idx - 1].energy;
        const nextE = keyframes[idx + 1].energy;
        if (kf.energy > prevE && kf.energy >= nextE) {
          tag = 'TS‡';
          badgeColor = '#e879f9';
        } else if (
          (kf.energy < prevE && kf.energy <= nextE) ||
          (kf.energy <= prevE && kf.energy < nextE)
        ) {
          tag = '中间体';
          badgeColor = '#a5b4fc';
        }
      }

      if (tag || keyframes.length <= 6) {
        markers.push({
          t: kf.t,
          x: toX(kf.t),
          y: toY(kf.energy),
          energy: kf.energy,
          tag,
          badgeColor: badgeColor || '#94a3b8',
        });
      }
    });

    return { linePath: dLine, areaPath: dArea, stationMarkers: markers };
  }, [keyframes, plotH, plotW]);

  const curX = toX(progress);
  const curY = toY(currentEnergy);

  const handlePointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    if (allowTouchScroll && e.pointerType === 'touch') {
      if (!e.isPrimary) return;
      if (e.type === 'pointerdown') {
        touchOrigin.current = { x: e.clientX, y: e.clientY };
        return;
      }
      if (!touchOrigin.current) return;

      // 允许从曲线上竖向滚动面板。横向拖动和轻触仍可定位反应进度。
      const dx = Math.abs(e.clientX - touchOrigin.current.x);
      const dy = Math.abs(e.clientY - touchOrigin.current.y);
      if (e.type === 'pointerup') touchOrigin.current = null;
      if (dy > Math.max(6, dx) || (e.type === 'pointermove' && dx < 6)) return;
    } else if (e.type === 'pointerup') {
      return;
    }
    if (e.type === 'pointermove' && e.buttons !== 1) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const nextT = Math.max(0, Math.min(1, (relX - PAD_LEFT) / plotW));
    onSeek(nextT);
  };

  return (
    <div className="w-full">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className={`block w-full short-landscape:w-auto short-landscape:mx-auto h-auto short-landscape:h-32 cursor-crosshair select-none rounded-xl bg-black/20 border border-white/[0.06] ${allowTouchScroll ? 'touch-pan-y' : 'touch-none'}`}
        onPointerDown={handlePointer}
        onPointerMove={handlePointer}
        onPointerUp={handlePointer}
        onPointerCancel={() => { touchOrigin.current = null; }}
      >
        <defs>
          {/* 青紫粉水平流光描边渐变 */}
          <linearGradient id="pesStrokeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="38%" stopColor="#818cf8" />
            <stop offset="72%" stopColor="#d946ef" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>

          {/* 曲线下方柔和青紫微光填充 */}
          <linearGradient id="pesAreaGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.18" />
            <stop offset="52%" stopColor="#c084fc" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f472b6" stopOpacity="0.03" />
          </linearGradient>

          <linearGradient id="pesVerticalFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="88%" stopColor="#ffffff" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          <mask id="pesAreaMask">
            <rect x="0" y="0" width={WIDTH} height={HEIGHT} fill="url(#pesVerticalFade)" />
          </mask>

          {/* 曲线外发光滤镜 */}
          <filter id="pesCurveGlow" x="-20%" y="-30%" width="140%" height="160%">
            <feGaussianBlur stdDeviation="4.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* 当前状态圆珠高亮光晕 */}
          <filter id="pesDotGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="4" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 背景水平微弱参考线 */}
        {[25, 50, 75].map((val) => {
          const y = toY(val);
          return (
            <line
              key={val}
              x1={PAD_LEFT}
              y1={y}
              x2={WIDTH - PAD_RIGHT}
              y2={y}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="2.5 3.5"
              strokeWidth="1"
            />
          );
        })}

        {/* 极简半透明坐标轴 */}
        <line
          x1={PAD_LEFT}
          y1={PAD_TOP - 4}
          x2={PAD_LEFT}
          y2={HEIGHT - PAD_BOTTOM}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1"
        />
        <line
          x1={PAD_LEFT}
          y1={HEIGHT - PAD_BOTTOM}
          x2={WIDTH - PAD_RIGHT}
          y2={HEIGHT - PAD_BOTTOM}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1"
        />

        {/* 轴标题 */}
        <text
          x={13}
          y={HEIGHT / 2}
          fill="rgba(203,213,225,0.62)"
          fontSize="9.5"
          textAnchor="middle"
          transform={`rotate(-90, 13, ${HEIGHT / 2})`}
        >
          Energy
        </text>
        <text
          x={PAD_LEFT + plotW / 2}
          y={HEIGHT - 7}
          fill="rgba(203,213,225,0.62)"
          fontSize="9.5"
          textAnchor="middle"
        >
          Reaction Coordinate →
        </text>

        {/* 曲线下青紫渐变光幕 */}
        <path d={areaPath} fill="url(#pesAreaGrad)" mask="url(#pesAreaMask)" />

        {/* 底层柔光晕染曲线 */}
        <path
          d={linePath}
          fill="none"
          stroke="url(#pesStrokeGrad)"
          strokeWidth="5.5"
          strokeOpacity="0.42"
          strokeLinecap="round"
          filter="url(#pesCurveGlow)"
        />

        {/* 顶层锐利渐变主曲线 */}
        <path
          d={linePath}
          fill="none"
          stroke="url(#pesStrokeGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* 关键驻点标注（反应物、TS‡、中间体、产物） */}
        {stationMarkers.map((m, idx) => (
          <g key={idx}>
            <circle
              cx={m.x}
              cy={m.y}
              r={3}
              fill="#090d16"
              stroke={m.badgeColor}
              strokeWidth="1.75"
            />
            {m.tag && (
              <text
                x={
                  idx === 0
                    ? m.x + 12
                    : idx === stationMarkers.length - 1
                    ? m.x - 10
                    : m.x
                }
                y={m.tag === '中间体' ? m.y + 13 : m.y - 8}
                fill={m.badgeColor}
                fontSize="9"
                fontWeight="600"
                textAnchor="middle"
              >
                {m.tag}
              </text>
            )}
          </g>
        ))}

        {/* 实时同步垂直引导细线 */}
        <line
          x1={curX}
          y1={curY}
          x2={curX}
          y2={HEIGHT - PAD_BOTTOM}
          stroke="rgba(232,121,249,0.55)"
          strokeDasharray="2 2.5"
          strokeWidth="1"
        />

        {/* 发光流光指示圆珠 */}
        <circle
          cx={curX}
          cy={curY}
          r={6.5}
          fill="rgba(217,70,239,0.35)"
          filter="url(#pesDotGlow)"
        />
        <circle
          cx={curX}
          cy={curY}
          r={4.2}
          fill="#ffffff"
          stroke="#e879f9"
          strokeWidth="1.6"
        />
      </svg>
    </div>
  );
};
