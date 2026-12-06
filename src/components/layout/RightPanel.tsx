import React, { useLayoutEffect, useRef } from 'react';
import {
  Activity,
  BookMarked,
  ChevronRight,
  Compass,
  FileText,
  Lightbulb,
  Scissors,
  X,
} from 'lucide-react';
import { Keyframe, ReactionData } from '../../types/reaction';
import { FrameSnapshot } from '../../utils/interpolation';
import { EnergyDiagram } from '../energy/EnergyDiagram';
import { ChemicalEquation } from '../common/ChemicalEquation';
import { handleLiquidPointerLeave, handleLiquidPointerMove } from '../../utils/specularSheen';

interface RightPanelProps {
  reaction: ReactionData;
  keyframes: Keyframe[];
  snapshot: FrameSnapshot;
  conditionLabel?: string;
  mobileVariantSwitcher?: React.ReactNode;
  equationOverride?: string;
  equationNoteOverride?: string;
  onSeek: (t: number) => void;
  isOpen?: boolean;
  isMobile?: boolean;
  onClose?: () => void;
  isPresentationMode?: boolean;
  isBasicMode?: boolean;
  isDesktopCollapsed?: boolean;
  onToggleDesktopCollapse?: () => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  reaction,
  keyframes,
  snapshot,
  conditionLabel,
  mobileVariantSwitcher,
  equationOverride,
  equationNoteOverride,
  onSeek,
  isOpen = false,
  isMobile = false,
  onClose,
  isPresentationMode = false,
  isBasicMode = false,
  isDesktopCollapsed = false,
  onToggleDesktopCollapse,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeEquation = equationOverride ?? reaction.equation;
  const activeEquationNote = equationNoteOverride ?? reaction.equationNote;

  const basicInfo = isBasicMode ? reaction.basicTeaching : undefined;
  const simplifiedStepText =
    basicInfo && basicInfo.simplifiedSteps.length > 0
      ? basicInfo.simplifiedSteps[
          Math.min(snapshot.activeKeyframeIndex, basicInfo.simplifiedSteps.length - 1)
        ]
      : undefined;

  const hiddenDesktop = isPresentationMode || isDesktopCollapsed;

  useLayoutEffect(() => {
    if (isMobile && scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [isMobile, reaction.id, isBasicMode]);

  return (
    <aside
      id="reaction-details"
      aria-label="反应机理与势能面解析"
      data-open={isOpen && !isPresentationMode}
      onPointerMove={handleLiquidPointerMove}
      onPointerLeave={handleLiquidPointerLeave}
      className={`mobile-sheet fixed z-50 lg:z-30 right-[max(0.75rem,env(safe-area-inset-right))] lg:right-4 top-[max(0.75rem,env(safe-area-inset-top))] lg:top-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] lg:bottom-4 w-[min(23.5rem,90vw)] lg:w-[330px] rounded-[24px] liquid-glass flex flex-col origin-right transition-[transform,opacity] duration-[380ms] ease-liquid ${
        isPresentationMode
          ? 'translate-x-10 scale-[0.96] opacity-0 pointer-events-none'
          : `${
              isOpen
                ? 'translate-x-0 scale-100 opacity-100 pointer-events-auto'
                : 'translate-x-10 scale-[0.96] opacity-0 pointer-events-none'
            } ${
              hiddenDesktop
                ? 'lg:translate-x-10 lg:scale-[0.96] lg:opacity-0 lg:pointer-events-none'
                : 'lg:translate-x-0 lg:scale-100 lg:opacity-100 lg:pointer-events-auto'
            }`
      }`}
    >
      {/* 桌面端左边缘正中央贴合式折叠凸耳 */}
      {onToggleDesktopCollapse && !hiddenDesktop && (
        <button
          type="button"
          onClick={onToggleDesktopCollapse}
          title="收起右侧机理与势能面岛"
          aria-label="收起右侧机理与势能面岛"
          className="hidden lg:flex items-center justify-center absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 w-6 h-12 rounded-l-2xl bg-slate-900/65 hover:bg-white/[0.14] border border-r-0 border-white/25 backdrop-blur-xl text-slate-300 hover:text-white shadow-[-4px_0_16px_rgba(0,0,0,0.45)] active:scale-[0.96] transition-all duration-300 ease-liquid"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}

      <div className="relative z-[3] flex flex-col h-full min-h-0 overflow-hidden rounded-[24px] max-md:rounded-b-none">
        {/* 窄屏顶部关闭栏 */}
        <div className="mobile-sheet-header max-md:relative lg:hidden shrink-0 px-4 py-2.5 short-landscape:py-2 border-b border-white/[0.07] flex items-center justify-between">
          <span aria-hidden="true" className="md:hidden absolute left-1/2 top-1.5 -translate-x-1/2 h-1 w-9 rounded-full bg-white/30" />
          <span className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>{basicInfo ? '基础精选断键规律与解析' : '反应机理与势能面解析'}</span>
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 max-md:grid max-md:size-10 max-md:place-items-center max-md:shrink-0 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-slate-300 hover:text-white active:scale-[0.95] transition-all"
              aria-label="关闭解析面板"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* 内部顺滑滚动主体：分层内嵌次级玻璃卡片 (.liquid-subcard rounded-2xl) */}
        <div ref={scrollRef} className="mobile-sheet-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 short-landscape:p-3">
          {mobileVariantSwitcher && <div className="mobile-sheet-conditions mb-2 md:hidden">{mobileVariantSwitcher}</div>}
          {/* 切换反应 / 条件时以 key 重新挂载，播放轻微的平滑淡入过渡 */}
          <div
            key={`${reaction.id}::${conditionLabel ?? ''}::${isBasicMode ? 'basic' : 'full'}`}
            className="mobile-sheet-content liquid-content-fade space-y-3"
          >
          {/* 次级卡片 1：标题、教材归属与总反应方程式 */}
          <div className="liquid-subcard rounded-2xl p-3.5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] tabular-nums font-medium bg-sky-400/15 text-sky-200 border border-sky-300/25">
                  <BookMarked className="w-3 h-3 shrink-0" />
                  <span>{reaction.textbookSection}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-white/[0.07] text-slate-200/90 border border-white/[0.10]">
                  {reaction.mechanismType}
                </span>
              </div>

              {/* 桌面端卡片右上角快捷收起按钮（对齐参考图右上角 ↗/收起角标） */}
              {onToggleDesktopCollapse && (
                <button
                  type="button"
                  onClick={onToggleDesktopCollapse}
                  title="折叠右侧面板"
                  className="hidden lg:inline-flex p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 active:scale-[0.94] transition-all shrink-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div>
              <h2 className="text-[15px] font-semibold tracking-tight text-apple-label leading-snug break-words whitespace-normal">
                {basicInfo ? basicInfo.title : reaction.title}
              </h2>
              {conditionLabel && (
                <div className="mt-1 text-[11.5px] text-amber-200/90 font-medium break-words whitespace-normal">
                  当前条件：{conditionLabel}
                </div>
              )}
            </div>

            <div className="pt-2.5 border-t border-white/[0.08] max-md:overflow-x-auto max-md:overscroll-x-contain">
              <ChemicalEquation equation={activeEquation} note={activeEquationNote} />
            </div>
          </div>

          {/* 基础精选模式专属：核心规律与断键提示次级卡片 */}
          {basicInfo && (
            <div className="liquid-subcard rounded-2xl p-3.5 border-amber-300/25 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                <Lightbulb className="w-4 h-4 text-amber-300 shrink-0" />
                <span>基础教学核心规律与断键提示</span>
              </div>

              <p className="text-xs text-amber-50/95 leading-relaxed select-text break-words whitespace-normal">
                {basicInfo.ruleSummary}
              </p>

              <div className="p-2.5 rounded-xl bg-black/25 border border-emerald-400/25 flex items-start gap-2">
                <Scissors className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                <p className="text-[11px] text-emerald-100/95 leading-relaxed select-text break-words whitespace-normal">
                  {basicInfo.bondHints}
                </p>
              </div>
            </div>
          )}

          {/* 次级卡片 2：势能面曲线 (Potential Energy Surface) —— 青紫渐变发光质感 */}
          <div className="liquid-subcard rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wide text-apple-label truncate">
                势能面曲线 · Potential Energy Surface
              </span>
              <span className="text-xs font-mono tabular-nums font-semibold text-fuchsia-200 bg-fuchsia-500/15 border border-fuchsia-400/25 px-2 py-0.5 rounded-full shrink-0">
                E = {snapshot.energy.toFixed(1)}
              </span>
            </div>

            <EnergyDiagram
              keyframes={keyframes}
              progress={snapshot.t}
              currentEnergy={snapshot.energy}
              onSeek={onSeek}
              allowTouchScroll={isMobile}
            />

            <p className="text-[10.5px] text-apple-tertiary text-center">
              点击或拖动曲线可实时定位过渡态 (TS‡) 与中间体
            </p>
          </div>

          {/* 次级卡片 3：当前机理阶段解说 & 实时构象几何读数 (Properties & Metrics) */}
          <div className="liquid-subcard rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  simplifiedStepText ? 'text-amber-200' : 'text-sky-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>{simplifiedStepText ? '基础分步通俗图解' : '机理阶段解析'}</span>
              </span>
              <span className="text-[11px] font-mono tabular-nums text-slate-300/90 bg-white/[0.06] px-2 py-0.5 rounded-full shrink-0">
                t = {(snapshot.t * 100).toFixed(0)}%
              </span>
            </div>

            <div>
              <div className="text-[13.5px] font-semibold text-apple-label mb-1.5 leading-snug break-words whitespace-normal">
                {snapshot.stageName}
              </div>
              <p className="text-xs text-[rgba(235,235,245,0.82)] leading-relaxed select-text break-words whitespace-normal">
                {simplifiedStepText ?? snapshot.description}
              </p>
            </div>

            {snapshot.measurements.length > 0 && (
              <div className="pt-2.5 border-t border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between text-[11.5px] font-semibold text-slate-200/90">
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                    <span>实时几何读数 · Live Metrics</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  {snapshot.measurements.map((m) => (
                    <div
                      key={m.key}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-between gap-2"
                    >
                      <span className="text-xs text-apple-secondary truncate">
                        {m.label}
                      </span>
                      <span
                        className={`text-xs font-mono tabular-nums font-semibold shrink-0 ${
                          m.type === 'distance'
                            ? 'text-emerald-300'
                            : m.type === 'dihedral'
                            ? 'text-purple-300'
                            : 'text-amber-200'
                        }`}
                      >
                        {m.valueText}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
