import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  Activity,
  Atom,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  List,
} from 'lucide-react';
import { DEFAULT_REACTION_ID, REACTION_MAP } from './data/reactions';
import { BASIC_CURATED_IDS } from './data/catalog';
import { interpolateReactionFrame } from './utils/interpolation';
import { Sidebar, SidebarViewMode } from './components/layout/Sidebar';
import { RightPanel } from './components/layout/RightPanel';
import { BottomControls } from './components/layout/BottomControls';
import { ReactionPlayer, ReactionPlayerHandle } from './components/viewer/ReactionPlayer';
import { ELEMENT_VISUALS } from './utils/elements';
import { handleLiquidPointerLeave, handleLiquidPointerMove } from './utils/specularSheen';

function subscribeToViewport(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

function getViewportLayout() {
  if (window.matchMedia('(min-width: 768px)').matches) return 'wide';
  const { clientWidth, clientHeight } = document.documentElement;
  return clientWidth < clientHeight ? 'portrait' : 'landscape';
}

export const App: React.FC = () => {
  const viewportLayout = useSyncExternalStore(subscribeToViewport, getViewportLayout);
  const isMobile = viewportLayout !== 'wide';
  const [selectedReactionId, setSelectedReactionId] = useState<string>(DEFAULT_REACTION_ID);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);

  // 3D 图层与视角状态
  const [showOrbitals, setShowOrbitals] = useState<boolean>(true);
  const [showArrows, setShowArrows] = useState<boolean>(true);
  const [showMeasurements, setShowMeasurements] = useState<boolean>(true);
  const [resetCameraCount, setResetCameraCount] = useState<number>(0);
  const [horizontalCameraCount, setHorizontalCameraCount] = useState<number>(0);
  const [isHorizontalView, setIsHorizontalView] = useState<boolean>(false);

  // 左侧目录筛选模式：教材章节 / 机理类型 / 基础精选
  const [sidebarMode, setSidebarMode] = useState<SidebarViewMode>('chapter');

  // 桌面宽屏 (>= 1024px) 左右悬浮岛独立折叠状态
  const [isLeftCollapsed, setIsLeftCollapsed] = useState<boolean>(false);
  const [isRightCollapsed, setIsRightCollapsed] = useState<boolean>(false);

  // 窄屏 (< 1024px) 左右滑出抽屉状态，默认收起
  const [isLeftDrawerOpen, setIsLeftDrawerOpen] = useState<boolean>(false);
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState<boolean>(false);

  // 课堂纯净演示模式状态 & 进入前抽屉快照 & 导出提示 Toast
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(false);
  const prevDrawerStateRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });
  const playerRef = useRef<ReactionPlayerHandle>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const reaction = REACTION_MAP[selectedReactionId] ?? REACTION_MAP[DEFAULT_REACTION_ID];

  // 当切换反应时，初始化默认 variant 与播放状态
  useEffect(() => {
    if (reaction.variants && reaction.variants.length > 0) {
      setSelectedVariantId(reaction.variants[0].id);
    } else {
      setSelectedVariantId('');
    }
    setProgress(0);
    setIsPlaying(false);
    setIsHorizontalView(false);
  }, [reaction]);

  const activeVariant = useMemo(() => {
    if (!reaction.variants || reaction.variants.length === 0) return undefined;
    return (
      reaction.variants.find((v) => v.id === selectedVariantId) ?? reaction.variants[0]
    );
  }, [reaction, selectedVariantId]);

  const activeAtoms = useMemo(() => {
    return activeVariant?.atoms ?? reaction.atoms;
  }, [activeVariant, reaction]);

  const activeKeyframes = useMemo(() => {
    return activeVariant ? activeVariant.keyframes : reaction.keyframes ?? [];
  }, [activeVariant, reaction]);

  // 实时插值快照
  const snapshot = useMemo(
    () => interpolateReactionFrame(activeKeyframes, progress),
    [activeKeyframes, progress]
  );

  // RAF 动画循环驱动平滑播放（1x 速度全程约 7.5 秒）
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      setProgress((prev) => {
        const next = prev + dt * 0.135 * speed;
        if (next >= 1) {
          setIsPlaying(false);
          return 1;
        }
        return next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && progress >= 0.999) {
        setProgress(0);
      }
      return !prev;
    });
  }, [progress]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // 一键导出透明背景高清 PNG
  const handleExportPNG = useCallback(async () => {
    const safeTitle = reaction.title
      .replace(/[\\/:*?"<>|\s]+/g, '_')
      .replace(/^_+|_+$/g, '');
    const pct = Math.round(progress * 100);
    const filename = `${safeTitle || 'organic_reaction'}-t${pct}%.png`;
    const ok = await playerRef.current?.exportTransparentPNG(filename);
    if (ok) {
      showToast('已导出纯 3D 透明背景 PNG（可直接拖入 PPT 课件使用）');
    }
  }, [reaction.title, progress, showToast]);

  // 进入课堂纯净演示模式
  const handleEnterPresentation = useCallback(async () => {
    prevDrawerStateRef.current = {
      left: isLeftDrawerOpen,
      right: isRightDrawerOpen,
    };
    setIsLeftDrawerOpen(false);
    setIsRightDrawerOpen(false);
    setIsPresentationMode(true);
    try {
      await document.documentElement.requestFullscreen?.();
    } catch {
      // iOS Safari 等不支持 Fullscreen API 的环境自动降级为无面板纯净模式
    }
  }, [isLeftDrawerOpen, isRightDrawerOpen]);

  // 退出课堂纯净演示模式
  const handleExitPresentation = useCallback(() => {
    setIsPresentationMode(false);
    setIsLeftDrawerOpen(prevDrawerStateRef.current.left);
    setIsRightDrawerOpen(prevDrawerStateRef.current.right);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const handleTogglePresentation = useCallback(() => {
    if (isPresentationMode) {
      handleExitPresentation();
    } else {
      handleEnterPresentation();
    }
  }, [isPresentationMode, handleExitPresentation, handleEnterPresentation]);

  // 监听系统全屏退出事件自动同步退出纯净模式
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsPresentationMode((wasPresenting) => {
          if (wasPresenting) {
            setIsLeftDrawerOpen(prevDrawerStateRef.current.left);
            setIsRightDrawerOpen(prevDrawerStateRef.current.right);
          }
          return false;
        });
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // 支持键盘空格播放/暂停与 Esc 退出纯净模式或关闭窄屏抽屉
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.code === 'Escape') {
          (e.target as HTMLElement).blur();
        }
        return;
      }

      if (e.code === 'Space') {
        if (isMobile && tag === 'BUTTON') return;
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'Escape') {
        if (isPresentationMode) {
          handleExitPresentation();
        } else {
          setIsLeftDrawerOpen(false);
          setIsRightDrawerOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay, isPresentationMode, handleExitPresentation, isMobile]);

  const handleSelectReaction = useCallback((id: string) => {
    setSelectedReactionId(id);
    setIsLeftDrawerOpen(false);
  }, []);

  const toggleLeftDrawer = () => {
    setIsRightDrawerOpen(false);
    setIsLeftDrawerOpen((open) => !open);
  };

  const toggleRightDrawer = () => {
    setIsLeftDrawerOpen(false);
    setIsRightDrawerOpen((open) => !open);
  };

  const closeDrawers = () => {
    setIsLeftDrawerOpen(false);
    setIsRightDrawerOpen(false);
  };

  const handleChangeSidebarMode = useCallback(
    (nextMode: SidebarViewMode) => {
      setSidebarMode(nextMode);
      if (nextMode === 'basic') {
        setShowOrbitals(false);
        const currentRxn = REACTION_MAP[selectedReactionId];
        if (!currentRxn?.basicTeaching) {
          const firstBasicId =
            BASIC_CURATED_IDS.find((id) => Boolean(REACTION_MAP[id]?.basicTeaching)) ??
            Object.values(REACTION_MAP).find((r) => Boolean(r.basicTeaching))?.id;
          if (firstBasicId) {
            setSelectedReactionId(firstBasicId);
          }
        }
      } else {
        setShowOrbitals(true);
      }
    },
    [selectedReactionId]
  );

  const handleSeek = useCallback((t: number) => {
    setIsPlaying(false);
    setProgress(Math.max(0, Math.min(1, t)));
  }, []);

  const handleResetCamera = useCallback(() => {
    setIsHorizontalView(false);
    setResetCameraCount((c) => c + 1);
  }, []);

  const handleToggleHorizontalCamera = useCallback(() => {
    setIsHorizontalView((prev) => {
      const next = !prev;
      if (next) {
        setHorizontalCameraCount((c) => c + 1);
      } else {
        setResetCameraCount((c) => c + 1);
      }
      return next;
    });
  }, []);

  // 当前反应快照中实际出现的原子元素图例
  const presentElements = useMemo(() => {
    const activeIds = new Set(Object.keys(snapshot.positions));
    const set = new Set(
      activeAtoms.filter((a) => activeIds.has(a.id)).map((a) => a.element)
    );
    return Array.from(set);
  }, [activeAtoms, snapshot.positions]);

  const activeIsotopeTag = useMemo(() => {
    const activeIds = new Set(Object.keys(snapshot.positions));
    const found = activeAtoms.find((a) => activeIds.has(a.id) && Boolean(a.isotopeTag));
    return found?.isotopeTag;
  }, [activeAtoms, snapshot.positions]);

  const isMobileSheetOpen = isMobile && !isPresentationMode && isRightDrawerOpen;
  const showDrawerBackdrop = !isPresentationMode && (isLeftDrawerOpen || (!isMobile && isRightDrawerOpen));

  const variantSwitcher = Boolean(reaction.variants?.length) && (
    <div
      onPointerMove={handleLiquidPointerMove}
      onPointerLeave={handleLiquidPointerLeave}
      className="pointer-events-auto liquid-pill rounded-full p-1 max-w-full overflow-x-auto no-scrollbar"
    >
      <div className="relative z-[3] flex items-center gap-1">
        <span className="pl-2 pr-1 text-[11px] font-medium text-sky-200/90 hidden sm:inline-flex items-center gap-1 shrink-0">
          <GitBranch className="w-3 h-3" />
          <span>条件</span>
        </span>
        {reaction.variants?.map((variant) => {
          const isActive = activeVariant?.id === variant.id;
          return (
            <button
              key={variant.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setSelectedVariantId(variant.id);
                setIsPlaying(false);
                setProgress(0);
              }}
              className={`shrink-0 px-2.5 py-1 max-md:min-h-10 rounded-full text-[11px] font-medium transition-all duration-300 ease-liquid active:scale-[0.97] ${
                isActive
                  ? 'bg-white/[0.16] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.48),0_2px_8px_rgba(0,0,0,0.35)]'
                  : 'text-slate-300/80 hover:text-white'
              }`}
            >
              {variant.conditionLabel}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="lab-app fixed inset-0 h-[100dvh] w-screen overflow-hidden night-glow-bg text-slate-100 select-none">
      {/* 0. 全屏铺底 3D 交互舞台：严格隔离在 z-0 层叠上下文，确保内部 zIndexRange={[8, 0]} 标签绝不穿透上方液态玻璃岛 */}
      <main
        className="lab-stage fixed inset-0 w-screen h-[100dvh] z-0 isolate overflow-hidden"
        data-sheet-open={isMobileSheetOpen}
        data-presentation={isPresentationMode}
      >
        <ReactionPlayer
          ref={playerRef}
          reaction={reaction}
          atoms={activeAtoms}
          snapshot={snapshot}
          showOrbitals={showOrbitals}
          showArrows={showArrows}
          showMeasurements={showMeasurements}
          resetCameraCount={resetCameraCount}
          horizontalCameraCount={horizontalCameraCount}
          isHorizontalView={isHorizontalView}
          mobileOrientation={viewportLayout === 'wide' ? undefined : viewportLayout}
          keyframes={activeKeyframes}
        />
      </main>

      {!isPresentationMode && (
        <header
          onPointerMove={handleLiquidPointerMove}
          onPointerLeave={handleLiquidPointerLeave}
          className="mobile-header fixed z-20 liquid-pill rounded-full flex md:hidden items-center gap-2 p-1"
        >
          <button
            type="button"
            aria-label="打开反应目录"
            aria-controls="reaction-catalog"
            aria-expanded={isLeftDrawerOpen}
            onClick={toggleLeftDrawer}
            className="relative z-[3] grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.07] text-sky-200 active:scale-95"
          >
            <List className="size-[18px]" aria-hidden="true" />
          </button>
          <span className="relative z-[3] min-w-0 flex-1 truncate text-center text-[13px] font-semibold text-apple-label">
            {reaction.title}
          </span>
          <button
            type="button"
            aria-label="打开机理讲解"
            aria-controls="reaction-details"
            aria-expanded={isRightDrawerOpen}
            onClick={toggleRightDrawer}
            className="relative z-[3] grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.07] text-fuchsia-200 active:scale-95"
          >
            <Activity className="size-[18px]" aria-hidden="true" />
          </button>
        </header>
      )}

      {/* 顶部悬浮辅助胶囊区（z-20）：窄屏抽屉唤醒钮 / 桌面端折叠态唤醒钮 / 双条件路径切换器 */}
      <div className={`fixed top-[max(0.75rem,env(safe-area-inset-top))] lg:top-4 left-[max(0.75rem,env(safe-area-inset-left))] lg:left-4 right-[max(0.75rem,env(safe-area-inset-right))] lg:right-4 z-20 items-start justify-between gap-2 pointer-events-none ${isPresentationMode ? 'flex' : 'hidden md:flex'}`}>
        {/* 左上角：窄屏「目录」按钮 + 桌面端左侧岛折叠后的唤醒胶囊 */}
        <div className="flex items-center gap-2">
          {!isPresentationMode && (
            <button
              type="button"
              onClick={toggleLeftDrawer}
              onPointerMove={handleLiquidPointerMove}
              onPointerLeave={handleLiquidPointerLeave}
              className="lg:hidden pointer-events-auto liquid-pill rounded-full px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-100 active:scale-[0.96] transition-all duration-300 ease-liquid"
            >
              <span className="relative z-[3] inline-flex items-center gap-1.5">
                <Atom className="w-3.5 h-3.5 text-sky-300" />
                <span>目录</span>
              </span>
            </button>
          )}

          {!isPresentationMode && isLeftCollapsed && (
            <button
              type="button"
              onClick={() => setIsLeftCollapsed(false)}
              onPointerMove={handleLiquidPointerMove}
              onPointerLeave={handleLiquidPointerLeave}
              title="展开左侧反应目录岛"
              className="hidden lg:inline-flex pointer-events-auto liquid-pill rounded-full px-3.5 py-2 items-center gap-1.5 text-xs font-medium text-slate-100 hover:text-white active:scale-[0.96] transition-all duration-300 ease-liquid"
            >
              <span className="relative z-[3] inline-flex items-center gap-1.5">
                <Atom className="w-3.5 h-3.5 text-sky-300" />
                <span>反应目录</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </span>
            </button>
          )}
        </div>

        {/* 正上方中央：当存在双条件反应分支 (variants) 时展示液态胶囊条件切换器；窄屏非纯净模式下附带单行反应标题 */}
        <div className="flex flex-col items-center gap-1.5 min-w-0 max-w-[64vw] sm:max-w-[56vw]">
          {!isPresentationMode && (
            <div className="lg:hidden short-landscape:hidden px-3 py-1 rounded-full bg-black/30 border border-white/[0.08] backdrop-blur-md text-[11px] font-medium text-slate-200 truncate max-w-full">
              {reaction.title}
            </div>
          )}

          {variantSwitcher}
        </div>

        {/* 右上角：窄屏「机理 / PES」按钮 + 桌面端右侧岛折叠后的小巧悬浮卡片钮 */}
        <div className="flex items-center gap-2">
          {!isPresentationMode && (
            <button
              type="button"
              onClick={toggleRightDrawer}
              onPointerMove={handleLiquidPointerMove}
              onPointerLeave={handleLiquidPointerLeave}
              className="lg:hidden pointer-events-auto liquid-pill rounded-full px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-100 active:scale-[0.96] transition-all duration-300 ease-liquid"
            >
              <span className="relative z-[3] inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-fuchsia-300" />
                <span>机理</span>
              </span>
            </button>
          )}

          {!isPresentationMode && isRightCollapsed && (
            <button
              type="button"
              onClick={() => setIsRightCollapsed(false)}
              onPointerMove={handleLiquidPointerMove}
              onPointerLeave={handleLiquidPointerLeave}
              title="展开右侧机理与势能面面板"
              className="hidden lg:inline-flex pointer-events-auto liquid-pill rounded-full px-3.5 py-2 items-center gap-2 text-xs font-medium text-slate-100 hover:text-white active:scale-[0.96] transition-all duration-300 ease-liquid"
            >
              <span className="relative z-[3] inline-flex items-center gap-2">
                <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
                <Activity className="w-3.5 h-3.5 text-fuchsia-300" />
                <span>机理与势能面</span>
                <span className="font-mono tabular-nums text-[11px] text-fuchsia-200 bg-fuchsia-400/15 px-1.5 py-0.5 rounded-full">
                  E={snapshot.energy.toFixed(0)}
                </span>
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 中下偏上 CPK 原子与相位图例 */}
      {!isPresentationMode && (
        <div className="hidden md:flex short-landscape:hidden fixed z-10 left-1/2 -translate-x-1/2 bottom-[4.65rem] pointer-events-none items-center gap-2.5 px-3 py-1 rounded-full bg-black/25 border border-white/[0.06] backdrop-blur-md text-[10.5px] text-slate-300/80 max-w-[54vw] overflow-hidden whitespace-nowrap">
          {presentElements.map((el) => {
            const vis = ELEMENT_VISUALS[el];
            return (
              <span key={el} className="inline-flex items-center gap-1">
                <span
                  className="w-2 h-2 rounded-full border border-white/25"
                  style={{ backgroundColor: vis.color }}
                />
                <span className="font-mono">{el}</span>
                <span className="text-slate-400/80">{vis.nameZh}</span>
              </span>
            );
          })}
          {activeIsotopeTag && (
            <>
              <span className="text-white/15">·</span>
              <span className="inline-flex items-center gap-1 text-amber-200 font-medium">
                <span className="w-2 h-2 rounded-full bg-amber-400 ring-2 ring-amber-300/50" />
                {activeIsotopeTag} 示踪
              </span>
            </>
          )}
          {showOrbitals && (
            <>
              <span className="text-white/15">·</span>
              <span className="inline-flex items-center gap-1 text-sky-300">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                ψ(+)
              </span>
              <span className="inline-flex items-center gap-1 text-rose-300">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                ψ(−)
              </span>
            </>
          )}
        </div>
      )}

      {/* 窄屏目录遮罩覆盖播放栏，目录抽屉保持在遮罩上方。 */}
      <div
        onClick={closeDrawers}
        aria-hidden="true"
        className={`fixed inset-0 z-40 max-md:z-[48] bg-black/60 backdrop-blur-[3px] transition-opacity duration-300 lg:hidden ${
          showDrawerBackdrop ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* 1. 左侧目录悬浮液态玻璃岛 */}
      <Sidebar
        selectedReactionId={selectedReactionId}
        onSelectReaction={handleSelectReaction}
        viewMode={sidebarMode}
        onChangeViewMode={handleChangeSidebarMode}
        isOpen={isLeftDrawerOpen}
        isMobile={isMobile}
        onClose={() => setIsLeftDrawerOpen(false)}
        isPresentationMode={isPresentationMode}
        isDesktopCollapsed={isLeftCollapsed}
        onToggleDesktopCollapse={() => setIsLeftCollapsed((v) => !v)}
      />

      {/* 2. 右侧机理与势能面悬浮液态玻璃岛 */}
      <RightPanel
        reaction={reaction}
        keyframes={activeKeyframes}
        snapshot={snapshot}
        conditionLabel={activeVariant?.conditionLabel}
        mobileVariantSwitcher={isMobile ? variantSwitcher : null}
        equationOverride={activeVariant?.equation}
        equationNoteOverride={activeVariant?.equationNote}
        onSeek={handleSeek}
        isOpen={isRightDrawerOpen}
        isMobile={isMobile}
        onClose={() => setIsRightDrawerOpen(false)}
        isPresentationMode={isPresentationMode}
        isBasicMode={sidebarMode === 'basic'}
        isDesktopCollapsed={isRightCollapsed}
        onToggleDesktopCollapse={() => setIsRightCollapsed((v) => !v)}
      />

      {/* 3. 底部居中 Apple 悬浮液态玻璃大胶囊控制栏 */}
      <BottomControls
        isMobile={isMobile}
        isMobileSheetOpen={isMobileSheetOpen}
        isPlaying={isPlaying}
        speed={speed}
        progress={progress}
        keyframes={activeKeyframes}
        activeKeyframeIndex={snapshot.activeKeyframeIndex}
        showOrbitals={showOrbitals}
        showArrows={showArrows}
        showMeasurements={showMeasurements}
        isHorizontalView={isHorizontalView}
        isPresentationMode={isPresentationMode}
        onTogglePlay={handleTogglePlay}
        onSeek={handleSeek}
        onChangeSpeed={setSpeed}
        onToggleOrbitals={() => setShowOrbitals((v) => !v)}
        onToggleArrows={() => setShowArrows((v) => !v)}
        onToggleMeasurements={() => setShowMeasurements((v) => !v)}
        onResetCamera={handleResetCamera}
        onToggleHorizontalCamera={handleToggleHorizontalCamera}
        onExportPNG={handleExportPNG}
        onTogglePresentationMode={handleTogglePresentation}
      />

      {/* 导出透明 PNG 成功轻量胶囊 Toast 提示 */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="mobile-toast fixed bottom-24 short-landscape:bottom-16 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw] px-4 py-2 rounded-full liquid-pill flex items-center gap-2 text-xs text-emerald-100 pointer-events-none"
        >
          <span className="relative z-[3] inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            <span className="leading-snug">{toastMessage}</span>
          </span>
        </div>
      )}
    </div>
  );
};

export default App;
