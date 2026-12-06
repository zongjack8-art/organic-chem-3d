import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  ImageDown,
  Maximize2,
  Minimize2,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { Keyframe } from '../../types/reaction';
import { handleLiquidPointerLeave, handleLiquidPointerMove } from '../../utils/specularSheen';
import { MobileBottomControls } from './MobileBottomControls';

export interface PlaybackControlsProps {
  isPlaying: boolean;
  speed: 0.5 | 1 | 2;
  progress: number;
  keyframes: Keyframe[];
  activeKeyframeIndex: number;
  showOrbitals: boolean;
  showArrows: boolean;
  showMeasurements: boolean;
  isHorizontalView: boolean;
  isPresentationMode: boolean;
  onTogglePlay: () => void;
  onSeek: (t: number) => void;
  onChangeSpeed: (speed: 0.5 | 1 | 2) => void;
  onToggleOrbitals: () => void;
  onToggleArrows: () => void;
  onToggleMeasurements: () => void;
  onResetCamera: () => void;
  onToggleHorizontalCamera: () => void;
  onExportPNG: () => void;
  onTogglePresentationMode: () => void;
}

const SPEEDS: Array<0.5 | 1 | 2> = [0.5, 1, 2];

export const BottomControls: React.FC<PlaybackControlsProps & { isMobile: boolean; isMobileSheetOpen: boolean }> = ({
  isMobile,
  isMobileSheetOpen,
  ...props
}) => {
  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(props.speed);
    props.onChangeSpeed(SPEEDS[(idx + 1) % SPEEDS.length]);
  };

  if (isMobile) {
    return <MobileBottomControls {...props} isSheetOpen={isMobileSheetOpen} onCycleSpeed={cycleSpeed} />;
  }
  return <DesktopBottomControls {...props} onCycleSpeed={cycleSpeed} />;
};

const DesktopBottomControls: React.FC<PlaybackControlsProps & { onCycleSpeed: () => void }> = ({
  isPlaying,
  speed,
  progress,
  keyframes,
  activeKeyframeIndex,
  showOrbitals,
  showArrows,
  showMeasurements,
  isHorizontalView,
  isPresentationMode,
  onTogglePlay,
  onSeek,
  onCycleSpeed,
  onToggleOrbitals,
  onToggleArrows,
  onToggleMeasurements,
  onResetCamera,
  onToggleHorizontalCamera,
  onExportPNG,
  onTogglePresentationMode,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [hoveredDot, setHoveredDot] = useState<number | null>(null);

  // 提取关键帧里程碑圆点（通常为 5 个关键帧；若超过 8 帧则提取极值驻点）
  const milestones = useMemo(() => {
    if (keyframes.length <= 8) {
      return keyframes.map((kf, rawIndex) => ({ kf, rawIndex }));
    }

    const list: Array<{ kf: Keyframe; rawIndex: number }> = [];
    const seenTitles = new Set<string>();

    keyframes.forEach((kf, idx) => {
      const isEndpoint = idx === 0 || idx === keyframes.length - 1;
      let isExtremum = false;
      if (!isEndpoint) {
        const prevE = keyframes[idx - 1].energy;
        const nextE = keyframes[idx + 1].energy;
        isExtremum =
          (kf.energy > prevE && kf.energy >= nextE) ||
          (kf.energy < prevE && kf.energy <= nextE);
      }

      if ((isEndpoint || isExtremum) && !seenTitles.has(kf.stageName)) {
        seenTitles.add(kf.stageName);
        list.push({ kf, rawIndex: idx });
      }
    });

    return list;
  }, [keyframes]);

  const activeMilestonePos = useMemo(() => {
    if (milestones.length === 0) return 0;
    let bestIdx = 0;
    let bestDist = Infinity;
    milestones.forEach((m, pos) => {
      const dist = Math.abs(m.rawIndex - activeKeyframeIndex);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = pos;
      }
    });
    return bestIdx;
  }, [milestones, activeKeyframeIndex]);

  const handleStepPrev = () => {
    if (milestones.length === 0) {
      onSeek(0);
      return;
    }
    // 找到严格小于当前 progress - 0.03 的上一个关键帧
    for (let i = milestones.length - 1; i >= 0; i--) {
      if (milestones[i].kf.t < progress - 0.03) {
        onSeek(milestones[i].kf.t);
        return;
      }
    }
    onSeek(0);
  };

  const handleStepNext = () => {
    if (milestones.length === 0) {
      onSeek(1);
      return;
    }
    for (let i = 0; i < milestones.length; i++) {
      if (milestones[i].kf.t > progress + 0.03) {
        onSeek(milestones[i].kf.t);
        return;
      }
    }
    onSeek(1);
  };

  // 支持在圆点轨道上直接点击或按住拖动无级调节进度
  const handleTrackPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    if (e.type === 'pointermove' && e.buttons !== 1) return;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    onSeek(ratio);
  };

  const hoveredStageText =
    hoveredDot !== null && milestones[hoveredDot]
      ? `#${hoveredDot + 1} ${milestones[hoveredDot].kf.stageName.split('（')[0].split(' (')[0]}`
      : null;

  return (
    <footer
      aria-label="播放与视图控制栏"
      className={`fixed z-30 left-1/2 -translate-x-1/2 bottom-[max(0.875rem,env(safe-area-inset-bottom))] lg:bottom-4 short-landscape:bottom-[max(0.45rem,env(safe-area-inset-bottom))] max-w-[calc(100vw-1.25rem)] ${
        // 桌面端左右岛展开时，限制胶囊最大宽度避免压住两侧面板（280px + 330px + 外边距）
        isPresentationMode ? '' : 'lg:max-w-[max(22rem,calc(100vw-720px))]'
      } pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] select-none pointer-events-none`}
    >
      {/* 关键帧圆点悬停气泡提示 */}
      {hoveredStageText && (
        <div className="hidden sm:flex justify-center mb-2 pointer-events-none">
          <div className="px-3 py-1 rounded-full liquid-pill text-[11px] font-medium text-slate-100 whitespace-nowrap">
            <span className="relative z-[3]">{hoveredStageText}</span>
          </div>
        </div>
      )}

      {/* Apple Liquid Glass 居中悬浮大胶囊 */}
      <div
        onPointerMove={handleLiquidPointerMove}
        onPointerLeave={handleLiquidPointerLeave}
        className="liquid-pill rounded-full px-2 sm:px-3 py-1.5 sm:py-2 pointer-events-auto overflow-x-auto no-scrollbar max-w-full"
      >
        <div className="relative z-[3] flex items-center gap-1 sm:gap-2">
          {/* 1. 播放控制按钮组：上一关键帧 / 播放暂停 / 下一关键帧 */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleStepPrev}
              title="上一关键帧"
              aria-label="上一关键帧"
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-slate-200 hover:text-white flex items-center justify-center active:scale-[0.94] transition-all duration-200 ease-liquid"
            >
              <SkipBack className="w-3.5 h-3.5 fill-current" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              title={isPlaying ? '暂停 (Space)' : '播放 (Space)'}
              aria-label={isPlaying ? '暂停' : '播放'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/[0.18] hover:bg-white/[0.26] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.62),0_0_20px_rgba(56,189,248,0.28)] flex items-center justify-center active:scale-[0.94] transition-all duration-200 ease-liquid"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleStepNext}
              title="下一关键帧"
              aria-label="下一关键帧"
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-slate-200 hover:text-white flex items-center justify-center active:scale-[0.94] transition-all duration-200 ease-liquid"
            >
              <SkipForward className="w-3.5 h-3.5 fill-current" />
            </button>
          </div>

          {/* 2. 关键帧可点击发光圆点 + 丝滑连续拖拽轨道 */}
          <div
            ref={trackRef}
            onPointerDown={handleTrackPointer}
            onPointerMove={handleTrackPointer}
            className="relative w-24 xs:w-28 sm:w-40 md:w-48 h-8 flex items-center mx-1 sm:mx-1.5 cursor-pointer touch-none shrink-0"
          >
            {/* 细流光底轨 */}
            <div className="w-full h-1 rounded-full bg-white/[0.12] overflow-hidden pointer-events-none">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_10px_rgba(56,189,248,0.75)]"
                style={{ width: `${progress * 100}%` }}
              />
            </div>

            {/* 5 关键帧（或驻点）可点击圆点 */}
            {milestones.map(({ kf }, pos) => {
              const isCurrent = pos === activeMilestonePos;
              const isPassed = progress >= kf.t - 0.01;
              return (
                <button
                  key={pos}
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSeek(kf.t);
                  }}
                  onMouseEnter={() => setHoveredDot(pos)}
                  onMouseLeave={() => setHoveredDot(null)}
                  title={`#${pos + 1} ${kf.stageName}`}
                  aria-label={`跳转至关键帧 ${pos + 1}: ${kf.stageName}`}
                  style={{ left: `${kf.t * 100}%` }}
                  className="absolute -translate-x-1/2 w-5 h-5 flex items-center justify-center rounded-full focus:outline-none group"
                >
                  <span
                    className={`rounded-full transition-all duration-300 ease-liquid ${
                      isCurrent
                        ? 'w-3 h-3 bg-white shadow-[0_0_10px_rgba(255,255,255,0.95),0_0_16px_rgba(56,189,248,0.85)] scale-105'
                        : isPassed
                        ? 'w-2 h-2 bg-sky-300/90 group-hover:bg-white group-hover:scale-125'
                        : 'w-2 h-2 bg-white/30 group-hover:bg-white/75 group-hover:scale-125'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* 3. 倍速切换液态小胶囊（tabular-nums 防跳动） */}
          <button
            type="button"
            onClick={onCycleSpeed}
            title="点击切换播放倍速 (0.5x / 1.0x / 2.0x)"
            className="px-2.5 h-8 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.12] text-xs font-mono tabular-nums font-medium text-slate-100 active:scale-[0.95] transition-all duration-200 ease-liquid shrink-0"
          >
            {speed.toFixed(1)}x
          </button>

          <div className="w-px h-4 bg-white/[0.12] mx-0.5 shrink-0" />

          {/* 4. 轨道 / 弯箭头 / 测量 / 视角重置 / 导出透明图 快捷开关组 */}
          <div className="flex items-center gap-1 shrink-0">
            <CapsuleIconToggle
              active={showOrbitals}
              onClick={onToggleOrbitals}
              title="显示/隐藏前线分子轨道相位"
              activeClass="bg-sky-400/24 text-sky-100 border-sky-300/45 shadow-[0_0_14px_rgba(56,189,248,0.28)]"
              icon={<Orbit className="w-3.5 h-3.5" />}
              label="轨道"
            />
            <CapsuleIconToggle
              active={showArrows}
              onClick={onToggleArrows}
              title="显示/隐藏电子转移弯箭头"
              activeClass="bg-fuchsia-400/24 text-fuchsia-100 border-fuchsia-300/45 shadow-[0_0_14px_rgba(217,70,239,0.25)]"
              icon={<Sparkles className="w-3.5 h-3.5" />}
              label="箭头"
            />
            <CapsuleIconToggle
              active={showMeasurements}
              onClick={onToggleMeasurements}
              title="显示/隐藏实时键长与键角标尺"
              activeClass="bg-emerald-400/22 text-emerald-100 border-emerald-300/45 shadow-[0_0_14px_rgba(52,211,153,0.25)]"
              icon={<Ruler className="w-3.5 h-3.5" />}
              label="测量"
            />

            <button
              type="button"
              onClick={onResetCamera}
              title="重置 3D 摄像机初始视角"
              aria-label="重置视角"
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-slate-300 hover:text-white flex items-center justify-center active:scale-[0.94] transition-all duration-200 ease-liquid"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleHorizontalCamera}
              title="切换横置视角（旋转 90° 沿水平推进）"
              aria-label="横置视角"
              className={`hidden md:flex w-8 h-8 rounded-full border items-center justify-center active:scale-[0.94] transition-all duration-200 ease-liquid ${
                isHorizontalView
                  ? 'bg-indigo-400/24 text-indigo-100 border-indigo-300/45'
                  : 'bg-white/[0.06] hover:bg-white/[0.14] text-slate-300 hover:text-white border-transparent'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onExportPNG}
              title="一键导出纯 3D 透明背景高清 PNG（适配教学 PPT）"
              aria-label="导出透明背景 PNG"
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-emerald-400/20 text-slate-300 hover:text-emerald-200 flex items-center justify-center active:scale-[0.94] transition-all duration-200 ease-liquid"
            >
              <ImageDown className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="w-px h-4 bg-white/[0.12] mx-0.5 shrink-0" />

          {/* 5. 最右侧：一键「课堂纯净演示模式」切换圆钮 */}
          <button
            type="button"
            onClick={onTogglePresentationMode}
            title={
              isPresentationMode
                ? '退出课堂纯净演示模式 (Esc)'
                : '进入课堂纯净演示模式（隐藏两侧面板，仅保留 3D 分子与极简控制胶囊）'
            }
            aria-label={isPresentationMode ? '退出纯净演示模式' : '进入纯净演示模式'}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center active:scale-[0.94] transition-all duration-300 ease-liquid shrink-0 ${
              isPresentationMode
                ? 'bg-gradient-to-tr from-sky-400/30 to-fuchsia-400/30 text-white border-white/45 shadow-[0_0_18px_rgba(56,189,248,0.4)]'
                : 'bg-white/[0.08] hover:bg-white/[0.18] text-slate-200 hover:text-white border-white/[0.14]'
            }`}
          >
            {isPresentationMode ? (
              <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </button>
        </div>
      </div>
    </footer>
  );
};

const CapsuleIconToggle: React.FC<{
  active: boolean;
  onClick: () => void;
  title: string;
  activeClass: string;
  icon: React.ReactNode;
  label: string;
}> = ({ active, onClick, title, activeClass, icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className={`h-8 px-2 sm:px-2.5 rounded-full border inline-flex items-center gap-1 text-[11px] font-medium active:scale-[0.95] transition-all duration-200 ease-liquid ${
      active
        ? activeClass
        : 'bg-white/[0.05] hover:bg-white/[0.12] text-slate-400 hover:text-slate-200 border-transparent'
    }`}
  >
    {icon}
    <span className="hidden xl:inline">{label}</span>
  </button>
);
