import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lock,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { BASIC_CURATED_IDS, TEXTBOOK_CHAPTERS } from '../../data/catalog';
import { REACTION_MAP } from '../../data/reactions';
import { CatalogReactionItem, ReactionData } from '../../types/reaction';
import { handleLiquidPointerLeave, handleLiquidPointerMove } from '../../utils/specularSheen';

export type SidebarViewMode = 'chapter' | 'mechanism' | 'basic';

interface SidebarProps {
  selectedReactionId: string;
  onSelectReaction: (id: string) => void;
  viewMode: SidebarViewMode;
  onChangeViewMode: (mode: SidebarViewMode) => void;
  isOpen?: boolean;
  isMobile?: boolean;
  onClose?: () => void;
  isPresentationMode?: boolean;
  isDesktopCollapsed?: boolean;
  onToggleDesktopCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  selectedReactionId,
  onSelectReaction,
  viewMode,
  onChangeViewMode,
  isOpen = false,
  isMobile = false,
  onClose,
  isPresentationMode = false,
  isDesktopCollapsed = false,
  onToggleDesktopCollapse,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedChapters, setExpandedChapters] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    TEXTBOOK_CHAPTERS.forEach((ch) => {
      initial[ch.chapter] = true;
    });
    return initial;
  });

  const availableCount = useMemo(
    () =>
      TEXTBOOK_CHAPTERS.reduce(
        (sum, ch) => sum + ch.items.filter((i) => i.available).length,
        0
      ),
    []
  );

  const toggleChapter = (ch: number) => {
    setExpandedChapters((prev) => ({ ...prev, [ch]: !prev[ch] }));
  };

  // 按机理类型分组聚合
  const mechanismGroups = useMemo(() => {
    const map = new Map<string, CatalogReactionItem[]>();
    TEXTBOOK_CHAPTERS.forEach((ch) => {
      ch.items.forEach((item) => {
        const list = map.get(item.mechanismType) ?? [];
        list.push(item);
        map.set(item.mechanismType, list);
      });
    });
    return Array.from(map.entries());
  }, []);

  // 聚合所有配置了 basicTeaching 的基础精选反应
  const basicReactions = useMemo(() => {
    const ordered: ReactionData[] = [];
    const visited = new Set<string>();

    BASIC_CURATED_IDS.forEach((id) => {
      const r = REACTION_MAP[id];
      if (r && r.basicTeaching) {
        ordered.push(r);
        visited.add(id);
      }
    });

    Object.values(REACTION_MAP).forEach((r) => {
      if (r.basicTeaching && !visited.has(r.id)) {
        ordered.push(r);
        visited.add(r.id);
      }
    });

    return ordered;
  }, []);

  // 搜索过滤：支持按反应名、章节标题/节号、机理类型、方程式或 ID 实时过滤 36 套反应
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSearchItems = useMemo(() => {
    if (!normalizedQuery) return [];
    const results: Array<{ item: CatalogReactionItem; chapterTitle: string }> = [];
    TEXTBOOK_CHAPTERS.forEach((ch) => {
      ch.items.forEach((item) => {
        const rxn = REACTION_MAP[item.id];
        const haystack = [
          item.title,
          item.textbookSection,
          item.mechanismType,
          item.id,
          ch.title,
          ch.subtitle,
          rxn?.equation ?? '',
          rxn?.equationNote ?? '',
          rxn?.basicTeaching?.title ?? '',
        ]
          .join(' ')
          .toLowerCase();

        if (haystack.includes(normalizedQuery)) {
          results.push({ item, chapterTitle: ch.title });
        }
      });
    });
    return results;
  }, [normalizedQuery]);

  const hiddenDesktop = isPresentationMode || isDesktopCollapsed;
  const mobileDrawerOpen = isMobile && isOpen && !isPresentationMode;

  // ===== 浮动液态玻璃选中指示框（Floating Liquid Glass Indicator） =====
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({
    top: 0,
    left: 0,
    width: 0,
    height: 0,
    visible: false,
  });
  // 首次定位完成前关闭过渡，避免指示框从左上角飞入
  const [indicatorReady, setIndicatorReady] = useState(false);
  // 每次选中递增，用于重新挂载并播放一次斜向镜面扫光
  const [sweepKey, setSweepKey] = useState(0);

  /**
   * 测量当前选中条目相对列表滚动容器的布局位置。
   * 采用 offsetTop / offsetLeft 链式累加（不受面板显隐时 scale 变换影响），
   * 若选中项不在当前视图（如章节已折叠）则淡出指示框。
   */
  const measureIndicator = useCallback(() => {
    const container = listRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(
      `[data-rxn-id="${selectedReactionId}"]`
    );

    let top = 0;
    let left = 0;
    let el: HTMLElement | null = target;
    while (el && el !== container) {
      top += el.offsetTop;
      left += el.offsetLeft;
      el = el.offsetParent as HTMLElement | null;
    }

    if (!target || el !== container) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const next = {
      top,
      left,
      width: target.offsetWidth,
      height: target.offsetHeight,
      visible: true,
    };
    setIndicator((prev) =>
      prev.visible &&
      prev.top === next.top &&
      prev.left === next.left &&
      prev.width === next.width &&
      prev.height === next.height
        ? prev
        : next
    );
  }, [selectedReactionId]);

  useLayoutEffect(() => {
    measureIndicator();
  }, [measureIndicator, viewMode, normalizedQuery, expandedChapters, mobileDrawerOpen]);

  useLayoutEffect(() => {
    if (!mobileDrawerOpen) return;
    const list = listRef.current;
    const selected = list?.querySelector('[aria-current="true"]');
    if (!list || !selected) return;

    const viewport = list.getBoundingClientRect();
    const row = selected.getBoundingClientRect();
    if (row.top < viewport.top) {
      list.scrollTop += row.top - viewport.top - 8;
    } else if (row.bottom > viewport.bottom) {
      list.scrollTop += row.bottom - viewport.bottom + 8;
    }
  }, [mobileDrawerOpen]);

  // 首次成功定位后下一帧再启用弹簧过渡
  useEffect(() => {
    if (indicator.visible && !indicatorReady) {
      const raf = requestAnimationFrame(() => setIndicatorReady(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [indicator.visible, indicatorReady]);

  // 容器尺寸变化（窗口缩放 / 字体加载）时重新测量
  useEffect(() => {
    const container = listRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measureIndicator());
    ro.observe(container);
    if (container.lastElementChild) ro.observe(container.lastElementChild);
    return () => ro.disconnect();
  }, [measureIndicator]);

  /** 点击条目：触发镜面扫光并切换反应 */
  const handleSelect = useCallback(
    (id: string) => {
      setSweepKey((k) => k + 1);
      onSelectReaction(id);
    },
    [onSelectReaction]
  );

  const segmentIndex = viewMode === 'chapter' ? 0 : viewMode === 'mechanism' ? 1 : 2;

  return (
    <aside
      id="reaction-catalog"
      aria-label="反应目录"
      data-open={isOpen && !isPresentationMode}
      onPointerMove={handleLiquidPointerMove}
      onPointerLeave={handleLiquidPointerLeave}
      className={`mobile-catalog fixed z-50 lg:z-30 left-[max(0.75rem,env(safe-area-inset-left))] lg:left-4 top-[max(0.75rem,env(safe-area-inset-top))] lg:top-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] lg:bottom-4 w-[min(19.75rem,86vw)] lg:w-[280px] rounded-[24px] liquid-glass flex flex-col select-none origin-left transition-[transform,opacity] duration-[380ms] ease-liquid ${
        isPresentationMode
          ? '-translate-x-10 scale-[0.96] opacity-0 pointer-events-none'
          : `${
              isOpen
                ? 'translate-x-0 scale-100 opacity-100 pointer-events-auto'
                : '-translate-x-10 scale-[0.96] opacity-0 pointer-events-none'
            } ${
              hiddenDesktop
                ? 'lg:-translate-x-10 lg:scale-[0.96] lg:opacity-0 lg:pointer-events-none'
                : 'lg:translate-x-0 lg:scale-100 lg:opacity-100 lg:pointer-events-auto'
            }`
      }`}
    >
      {/* 桌面端右边缘正中央贴合式液态折叠凸耳（对齐参考图右侧凸耳把手） */}
      {onToggleDesktopCollapse && !hiddenDesktop && (
        <button
          type="button"
          onClick={onToggleDesktopCollapse}
          title="收起左侧反应目录岛"
          aria-label="收起左侧反应目录岛"
          className="hidden lg:flex items-center justify-center absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 w-6 h-12 rounded-r-2xl bg-slate-900/65 hover:bg-white/[0.14] border border-l-0 border-white/25 backdrop-blur-xl text-slate-300 hover:text-white shadow-[4px_0_16px_rgba(0,0,0,0.45)] active:scale-[0.96] transition-all duration-300 ease-liquid"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      )}

      {/* 内部层级提升至 z-[3]，确保在 ::after 镜面流光上方流畅交互 */}
      <div className="relative z-[3] flex flex-col h-full min-h-0 overflow-hidden rounded-[24px]">
        {/* 顶部搜索框 + 液态胶囊分段切换区 */}
        <div className="px-3.5 pt-3.5 pb-2.5 short-landscape:p-2.5 border-b border-white/[0.07] space-y-2.5">
          <div className="flex items-center gap-2">
            {/* 极简无描边半透明液态搜索框 */}
            <div className="flex-1 min-w-0 relative flex items-center rounded-full bg-white/[0.055] hover:bg-white/[0.08] focus-within:bg-white/[0.10] shadow-[inset_0_1px_2px_rgba(0,0,0,0.42),0_1px_0_rgba(255,255,255,0.08)] px-3 py-1.5 max-md:min-h-10 transition-colors duration-300">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`搜索 ${availableCount} 套反应、章节或机理...`}
                aria-label="搜索有机化学反应"
                className="w-full max-md:min-w-0 bg-transparent text-xs max-md:text-base max-md:placeholder:text-xs text-apple-label placeholder:text-apple-tertiary focus:outline-none select-text"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="ml-1 p-0.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 active:scale-[0.92] transition-all"
                  aria-label="清空搜索词"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* 窄屏关闭按钮 */}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="lg:hidden p-1.5 max-md:grid max-md:size-10 max-md:place-items-center rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-slate-300 hover:text-white active:scale-[0.95] transition-all shrink-0"
                aria-label="关闭目录"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* 液态胶囊分段控件：教材章节 / 机理类型 / 基础精选 */}
          <div className="relative grid grid-cols-3 gap-1 p-1 rounded-full bg-black/30 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5),0_1px_0_rgba(255,255,255,0.06)]">
            {/* 真实滑动的液态玻璃胶囊滑块 */}
            <div
              aria-hidden="true"
              className={`liquid-active-pill liquid-spring absolute top-1 bottom-1 left-1 rounded-full pointer-events-none z-0 ${
                segmentIndex === 2 ? 'is-amber' : ''
              }`}
              style={{
                width: 'calc((100% - 1rem) / 3)',
                transform: `translateX(calc(${segmentIndex} * (100% + 0.25rem)))`,
              }}
            />
            <SegmentPillButton
              active={viewMode === 'chapter'}
              onClick={() => onChangeViewMode('chapter')}
              label="教材章节"
            />
            <SegmentPillButton
              active={viewMode === 'mechanism'}
              onClick={() => onChangeViewMode('mechanism')}
              label="机理类型"
            />
            <SegmentPillButton
              active={viewMode === 'basic'}
              onClick={() => onChangeViewMode('basic')}
              label="基础精选"
              accentAmber
            />
          </div>
        </div>

        {/* 中部可滚动反应列表 */}
        <div ref={listRef} className="relative flex-1 min-h-0 overflow-y-auto max-md:overscroll-y-contain px-3 py-2.5">
          {/* 浮动液态玻璃选中指示框：弹簧滑动并形变到新选中项 */}
          <div
            aria-hidden="true"
            className={`liquid-active-pill absolute left-0 top-0 z-0 pointer-events-none ${
              viewMode === 'basic' && !normalizedQuery ? 'rounded-2xl' : 'rounded-xl'
            } ${indicatorReady ? 'liquid-spring' : ''}`}
            style={{
              width: indicator.width,
              height: indicator.height,
              transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
              opacity: indicator.visible ? 1 : 0,
            }}
          >
            {sweepKey > 0 && <span key={sweepKey} className="liquid-sheen-sweep" />}
          </div>

          <div className="space-y-1.5">
          {normalizedQuery ? (
            /* 实时搜索过滤模式 */
            <div className="space-y-1.5">
              <div className="px-2 py-0.5 flex items-center justify-between text-[11px] text-slate-400">
                <span>搜索结果</span>
                <span className="tabular-nums text-sky-300/90">
                  匹配 {filteredSearchItems.length} 项
                </span>
              </div>
              {filteredSearchItems.length === 0 ? (
                <div className="py-10 px-4 text-center text-xs text-slate-400/80">
                  未找到与「{searchQuery.trim()}」匹配的反应，请尝试搜索如 SN2、Diels-Alder、重排、羧酸 等关键词。
                </div>
              ) : (
                filteredSearchItems.map(({ item }) => (
                  <ReactionItemRow
                    key={item.id}
                    item={item}
                    isSelected={selectedReactionId === item.id}
                    onSelect={handleSelect}
                    showSection
                  />
                ))
              )}
            </div>
          ) : (
            <>
              {viewMode === 'chapter' &&
                TEXTBOOK_CHAPTERS.map((ch) => {
                  const isChOpen = !!expandedChapters[ch.chapter];

                  return (
                    <div
                      key={ch.chapter}
                      className="rounded-2xl bg-white/[0.025] border border-white/[0.06] overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => toggleChapter(ch.chapter)}
                        className="w-full px-3 py-2.5 flex items-center gap-2 text-left hover:bg-white/[0.04] active:scale-[0.99] transition-all duration-200 ease-liquid"
                      >
                        <span className="text-slate-400 shrink-0">
                          {isChOpen ? (
                            <ChevronDown className="w-3.5 h-3.5 text-sky-300" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5" />
                          )}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-semibold text-apple-label truncate">
                              {ch.title}
                            </span>
                            <span className="shrink-0 text-[10px] tabular-nums text-apple-secondary">
                              {ch.items.length}
                            </span>
                          </div>
                          <p className="text-[10.5px] text-apple-secondary truncate mt-0.5">
                            {ch.subtitle}
                          </p>
                        </div>
                      </button>

                      {isChOpen && (
                        <div className="px-2 pb-2 pt-0.5 space-y-1">
                          {ch.items.map((item) => (
                            <ReactionItemRow
                              key={item.id}
                              item={item}
                              isSelected={selectedReactionId === item.id}
                              onSelect={handleSelect}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

              {viewMode === 'mechanism' &&
                mechanismGroups.map(([mechType, items]) => (
                  <div
                    key={mechType}
                    className="rounded-2xl bg-white/[0.025] border border-white/[0.06] p-2 space-y-1"
                  >
                    <div className="px-2 py-1 flex items-center justify-between">
                      <span className="text-xs font-semibold text-sky-200/95">
                        {mechType}
                      </span>
                      <span className="text-[10px] tabular-nums text-slate-400">
                        {items.length} 项
                      </span>
                    </div>
                    <div className="space-y-1">
                      {items.map((item) => (
                        <ReactionItemRow
                          key={item.id}
                          item={item}
                          isSelected={selectedReactionId === item.id}
                          onSelect={handleSelect}
                          showSection
                        />
                      ))}
                    </div>
                  </div>
                ))}

              {viewMode === 'basic' && (
                <div className="space-y-2">
                  <div className="px-3 py-2 rounded-2xl bg-amber-400/[0.08] border border-amber-300/20 text-[11px] text-amber-100/90 leading-relaxed">
                    精选高频必考反应，自动隐藏电子云轨道，聚焦<strong className="font-semibold text-amber-200">断键与成键部位</strong>及口诀解析。
                  </div>

                  {basicReactions.map((rxn) => {
                    const isSelected = selectedReactionId === rxn.id;
                    const bt = rxn.basicTeaching!;
                    const hasIsotope = rxn.atoms.some((a) => Boolean(a.isotopeTag));
                    return (
                      <button
                        key={rxn.id}
                        type="button"
                        data-rxn-id={rxn.id}
                        aria-current={isSelected || undefined}
                        onClick={() => handleSelect(rxn.id)}
                        className={`relative z-[1] w-full px-3 py-2.5 rounded-2xl text-left transition-[transform,background-color,box-shadow] duration-300 ease-liquid active:scale-[0.97] ${
                          isSelected
                            ? 'text-white border border-transparent'
                            : 'liquid-hover-item bg-white/[0.03] border border-white/[0.06] text-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs font-semibold text-apple-label leading-snug break-words whitespace-normal">
                            {bt.title}
                          </div>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                              hasIsotope
                                ? 'bg-amber-400/20 text-amber-200 border border-amber-300/40'
                                : 'bg-white/10 text-sky-200 border border-white/15'
                            }`}
                          >
                            {hasIsotope ? '¹⁸O 示踪' : rxn.mechanismType.split(' ')[0]}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-apple-secondary line-clamp-2 leading-relaxed">
                          {bt.bondHints}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
          </div>
        </div>

        {/* 底部极简晶莹统计栏 */}
        <div className="px-4 py-2.5 border-t border-white/[0.08] bg-white/[0.02] flex items-center justify-between text-[11px] text-apple-secondary">
          <span className="flex items-center gap-1.5 truncate">
            <Sparkles className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span className="truncate">王积涛《有机化学》3D 库</span>
          </span>
          <span className="tabular-nums text-apple-secondary shrink-0 ml-2">
            {viewMode === 'basic'
              ? `精选 ${basicReactions.length} 项`
              : `${availableCount} 套机理`}
          </span>
        </div>
      </div>
    </aside>
  );
};

const SegmentPillButton: React.FC<{
  active: boolean;
  onClick: () => void;
  label: string;
  accentAmber?: boolean;
}> = ({ active, onClick, label, accentAmber }) => (
  <button
    type="button"
    onClick={onClick}
    className={`relative z-[1] py-1.5 px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap transition-[color,transform] duration-300 ease-liquid active:scale-[0.95] ${
      active
        ? accentAmber
          ? 'text-amber-50'
          : 'text-white'
        : 'text-apple-secondary hover:text-apple-label'
    }`}
  >
    {label}
  </button>
);

const ReactionItemRow: React.FC<{
  item: CatalogReactionItem;
  isSelected: boolean;
  onSelect: (id: string) => void;
  showSection?: boolean;
}> = ({ item, isSelected, onSelect, showSection }) => {
  if (!item.available) {
    return (
      <div className="px-3 py-2 rounded-xl bg-white/[0.015] flex items-center justify-between gap-2 opacity-50 cursor-not-allowed">
        <div className="min-w-0">
          <div className="text-xs text-slate-400 truncate">{item.title}</div>
          {showSection && (
            <div className="text-[10px] text-slate-500 tabular-nums mt-0.5">
              {item.textbookSection}
            </div>
          )}
        </div>
        <span className="shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] bg-white/[0.06] text-slate-400">
          <Lock className="w-2.5 h-2.5" />
          待上线
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      data-rxn-id={item.id}
      aria-current={isSelected || undefined}
      onClick={() => onSelect(item.id)}
      className={`relative z-[1] w-full px-3 py-2 rounded-xl text-left transition-[transform,background-color,box-shadow] duration-300 ease-liquid active:scale-[0.97] flex items-center justify-between gap-2 ${
        isSelected
          ? 'text-white'
          : 'liquid-hover-item text-apple-label'
      }`}
    >
      <div className="min-w-0">
        <div
          className={`text-xs truncate ${
            isSelected ? 'font-semibold text-white' : 'font-medium'
          }`}
        >
          {item.title}
        </div>
        <div
          className={`text-[10.5px] tabular-nums mt-0.5 ${
            isSelected ? 'text-sky-100/90' : 'text-apple-secondary'
          }`}
        >
          {item.textbookSection}
          {showSection ? ` · ${item.mechanismType}` : ''}
        </div>
      </div>
      <ChevronRight
        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-300 ${
          isSelected ? 'text-sky-200 translate-x-0.5' : 'text-slate-500/60'
        }`}
      />
    </button>
  );
};
