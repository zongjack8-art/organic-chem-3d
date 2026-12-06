import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Ellipsis, ImageDown, Maximize2, Minimize2, Orbit, Pause, Play, RotateCcw, Ruler, Sparkles } from 'lucide-react';
import type { Keyframe } from '../../types/reaction';
import { handleLiquidPointerLeave, handleLiquidPointerMove } from '../../utils/specularSheen';
import type { PlaybackControlsProps } from './BottomControls';

type TimelineStop = { t: number; stageName?: string };
const STOP_COUNT = 5;

function getTimelineStops(keyframes: Keyframe[]): TimelineStop[] {
  if (keyframes.length >= STOP_COUNT) {
    return Array.from({ length: STOP_COUNT }, (_, index) =>
      keyframes[Math.round(index * (keyframes.length - 1) / (STOP_COUNT - 1))]
    );
  }

  // 短时间线保留全部原始关键帧，补充的节点使用现有的连续插值进度。
  const stops: TimelineStop[] = keyframes.map(({ t, stageName }) => ({ t, stageName }));
  if (stops.length < 2) return stops;
  while (stops.length < STOP_COUNT) {
    let widestGap = 0;
    for (let i = 1; i < stops.length - 1; i++) {
      if (stops[i + 1].t - stops[i].t > stops[widestGap + 1].t - stops[widestGap].t) {
        widestGap = i;
      }
    }
    const t = (stops[widestGap].t + stops[widestGap + 1].t) / 2;
    stops.splice(widestGap + 1, 0, { t });
  }
  return stops;
}

function getTrackPosition(stops: TimelineStop[], progress: number) {
  if (!stops.length || progress <= stops[0].t) return 0;
  const nextIndex = stops.findIndex((stop) => stop.t > progress);
  if (nextIndex === -1) return stops.length - 1;

  const start = stops[nextIndex - 1].t;
  const end = stops[nextIndex].t;
  return nextIndex - 1 + (progress - start) / (end - start);
}

type MobileBottomControlsProps = Omit<PlaybackControlsProps, 'activeKeyframeIndex' | 'onChangeSpeed' | 'isHorizontalView' | 'onToggleHorizontalCamera'> & {
  onCycleSpeed: () => void;
};

export const MobileBottomControls: React.FC<MobileBottomControlsProps> = ({
  isPlaying,
  speed,
  progress,
  keyframes,
  showOrbitals,
  showArrows,
  showMeasurements,
  isPresentationMode,
  onTogglePlay,
  onSeek,
  onCycleSpeed,
  onToggleOrbitals,
  onToggleArrows,
  onToggleMeasurements,
  onResetCamera,
  onExportPNG,
  onTogglePresentationMode,
}) => {
  const footerRef = useRef<HTMLElement>(null);
  const [toolsOpen, setToolsOpen] = useState(false);
  const stops = useMemo(() => getTimelineStops(keyframes), [keyframes]);
  const trackPosition = getTrackPosition(stops, progress);

  useEffect(() => {
    if (!toolsOpen) return;

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (event.target instanceof Node && !footerRef.current?.contains(event.target)) {
        setToolsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setToolsOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsidePress, true);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress, true);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [toolsOpen]);

  return (
    <footer ref={footerRef} aria-label="播放与视图控制栏" className="mobile-playback fixed z-30 select-none">
      {toolsOpen && (
        <div
          id="mobile-view-tools"
          role="group"
          aria-label="视图工具"
          onPointerMove={handleLiquidPointerMove}
          onPointerLeave={handleLiquidPointerLeave}
          className="mobile-tools absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 w-max max-w-full liquid-pill rounded-[24px] p-1"
        >
          <div className="relative z-[3] flex flex-wrap items-center justify-center gap-1">
            <ToolButton label="箭头" description="电子转移弯箭头" active={showArrows} onClick={onToggleArrows}>
              <Sparkles className="size-4" aria-hidden="true" />
            </ToolButton>
            <ToolButton label="轨道" description="前线分子轨道" active={showOrbitals} onClick={onToggleOrbitals}>
              <Orbit className="size-4" aria-hidden="true" />
            </ToolButton>
            <ToolButton label="测量" description="实时键长与键角" active={showMeasurements} onClick={onToggleMeasurements}>
              <Ruler className="size-4" aria-hidden="true" />
            </ToolButton>
            <ToolButton label="重置" description="重置视角" onClick={onResetCamera}>
              <RotateCcw className="size-4" aria-hidden="true" />
            </ToolButton>
            <ToolButton label="导出" description="导出透明背景 PNG" onClick={onExportPNG}>
              <ImageDown className="size-4" aria-hidden="true" />
            </ToolButton>
            <ToolButton
              label={isPresentationMode ? '退出' : '演示'}
              description={isPresentationMode ? '退出纯净演示模式' : '进入纯净演示模式'}
              onClick={() => {
                setToolsOpen(false);
                onTogglePresentationMode();
              }}
            >
              {isPresentationMode ? <Minimize2 className="size-4" aria-hidden="true" /> : <Maximize2 className="size-4" aria-hidden="true" />}
            </ToolButton>
          </div>
        </div>
      )}

      <div
        onPointerMove={handleLiquidPointerMove}
        onPointerLeave={handleLiquidPointerLeave}
        className="mobile-playback-capsule liquid-pill rounded-full p-1"
      >
        <div className="relative z-[3] flex items-center gap-1">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? '暂停' : '播放'}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.18] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.62),0_0_16px_rgba(56,189,248,0.28)] active:scale-95"
          >
            {isPlaying ? <Pause className="size-4 fill-current" aria-hidden="true" /> : <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />}
          </button>

          <div role="group" aria-label="反应进度" className="relative flex min-w-0 flex-1 items-center">
            {stops.length > 1 && (
              <div
                className="pointer-events-none absolute top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/[0.14]"
                style={{ insetInline: `${50 / stops.length}%` }}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-fuchsia-400"
                  style={{ width: `${trackPosition / (stops.length - 1) * 100}%` }}
                />
              </div>
            )}
            {stops.map(({ t, stageName }, index) => {
              const current = Math.round(trackPosition) === index;
              const label = stageName ? `跳转至关键帧：${stageName}` : `跳转至 ${Math.round(t * 100)}%`;
              return (
                <button
                  key={t}
                  type="button"
                  aria-label={label}
                  aria-current={current ? 'step' : undefined}
                  title={label}
                  onClick={() => onSeek(t)}
                  className="relative grid h-10 min-w-0 flex-1 place-items-center rounded-full"
                >
                  <span className={`rounded-full ${
                    current ? 'size-2.5 bg-white shadow-[0_0_9px_rgba(125,211,252,0.95)]'
                      : `size-2 ${t <= progress ? 'bg-sky-200' : 'bg-slate-500'}`
                  }`} />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onCycleSpeed}
            aria-label={`切换播放倍速，当前 ${speed} 倍`}
            className="h-10 min-w-10 shrink-0 rounded-full bg-white/[0.07] px-2 font-mono text-xs tabular-nums text-slate-100 active:scale-95"
          >
            {speed}×
          </button>
          <button
            type="button"
            onClick={() => setToolsOpen((open) => !open)}
            aria-label="更多工具"
            aria-expanded={toolsOpen}
            aria-controls={toolsOpen ? 'mobile-view-tools' : undefined}
            className={`grid size-10 shrink-0 place-items-center rounded-full active:scale-95 ${toolsOpen ? 'bg-sky-400/20 text-sky-100' : 'bg-white/[0.07] text-slate-100'}`}
          >
            <Ellipsis className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
};

const ToolButton: React.FC<{
  label: string;
  description: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ label, description, active, onClick, children }) => (
  <button
    type="button"
    aria-label={description}
    aria-pressed={active}
    onClick={onClick}
    className={`flex min-h-10 min-w-10 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[10px] leading-tight active:scale-95 ${active ? 'bg-sky-400/20 text-sky-100' : 'text-slate-200'}`}
  >
    {children}
    <span>{label}</span>
  </button>
);
