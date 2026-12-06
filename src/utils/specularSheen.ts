import React from 'react';

/**
 * 轻量级 60fps 液态玻璃动态镜面流光控制器（零 React 状态重渲染）
 * 直接在 DOM 节点上更新 --mx / --my / --sheen-opacity CSS 自定义属性
 */
export function handleLiquidPointerMove(e: React.PointerEvent<HTMLElement>): void {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  el.style.setProperty('--mx', `${x.toFixed(1)}px`);
  el.style.setProperty('--my', `${y.toFixed(1)}px`);
  el.style.setProperty('--sheen-opacity', '1');
}

export function handleLiquidPointerLeave(e: React.PointerEvent<HTMLElement>): void {
  e.currentTarget.style.setProperty('--sheen-opacity', '0');
}
