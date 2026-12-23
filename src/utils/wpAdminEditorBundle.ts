import type { WordPressPluginConfig } from './wpPluginGenerator';

export function generateWordPressAdminEditorCss(config: WordPressPluginConfig): string {
  return `/* ${config.pluginName} WordPress Admin Visual Editor v${config.version} */
.prosliders-admin-app {
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, sans-serif;
  color: #0f172a;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  margin: 16px 16px 24px 0;
  overflow: hidden;
  height: clamp(680px, calc(100vh - 96px), 980px);
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.prosliders-admin-app *,
.prosliders-admin-app *::before,
.prosliders-admin-app *::after {
  box-sizing: border-box;
}

.prosliders-admin-app.is-fullscreen {
  position: fixed;
  inset: 0;
  z-index: 100000;
  margin: 0;
  border: 0;
  border-radius: 0;
  min-height: 100vh;
  height: 100vh;
  min-height: 100dvh;
  height: 100dvh;
}

.ps-num {
  font-variant-numeric: tabular-nums;
}

/* Buttons */
.ps-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 13px;
  border-radius: 7px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #1e293b;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
}

.ps-btn:hover {
  background: #f1f5f9;
  border-color: #94a3b8;
}

.ps-btn:focus-visible,
.ps-input:focus-visible,
.ps-select:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}

.ps-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ps-btn-primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

.ps-btn-primary:hover {
  background: #1d4ed8;
  border-color: #1d4ed8;
}

.ps-btn-indigo {
  background: #4f46e5;
  border-color: #4f46e5;
  color: #ffffff;
}

.ps-btn-indigo:hover {
  background: #4338ca;
  border-color: #4338ca;
}

.ps-btn-danger {
  background: #ffffff;
  border-color: #fecaca;
  color: #b91c1c;
}

.ps-btn-danger:hover {
  background: #fef2f2;
  border-color: #f87171;
}

.ps-btn-sm {
  min-height: 30px;
  padding: 0 9px;
  font-size: 12px;
  font-weight: 500;
}

.ps-btn-active {
  background: #eff6ff;
  border-color: #2563eb;
  color: #1d4ed8;
}

.ps-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border-radius: 6px;
  border: 1px solid transparent;
  background: transparent;
  color: #475569;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease;
}

.ps-icon-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.ps-icon-btn.is-active {
  background: #eff6ff;
  color: #1d4ed8;
}

.ps-icon-btn.is-danger:hover {
  background: #fef2f2;
  color: #dc2626;
}

.ps-icon-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.ps-ico {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  display: inline-block;
  vertical-align: middle;
}

.ps-segmented {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 8px;
  background: #f1f5f9;
}

.ps-segmented-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  width: 100%;
}

.ps-segmented-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  width: 100%;
}

.ps-seg-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 26px;
  padding: 3px 9px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #475569;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 120ms ease, color 120ms ease, box-shadow 120ms ease;
}

.ps-seg-btn:hover {
  color: #0f172a;
}

.ps-seg-btn.is-active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

/* Header & Toolbars */
.ps-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 16px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
}

.ps-topbar-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.ps-brand {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.ps-brand-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.ps-brand-meta {
  font-size: 12px;
  color: #64748b;
}

.ps-unsaved-dot {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 600;
  color: #b45309;
}

.ps-unsaved-dot::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  background: #d97706;
}

/* Dashboard */
.ps-dashboard-body {
  padding: 20px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.ps-dashboard-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.ps-search {
  min-width: 240px;
  max-width: 340px;
  width: 100%;
}

.ps-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr));
  gap: 16px;
}

.ps-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ps-card-thumb {
  position: relative;
  height: 150px;
  background: #0f172a;
  background-size: cover;
  background-position: center;
}

.ps-card-body {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.ps-card-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.ps-card-meta {
  font-size: 12px;
  color: #64748b;
}

.ps-shortcode-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 6px 8px;
}

.ps-shortcode-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ps-card-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 6px;
  border-top: 1px solid #f1f5f9;
}

/* Editor Workspace */
.ps-add-layer-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.ps-add-layer-label {
  font-size: 11.5px;
  font-weight: 700;
  color: #64748b;
  margin-right: 4px;
}

.ps-workspace {
  display: grid;
  grid-template-columns: 256px minmax(0, 1fr) 310px;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

@media (max-width: 1180px) {
  .ps-workspace {
    grid-template-columns: 224px minmax(0, 1fr) 284px;
  }
}

@media (max-width: 960px) {
  .prosliders-admin-app:not(.is-fullscreen) {
    height: auto;
    overflow: visible;
  }
  .ps-workspace {
    grid-template-columns: 1fr;
    overflow: visible;
  }
  .ps-sidebar-left,
  .ps-sidebar-right,
  .ps-center-col,
  .ps-inspector-body {
    overflow: visible;
  }
  .ps-sidebar-left,
  .ps-sidebar-right {
    border-right: 0;
    border-left: 0;
    border-bottom: 1px solid #e2e8f0;
  }
  .ps-icon-btn {
    width: 36px;
    height: 36px;
  }
}

@media (max-width: 782px) {
  .prosliders-admin-app:not(.is-fullscreen) {
    margin: 10px 0 16px 0;
    border-radius: 6px;
  }
  .ps-topbar {
    padding: 10px 12px;
  }
  .ps-dashboard-body {
    padding: 12px;
  }
  .ps-search {
    min-width: 0;
    max-width: 100%;
  }
  .ps-track-row {
    grid-template-columns: 96px minmax(0, 1fr) 84px;
    gap: 6px;
  }
  .ps-modal-backdrop {
    padding: 10px;
  }
  .ps-modal-head {
    padding: 10px 12px;
  }
  .ps-modal-body {
    padding: 12px;
  }
}

@media (pointer: coarse) {
  .ps-btn {
    min-height: 40px;
  }
  .ps-btn-sm {
    min-height: 36px;
  }
  .ps-icon-btn {
    width: 38px;
    height: 38px;
  }
  .ps-seg-btn {
    min-height: 34px;
  }
}

.ps-sidebar-left,
.ps-sidebar-right {
  background: #ffffff;
  overflow: hidden;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.ps-sidebar-left {
  border-right: 1px solid #e2e8f0;
}

.ps-sidebar-right {
  border-left: 1px solid #e2e8f0;
}

.ps-panel-section {
  padding: 12px;
  border-bottom: 1px solid #e2e8f0;
}

.ps-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 8px;
}

.ps-panel-title {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
}

/* Pinned Static Overlay Card (matches Studio checkerboard thumbnail card) */
.ps-overlay-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  border-radius: 8px;
  padding: 8px;
  margin-bottom: 10px;
  transition: border-color 140ms ease, background-color 140ms ease;
}

.ps-overlay-card.is-empty {
  border-style: dashed;
  border-color: #cbd5e1;
  background: #f8fafc;
}

.ps-overlay-card.is-selected {
  border-color: #6366f1;
  background: #eef2ff;
}

.ps-overlay-main {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
  border: 0;
  background: transparent;
  padding: 0;
  text-align: left;
  cursor: pointer;
}

.ps-overlay-thumb {
  width: 52px;
  height: 36px;
  border-radius: 5px;
  border: 1px solid #c7d2fe;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4f46e5;
  flex-shrink: 0;
  background-color: #ffffff;
  background-image: linear-gradient(45deg, #e0e7ff 25%, transparent 25%),
    linear-gradient(-45deg, #e0e7ff 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #e0e7ff 75%),
    linear-gradient(-45deg, transparent 75%, #e0e7ff 75%);
  background-size: 8px 8px;
  background-position: 0 0, 0 4px, 4px -4px, -4px 0;
}

.ps-overlay-card.is-empty .ps-overlay-thumb {
  border-color: #cbd5e1;
  color: #64748b;
  background-image: linear-gradient(45deg, #e2e8f0 25%, transparent 25%),
    linear-gradient(-45deg, #e2e8f0 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #e2e8f0 75%),
    linear-gradient(-45deg, transparent 75%, #e2e8f0 75%);
}

.ps-overlay-title {
  font-size: 12px;
  font-weight: 600;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ps-overlay-sub {
  font-size: 11px;
  color: #64748b;
}

/* Slide Strip */
.ps-slide-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ps-slide-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 8px;
  border-radius: 7px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  cursor: pointer;
  text-align: left;
}

.ps-slide-item.is-selected {
  border-color: #2563eb;
  background: #eff6ff;
}

.ps-slide-mini {
  width: 44px;
  height: 30px;
  border-radius: 4px;
  background: #0f172a;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}

.ps-slide-info {
  min-width: 0;
  flex: 1;
}

.ps-slide-name {
  font-size: 12px;
  font-weight: 600;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ps-slide-meta {
  font-size: 11px;
  color: #64748b;
}

/* Layer Tree */
.ps-layer-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ps-layer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid transparent;
  background: #f8fafc;
}

.ps-layer-row.is-selected {
  border-color: #2563eb;
  background: #eff6ff;
}

.ps-layer-row.is-overlay-selected {
  border-color: #4f46e5;
  background: #eef2ff;
}

.ps-layer-select-btn {
  border: 0;
  background: transparent;
  text-align: left;
  padding: 0;
  flex: 1;
  min-width: 0;
  cursor: pointer;
  color: #0f172a;
  font-size: 12px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Center Stage & Timeline */
.ps-center-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: #e2e8f0;
}

.ps-stage-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: safe center;
  padding: 20px;
  overflow: auto;
  min-height: 0;
}

.ps-stage-banner {
  flex-shrink: 0;
  width: 100%;
  max-width: 860px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 12px;
  margin-bottom: 10px;
  border-radius: 7px;
  background: #eef2ff;
  border: 1px solid #c7d2fe;
  color: #312e81;
  font-size: 12px;
  font-weight: 600;
}

.ps-canvas-frame {
  flex-shrink: 0;
  position: relative;
  width: 100%;
  max-width: 860px;
  background: #0f172a;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.22);
  user-select: none;
}

.ps-canvas-frame.is-fullwidth {
  max-width: 100%;
}

.ps-canvas-frame.device-tablet {
  max-width: 768px;
}

.ps-canvas-frame.device-mobile {
  max-width: 390px;
}

.ps-content-box {
  position: relative;
  width: 100%;
  height: 100%;
  margin: 0 auto;
  z-index: 5;
}

.ps-safe-guides {
  position: absolute;
  inset: 0;
  z-index: 30;
  pointer-events: none;
  border-left: 1px dashed rgba(125, 211, 252, 0.85);
  border-right: 1px dashed rgba(125, 211, 252, 0.85);
}

.ps-safe-guides-label {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 7px;
  border-radius: 4px;
  background: rgba(15, 23, 42, 0.72);
  color: #bae6fd;
  font-size: 10.5px;
  font-weight: 600;
}

.ps-canvas-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
}

.ps-canvas-bg.is-dimmed {
  opacity: 0.34;
}

.ps-canvas-scrim {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.ps-canvas-overlay-ghost {
  position: absolute;
  inset: 0;
  z-index: 20;
  pointer-events: none;
}

.ps-canvas-layer {
  position: absolute;
  cursor: move;
  touch-action: none;
  border: 1px dashed transparent;
  transition: border-color 120ms ease;
}

.ps-canvas-layer:hover {
  border-color: rgba(255, 255, 255, 0.7);
}

.ps-canvas-layer.is-selected {
  border: 2px solid #2563eb;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.25);
}

.ps-canvas-layer.is-overlay.is-selected {
  border: 2px solid #4f46e5;
  box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.28);
}

.ps-canvas-layer.is-locked {
  cursor: not-allowed;
}

.ps-canvas-grid {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  background-image: linear-gradient(to right, rgba(255, 255, 255, 0.09) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.09) 1px, transparent 1px);
  background-size: 8.333% 10%;
}

.ps-stage-caption {
  width: 100%;
  max-width: 1160px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: #64748b;
}

.ps-stage-caption.is-fullwidth {
  max-width: 100%;
}

.ps-layer-badge {
  position: absolute;
  top: -24px;
  left: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border-radius: 4px;
  background: #2563eb;
  color: #ffffff;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
  pointer-events: none;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.25);
}

.ps-canvas-layer.is-overlay .ps-layer-badge {
  background: #4f46e5;
}

.ps-resize-handle {
  position: absolute;
  top: 50%;
  right: -7px;
  width: 12px;
  height: 28px;
  transform: translateY(-50%);
  border-radius: 3px;
  background: #ffffff;
  border: 2px solid #2563eb;
  cursor: ew-resize;
  touch-action: none;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.25);
}

.ps-resize-handle::before {
  content: "";
  position: absolute;
  inset: -10px;
}

.ps-canvas-layer.is-overlay .ps-resize-handle {
  border-color: #4f46e5;
}

/* Timeline */
.ps-timeline {
  flex-shrink: 0;
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  padding: 10px 14px;
}

.ps-timeline-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.ps-timeline-tracks {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 140px;
  overflow-y: auto;
}

.ps-track-row {
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr) 136px;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
}

.ps-track-bar-bg {
  position: relative;
  height: 14px;
  border-radius: 4px;
  background: #f1f5f9;
  overflow: hidden;
}

.ps-track-bar-fill {
  position: absolute;
  top: 2px;
  bottom: 2px;
  border-radius: 3px;
  background: #2563eb;
}

.ps-track-bar-fill.is-overlay {
  background: #4f46e5;
}

/* Inspector (matches Studio segmented tab bar & density) */
.ps-tabs {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 4px;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}

.ps-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  padding: 7px 6px;
  font-size: 12px;
  font-weight: 500;
  color: #475569;
  cursor: pointer;
  white-space: nowrap;
}

.ps-tab:hover {
  color: #0f172a;
}

.ps-tab.is-active {
  color: #0f172a;
  font-weight: 600;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.ps-inspector-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ps-inspector-divider {
  border-top: 1px solid #f1f5f9;
  padding-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ps-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ps-section-title {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
}

.ps-autofit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  min-height: 32px;
  padding: 5px 10px;
  border-radius: 6px;
  border: 1px solid #bfdbfe;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.ps-autofit-btn:hover {
  background: #dbeafe;
}

.ps-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ps-field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.ps-field-row-3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 6px;
}

.ps-label {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
}

.prosliders-admin-app .ps-input,
.prosliders-admin-app .ps-select,
.prosliders-admin-app .ps-textarea {
  width: 100%;
  max-width: 100%;
  min-height: 32px;
  padding: 5px 8px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #ffffff;
  color: #0f172a;
  font-size: 12px;
  line-height: 1.35;
  box-shadow: none;
}

.ps-textarea {
  min-height: 58px;
  resize: vertical;
  font-family: inherit;
}

.ps-checkbox-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: #334155;
  cursor: pointer;
}

/* Modals & Toast (Dark Live Preview matches Studio LivePreviewModal) */
.ps-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100050;
  background: rgba(2, 6, 23, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.ps-modal {
  width: 100%;
  max-width: 1040px;
  max-height: 92vh;
  max-height: 92dvh;
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 48px rgba(15, 23, 42, 0.35);
}

.ps-modal.is-preview-dark {
  background: #020617;
  border: 1px solid #1e293b;
  color: #f8fafc;
}

.ps-modal.is-preview-dark .ps-modal-head {
  background: #0f172a;
  border-bottom-color: #1e293b;
  color: #ffffff;
}

.ps-modal.is-preview-dark .ps-segmented {
  background: #1e293b;
}

.ps-modal.is-preview-dark .ps-seg-btn {
  color: #cbd5e1;
}

.ps-modal.is-preview-dark .ps-seg-btn.is-active {
  background: #ffffff;
  color: #0f172a;
}

.ps-modal-sm {
  max-width: 540px;
}

.ps-modal-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 18px;
  border-bottom: 1px solid #e2e8f0;
}

.ps-modal-body {
  padding: 18px;
  overflow-y: auto;
}

.ps-preview-stage {
  position: relative;
  margin: 0 auto;
  width: 100%;
  background: #020617;
  border: 1px solid #1e293b;
  border-radius: 10px;
  overflow: hidden;
}

.ps-preview-static-overlay {
  position: absolute;
  inset: 0;
  z-index: 15;
  pointer-events: none;
}

.ps-preview-static-overlay .ps-preview-layer {
  pointer-events: auto;
}

.ps-toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 100100;
  background: #0f172a;
  color: #ffffff;
  padding: 11px 16px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 500;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.3);
}

/* Keyframe animations */
.ps-anim-fade { animation-name: psAdminFade; animation-fill-mode: both; }
.ps-anim-slideUp { animation-name: psAdminSlideUp; animation-fill-mode: both; }
.ps-anim-slideDown { animation-name: psAdminSlideDown; animation-fill-mode: both; }
.ps-anim-slideLeft { animation-name: psAdminSlideLeft; animation-fill-mode: both; }
.ps-anim-slideRight { animation-name: psAdminSlideRight; animation-fill-mode: both; }
.ps-anim-zoomIn { animation-name: psAdminZoomIn; animation-fill-mode: both; }
.ps-anim-blurIn { animation-name: psAdminBlurIn; animation-fill-mode: both; }
.ps-anim-rotateIn { animation-name: psAdminRotateIn; animation-fill-mode: both; }
.ps-anim-revealClip { animation-name: psAdminReveal; animation-fill-mode: both; }
.ps-canvas-media-wrap {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.ps-canvas-media-inner {
  position: absolute;
  inset: 0;
  will-change: transform;
}
.ps-canvas-media-el {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  pointer-events: none;
  user-select: none;
}
.ps-overlay-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 12;
}
.ps-preview-frame-slot {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

@keyframes psAdminFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes psAdminSlideUp { from { opacity: 0; transform: translate3d(0, 26px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes psAdminSlideDown { from { opacity: 0; transform: translate3d(0, -24px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes psAdminSlideLeft { from { opacity: 0; transform: translate3d(28px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes psAdminSlideRight { from { opacity: 0; transform: translate3d(-28px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes psAdminZoomIn { from { opacity: 0; transform: scale3d(0.88, 0.88, 1); } to { opacity: 1; transform: scale3d(1, 1, 1); } }
@keyframes psAdminBlurIn { from { opacity: 0; filter: blur(8px); transform: scale3d(1.03, 1.03, 1); } to { opacity: 1; filter: blur(0); transform: scale3d(1, 1, 1); } }
@keyframes psAdminRotateIn { from { opacity: 0; transform: perspective(600px) rotateX(16deg) translate3d(0, 18px, 0); } to { opacity: 1; transform: perspective(600px) rotateX(0deg) translate3d(0, 0, 0); } }
@keyframes psAdminReveal { from { opacity: 0; clip-path: inset(0 100% 0 0); } to { opacity: 1; clip-path: inset(0 0 0 0); } }
@keyframes psAdminLoopFloat { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -8px, 0); } }
@keyframes psAdminLoopPulse { 0%, 100% { transform: scale3d(1, 1, 1); } 50% { transform: scale3d(1.035, 1.035, 1); } }
@keyframes psAdminKbIn { from { transform: scale3d(1, 1, 1); } to { transform: scale3d(1.12, 1.12, 1); } }
@keyframes psAdminKbOut { from { transform: scale3d(1.12, 1.12, 1); } to { transform: scale3d(1, 1, 1); } }
@keyframes psAdminKbPanLeft { from { transform: scale3d(1.12, 1.12, 1) translate3d(3%, 0, 0); } to { transform: scale3d(1.12, 1.12, 1) translate3d(-3%, 0, 0); } }
@keyframes psAdminKbPanRight { from { transform: scale3d(1.12, 1.12, 1) translate3d(-3%, 0, 0); } to { transform: scale3d(1.12, 1.12, 1) translate3d(3%, 0, 0); } }
@keyframes psAdminTransSlideInNext { from { transform: translate3d(100%, 0, 0); } to { transform: translate3d(0, 0, 0); } }
@keyframes psAdminTransSlideOutNext { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-100%, 0, 0); } }
@keyframes psAdminTransSlideInPrev { from { transform: translate3d(-100%, 0, 0); } to { transform: translate3d(0, 0, 0); } }
@keyframes psAdminTransSlideOutPrev { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(100%, 0, 0); } }
@keyframes psAdminTransFadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes psAdminTransFadeOut { from { opacity: 1; } to { opacity: 0; } }
@keyframes psAdminTransZoomIn { from { opacity: 0; transform: scale3d(1.09, 1.09, 1); } to { opacity: 1; transform: scale3d(1, 1, 1); } }
@keyframes psAdminTransZoomOut { from { opacity: 1; transform: scale3d(1, 1, 1); } to { opacity: 0; transform: scale3d(0.94, 0.94, 1); } }
@keyframes psAdminTransParallaxInNext { from { transform: translate3d(100%, 0, 0); filter: brightness(0.9); } to { transform: translate3d(0, 0, 0); filter: brightness(1); } }
@keyframes psAdminTransParallaxOutNext { from { transform: translate3d(0, 0, 0) scale3d(1, 1, 1); opacity: 1; } to { transform: translate3d(-28%, 0, 0) scale3d(0.96, 0.96, 1); opacity: 0.45; } }
@keyframes psAdminTransParallaxInPrev { from { transform: translate3d(-100%, 0, 0); filter: brightness(0.9); } to { transform: translate3d(0, 0, 0); filter: brightness(1); } }
@keyframes psAdminTransParallaxOutPrev { from { transform: translate3d(0, 0, 0) scale3d(1, 1, 1); opacity: 1; } to { transform: translate3d(28%, 0, 0) scale3d(0.96, 0.96, 1); opacity: 0.45; } }

@media (prefers-reduced-motion: reduce) {
  .ps-preview-stage *, .ps-canvas-frame * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;
}

export function generateWordPressAdminEditorJs(config: WordPressPluginConfig): string {
  return `/**
 * ${config.pluginName} WordPress Admin Visual Editor v${config.version}
 * Zero-dependency drag-and-drop slider builder, Static Overlay editor,
 * WordPress Media Library picker (wp.media), Live Preview, and .ss3 uploader.
 */
(function () {
  'use strict';

  var cfg = window.ProSlidersAdmin || {};
  var root = document.getElementById('prosliders-admin-root');
  if (!root) {
    return;
  }

  var state = {
    view: 'dashboard', // 'dashboard' | 'editor'
    sliders: Array.isArray(cfg.sliders) ? deepClone(cfg.sliders) : [],
    search: '',
    activeProject: null,
    editTarget: 'slide', // 'slide' | 'static-overlay'
    activeSlideIndex: 0,
    selectedLayerId: null,
    device: 'desktop', // 'desktop' | 'tablet' | 'mobile'
    inspectorTab: 'layer', // 'layer' | 'slide' | 'slider'
    isFullscreen: false,
    showGrid: false,
    undoStack: [],
    redoStack: [],
    isDirty: false,
    isSaving: false,
    timelineOpen: true,
    playNonce: 0,
    confirmDeleteId: null,
    previewProject: null,
    previewDevice: 'desktop',
    previewSlideIdx: 0,
    previewPrevSlideIdx: null,
    previewTransDir: 'next',
    previewTransTimer: null,
    previewTimer: null,
    importModalOpen: false,
    importBusy: false,
    importResult: null,
    importError: null,
    syncModalOpen: false,
    syncBusy: false,
    syncError: null,
    syncMeta: cfg.syncMeta && typeof cfg.syncMeta === 'object' ? cfg.syncMeta : null,
    bundledCount: Number.isFinite(Number(cfg.bundledCount)) ? Number(cfg.bundledCount) : 0,
    updaterModalOpen: false,
    updaterBusy: false,
    updaterCheckBusy: false,
    updaterError: null,
    updaterConvertedNotice: '',
    updater: cfg.updater && typeof cfg.updater === 'object' ? deepClone(cfg.updater) : null,
    updaterDraftEnabled: cfg.updater && typeof cfg.updater.enabled === 'boolean' ? cfg.updater.enabled : true,
    updaterDraftSource: cfg.updater && cfg.updater.source === 'github' ? 'github' : 'google-drive',
    updaterDraftFallback: !!(cfg.updater && cfg.updater.fallbackEnabled),
    updaterDraftUrl: (cfg.updater && typeof cfg.updater.manifestUrl === 'string') ? cfg.updater.manifestUrl : '',
    updaterDraftGithubRepo: (cfg.updater && typeof cfg.updater.githubRepo === 'string') ? cfg.updater.githubRepo : '',
    updaterDraftGithubAssetName: (cfg.updater && typeof cfg.updater.githubAssetName === 'string') ? cfg.updater.githubAssetName : '',
    updaterDraftAllowPrereleases: !!(cfg.updater && cfg.updater.allowGithubPrereleases),
    updaterDraftRequireSha256: !!(cfg.updater && cfg.updater.requireSha256),
    updaterDraftGithubToken: '',
    updaterDraftClearGithubToken: false,
    toastMessage: '',
    toastTimer: null,
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uid(prefix) {
    return prefix + '_' + Math.random().toString(36).slice(2, 9);
  }

  function clamp(n, min, max) {
    var num = Number(n);
    if (!Number.isFinite(num)) return min;
    return Math.min(max, Math.max(min, num));
  }

  function sanitizeSafeUrl(raw, allowImageData) {
    if (typeof raw !== 'string') return '';
    var trimmed = raw.trim();
    if (!trimmed) return '';
    if (/[\\r\\n"'()]/.test(trimmed)) return '';
    if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
      return trimmed;
    }
    if (allowImageData && /^data:image\\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
      return trimmed;
    }
    try {
      var parsed = new URL(trimmed, window.location.origin);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
    } catch (e) {
      return '';
    }
    return '';
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var val = attrs[k];
        if (val === undefined || val === null || val === false) return;
        if (k === 'className') {
          node.className = String(val);
        } else if (k === 'text') {
          node.textContent = String(val);
        } else if (k === 'style' && typeof val === 'object') {
          Object.assign(node.style, val);
        } else if (k.indexOf('on') === 0 && typeof val === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), val);
        } else if (k === 'checked' || k === 'disabled' || k === 'selected' || k === 'value') {
          node[k] = val;
        } else {
          node.setAttribute(k, String(val));
        }
      });
    }
    if (Array.isArray(children)) {
      children.forEach(function (child) {
        if (child === null || child === undefined || child === false) return;
        if (typeof child === 'string' || typeof child === 'number') {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      });
    }
    return node;
  }

  var SVG_ICONS = {
    arrowLeft: ['M19 12H5', 'M12 19l-7-7 7-7'],
    monitor: ['M3 4h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z', 'M8 20h8', 'M12 16v4'],
    tablet: ['M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z', 'M12 18h.01'],
    smartphone: ['M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z', 'M12 18h.01'],
    undo: ['M9 14L4 9l5-5', 'M20 20v-7a4 4 0 0 0-4-4H4'],
    redo: ['M15 14l5-5-5-5', 'M4 20v-7a4 4 0 0 1 4-4h12'],
    grid: ['M3 3h18v18H3z', 'M3 9h18', 'M3 15h18', 'M9 3v18', 'M15 3v18'],
    play: ['M6 4l14 8-14 8V4z'],
    save: ['M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z', 'M17 21v-8H7v8', 'M7 3v5h8'],
    maximize: ['M8 3H5a2 2 0 0 0-2 2v3', 'M21 8V5a2 2 0 0 0-2-2h-3', 'M3 16v3a2 2 0 0 0 2 2h3', 'M16 21h3a2 2 0 0 0 2-2v-3'],
    type: ['M4 7V4h16v3', 'M9 20h6', 'M12 4v16'],
    click: ['M9 9l5 12 1.8-5.2L21 14 9 9z', 'M7.2 2.2L8 5.1', 'M5.1 8l-2.9-.8'],
    image: ['M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5z', 'M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M21 15l-5-5L5 21'],
    hash: ['M4 9h16', 'M4 15h16', 'M10 3L8 21', 'M16 3l-2 18'],
    chart: ['M3 3v18h18', 'M18 17V9', 'M13 17V5', 'M8 17v-3'],
    video: ['M2 7a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7z', 'M17 10l5-3v10l-5-3v-4z'],
    square: ['M4 4h16v16H4z'],
    layers: ['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5'],
    eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
    eyeOff: ['M17.94 17.94A10.1 10.1 0 0 1 12 19c-6.5 0-10-7-10-7a18.4 18.4 0 0 1 5.06-5.94', 'M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19', 'M1 1l22 22'],
    lock: ['M5 11h14v10H5z', 'M7 11V7a5 5 0 0 1 10 0v4'],
    unlock: ['M5 11h14v10H5z', 'M7 11V7a5 5 0 0 1 9.9-1'],
    copy: ['M9 9h13v13H9z', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
    trash: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
    plus: ['M12 5v14', 'M5 12h14'],
    wand: ['M15 4V2', 'M15 16v-2', 'M8 9h2', 'M20 9h2', 'M17.8 11.8L19 13', 'M15 9h.01', 'M17.8 6.2L19 5', 'M3 21l9-9', 'M12.2 6.2L11 5'],
    rotate: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
    alignLeft: ['M4 6h16', 'M4 12h10', 'M4 18h14'],
    alignCenter: ['M4 6h16', 'M7 12h10', 'M5 18h14'],
    alignRight: ['M4 6h16', 'M10 12h10', 'M6 18h14'],
    sliders: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M2 14h4', 'M10 8h4', 'M18 16h4'],
    sparkles: ['M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z'],
  };

  function icon(name) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.85');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'ps-ico');
    var paths = SVG_ICONS[name] || [];
    paths.forEach(function (d) {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });
    return svg;
  }

  function showToast(msg) {
    state.toastMessage = msg;
    if (state.toastTimer) window.clearTimeout(state.toastTimer);
    renderToast();
    state.toastTimer = window.setTimeout(function () {
      state.toastMessage = '';
      renderToast();
    }, 3200);
  }

  function renderToast() {
    var existing = document.getElementById('prosliders-admin-toast');
    if (existing) existing.remove();
    if (!state.toastMessage) return;
    document.body.appendChild(
      el('div', { id: 'prosliders-admin-toast', className: 'ps-toast', role: 'status', text: state.toastMessage })
    );
  }

  function apiRequest(endpoint, options) {
    var opts = options || {};
    var headers = Object.assign({ 'X-WP-Nonce': cfg.nonce || '' }, opts.headers || {});
    if (!(opts.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    var base = (cfg.restUrl || '/wp-json/prosliders/v1/').replace(/\\/?$/, '/');
    return fetch(base + endpoint.replace(/^\\//, ''), Object.assign({}, opts, { headers: headers }))
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) {
            throw new Error((data && data.message) || 'WordPress REST request failed (' + res.status + ').');
          }
          return data;
        });
      });
  }

  function openWpMediaLibrary(title, onSelect) {
    if (!window.wp || !window.wp.media) {
      showToast('WordPress Media Library is unavailable on this screen. Paste an image URL instead.');
      return;
    }
    var frame = window.wp.media({
      title: title || 'Select Image',
      button: { text: 'Use Selected Image' },
      library: { type: 'image' },
      multiple: false,
    });
    frame.on('select', function () {
      var attachment = frame.state().get('selection').first();
      if (attachment) {
        var json = attachment.toJSON();
        onSelect({
          url: sanitizeSafeUrl(json.url || '', false),
          alt: json.alt || json.title || '',
        });
      }
    });
    frame.open();
  }

  function getDefaultWidthConfig(type) {
    if (type === 'button') return { widthMode: 'auto', width: 22, fixedWidthPx: 200, minWidthPx: 140, maxWidthPx: 320 };
    if (type === 'heading') return { widthMode: 'range', width: 56, fixedWidthPx: 540, minWidthPx: 260, maxWidthPx: 680 };
    if (type === 'text') return { widthMode: 'range', width: 48, fixedWidthPx: 460, minWidthPx: 240, maxWidthPx: 560 };
    if (type === 'counter') return { widthMode: 'fixed', width: 24, fixedWidthPx: 240, minWidthPx: 180, maxWidthPx: 340 };
    if (type === 'progress') return { widthMode: 'range', width: 38, fixedWidthPx: 360, minWidthPx: 220, maxWidthPx: 420 };
    if (type === 'image') return { widthMode: 'range', width: 36, fixedWidthPx: 380, minWidthPx: 240, maxWidthPx: 480 };
    if (type === 'video') return { widthMode: 'range', width: 36, fixedWidthPx: 400, minWidthPx: 240, maxWidthPx: 480 };
    return { widthMode: 'fixed', width: 8, fixedWidthPx: 88, minWidthPx: 40, maxWidthPx: 240 };
  }

  function computeAutoResponsiveFontSize(desktopSize, layerType, device) {
    var base = Number.isFinite(Number(desktopSize)) ? Number(desktopSize) : 16;
    if (device === 'desktop') return Math.round(clamp(base, 10, 120));
    if (device === 'tablet') {
      var tRatio = base >= 34 ? 0.82 : base >= 22 ? 0.88 : 0.94;
      var tMin = layerType === 'heading' ? 20 : layerType === 'counter' ? 20 : layerType === 'button' ? 13 : 12;
      return Math.round(clamp(Math.max(tMin, base * tRatio), 11, 96));
    }
    var mRatio = base >= 40 ? 0.6 : base >= 28 ? 0.68 : base >= 20 ? 0.78 : 0.88;
    var mMin = layerType === 'heading' ? 20 : layerType === 'counter' ? 18 : layerType === 'button' ? 13 : 12;
    var mMax = layerType === 'heading' ? 34 : layerType === 'counter' ? 30 : 28;
    return Math.round(clamp(Math.min(mMax, Math.max(mMin, base * mRatio)), 11, 72));
  }

  function computeAutoResponsivePadding(desktopPx, axis, layerType, device) {
    var base = Number.isFinite(Number(desktopPx)) ? Math.max(0, Number(desktopPx)) : 0;
    if (device === 'desktop' || base === 0) return Math.round(base);
    var scaled = Math.round(base * (device === 'tablet' ? 0.9 : 0.78));
    if (layerType === 'button') {
      if (axis === 'y' && base >= 10) return Math.max(10, scaled);
      if (axis === 'x' && base >= 14) return Math.max(14, scaled);
    }
    return Math.max(0, scaled);
  }

  function computeAutoResponsiveHeight(desktopHeight, layerType, device) {
    if (desktopHeight === undefined || desktopHeight === null || !Number.isFinite(Number(desktopHeight))) return undefined;
    var h = Number(desktopHeight);
    if (device === 'desktop') return Math.round(h);
    if (layerType === 'shape') {
      if (h <= 12) return Math.round(h);
      return Math.max(8, Math.round(h * (device === 'tablet' ? 0.86 : 0.74)));
    }
    if (layerType === 'image' || layerType === 'video') {
      return Math.max(device === 'tablet' ? 140 : 120, Math.round(h * (device === 'tablet' ? 0.84 : 0.68)));
    }
    return Math.round(h);
  }

  function normalizeWidthMode(raw, fallback) {
    if (raw === 'auto' || raw === 'fixed' || raw === 'percent' || raw === 'range') return raw;
    return fallback || 'percent';
  }

  function createDefaultLayer(type, index) {
    var wDef = getDefaultWidthConfig(type);
    var base = {
      id: uid('lyr'),
      name: type.charAt(0).toUpperCase() + type.slice(1) + ' ' + (index + 1),
      type: type,
      content: 'New Layer',
      subValue: '',
      numericValue: type === 'counter' ? 240 : type === 'progress' ? 98 : undefined,
      positioning: 'absolute',
      x: 7,
      y: clamp(22 + index * 16, 8, 76),
      widthMode: wDef.widthMode,
      width: wDef.width,
      fixedWidthPx: wDef.fixedWidthPx,
      minWidthPx: wDef.minWidthPx,
      maxWidthPx: wDef.maxWidthPx,
      zIndex: index + 2,
      locked: false,
      visible: true,
      style: {
        fontFamily: type === 'heading' || type === 'button' ? 'display' : type === 'counter' ? 'mono' : 'sans',
        fontSize: type === 'heading' ? 42 : type === 'counter' ? 34 : type === 'text' ? 16 : 14,
        fontWeight: type === 'heading' || type === 'counter' ? 700 : type === 'button' || type === 'progress' ? 600 : 400,
        lineHeight: type === 'text' ? 1.6 : 1.15,
        letterSpacing: type === 'heading' ? -0.02 : 0,
        color: type === 'text' ? '#e2e8f0' : '#ffffff',
        backgroundColor: type === 'button' ? '#2563eb' : type === 'counter' ? 'rgba(15, 23, 42, 0.72)' : type === 'shape' ? '#3b82f6' : 'transparent',
        borderColor: type === 'counter' || type === 'image' || type === 'video' ? 'rgba(255,255,255,0.2)' : 'transparent',
        borderWidth: type === 'counter' || type === 'image' || type === 'video' ? 1 : 0,
        borderRadius: type === 'button' ? 8 : type === 'counter' || type === 'image' ? 10 : type === 'shape' ? 2 : 6,
        paddingX: type === 'button' ? 22 : type === 'counter' ? 18 : 0,
        paddingY: type === 'button' ? 12 : type === 'counter' ? 14 : 0,
        textAlign: type === 'button' ? 'center' : 'left',
        opacity: 1,
        shadow: type === 'button' ? 'soft' : type === 'image' || type === 'video' ? 'elevated' : 'none',
      },
      animation: {
        inEffect: type === 'text' ? 'fade' : type === 'button' ? 'zoomIn' : 'slideUp',
        durationMs: 700,
        delayMs: Math.min(index * 180, 1200),
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        loopEffect: 'none',
        loopDurationMs: 2400,
      },
      responsive: {},
    };

    if (type === 'heading') {
      base.content = 'Crafted for Modern WordPress Sites';
      base.y = 24;
      base.responsive = {
        tablet: { fontSize: 34, widthMode: 'range', width: 68, minWidthPx: 240, maxWidthPx: 540 },
        mobile: { fontSize: 26, widthMode: 'range', width: 84, minWidthPx: 220, maxWidthPx: 340, x: 8, y: 18 },
      };
    } else if (type === 'text') {
      base.content = 'Responsive multi-layer slides with keyframe motion, Ken Burns backdrops, and clean shortcode embedding.';
      base.y = 48;
      base.responsive = {
        tablet: { fontSize: 15, widthMode: 'range', width: 62, minWidthPx: 220, maxWidthPx: 480 },
        mobile: { fontSize: 14, widthMode: 'range', width: 84, minWidthPx: 220, maxWidthPx: 340, x: 8, y: 44 },
      };
    } else if (type === 'button') {
      base.content = 'Explore Collection';
      base.subValue = '#explore';
      base.y = 68;
      base.responsive = {
        tablet: { widthMode: 'auto', minWidthPx: 140, maxWidthPx: 300 },
        mobile: { widthMode: 'auto', minWidthPx: 140, maxWidthPx: 280, x: 8, y: 72 },
      };
    } else if (type === 'image') {
      base.content = 'Featured inset visual';
      base.x = 58;
      base.y = 20;
      base.height = 240;
      base.responsive = { tablet: { height: 200 }, mobile: { hidden: true, height: 160 } };
    } else if (type === 'counter') {
      base.content = 'Active Installations';
      base.subValue = '+';
      base.x = 68;
      base.y = 66;
      base.responsive = {
        tablet: { widthMode: 'fixed', fixedWidthPx: 220, fontSize: 30 },
        mobile: { x: 8, y: 74, widthMode: 'fixed', fixedWidthPx: 210, fontSize: 24 },
      };
    } else if (type === 'progress') {
      base.content = 'Core Web Vitals Score';
      base.y = 78;
      base.responsive = {
        mobile: { widthMode: 'range', width: 84, minWidthPx: 200, maxWidthPx: 340, x: 8 },
      };
    } else if (type === 'video') {
      base.content = 'Product Walkthrough (01:45)';
      base.x = 56;
      base.y = 22;
      base.height = 220;
      base.responsive = {
        tablet: { height: 190 },
        mobile: { x: 8, y: 58, widthMode: 'range', width: 84, minWidthPx: 220, maxWidthPx: 340, height: 150 },
      };
    } else if (type === 'shape') {
      base.content = '';
      base.y = 20;
      base.height = 4;
      base.responsive = {
        mobile: { x: 8, y: 14, widthMode: 'fixed', fixedWidthPx: 64 },
      };
    }
    return base;
  }

  function createBlankSlider(name) {
    var cleanName = name || 'New WordPress Slider';
    return {
      id: uid('slider'),
      slug: cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || uid('slider'),
      name: cleanName,
      description: 'Created directly in WordPress Admin with ProSliders.',
      category: 'Custom',
      type: 'simple',
      transition: 'slide',
      width: 1200,
      height: 580,
      tabletHeight: 500,
      mobileHeight: 460,
      layout: {
        mode: 'boxed',
        contentWidthMode: 'theme',
        contentMaxWidth: 1200,
        showSafeAreaGuides: true,
        forceFullWidth: false,
        breakoutContainment: 'contain',
      },
      controls: {
        arrows: true,
        bullets: true,
        thumbnails: false,
        progressBar: true,
        autoplay: true,
        autoplayIntervalMs: 5500,
        pauseOnHover: true,
        loop: true,
        keyboardNavigation: true,
        touchSwipe: true,
      },
      dynamicSource: { enabled: false, sourceType: 'wp_posts', postType: 'post', category: 'all', orderBy: 'date_desc', maxSlides: 5, titleTemplate: '{{title}}', excerptTemplate: '{{excerpt}}', ctaTemplate: 'Read More' },
      slides: [
        {
          id: uid('slide'),
          title: 'Slide 1',
          background: {
            type: 'gradient',
            imageUrl: '',
            imageAlt: '',
            focalX: 50,
            focalY: 50,
            color: '#0f172a',
            gradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #1d4ed8 100%)',
            scrimOpacity: 0.25,
            scrimDirection: 'full',
            kenBurns: 'none',
            kenBurnsDurationSec: 12,
          },
          layers: [
            createDefaultLayer('heading', 0),
            createDefaultLayer('text', 1),
            createDefaultLayer('button', 2),
          ],
          topDivider: { type: 'none', color: '#ffffff', height: 48, flip: false },
          bottomDivider: { type: 'none', color: '#ffffff', height: 48, flip: false },
          particles: 'none',
          parallaxStrength: 0,
        },
      ],
      updatedAt: new Date().toISOString(),
    };
  }

  function resolveProjectLayout(proj) {
    var raw = (proj && proj.layout) || {};
    return {
      mode: raw.mode === 'fullwidth' ? 'fullwidth' : 'boxed',
      contentWidthMode: raw.contentWidthMode === 'custom' ? 'custom' : 'theme',
      contentMaxWidth: clamp(raw.contentMaxWidth !== undefined ? raw.contentMaxWidth : (proj && proj.width) || 1200, 640, 1920),
      showSafeAreaGuides: raw.showSafeAreaGuides !== false,
      forceFullWidth: Boolean(raw.forceFullWidth),
      breakoutContainment: raw.breakoutContainment === 'force' ? 'force' : 'contain',
    };
  }

  function resolveLayerBox(layer, device) {
    var ov = (device !== 'desktop' && layer.responsive && layer.responsive[device]) || {};
    var typeDef = getDefaultWidthConfig(layer.type);
    var desktopMode = normalizeWidthMode(layer.widthMode, 'percent');
    var widthMode = normalizeWidthMode(ov.widthMode, desktopMode);
    var width = clamp(ov.width !== undefined ? ov.width : layer.width, 5, 100);
    var fixedWidthPx = Math.round(clamp(ov.fixedWidthPx !== undefined ? ov.fixedWidthPx : (layer.fixedWidthPx !== undefined ? layer.fixedWidthPx : typeDef.fixedWidthPx), 40, 1600));
    var minWidthPx = Math.round(clamp(ov.minWidthPx !== undefined ? ov.minWidthPx : (layer.minWidthPx !== undefined ? layer.minWidthPx : typeDef.minWidthPx), 40, 1400));
    var rawMax = ov.maxWidthPx !== undefined ? ov.maxWidthPx : (layer.maxWidthPx !== undefined ? layer.maxWidthPx : typeDef.maxWidthPx);
    var maxWidthPx = Math.max(minWidthPx, Math.round(clamp(rawMax, 60, 1600)));

    var baseFont = (layer.style && layer.style.fontSize) || 16;
    var hasManualFont = device !== 'desktop' && ov.fontSize !== undefined;
    var fontSize = device === 'desktop'
      ? Math.round(clamp(baseFont, 10, 120))
      : hasManualFont
      ? Math.round(clamp(ov.fontSize, 10, 120))
      : computeAutoResponsiveFontSize(baseFont, layer.type, device);

    var lineHeight = ov.lineHeight !== undefined ? clamp(ov.lineHeight, 0.9, 2.2) : ((layer.style && layer.style.lineHeight) || 1.25);
    var textAlign = (ov.textAlign === 'left' || ov.textAlign === 'center' || ov.textAlign === 'right')
      ? ov.textAlign
      : ((layer.style && layer.style.textAlign) || 'left');
    var paddingX = ov.paddingX !== undefined
      ? Math.round(clamp(ov.paddingX, 0, 96))
      : computeAutoResponsivePadding((layer.style && layer.style.paddingX) || 0, 'x', layer.type, device);
    var paddingY = ov.paddingY !== undefined
      ? Math.round(clamp(ov.paddingY, 0, 64))
      : computeAutoResponsivePadding((layer.style && layer.style.paddingY) || 0, 'y', layer.type, device);
    var height = ov.height !== undefined
      ? Math.round(clamp(ov.height, 2, 900))
      : computeAutoResponsiveHeight(layer.height, layer.type, device);

    var hasOverrides = device !== 'desktop' && Object.keys(ov).some(function (k) { return ov[k] !== undefined; });

    return {
      x: clamp(ov.x !== undefined ? ov.x : layer.x, 0, 95),
      y: clamp(ov.y !== undefined ? ov.y : layer.y, 0, 92),
      widthMode: widthMode,
      width: width,
      fixedWidthPx: fixedWidthPx,
      minWidthPx: minWidthPx,
      maxWidthPx: maxWidthPx,
      height: height,
      fontSize: fontSize,
      isAutoFontSize: device !== 'desktop' && !hasManualFont,
      lineHeight: lineHeight,
      textAlign: textAlign,
      paddingX: paddingX,
      paddingY: paddingY,
      hidden: Boolean(ov.hidden),
      hasOverrides: hasOverrides,
    };
  }

  function computeLayerWidthStyle(box, scaleRatio) {
    var ratio = Number.isFinite(scaleRatio) ? clamp(scaleRatio, 0.35, 1.5) : 1;
    var safeLeft = Math.round(clamp(box.x, 0, 92) * 10) / 10;
    var avail = safeLeft > 0 ? 'calc(100% - ' + safeLeft + '%)' : '100%';
    if (box.widthMode === 'auto') {
      var aMin = Math.round(box.minWidthPx * ratio);
      var aMax = Math.max(aMin, Math.round(box.maxWidthPx * ratio));
      return {
        width: 'fit-content',
        minWidth: box.minWidthPx > 0 ? 'min(' + avail + ', ' + aMin + 'px)' : '',
        maxWidth: box.maxWidthPx > 0 ? 'min(' + avail + ', ' + aMax + 'px)' : avail,
        boxSizing: 'border-box',
      };
    }
    if (box.widthMode === 'fixed') {
      var fPx = Math.max(24, Math.round(box.fixedWidthPx * ratio));
      return {
        width: 'min(' + avail + ', ' + fPx + 'px)',
        minWidth: '',
        maxWidth: avail,
        boxSizing: 'border-box',
      };
    }
    if (box.widthMode === 'range') {
      var rMin = Math.max(24, Math.round(box.minWidthPx * ratio));
      var rMax = Math.max(rMin, Math.round(box.maxWidthPx * ratio));
      var rPct = Math.round(clamp(box.width, 5, 100) * 10) / 10;
      return {
        width: 'clamp(' + rMin + 'px, ' + rPct + '%, ' + rMax + 'px)',
        minWidth: '',
        maxWidth: avail,
        boxSizing: 'border-box',
      };
    }
    var pPct = Math.round(clamp(box.width, 5, 100) * 10) / 10;
    return {
      width: 'min(' + avail + ', ' + pPct + '%)',
      minWidth: '',
      maxWidth: avail,
      boxSizing: 'border-box',
    };
  }

  function formatWidthLabel(box) {
    if (box.widthMode === 'auto') return 'Auto';
    if (box.widthMode === 'fixed') return Math.round(box.fixedWidthPx) + 'px';
    if (box.widthMode === 'range') return Math.round(box.minWidthPx) + '–' + Math.round(box.maxWidthPx) + 'px';
    return Math.round(box.width) + '%';
  }

  function updateLayerBox(layer, device, patch) {
    var cur = resolveLayerBox(layer, device);
    var nextMin = patch.minWidthPx !== undefined ? Math.round(clamp(patch.minWidthPx, 40, 1400)) : cur.minWidthPx;
    var nextMax = patch.maxWidthPx !== undefined ? Math.round(clamp(patch.maxWidthPx, 60, 1600)) : cur.maxWidthPx;
    if (patch.minWidthPx !== undefined && nextMin > nextMax) nextMax = Math.min(1600, nextMin);
    if (patch.maxWidthPx !== undefined && nextMax < nextMin) nextMin = Math.max(40, nextMax);

    if (device === 'desktop') {
      if (patch.x !== undefined) layer.x = clamp(patch.x, 0, 95);
      if (patch.y !== undefined) layer.y = clamp(patch.y, 0, 92);
      if (patch.widthMode !== undefined) {
        layer.widthMode = normalizeWidthMode(patch.widthMode, 'percent');
        if (layer.fixedWidthPx === undefined) layer.fixedWidthPx = cur.fixedWidthPx;
        if (layer.minWidthPx === undefined) layer.minWidthPx = nextMin;
        if (layer.maxWidthPx === undefined) layer.maxWidthPx = nextMax;
      }
      if (patch.width !== undefined) layer.width = clamp(patch.width, 5, 100);
      if (patch.fixedWidthPx !== undefined) layer.fixedWidthPx = Math.round(clamp(patch.fixedWidthPx, 40, 1600));
      if (patch.minWidthPx !== undefined || patch.maxWidthPx !== undefined) {
        layer.minWidthPx = nextMin;
        layer.maxWidthPx = nextMax;
      }
      if (patch.height !== undefined) layer.height = Math.round(clamp(patch.height, 2, 900));
      if (patch.fontSize !== undefined) layer.style.fontSize = Math.round(clamp(patch.fontSize, 10, 120));
      if (patch.lineHeight !== undefined) layer.style.lineHeight = clamp(patch.lineHeight, 0.9, 2.2);
      if (patch.textAlign !== undefined) layer.style.textAlign = patch.textAlign;
      if (patch.paddingX !== undefined) layer.style.paddingX = Math.round(clamp(patch.paddingX, 0, 96));
      if (patch.paddingY !== undefined) layer.style.paddingY = Math.round(clamp(patch.paddingY, 0, 64));
      if (patch.hidden !== undefined) layer.visible = !patch.hidden;
    } else {
      layer.responsive = layer.responsive || {};
      layer.responsive[device] = layer.responsive[device] || {};
      var target = layer.responsive[device];
      if (patch.x !== undefined) target.x = clamp(patch.x, 0, 95);
      if (patch.y !== undefined) target.y = clamp(patch.y, 0, 92);
      if (patch.widthMode !== undefined) {
        target.widthMode = normalizeWidthMode(patch.widthMode, cur.widthMode);
        if (target.widthMode === 'fixed' && target.fixedWidthPx === undefined) target.fixedWidthPx = cur.fixedWidthPx;
        if ((target.widthMode === 'range' || target.widthMode === 'auto') && target.minWidthPx === undefined) {
          target.minWidthPx = nextMin;
          target.maxWidthPx = nextMax;
        }
      }
      if (patch.width !== undefined) target.width = clamp(patch.width, 5, 100);
      if (patch.fixedWidthPx !== undefined) target.fixedWidthPx = Math.round(clamp(patch.fixedWidthPx, 40, 1600));
      if (patch.minWidthPx !== undefined || patch.maxWidthPx !== undefined) {
        target.minWidthPx = nextMin;
        target.maxWidthPx = nextMax;
      }
      if (patch.height !== undefined) target.height = Math.round(clamp(patch.height, 2, 900));
      if (patch.fontSize !== undefined) target.fontSize = Math.round(clamp(patch.fontSize, 10, 120));
      if (patch.lineHeight !== undefined) target.lineHeight = clamp(patch.lineHeight, 0.9, 2.2);
      if (patch.textAlign !== undefined) target.textAlign = patch.textAlign;
      if (patch.paddingX !== undefined) target.paddingX = Math.round(clamp(patch.paddingX, 0, 96));
      if (patch.paddingY !== undefined) target.paddingY = Math.round(clamp(patch.paddingY, 0, 64));
      if (patch.hidden !== undefined) target.hidden = Boolean(patch.hidden);
    }
  }

  function autoFitLayersForDevice(list, device) {
    if (device === 'desktop' || !Array.isArray(list)) return;
    var isMob = device === 'mobile';
    var ordered = list.slice().sort(function (a, b) { return (a.y || 0) - (b.y || 0) || (a.zIndex || 0) - (b.zIndex || 0); });
    var cursorY = isMob ? 12 : 16;
    ordered.forEach(function (l) {
      var curOv = (l.responsive && l.responsive[device]) || {};
      if (!l.visible || curOv.hidden) return;
      l.responsive = l.responsive || {};
      var nextOv = Object.assign({}, curOv, {
        x: isMob ? 7 : Math.min(l.x || 7, 10),
        y: Math.min(84, Math.round(cursorY)),
        fontSize: computeAutoResponsiveFontSize((l.style && l.style.fontSize) || 16, l.type, device),
        paddingX: computeAutoResponsivePadding((l.style && l.style.paddingX) || 0, 'x', l.type, device),
        paddingY: computeAutoResponsivePadding((l.style && l.style.paddingY) || 0, 'y', l.type, device),
      });
      if (l.type === 'button') {
        nextOv.widthMode = 'auto';
        nextOv.minWidthPx = 140;
        nextOv.maxWidthPx = isMob ? 280 : 320;
        cursorY += isMob ? 15 : 13;
      } else if (l.type === 'heading') {
        nextOv.widthMode = 'range';
        nextOv.width = isMob ? 86 : 74;
        nextOv.minWidthPx = isMob ? 220 : 260;
        nextOv.maxWidthPx = isMob ? 340 : 560;
        cursorY += isMob ? 22 : 19;
      } else if (l.type === 'text') {
        nextOv.widthMode = 'range';
        nextOv.width = isMob ? 86 : 68;
        nextOv.minWidthPx = isMob ? 220 : 240;
        nextOv.maxWidthPx = isMob ? 340 : 500;
        cursorY += isMob ? 20 : 17;
      } else if (l.type === 'shape') {
        nextOv.widthMode = 'fixed';
        nextOv.fixedWidthPx = isMob ? 64 : 80;
        cursorY += 7;
      } else if (l.type === 'counter') {
        nextOv.widthMode = 'fixed';
        nextOv.fixedWidthPx = isMob ? 200 : 220;
        cursorY += isMob ? 18 : 16;
      } else if (l.type === 'progress') {
        nextOv.widthMode = 'range';
        nextOv.width = isMob ? 86 : 64;
        nextOv.minWidthPx = isMob ? 200 : 240;
        nextOv.maxWidthPx = isMob ? 340 : 440;
        cursorY += 14;
      } else {
        nextOv.widthMode = 'range';
        nextOv.width = isMob ? 86 : 48;
        nextOv.minWidthPx = isMob ? 220 : 240;
        nextOv.maxWidthPx = isMob ? 340 : 420;
        nextOv.height = computeAutoResponsiveHeight(l.height, l.type, device);
        cursorY += 24;
      }
      l.responsive[device] = nextOv;
    });
  }

  function pushUndoSnapshot() {
    if (!state.activeProject) return;
    state.undoStack.push(deepClone(state.activeProject));
    if (state.undoStack.length > 24) state.undoStack.shift();
    state.redoStack = [];
  }

  function handleUndo() {
    if (!state.undoStack.length || !state.activeProject) return;
    state.redoStack.push(deepClone(state.activeProject));
    state.activeProject = state.undoStack.pop();
    state.isDirty = true;
    render();
  }

  function handleRedo() {
    if (!state.redoStack.length || !state.activeProject) return;
    state.undoStack.push(deepClone(state.activeProject));
    state.activeProject = state.redoStack.pop();
    state.isDirty = true;
    render();
  }

  function getActiveLayersList() {
    if (!state.activeProject) return [];
    if (state.editTarget === 'static-overlay') {
      return (state.activeProject.staticOverlay && state.activeProject.staticOverlay.layers) || [];
    }
    var slide = state.activeProject.slides[state.activeSlideIndex];
    return (slide && slide.layers) || [];
  }

  function getSelectedLayer() {
    var list = getActiveLayersList();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === state.selectedLayerId) return list[i];
    }
    return null;
  }

  function markDirty() {
    state.isDirty = true;
    if (state.activeProject) {
      state.activeProject.updatedAt = new Date().toISOString();
    }
  }

  function openBuilder(project) {
    state.activeProject = deepClone(project);
    state.view = 'editor';
    state.editTarget = 'slide';
    state.activeSlideIndex = 0;
    state.selectedLayerId =
      (state.activeProject.slides[0] && state.activeProject.slides[0].layers[0] && state.activeProject.slides[0].layers[0].id) || null;
    state.device = 'desktop';
    state.inspectorTab = 'layer';
    state.undoStack = [];
    state.redoStack = [];
    state.isDirty = false;
    render();
  }

  function handleSaveActiveProject() {
    if (!state.activeProject || state.isSaving) return;
    state.isSaving = true;
    render();
    var targetId = encodeURIComponent(state.activeProject.id);
    apiRequest('sliders/' + targetId, {
      method: 'PUT',
      body: JSON.stringify(state.activeProject),
    })
      .then(function (saved) {
        var idx = state.sliders.findIndex(function (s) { return s.id === saved.id; });
        if (idx >= 0) {
          state.sliders[idx] = saved;
        } else {
          state.sliders.unshift(saved);
        }
        state.activeProject = deepClone(saved);
        state.isDirty = false;
        showToast('Saved "' + saved.name + '" to WordPress.');
      })
      .catch(function (err) {
        showToast(err.message || 'Could not save slider.');
      })
      .finally(function () {
        state.isSaving = false;
        render();
      });
  }

  function handleCreateSlider() {
    var fresh = createBlankSlider('Slider ' + (state.sliders.length + 1));
    apiRequest('sliders', {
      method: 'POST',
      body: JSON.stringify(fresh),
    })
      .then(function (created) {
        state.sliders.unshift(created);
        showToast('Created "' + created.name + '".');
        openBuilder(created);
      })
      .catch(function (err) {
        showToast(err.message || 'Could not create slider.');
      });
  }

  function handleDuplicateSlider(project) {
    var copy = deepClone(project);
    copy.id = uid('slider');
    copy.name = project.name + ' (Copy)';
    copy.slug = project.slug + '-copy-' + Math.floor(Math.random() * 90 + 10);
    copy.updatedAt = new Date().toISOString();
    apiRequest('sliders', {
      method: 'POST',
      body: JSON.stringify(copy),
    })
      .then(function (created) {
        state.sliders.unshift(created);
        showToast('Duplicated "' + project.name + '".');
        render();
      })
      .catch(function (err) {
        showToast(err.message || 'Could not duplicate slider.');
      });
  }

  function handleDeleteSlider(project) {
    apiRequest('sliders/' + encodeURIComponent(project.id), {
      method: 'DELETE',
    })
      .then(function () {
        state.sliders = state.sliders.filter(function (s) { return s.id !== project.id; });
        state.confirmDeleteId = null;
        showToast('Deleted "' + project.name + '".');
        render();
      })
      .catch(function (err) {
        showToast(err.message || 'Could not delete slider.');
      });
  }

  function handleSyncBundled(mode) {
    if (state.syncBusy) return;
    state.syncBusy = true;
    state.syncError = null;
    render();
    apiRequest('sync-bundled', {
      method: 'POST',
      body: JSON.stringify({ mode: mode === 'replace' ? 'replace' : 'merge' }),
    })
      .then(function (res) {
        if (res && Array.isArray(res.sliders)) {
          state.sliders = res.sliders;
        }
        if (res && res.syncMeta) {
          state.syncMeta = res.syncMeta;
          if (Number.isFinite(Number(res.syncMeta.bundledCount))) {
            state.bundledCount = Number(res.syncMeta.bundledCount);
          }
        }
        state.syncModalOpen = false;
        var count = (res && res.syncMeta && res.syncMeta.totalCount) || state.sliders.length;
        showToast(
          mode === 'replace'
            ? 'Replaced WordPress sliders with ' + count + ' Studio bundle slider(s).'
            : 'Merged updates from Studio bundle (' + count + ' total slider(s)).'
        );
      })
      .catch(function (err) {
        state.syncError = err.message || 'Could not sync sliders from the plugin Studio bundle.';
      })
      .finally(function () {
        state.syncBusy = false;
        render();
      });
  }

  function normalizeDriveManifestUrl(raw) {
    var trimmed = String(raw || '').trim();
    if (!trimmed) return { ok: true, normalizedUrl: '', wasConverted: false };
    var parsed;
    try {
      parsed = new URL(trimmed);
    } catch (e) {
      return { ok: false, message: 'Enter a valid HTTPS Google Drive link.' };
    }
    if (parsed.protocol !== 'https:') {
      return { ok: false, message: 'Update Manifest URL must use HTTPS (drive.google.com or drive.usercontent.google.com).' };
    }
    var host = (parsed.hostname || '').toLowerCase();
    if (host !== 'drive.google.com' && host !== 'drive.usercontent.google.com' && host !== 'docs.google.com') {
      return { ok: false, message: 'Only trusted Google Drive HTTPS links (drive.google.com or drive.usercontent.google.com) are allowed.' };
    }
    if (/\\/drive\\/(?:u\\/\\d+\\/)?folders\\//i.test(parsed.pathname) || /\\/folderview/i.test(parsed.pathname)) {
      return { ok: false, message: 'That looks like a Google Drive folder link. Paste the share link for prosliders-update-manifest.json instead.' };
    }
    var fileId = '';
    var pathMatch = parsed.pathname.match(/\\/(?:file\\/)?d\\/([a-zA-Z0-9_-]{10,128})(?:\\/|$)/);
    if (pathMatch && pathMatch[1]) {
      fileId = pathMatch[1];
    } else {
      var qId = (parsed.searchParams.get('id') || '').trim();
      if (/^[a-zA-Z0-9_-]{10,128}$/.test(qId)) fileId = qId;
    }
    if (!fileId) {
      return { ok: false, message: 'Could not extract a valid Google Drive file ID (10-128 characters). Paste a Google Drive file share link or direct download URL.' };
    }
    var normalized = 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(fileId);
    return { ok: true, normalizedUrl: normalized, wasConverted: normalized !== trimmed };
  }

  function normalizeGithubRepo(raw) {
    var trimmed = String(raw || '').trim();
    if (!trimmed) return { ok: true, normalizedRepo: '', wasConverted: false };
    var owner = '';
    var repo = '';
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\\/\\//.test(trimmed)) {
      var parsed;
      try {
        parsed = new URL(trimmed);
      } catch (e) {
        return { ok: false, message: 'Enter a valid GitHub repository (owner/repo) or HTTPS github.com URL.' };
      }
      if (parsed.protocol !== 'https:') {
        return { ok: false, message: 'GitHub repository URLs must use HTTPS (https://github.com/owner/repo).' };
      }
      var host = (parsed.hostname || '').toLowerCase();
      if (host !== 'github.com' && host !== 'www.github.com') {
        return { ok: false, message: 'Only github.com repository URLs or owner/repo identifiers are allowed.' };
      }
      var segs = parsed.pathname.split('/').filter(Boolean);
      if (segs.length < 2) {
        return { ok: false, message: 'Include both owner and repository name (e.g. https://github.com/owner/repo).' };
      }
      owner = segs[0];
      repo = segs[1].replace(/\\.git$/i, '');
    } else {
      var cleaned = trimmed.replace(/^\\/+|\\/+$/g, '').replace(/^(?:www\\.)?github\\.com\\//i, '');
      var parts = cleaned.split('/').filter(Boolean);
      if (parts.length < 2) {
        return { ok: false, message: 'Use owner/repo format (for example, acme/prosliders) or paste a github.com URL.' };
      }
      owner = parts[0];
      repo = parts[1].replace(/\\.git$/i, '');
    }
    if (
      !/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/.test(owner) ||
      !/^[a-zA-Z0-9._-]{1,100}$/.test(repo) ||
      repo === '.' ||
      repo === '..' ||
      repo.indexOf('..') !== -1
    ) {
      return { ok: false, message: 'Invalid GitHub owner or repository name. Use owner/repo format.' };
    }
    var normalized = owner + '/' + repo;
    return { ok: true, normalizedRepo: normalized, wasConverted: normalized !== trimmed };
  }

  function handleSaveUpdaterSettings() {
    var src = state.updaterDraftSource === 'github' ? 'github' : 'google-drive';
    var fb = !!state.updaterDraftFallback;
    var normDrive = { ok: true, normalizedUrl: '', wasConverted: false };
    var normRepo = { ok: true, normalizedRepo: '', wasConverted: false };

    if (String(state.updaterDraftUrl || '').trim() || src === 'google-drive') {
      normDrive = normalizeDriveManifestUrl(state.updaterDraftUrl);
      if (!normDrive.ok && (src === 'google-drive' || fb)) {
        state.updaterError = normDrive.message;
        state.updaterConvertedNotice = '';
        render();
        return;
      }
    }

    if (String(state.updaterDraftGithubRepo || '').trim() || src === 'github') {
      normRepo = normalizeGithubRepo(state.updaterDraftGithubRepo);
      if (!normRepo.ok && (src === 'github' || fb)) {
        state.updaterError = normRepo.message;
        state.updaterConvertedNotice = '';
        render();
        return;
      }
    }

    if (normDrive.ok) state.updaterDraftUrl = normDrive.normalizedUrl;
    if (normRepo.ok) state.updaterDraftGithubRepo = normRepo.normalizedRepo;
    state.updaterBusy = true;
    state.updaterError = null;
    state.updaterConvertedNotice =
      src === 'github' && normRepo.wasConverted
        ? 'Normalized GitHub repository to ' + normRepo.normalizedRepo + '.'
        : src === 'google-drive' && normDrive.wasConverted
        ? 'Converted Google Drive share link to direct download URL.'
        : '';
    render();

    var payload = {
      enabled: !!state.updaterDraftEnabled,
      source: src,
      fallbackEnabled: fb,
      manifestUrl: normDrive.ok ? normDrive.normalizedUrl : '',
      githubRepo: normRepo.ok ? normRepo.normalizedRepo : '',
      githubAssetName: String(state.updaterDraftGithubAssetName || '').trim(),
      allowGithubPrereleases: !!state.updaterDraftAllowPrereleases,
      requireSha256: !!state.updaterDraftRequireSha256,
      clearGithubToken: !!state.updaterDraftClearGithubToken,
    };
    if (!state.updaterDraftClearGithubToken && String(state.updaterDraftGithubToken || '').trim()) {
      payload.githubToken = String(state.updaterDraftGithubToken).trim();
    }

    apiRequest('updater', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
      .then(function (res) {
        if (res && typeof res === 'object') {
          state.updater = res;
          state.updaterDraftEnabled = !!res.enabled;
          state.updaterDraftSource = res.source === 'github' ? 'github' : 'google-drive';
          state.updaterDraftFallback = !!res.fallbackEnabled;
          state.updaterDraftUrl = res.manifestUrl || '';
          state.updaterDraftGithubRepo = res.githubRepo || '';
          state.updaterDraftGithubAssetName = res.githubAssetName || '';
          state.updaterDraftAllowPrereleases = !!res.allowGithubPrereleases;
          state.updaterDraftRequireSha256 = !!res.requireSha256;
          state.updaterDraftGithubToken = '';
          state.updaterDraftClearGithubToken = false;
          if (res.wasConverted) {
            state.updaterConvertedNotice =
              state.updaterDraftSource === 'github'
                ? 'Normalized GitHub repository to ' + state.updaterDraftGithubRepo + '.'
                : 'Converted Google Drive share link to direct download URL.';
          }
        }
        showToast('Saved plugin update source settings.');
      })
      .catch(function (err) {
        state.updaterError = err.message || 'Could not save update settings.';
      })
      .finally(function () {
        state.updaterBusy = false;
        render();
      });
  }

  function handleCheckUpdatesNow() {
    state.updaterCheckBusy = true;
    state.updaterError = null;
    render();
    apiRequest('updater/check', { method: 'POST' })
      .then(function (res) {
        if (res && typeof res === 'object') {
          state.updater = res;
          state.updaterDraftEnabled = !!res.enabled;
          state.updaterDraftSource = res.source === 'github' ? 'github' : 'google-drive';
          state.updaterDraftFallback = !!res.fallbackEnabled;
          state.updaterDraftUrl = res.manifestUrl || '';
          state.updaterDraftGithubRepo = res.githubRepo || '';
          state.updaterDraftGithubAssetName = res.githubAssetName || '';
          state.updaterDraftAllowPrereleases = !!res.allowGithubPrereleases;
          state.updaterDraftRequireSha256 = !!res.requireSha256;
          if (res.lastError) {
            state.updaterError = res.lastError;
          } else if (res.updateAvailable) {
            showToast(
              'Update v' +
                (res.remoteVersion || '') +
                ' is available via ' +
                (res.activeSource === 'github' ? 'GitHub Releases' : 'Google Drive') +
                (res.usedFallback ? ' (fallback)' : '') +
                '.'
            );
          } else {
            showToast('ProSliders is up to date (v' + (res.installedVersion || cfg.version || '') + ').');
          }
        }
      })
      .catch(function (err) {
        state.updaterError = err.message || 'Could not check for updates.';
      })
      .finally(function () {
        state.updaterCheckBusy = false;
        render();
      });
  }

  function parseHexRgb(hex, fallback) {
    var fb = fallback || { r: 15, g: 23, b: 42 };
    if (!hex || typeof hex !== 'string') return fb;
    var c = hex.trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(c)) {
      c = c.charAt(0) + c.charAt(0) + c.charAt(1) + c.charAt(1) + c.charAt(2) + c.charAt(2);
    }
    if (!/^[0-9a-f]{6}$/i.test(c)) return fb;
    var n = parseInt(c, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function hexToRgba(hex, alpha, fallbackHex) {
    var rgb = parseHexRgb(hex, parseHexRgb(fallbackHex || '#0f172a'));
    var a = Math.max(0, Math.min(1, Math.round(Number(alpha) * 1000) / 1000));
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + a + ')';
  }

  function getScrimCss(bg) {
    if (!bg) return 'none';
    var op = clamp(bg.scrimOpacity !== undefined ? bg.scrimOpacity : 0, 0, 0.95);
    var dir = bg.scrimDirection || 'full';
    if (dir === 'none' || op <= 0) return 'none';
    var c1 = bg.scrimColor || '#0f172a';
    var c2 = bg.scrimColorEnd || '#1e3a8a';
    var mid = op * 0.55;
    var soft = op * 0.08;
    if (dir === 'left') {
      return 'linear-gradient(90deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 52%, ' + hexToRgba(c1, soft) + ' 100%)';
    }
    if (dir === 'right') {
      return 'linear-gradient(270deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 52%, ' + hexToRgba(c1, soft) + ' 100%)';
    }
    if (dir === 'top') {
      return 'linear-gradient(180deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 48%, ' + hexToRgba(c1, soft * 0.7) + ' 100%)';
    }
    if (dir === 'bottom') {
      return 'linear-gradient(0deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 48%, ' + hexToRgba(c1, soft * 0.7) + ' 100%)';
    }
    if (dir === 'radial') {
      return 'radial-gradient(ellipse at center, ' + hexToRgba(c1, op * 0.12) + ' 0%, ' + hexToRgba(c1, mid) + ' 58%, ' + hexToRgba(c1, op) + ' 100%)';
    }
    if (dir === 'gradient') {
      return 'linear-gradient(135deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c2, op * 0.72) + ' 100%)';
    }
    return hexToRgba(c1, op);
  }

  function getOverlayBackdropCss(overlay) {
    if (!overlay) return null;
    var op = clamp(overlay.backdropOpacity !== undefined ? overlay.backdropOpacity : 0, 0, 0.85);
    var blur = clamp(overlay.backdropBlurPx !== undefined ? overlay.backdropBlurPx : 0, 0, 16);
    if (op <= 0 && blur <= 0) return null;
    var st = {};
    if (op > 0) st.backgroundColor = hexToRgba(overlay.backdropColor || '#0f172a', op);
    if (blur > 0) {
      st.backdropFilter = 'blur(' + blur + 'px)';
      st.webkitBackdropFilter = 'blur(' + blur + 'px)';
    }
    return st;
  }

  function getLayerShadowCss(layer) {
    var st = (layer && layer.style) || {};
    var preset = st.shadow || 'none';
    if (preset === 'none') return {};
    var isGlow = preset === 'glow-soft' || preset === 'glow-strong';
    var color = st.shadowColor || (isGlow ? '#3b82f6' : '#000000');
    var strengthRaw = Number.isFinite(Number(st.shadowStrength)) ? Number(st.shadowStrength) : 60;
    var s = clamp(strengthRaw / 100, 0.05, 1);
    var bgVal = String(st.backgroundColor || '').trim().toLowerCase();
    var hasBg = bgVal !== '' && bgVal !== 'transparent' && bgVal !== 'rgba(0,0,0,0)' && bgVal !== 'rgba(0, 0, 0, 0)';
    var isTextOnly = (layer.type === 'heading' || layer.type === 'text' || layer.type === 'counter') && !hasBg;
    if (preset === 'soft') {
      return isTextOnly
        ? { textShadow: '0 2px ' + Math.round(8 + 6 * s) + 'px ' + hexToRgba(color, 0.35 + 0.35 * s, '#000000') }
        : { boxShadow: '0 ' + Math.round(4 + 4 * s) + 'px ' + Math.round(12 + 10 * s) + 'px -2px ' + hexToRgba(color, 0.18 + 0.25 * s, '#000000') };
    }
    if (preset === 'elevated') {
      return isTextOnly
        ? { textShadow: '0 3px ' + Math.round(10 + 10 * s) + 'px ' + hexToRgba(color, 0.45 + 0.4 * s, '#000000') + ', 0 8px ' + Math.round(20 + 16 * s) + 'px ' + hexToRgba(color, 0.25 + 0.3 * s, '#000000') }
        : { boxShadow: '0 ' + Math.round(10 + 10 * s) + 'px ' + Math.round(24 + 20 * s) + 'px -6px ' + hexToRgba(color, 0.28 + 0.36 * s, '#000000') + ', 0 4px 10px -2px ' + hexToRgba(color, 0.14 + 0.18 * s, '#000000') };
    }
    if (preset === 'glow-soft') {
      return isTextOnly
        ? { textShadow: '0 0 ' + Math.round(8 + 10 * s) + 'px ' + hexToRgba(color, 0.45 + 0.4 * s, '#3b82f6') + ', 0 0 ' + Math.round(18 + 16 * s) + 'px ' + hexToRgba(color, 0.2 + 0.3 * s, '#3b82f6') }
        : { boxShadow: '0 0 ' + Math.round(12 + 14 * s) + 'px ' + hexToRgba(color, 0.3 + 0.38 * s, '#3b82f6') + ', 0 0 ' + Math.round(24 + 18 * s) + 'px -2px ' + hexToRgba(color, 0.16 + 0.24 * s, '#3b82f6') };
    }
    return isTextOnly
      ? { textShadow: '0 0 ' + Math.round(6 + 6 * s) + 'px ' + hexToRgba(color, 0.7 + 0.28 * s, '#3b82f6') + ', 0 0 ' + Math.round(18 + 18 * s) + 'px ' + hexToRgba(color, 0.5 + 0.35 * s, '#3b82f6') + ', 0 0 ' + Math.round(32 + 24 * s) + 'px ' + hexToRgba(color, 0.28 + 0.3 * s, '#3b82f6') }
      : { boxShadow: '0 0 ' + Math.round(10 + 10 * s) + 'px ' + hexToRgba(color, 0.55 + 0.35 * s, '#3b82f6') + ', 0 0 ' + Math.round(26 + 24 * s) + 'px ' + Math.round(1 + 3 * s) + 'px ' + hexToRgba(color, 0.32 + 0.35 * s, '#3b82f6') };
  }

  function getKenBurnsAnimCss(bg) {
    if (!bg || !bg.kenBurns || bg.kenBurns === 'none') return '';
    var dur = Math.max(5, Number(bg.kenBurnsDurationSec) || 12) + 's';
    var map = { zoomIn: 'psAdminKbIn', zoomOut: 'psAdminKbOut', panLeft: 'psAdminKbPanLeft', panRight: 'psAdminKbPanRight' };
    var name = map[bg.kenBurns];
    if (!name) return '';
    var timing = (bg.kenBurns === 'panLeft' || bg.kenBurns === 'panRight') ? 'ease-in-out' : 'ease-out';
    return name + ' ' + dur + ' ' + timing + ' forwards';
  }

  function getSlideTransitionAnimCss(transition, role, dir, durationMs) {
    var dur = clamp(durationMs || 600, 250, 1500) + 'ms';
    var easing = transition === 'fade' ? 'ease-in-out' : 'cubic-bezier(0.22, 1, 0.36, 1)';
    if (transition === 'fade') return (role === 'in' ? 'psAdminTransFadeIn' : 'psAdminTransFadeOut') + ' ' + dur + ' ' + easing + ' both';
    if (transition === 'zoom') return (role === 'in' ? 'psAdminTransZoomIn' : 'psAdminTransZoomOut') + ' ' + dur + ' ' + easing + ' both';
    if (transition === 'parallax-slide') {
      var pName = role === 'in'
        ? (dir === 'prev' ? 'psAdminTransParallaxInPrev' : 'psAdminTransParallaxInNext')
        : (dir === 'prev' ? 'psAdminTransParallaxOutPrev' : 'psAdminTransParallaxOutNext');
      return pName + ' ' + dur + ' ' + easing + ' both';
    }
    var sName = role === 'in'
      ? (dir === 'prev' ? 'psAdminTransSlideInPrev' : 'psAdminTransSlideInNext')
      : (dir === 'prev' ? 'psAdminTransSlideOutPrev' : 'psAdminTransSlideOutNext');
    return sName + ' ' + dur + ' ' + easing + ' both';
  }

  function getLayerAnimCss(layer, playAnimations) {
    if (!playAnimations || !layer || !layer.animation) return '';
    var parts = [];
    var inMap = { fade: 'psAdminFade', slideUp: 'psAdminSlideUp', slideDown: 'psAdminSlideDown', slideLeft: 'psAdminSlideLeft', slideRight: 'psAdminSlideRight', zoomIn: 'psAdminZoomIn', revealClip: 'psAdminReveal', blurIn: 'psAdminBlurIn', rotateIn: 'psAdminRotateIn' };
    var inName = inMap[layer.animation.inEffect];
    var dur = clamp(layer.animation.durationMs || 650, 100, 5000);
    var delay = clamp(layer.animation.delayMs || 0, 0, 10000);
    var easing = layer.animation.easing || 'cubic-bezier(0.16, 1, 0.3, 1)';
    if (inName) {
      parts.push(inName + ' ' + dur + 'ms ' + easing + ' ' + delay + 'ms both');
    }
    if (layer.animation.loopEffect === 'float' || layer.animation.loopEffect === 'pulse') {
      var loopName = layer.animation.loopEffect === 'float' ? 'psAdminLoopFloat' : 'psAdminLoopPulse';
      var loopDur = clamp(layer.animation.loopDurationMs || 3200, 800, 12000);
      parts.push(loopName + ' ' + loopDur + 'ms ease-in-out ' + (delay + dur) + 'ms infinite');
    }
    return parts.join(', ');
  }

  function applySlideBackgroundStyle(node, bg) {
    if (!bg) {
      node.style.background = '#0f172a';
      return;
    }
    node.style.backgroundColor = bg.color || '#0f172a';
    var safeImg = bg.type === 'image' ? sanitizeSafeUrl(bg.imageUrl || '', true) : '';
    if (safeImg) {
      node.style.backgroundImage = 'url("' + safeImg + '")';
      node.style.backgroundPosition = (bg.focalX || 50) + '% ' + (bg.focalY || 50) + '%';
      node.style.backgroundSize = 'cover';
    } else if (bg.type === 'color') {
      node.style.background = bg.color || '#0f172a';
    } else {
      node.style.background = bg.gradient || bg.color || '#0f172a';
    }
  }

  function buildSlideBackdropNode(bg, alt, enableKenBurns, isDimmed) {
    var wrap = el('div', {
      className: 'ps-canvas-bg ps-canvas-media-wrap' + (isDimmed ? ' is-dimmed' : ''),
      style: { backgroundColor: (bg && bg.color) || '#0f172a' },
    });
    if (!bg) return wrap;
    var inner = el('div', { className: 'ps-canvas-media-inner' });
    if (enableKenBurns) {
      var kbCss = getKenBurnsAnimCss(bg);
      if (kbCss) inner.style.animation = kbCss;
    }
    var mediaOp = bg.mediaOpacity !== undefined ? clamp(bg.mediaOpacity, 0, 1) : 1;
    var blurPx = bg.blurPx !== undefined ? clamp(bg.blurPx, 0, 24) : 0;
    var blend = bg.blendMode || 'normal';
    var mediaStyle = {
      opacity: String(mediaOp),
      filter: blurPx > 0 ? 'blur(' + blurPx + 'px)' : 'none',
      transform: blurPx > 0 ? 'scale(1.06)' : 'none',
      mixBlendMode: blend !== 'normal' ? blend : 'normal',
      objectPosition: (bg.focalX !== undefined ? bg.focalX : 50) + '% ' + (bg.focalY !== undefined ? bg.focalY : 50) + '%',
    };
    var safeImg = sanitizeSafeUrl(bg.imageUrl || '', true);
    var safeVid = bg.type === 'video' ? sanitizeSafeUrl(bg.videoUrl || '', false) : '';
    if (bg.type === 'video' && safeVid) {
      var vid = document.createElement('video');
      vid.className = 'ps-canvas-media-el';
      vid.src = safeVid;
      vid.autoplay = true;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      if (safeImg) vid.poster = safeImg;
      Object.assign(vid.style, mediaStyle);
      inner.appendChild(vid);
    } else if ((bg.type === 'image' || bg.type === 'video') && safeImg) {
      var img = el('img', { src: safeImg, alt: bg.imageAlt || alt || 'Slide background', className: 'ps-canvas-media-el', style: mediaStyle });
      inner.appendChild(img);
    } else if (bg.type === 'gradient') {
      inner.appendChild(el('div', {
        style: {
          width: '100%',
          height: '100%',
          backgroundImage: bg.gradient || 'none',
          opacity: mediaStyle.opacity,
          filter: mediaStyle.filter,
          transform: mediaStyle.transform,
          mixBlendMode: mediaStyle.mixBlendMode,
        },
      }));
    }
    wrap.appendChild(inner);
    return wrap;
  }

  function buildLayerContentNode(layer, box, scaleRatio, isPreview) {
    var ratio = Number.isFinite(scaleRatio) ? clamp(scaleRatio, 0.45, 1.2) : 1;
    var fontSize = Math.max(11, Math.round(box.fontSize * ratio));
    var padX = Math.round(box.paddingX * ratio);
    var padY = Math.round(box.paddingY * ratio);
    var resolvedH = box.height !== undefined
      ? (layer.type === 'shape' && box.height <= 12 ? box.height : Math.max(20, Math.round(box.height * ratio)))
      : undefined;
    var fam = (layer.style && layer.style.fontFamily) || 'sans';
    var fontStack = fam === 'mono'
      ? 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
      : fam === 'display'
      ? '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      : 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    var shadowCss = getLayerShadowCss(layer);

    var wrap = el('div', {
      style: {
        fontFamily: fontStack,
        color: (layer.style && layer.style.color) || '#ffffff',
        fontSize: fontSize + 'px',
        fontWeight: String((layer.style && layer.style.fontWeight) || 500),
        lineHeight: String(box.lineHeight || 1.25),
        letterSpacing: ((layer.style && layer.style.letterSpacing) || 0) + 'em',
        textAlign: box.textAlign || 'left',
        opacity: String(layer.style && layer.style.opacity !== undefined ? layer.style.opacity : 1),
        backgroundColor:
          layer.style && layer.style.backgroundColor && layer.style.backgroundColor !== 'transparent'
            ? layer.style.backgroundColor
            : 'transparent',
        borderColor: (layer.style && layer.style.borderColor) || 'transparent',
        borderWidth: (layer.style && layer.style.borderWidth > 0) ? layer.style.borderWidth + 'px' : '0px',
        borderStyle: (layer.style && layer.style.borderWidth > 0) ? 'solid' : 'none',
        borderRadius: ((layer.style && layer.style.borderRadius) || 0) + 'px',
        padding: padY + 'px ' + padX + 'px',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflowWrap: 'break-word',
        textShadow: shadowCss.textShadow || 'none',
        boxShadow: shadowCss.boxShadow || 'none',
      },
    });

    if (layer.type === 'button') {
      wrap.style.display = 'inline-flex';
      wrap.style.alignItems = 'center';
      wrap.style.justifyContent = box.textAlign === 'left' ? 'flex-start' : box.textAlign === 'right' ? 'flex-end' : 'center';
      wrap.style.width = '100%';
      wrap.style.minHeight = '40px';
      var safeHref = sanitizeSafeUrl(layer.subValue || '#', false) || '#';
      if (isPreview) {
        var link = el('a', {
          href: safeHref,
          text: layer.content || 'Button',
          style: { color: 'inherit', textDecoration: 'none', display: 'inline-block', maxWidth: '100%' },
        });
        wrap.appendChild(link);
      } else {
        wrap.textContent = layer.content || 'Button';
      }
    } else if (layer.type === 'image') {
      var safeSrc = sanitizeSafeUrl(layer.subValue || '', true);
      if (safeSrc) {
        wrap.appendChild(
          el('img', {
            src: safeSrc,
            alt: layer.content || 'Layer image',
            style: { width: '100%', height: (resolvedH || 160) + 'px', objectFit: 'cover', display: 'block', borderRadius: ((layer.style && layer.style.borderRadius) || 4) + 'px' },
          })
        );
      } else {
        wrap.style.border = '1px dashed rgba(255,255,255,0.45)';
        wrap.style.padding = '16px 10px';
        wrap.style.textAlign = 'center';
        wrap.textContent = layer.content || 'Choose Image in Inspector';
      }
    } else if (layer.type === 'counter') {
      wrap.appendChild(
        el('div', {
          className: 'ps-num',
          text: String(layer.numericValue || 0) + (layer.subValue || ''),
          style: { fontSize: Math.round(fontSize * 1.1) + 'px', fontWeight: '700', lineHeight: '1.05' },
        })
      );
      wrap.appendChild(el('div', { text: layer.content || 'Metric', style: { fontSize: Math.max(11, Math.round(fontSize * 0.38)) + 'px', opacity: '0.82', marginTop: '4px' } }));
    } else if (layer.type === 'progress') {
      var pct = clamp(layer.numericValue || 70, 0, 100);
      wrap.style.textShadow = 'none';
      wrap.style.boxShadow = 'none';
      wrap.appendChild(
        el('div', {
          style: { display: 'flex', justifyContent: 'space-between', gap: '8px', fontSize: Math.max(12, fontSize) + 'px', marginBottom: '5px', textShadow: shadowCss.textShadow || 'none' },
        }, [
          el('span', { text: layer.content || 'Progress', style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }),
          el('span', { className: 'ps-num', text: pct + '%' }),
        ])
      );
      wrap.appendChild(
        el('div', {
          style: { height: '9px', borderRadius: '999px', background: 'rgba(255,255,255,0.22)', overflow: 'hidden', boxShadow: shadowCss.boxShadow || 'none' },
        }, [
          el('div', { style: { width: pct + '%', height: '100%', background: (layer.style && layer.style.backgroundColor && layer.style.backgroundColor !== 'transparent') ? layer.style.backgroundColor : '#2563eb' } }),
        ])
      );
    } else if (layer.type === 'shape') {
      wrap.style.height = (resolvedH || 6) + 'px';
      wrap.style.padding = '0';
    } else if (layer.type === 'video') {
      wrap.style.height = (resolvedH || 160) + 'px';
      wrap.style.display = 'flex';
      wrap.style.alignItems = 'center';
      wrap.style.justifyContent = 'center';
      wrap.style.backgroundColor = 'rgba(15,23,42,0.82)';
      wrap.style.border = '1px solid rgba(255,255,255,0.22)';
      wrap.textContent = '▶ ' + (layer.content || 'Video Layer');
    } else {
      wrap.textContent = layer.content || '';
    }
    return wrap;
  }

  function renderDashboard() {
    var filtered = state.sliders.filter(function (s) {
      if (!state.search.trim()) return true;
      var q = state.search.toLowerCase();
      return (s.name || '').toLowerCase().indexOf(q) >= 0 || (s.slug || '').toLowerCase().indexOf(q) >= 0;
    });

    var versionMeta =
      'v' +
      (cfg.version || '${config.version}') +
      (cfg.buildId ? ' · Build ' + cfg.buildId : '') +
      ' · WordPress Visual Editor';

    var topbar = el('div', { className: 'ps-topbar' }, [
      el('div', { className: 'ps-brand' }, [
        el('h1', { className: 'ps-brand-title', text: cfg.pluginName || 'ProSliders' }),
        el('span', {
          className: 'ps-brand-meta ps-num',
          text: versionMeta,
        }),
      ]),
      el('div', { className: 'ps-topbar-group' }, [
        el('button', {
          type: 'button',
          className: 'ps-btn',
          text: state.isFullscreen ? 'Exit Full-Screen' : 'Full-Screen',
          onClick: function () {
            state.isFullscreen = !state.isFullscreen;
            render();
          },
        }),
        el('button', {
          type: 'button',
          className: 'ps-btn',
          text: 'Sync Studio Bundle',
          onClick: function () {
            state.syncModalOpen = true;
            state.syncError = null;
            render();
          },
        }),
        state.updater
          ? el('button', {
              type: 'button',
              className: 'ps-btn' + (state.updater.updateAvailable ? ' ps-btn-active' : ''),
              text: state.updater.updateAvailable ? 'Updates (New)' : 'Updates',
              onClick: function () {
                state.updaterModalOpen = true;
                state.updaterError = state.updater.lastError || null;
                state.updaterConvertedNotice = '';
                state.updaterDraftEnabled = !!state.updater.enabled;
                state.updaterDraftSource = state.updater.source === 'github' ? 'github' : 'google-drive';
                state.updaterDraftFallback = !!state.updater.fallbackEnabled;
                state.updaterDraftUrl = state.updater.manifestUrl || '';
                state.updaterDraftGithubRepo = state.updater.githubRepo || '';
                state.updaterDraftGithubAssetName = state.updater.githubAssetName || '';
                state.updaterDraftAllowPrereleases = !!state.updater.allowGithubPrereleases;
                state.updaterDraftRequireSha256 = !!state.updater.requireSha256;
                state.updaterDraftGithubToken = '';
                state.updaterDraftClearGithubToken = false;
                render();
              },
            })
          : null,
        el('button', {
          type: 'button',
          className: 'ps-btn',
          text: 'Import .ss3',
          onClick: function () {
            state.importModalOpen = true;
            state.importError = null;
            state.importResult = null;
            render();
          },
        }),
        el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-primary',
          text: '+ New Slider',
          onClick: handleCreateSlider,
        }),
      ]),
    ]);

    var searchInput = el('input', {
      type: 'search',
      className: 'ps-input ps-search',
      'data-ps-focus': 'dashboard-search',
      placeholder: 'Search sliders by name or slug...',
      value: state.search,
      'aria-label': 'Search sliders',
      onInput: function (e) {
        state.search = e.target.value;
        render();
      },
    });

    var cards = filtered.map(function (slider) {
      var slides = Array.isArray(slider.slides) ? slider.slides : [];
      var layerTotal = slides.reduce(function (acc, sl) {
        return acc + (Array.isArray(sl.layers) ? sl.layers.length : 0);
      }, 0);
      var hasOverlay =
        slider.staticOverlay &&
        slider.staticOverlay.enabled &&
        Array.isArray(slider.staticOverlay.layers) &&
        slider.staticOverlay.layers.length > 0;

      var thumb = el('div', { className: 'ps-card-thumb' });
      if (slides[0] && slides[0].background) {
        applySlideBackgroundStyle(thumb, slides[0].background);
      }

      var shortcode = '[prosliders alias="' + (slider.slug || slider.id) + '"]';

      var deleteControl =
        state.confirmDeleteId === slider.id
          ? el('div', { className: 'ps-topbar-group' }, [
              el('button', {
                type: 'button',
                className: 'ps-btn ps-btn-sm ps-btn-danger',
                text: 'Confirm Delete',
                onClick: function () { handleDeleteSlider(slider); },
              }),
              el('button', {
                type: 'button',
                className: 'ps-btn ps-btn-sm',
                text: 'Cancel',
                onClick: function () {
                  state.confirmDeleteId = null;
                  render();
                },
              }),
            ])
          : el('button', {
              type: 'button',
              className: 'ps-btn ps-btn-sm ps-btn-danger',
              text: 'Delete',
              onClick: function () {
                state.confirmDeleteId = slider.id;
                render();
              },
            });

      var cardLayout = resolveProjectLayout(slider);
      var layoutLabel =
        cardLayout.mode === 'fullwidth'
          ? 'Full-Width (' +
            (cardLayout.contentWidthMode === 'custom' ? cardLayout.contentMaxWidth + 'px' : 'Theme width') +
            ')'
          : 'Boxed';

      var metaText =
        (slider.type ? slider.type.charAt(0).toUpperCase() + slider.type.slice(1) : 'Simple') +
        ' · ' +
        layoutLabel +
        ' · ' +
        slides.length +
        ' slide' +
        (slides.length === 1 ? '' : 's') +
        ' · ' +
        layerTotal +
        ' layers' +
        (hasOverlay ? ' · Static Overlay' : '');

      return el('article', { className: 'ps-card' }, [
        thumb,
        el('div', { className: 'ps-card-body' }, [
          el('h2', { className: 'ps-card-title', text: slider.name || 'Untitled Slider' }),
          el('div', { className: 'ps-card-meta ps-num', text: metaText }),
          el('div', { className: 'ps-shortcode-row' }, [
            el('code', { className: 'ps-shortcode-code', text: shortcode }),
            el('button', {
              type: 'button',
              className: 'ps-btn ps-btn-sm',
              text: 'Copy',
              onClick: function () {
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(shortcode).catch(function () {});
                }
                showToast('Copied shortcode: ' + shortcode);
              },
            }),
          ]),
          el('div', { className: 'ps-card-actions' }, [
            el('button', {
              type: 'button',
              className: 'ps-btn ps-btn-sm ps-btn-primary',
              text: 'Open Builder',
              onClick: function () { openBuilder(slider); },
            }),
            el('button', {
              type: 'button',
              className: 'ps-btn ps-btn-sm',
              text: 'Preview',
              onClick: function () { openPreviewModal(slider); },
            }),
            el('button', {
              type: 'button',
              className: 'ps-btn ps-btn-sm',
              text: 'Duplicate',
              onClick: function () { handleDuplicateSlider(slider); },
            }),
            deleteControl,
          ]),
        ]),
      ]);
    });

    var syncStatusText =
      filtered.length +
      ' slider' +
      (filtered.length === 1 ? '' : 's') +
      ' stored in WordPress' +
      (state.bundledCount > 0 ? ' · ' + state.bundledCount + ' in Studio ZIP bundle' : '') +
      (state.syncMeta && state.syncMeta.version ? ' · Synced v' + state.syncMeta.version : '');

    var body = el('div', { className: 'ps-dashboard-body' }, [
      el('div', { className: 'ps-dashboard-bar' }, [
        searchInput,
        el('div', {
          className: 'ps-brand-meta ps-num',
          text: syncStatusText,
        }),
      ]),
      filtered.length
        ? el('div', { className: 'ps-grid' }, cards)
        : el('div', {
            style: { padding: '40px 20px', textAlign: 'center', color: '#64748b' },
            text: 'No sliders match your filter. Click "+ New Slider" or "Import .ss3" to get started.',
          }),
    ]);

    return [topbar, body];
  }

  function renderEditor() {
    var project = state.activeProject;
    var activeSlide = project.slides[state.activeSlideIndex] || project.slides[0];
    var isOverlayMode = state.editTarget === 'static-overlay';
    var layers = getActiveLayersList();
    var selectedLayer = getSelectedLayer();

    var topbarLayout = resolveProjectLayout(project);
    var subtitleText =
      (project.type || 'simple').charAt(0).toUpperCase() +
      (project.type || 'simple').slice(1) +
      ' slider · ' +
      project.slides.length +
      ' ' +
      (project.slides.length === 1 ? 'slide' : 'slides') +
      (project.staticOverlay && project.staticOverlay.enabled ? ' · Static overlay' : '');

    var topbar = el('div', { className: 'ps-topbar' }, [
      el('div', { className: 'ps-topbar-group' }, [
        el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm',
          onClick: function () {
            state.view = 'dashboard';
            render();
          },
        }, [icon('arrowLeft'), 'Projects']),
        el('div', { style: { minWidth: '0' } }, [
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
            el('strong', { style: { fontSize: '13.5px', color: '#0f172a' }, text: project.name }),
            state.isDirty ? el('span', { className: 'ps-unsaved-dot', text: 'Unsaved' }) : null,
          ]),
          el('div', { className: 'ps-brand-meta ps-num', style: { fontSize: '11px' }, text: subtitleText }),
        ]),
      ]),
      el('div', { className: 'ps-topbar-group' }, [
        el(
          'div',
          { className: 'ps-segmented', role: 'group', 'aria-label': 'Preview breakpoint' },
          [
            ['desktop', 'Desktop', 'monitor'],
            ['tablet', 'Tablet', 'tablet'],
            ['mobile', 'Mobile', 'smartphone'],
          ].map(function (item) {
            return el('button', {
              type: 'button',
              className: 'ps-seg-btn' + (state.device === item[0] ? ' is-active' : ''),
              onClick: function () {
                state.device = item[0];
                render();
              },
            }, [icon(item[2]), item[1]]);
          })
        ),
        el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm' + (topbarLayout.mode === 'fullwidth' ? ' ps-btn-active' : ''),
          text: topbarLayout.mode === 'fullwidth' ? 'Full Width: On' : 'Full Width: Off',
          title: 'Toggle full-width background with boxed website content width',
          onClick: function () {
            pushUndoSnapshot();
            project.layout = Object.assign({}, topbarLayout, {
              mode: topbarLayout.mode === 'fullwidth' ? 'boxed' : 'fullwidth',
            });
            state.inspectorTab = 'slider';
            markDirty();
            render();
          },
        }),
      ]),
      el('div', { className: 'ps-topbar-group' }, [
        el('button', {
          type: 'button',
          className: 'ps-icon-btn',
          'aria-label': 'Undo',
          title: 'Undo',
          disabled: state.undoStack.length === 0,
          onClick: handleUndo,
        }, [icon('undo')]),
        el('button', {
          type: 'button',
          className: 'ps-icon-btn',
          'aria-label': 'Redo',
          title: 'Redo',
          disabled: state.redoStack.length === 0,
          onClick: handleRedo,
        }, [icon('redo')]),
        el('button', {
          type: 'button',
          className: 'ps-icon-btn' + (state.showGrid ? ' is-active' : ''),
          'aria-label': 'Toggle canvas grid',
          'aria-pressed': state.showGrid ? 'true' : 'false',
          title: 'Toggle canvas alignment grid',
          onClick: function () {
            state.showGrid = !state.showGrid;
            render();
          },
        }, [icon('grid')]),
        el('button', {
          type: 'button',
          className: 'ps-icon-btn' + (state.isFullscreen ? ' is-active' : ''),
          'aria-label': state.isFullscreen ? 'Exit Full-Screen' : 'Full-Screen',
          title: state.isFullscreen ? 'Exit Full-Screen' : 'Full-Screen Builder',
          onClick: function () {
            state.isFullscreen = !state.isFullscreen;
            render();
          },
        }, [icon('maximize')]),
        el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm',
          onClick: function () { openPreviewModal(project); },
        }, [icon('play'), 'Preview']),
        el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm ps-btn-primary',
          disabled: state.isSaving,
          onClick: handleSaveActiveProject,
        }, [icon('save'), state.isSaving ? 'Saving...' : 'Save Slider']),
      ]),
    ]);

    // Add Layer Strip (matches Studio icons & layout)
    var layerTypes = [
      ['heading', 'Heading', 'type'],
      ['text', 'Text', 'type'],
      ['button', 'Button', 'click'],
      ['image', 'Image', 'image'],
      ['counter', 'Counter', 'hash'],
      ['progress', 'Progress', 'chart'],
      ['video', 'Video', 'video'],
      ['shape', 'Shape', 'square'],
    ];

    var addLayerBar = el('div', { className: 'ps-add-layer-bar' }, [
      el('span', {
        className: 'ps-add-layer-label',
        text: isOverlayMode ? 'Add Overlay Layer:' : 'Add Layer:',
      }),
    ].concat(
      layerTypes.map(function (lt) {
        return el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm',
          onClick: function () {
            pushUndoSnapshot();
            var targetList = getActiveLayersList();
            var created = createDefaultLayer(lt[0], targetList.length);
            targetList.push(created);
            state.selectedLayerId = created.id;
            state.inspectorTab = 'layer';
            markDirty();
            render();
          },
        }, [icon(lt[2]), lt[1]]);
      })
    ));

    // Left Sidebar: Static Overlay checkerboard card + Slides + Layer Tree (matches Studio)
    var overlay = project.staticOverlay;
    var overlayCard;
    if (overlay) {
      overlayCard = el('div', {
        className: 'ps-overlay-card' + (isOverlayMode ? ' is-selected' : ''),
      }, [
        el('button', {
          type: 'button',
          className: 'ps-overlay-main',
          onClick: function () {
            state.editTarget = 'static-overlay';
            state.selectedLayerId = (overlay.layers[0] && overlay.layers[0].id) || null;
            render();
          },
        }, [
          el('div', { className: 'ps-overlay-thumb' }, [icon('layers')]),
          el('div', { style: { minWidth: '0', flex: '1' } }, [
            el('div', { className: 'ps-overlay-title', text: overlay.title || 'Static Overlay' }),
            el('div', {
              className: 'ps-overlay-sub ps-num',
              text: overlay.layers.length + (overlay.layers.length === 1 ? ' layer · ' : ' layers · ') + (overlay.enabled ? 'Active' : 'Off'),
            }),
          ]),
        ]),
        el('div', { style: { display: 'flex', alignItems: 'center', gap: '2px', flexShrink: '0' } }, [
          el('button', {
            type: 'button',
            className: 'ps-icon-btn' + (overlay.showInEditor ? ' is-active' : ''),
            title: overlay.showInEditor ? 'Visible on regular slides' : 'Hidden while editing slides',
            'aria-label': 'Toggle static overlay preview',
            onClick: function (e) {
              e.stopPropagation();
              overlay.showInEditor = !overlay.showInEditor;
              markDirty();
              render();
            },
          }, [icon(overlay.showInEditor ? 'eye' : 'eyeOff')]),
          el('button', {
            type: 'button',
            className: 'ps-icon-btn is-danger',
            title: 'Remove Static Overlay',
            'aria-label': 'Remove Static Overlay',
            onClick: function (e) {
              e.stopPropagation();
              pushUndoSnapshot();
              delete project.staticOverlay;
              state.editTarget = 'slide';
              state.selectedLayerId = (activeSlide && activeSlide.layers[0] && activeSlide.layers[0].id) || null;
              markDirty();
              render();
            },
          }, [icon('trash')]),
        ]),
      ]);
    } else {
      overlayCard = el('div', { className: 'ps-overlay-card is-empty' }, [
        el('div', { className: 'ps-overlay-main', style: { cursor: 'default' } }, [
          el('div', { className: 'ps-overlay-thumb' }, [icon('layers')]),
          el('div', { style: { minWidth: '0', flex: '1' } }, [
            el('div', { className: 'ps-overlay-title', text: 'Static Overlay' }),
            el('div', { className: 'ps-overlay-sub', text: 'Pinned above slides' }),
          ]),
        ]),
        el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm ps-btn-indigo',
          text: 'Add',
          onClick: function () {
            pushUndoSnapshot();
            var brand = createDefaultLayer('text', 0);
            brand.name = 'Persistent Brand Mark';
            brand.content = 'PROSLIDERS · STUDIO';
            brand.x = 7;
            brand.y = 7;
            brand.widthMode = 'auto';
            brand.minWidthPx = 140;
            brand.maxWidthPx = 280;
            brand.style.fontSize = 13;
            brand.style.fontWeight = 700;
            brand.style.backgroundColor = 'rgba(15, 23, 42, 0.6)';
            brand.style.paddingX = 14;
            brand.style.paddingY = 8;
            var cta = createDefaultLayer('button', 1);
            cta.name = 'Persistent CTA';
            cta.content = 'Book Demo';
            cta.x = 74;
            cta.y = 7;
            cta.widthMode = 'auto';
            cta.minWidthPx = 130;
            cta.maxWidthPx = 220;
            project.staticOverlay = {
              enabled: true,
              title: 'Static Overlay',
              showInEditor: true,
              layers: [brand, cta],
            };
            state.editTarget = 'static-overlay';
            state.selectedLayerId = brand.id;
            state.inspectorTab = 'layer';
            markDirty();
            render();
          },
        }),
      ]);
    }

    var slideItems = project.slides.map(function (sl, idx) {
      var mini = el('div', { className: 'ps-slide-mini' });
      applySlideBackgroundStyle(mini, sl.background);
      return el('div', {
        className: 'ps-slide-item' + (!isOverlayMode && idx === state.activeSlideIndex ? ' is-selected' : ''),
      }, [
        el('button', {
          type: 'button',
          style: { display: 'flex', alignItems: 'center', gap: '8px', flex: '1', minWidth: '0', border: '0', background: 'transparent', padding: '0', textAlign: 'left', cursor: 'pointer' },
          onClick: function () {
            state.editTarget = 'slide';
            state.activeSlideIndex = idx;
            state.selectedLayerId = (sl.layers[0] && sl.layers[0].id) || null;
            render();
          },
        }, [
          mini,
          el('div', { className: 'ps-slide-info' }, [
            el('div', { className: 'ps-slide-name', text: (idx + 1) + '. ' + (sl.title || 'Slide') }),
            el('div', { className: 'ps-slide-meta ps-num', text: (sl.layers ? sl.layers.length : 0) + ' layers' }),
          ]),
        ]),
        el('div', { style: { display: 'flex', alignItems: 'center', gap: '2px', flexShrink: '0' } }, [
          el('button', {
            type: 'button',
            className: 'ps-icon-btn',
            title: 'Duplicate slide',
            'aria-label': 'Duplicate slide',
            onClick: function () {
              pushUndoSnapshot();
              var dup = deepClone(sl);
              dup.id = uid('slide');
              dup.title = (sl.title || 'Slide') + ' (Copy)';
              dup.layers = (dup.layers || []).map(function (l) { l.id = uid('lyr'); return l; });
              project.slides.push(dup);
              state.editTarget = 'slide';
              state.activeSlideIndex = project.slides.length - 1;
              state.selectedLayerId = (dup.layers[0] && dup.layers[0].id) || null;
              markDirty();
              render();
            },
          }, [icon('copy')]),
          project.slides.length > 1
            ? el('button', {
                type: 'button',
                className: 'ps-icon-btn is-danger',
                title: 'Delete slide',
                'aria-label': 'Delete slide',
                onClick: function () {
                  pushUndoSnapshot();
                  project.slides.splice(idx, 1);
                  if (state.activeSlideIndex >= project.slides.length) state.activeSlideIndex = project.slides.length - 1;
                  markDirty();
                  render();
                },
              }, [icon('trash')])
            : null,
        ]),
      ]);
    });

    var layerRows = layers
      .slice()
      .sort(function (a, b) { return (b.zIndex || 0) - (a.zIndex || 0); })
      .map(function (lyr) {
        var isSel = lyr.id === state.selectedLayerId;
        return el('div', {
          className: 'ps-layer-row' + (isSel ? (isOverlayMode ? ' is-overlay-selected' : ' is-selected') : ''),
        }, [
          el('button', {
            type: 'button',
            className: 'ps-layer-select-btn',
            text: lyr.name || lyr.type,
            onClick: function () {
              state.selectedLayerId = lyr.id;
              state.inspectorTab = 'layer';
              render();
            },
          }),
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '2px', flexShrink: '0' } }, [
            el('button', {
              type: 'button',
              className: 'ps-icon-btn',
              title: lyr.visible ? 'Hide layer' : 'Show layer',
              'aria-label': (lyr.visible ? 'Hide ' : 'Show ') + (lyr.name || lyr.type),
              onClick: function () {
                lyr.visible = !lyr.visible;
                markDirty();
                render();
              },
            }, [icon(lyr.visible ? 'eye' : 'eyeOff')]),
            el('button', {
              type: 'button',
              className: 'ps-icon-btn',
              title: lyr.locked ? 'Unlock layer' : 'Lock layer',
              'aria-label': (lyr.locked ? 'Unlock ' : 'Lock ') + (lyr.name || lyr.type),
              style: lyr.locked ? { color: '#d97706' } : undefined,
              onClick: function () {
                lyr.locked = !lyr.locked;
                markDirty();
                render();
              },
            }, [icon(lyr.locked ? 'lock' : 'unlock')]),
          ]),
        ]);
      });

    var leftSidebar = el('aside', { className: 'ps-sidebar-left', 'aria-label': 'Slides and layers' }, [
      el('div', { className: 'ps-panel-section', style: { flexShrink: '0' } }, [
        el('div', { className: 'ps-panel-header' }, [
          el('h2', { className: 'ps-panel-title', text: 'Slides' }),
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm',
            style: { borderColor: 'transparent', color: '#2563eb' },
            onClick: function () {
              pushUndoSnapshot();
              var nextSlide = createBlankSlider('').slides[0];
              nextSlide.title = 'Slide ' + (project.slides.length + 1);
              project.slides.push(nextSlide);
              state.editTarget = 'slide';
              state.activeSlideIndex = project.slides.length - 1;
              state.selectedLayerId = nextSlide.layers[0].id;
              markDirty();
              render();
            },
          }, [icon('plus'), 'Add Slide']),
        ]),
        overlayCard,
        el('div', { className: 'ps-slide-list' }, slideItems),
      ]),
      el('div', { className: 'ps-panel-section ps-layers-scroll', style: { flex: '1', minHeight: '0', overflowY: 'auto' } }, [
        el('div', { className: 'ps-panel-header' }, [
          el('h2', { className: 'ps-panel-title', text: isOverlayMode ? 'Static Overlay Layers' : 'Layers' }),
          el('span', { className: 'ps-brand-meta ps-num', text: layers.length + ' total' }),
        ]),
        layers.length
          ? el('div', { className: 'ps-layer-list' }, layerRows)
          : el('div', { className: 'ps-brand-meta', text: 'Use the Add Layer toolbar above to place headings, buttons, counters, or media.' }),
      ]),
    ]);

    // Center Stage (matches Studio stage frame, scaling, grid & selection badges)
    var stageHeight =
      state.device === 'mobile'
        ? Math.min(project.mobileHeight || 460, 440)
        : state.device === 'tablet'
        ? Math.min(project.tabletHeight || 500, 440)
        : Math.min(project.height || 580, 455);

    var layout = resolveProjectLayout(project);
    var isFullWidthDesktop = layout.mode === 'fullwidth' && state.device === 'desktop';
    var fullRef = Math.max(1600, layout.contentMaxWidth + 240);
    var contentBoxPct = Math.min(88, Math.max(50, Math.round((layout.contentMaxWidth / fullRef) * 1000) / 10));
    var stageBaselineW = state.device === 'mobile' ? 390 : state.device === 'tablet' ? 768 : (isFullWidthDesktop ? layout.contentMaxWidth : (project.width || 1200));
    var estStageW = state.device === 'mobile' ? 390 : state.device === 'tablet' ? 768 : Math.min(920, stageBaselineW);
    var fontScaleRatio = clamp(estStageW / stageBaselineW, 0.62, 1);

    var stageCaptionText =
      state.device === 'desktop'
        ? (isFullWidthDesktop
            ? 'Full-Width · ' + (layout.contentWidthMode === 'theme' ? 'Theme Width (' + layout.contentMaxWidth + 'px)' : layout.contentMaxWidth + 'px Box') + ' × ' + (project.height || 580) + 'px'
            : (project.width || 1200) + ' × ' + (project.height || 580) + 'px')
        : state.device === 'tablet'
        ? '768 × ' + (project.tabletHeight || 500) + 'px'
        : '390 × ' + (project.mobileHeight || 460) + 'px';

    var canvasFrame = el('div', {
      className: 'ps-canvas-frame device-' + state.device + (isFullWidthDesktop ? ' is-fullwidth' : ''),
      style: {
        height: stageHeight + 'px',
        width: state.device === 'mobile' ? 'min(100%, 390px)' : state.device === 'tablet' ? 'min(100%, 768px)' : '100%',
      },
      onClick: function () {
        state.selectedLayerId = null;
        render();
      },
    });

    var bgRefSlide = isOverlayMode ? project.slides[0] : activeSlide;
    var bgNode = buildSlideBackdropNode(
      bgRefSlide && bgRefSlide.background,
      bgRefSlide && bgRefSlide.title,
      state.playNonce > 0 && !isOverlayMode,
      isOverlayMode
    );
    canvasFrame.appendChild(bgNode);

    if (bgRefSlide && bgRefSlide.background) {
      var canvasScrimCss = getScrimCss(bgRefSlide.background);
      if (canvasScrimCss !== 'none') {
        canvasFrame.appendChild(
          el('div', {
            className: 'ps-canvas-scrim',
            style: { background: canvasScrimCss },
          })
        );
      }
    }

    if ((isOverlayMode || (overlay && overlay.enabled && overlay.showInEditor)) && overlay) {
      var canvasOvBackdrop = getOverlayBackdropCss(overlay);
      if (canvasOvBackdrop) {
        canvasFrame.appendChild(
          el('div', {
            className: 'ps-overlay-backdrop',
            style: canvasOvBackdrop,
          })
        );
      }
    }

    var contentBox = el('div', {
      className: 'ps-content-box',
      style: { maxWidth: isFullWidthDesktop ? contentBoxPct + '%' : '100%' },
    });

    if (state.showGrid) {
      contentBox.appendChild(el('div', { className: 'ps-canvas-grid', 'aria-hidden': 'true' }));
    }

    if (isFullWidthDesktop && layout.showSafeAreaGuides) {
      contentBox.appendChild(
        el('div', { className: 'ps-safe-guides', 'aria-hidden': 'true' }, [
          el('span', {
            className: 'ps-safe-guides-label ps-num',
            text:
              layout.contentWidthMode === 'theme'
                ? 'Theme Safe Area (' + layout.contentMaxWidth + 'px)'
                : 'Safe Area · ' + layout.contentMaxWidth + 'px',
          }),
        ])
      );
    }

    // Active editable layers (boxed inside contentBox, full width-mode CSS)
    layers.forEach(function (lyr) {
      var box = resolveLayerBox(lyr, state.device);
      if (!lyr.visible || box.hidden) return;
      var wStyle = computeLayerWidthStyle(box, fontScaleRatio);
      var isSel = lyr.id === state.selectedLayerId;
      var layerEl = el('div', {
        className:
          'ps-canvas-layer' +
          (isOverlayMode ? ' is-overlay' : '') +
          (isSel ? ' is-selected' : '') +
          (lyr.locked ? ' is-locked' : '') +
          (state.playNonce > 0 && lyr.animation && lyr.animation.inEffect !== 'none'
            ? ' ps-anim-' + lyr.animation.inEffect
            : ''),
        style: {
          left: box.x + '%',
          top: box.y + '%',
          width: wStyle.width,
          minWidth: wStyle.minWidth,
          maxWidth: wStyle.maxWidth,
          boxSizing: 'border-box',
          zIndex: String((lyr.zIndex || 2) + 5),
          animationDuration: ((lyr.animation && lyr.animation.durationMs) || 650) + 'ms',
          animationDelay: ((lyr.animation && lyr.animation.delayMs) || 0) + 'ms',
        },
        onClick: function (e) { e.stopPropagation(); },
        onPointerDown: function (e) {
          if (e.target && e.target.classList && e.target.classList.contains('ps-resize-handle')) return;
          e.stopPropagation();
          state.selectedLayerId = lyr.id;
          state.inspectorTab = 'layer';
          if (lyr.locked) {
            render();
            return;
          }
          var rect = contentBox.getBoundingClientRect();
          var startX = e.clientX;
          var startY = e.clientY;
          var origX = box.x;
          var origY = box.y;
          var moved = false;
          var dragRaf = 0;
          var pendingEv = null;
          function flushDrag() {
            dragRaf = 0;
            var ev = pendingEv;
            if (!ev) return;
            pendingEv = null;
            if (!moved) {
              pushUndoSnapshot();
              moved = true;
            }
            var dxPct = rect.width > 0 ? ((ev.clientX - startX) / rect.width) * 100 : 0;
            var dyPct = rect.height > 0 ? ((ev.clientY - startY) / rect.height) * 100 : 0;
            updateLayerBox(lyr, state.device, { x: Math.round(origX + dxPct), y: Math.round(origY + dyPct) });
            var updatedBox = resolveLayerBox(lyr, state.device);
            layerEl.style.left = updatedBox.x + '%';
            layerEl.style.top = updatedBox.y + '%';
          }
          function onMove(ev) {
            pendingEv = ev;
            if (!dragRaf) dragRaf = window.requestAnimationFrame(flushDrag);
          }
          function onUp() {
            if (dragRaf) {
              window.cancelAnimationFrame(dragRaf);
              dragRaf = 0;
            }
            if (pendingEv) flushDrag();
            if (moved) markDirty();
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            render();
          }
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
          window.addEventListener('pointercancel', onUp);
        },
      }, [buildLayerContentNode(lyr, box, fontScaleRatio, false)]);

      if (isSel) {
        layerEl.appendChild(
          el('span', {
            className: 'ps-layer-badge ps-num',
            text: (lyr.name || lyr.type) + ' · ' + formatWidthLabel(box) + ' · ' + box.fontSize + 'px',
          })
        );
      }

      if (isSel && !lyr.locked) {
        layerEl.appendChild(
          el('div', {
            className: 'ps-resize-handle',
            title: 'Drag to resize layer width',
            onPointerDown: function (e) {
              e.stopPropagation();
              var rect = contentBox.getBoundingClientRect();
              var startPxW = layerEl.getBoundingClientRect().width;
              var startX = e.clientX;
              var startBox = resolveLayerBox(lyr, state.device);
              var resized = false;
              var resizeRaf = 0;
              var pendingResizeEv = null;
              function flushResize() {
                resizeRaf = 0;
                var ev = pendingResizeEv;
                if (!ev) return;
                pendingResizeEv = null;
                if (!resized) {
                  pushUndoSnapshot();
                  resized = true;
                }
                var dxPx = ev.clientX - startX;
                var dwPct = rect.width > 0 ? (dxPx / rect.width) * 100 : 0;
                if (startBox.widthMode === 'fixed' || startBox.widthMode === 'auto') {
                  updateLayerBox(lyr, state.device, {
                    widthMode: 'fixed',
                    fixedWidthPx: Math.round((startPxW + dxPx) / fontScaleRatio),
                  });
                } else if (startBox.widthMode === 'range') {
                  var targetUnscaled = Math.round((startPxW + dxPx) / fontScaleRatio);
                  var patch = { width: Math.round(startBox.width + dwPct) };
                  if (targetUnscaled > startBox.maxWidthPx) patch.maxWidthPx = targetUnscaled;
                  if (targetUnscaled < startBox.minWidthPx) patch.minWidthPx = targetUnscaled;
                  updateLayerBox(lyr, state.device, patch);
                } else {
                  updateLayerBox(lyr, state.device, { width: Math.round(startBox.width + dwPct) });
                }
                var nextBox = resolveLayerBox(lyr, state.device);
                var nextCss = computeLayerWidthStyle(nextBox, fontScaleRatio);
                layerEl.style.width = nextCss.width;
                layerEl.style.minWidth = nextCss.minWidth;
                layerEl.style.maxWidth = nextCss.maxWidth;
              }
              function onMove(ev) {
                pendingResizeEv = ev;
                if (!resizeRaf) resizeRaf = window.requestAnimationFrame(flushResize);
              }
              function onUp() {
                if (resizeRaf) {
                  window.cancelAnimationFrame(resizeRaf);
                  resizeRaf = 0;
                }
                if (pendingResizeEv) flushResize();
                if (resized) markDirty();
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                window.removeEventListener('pointercancel', onUp);
                render();
              }
              window.addEventListener('pointermove', onMove);
              window.addEventListener('pointerup', onUp);
              window.addEventListener('pointercancel', onUp);
            },
          })
        );
      }
      contentBox.appendChild(layerEl);
    });

    // Live Ghost Static Overlay when editing regular slides
    if (!isOverlayMode && overlay && overlay.enabled && overlay.showInEditor && overlay.layers.length) {
      var ghostWrap = el('div', { className: 'ps-canvas-overlay-ghost' });
      overlay.layers.forEach(function (ol) {
        var obox = resolveLayerBox(ol, state.device);
        if (!ol.visible || obox.hidden) return;
        var owStyle = computeLayerWidthStyle(obox, fontScaleRatio);
        ghostWrap.appendChild(
          el('div', {
            style: {
              position: 'absolute',
              left: obox.x + '%',
              top: obox.y + '%',
              width: owStyle.width,
              minWidth: owStyle.minWidth,
              maxWidth: owStyle.maxWidth,
              boxSizing: 'border-box',
              opacity: '0.9',
            },
          }, [buildLayerContentNode(ol, obox, fontScaleRatio, false)])
        );
      });
      contentBox.appendChild(ghostWrap);
    }

    canvasFrame.appendChild(contentBox);

    // Bottom Animation Timeline (matches Studio TimelinePanel)
    var maxMs = 2400;
    layers.forEach(function (l) {
      var end = ((l.animation && l.animation.delayMs) || 0) + ((l.animation && l.animation.durationMs) || 650);
      if (end > maxMs) maxMs = end;
    });

    var timelineEl = el('div', { className: 'ps-timeline' }, [
      el('div', { className: 'ps-timeline-head' }, [
        el('div', { className: 'ps-topbar-group' }, [
          el('h2', { className: 'ps-panel-title', text: 'Animation Timeline · ' + (isOverlayMode ? 'Static Overlay' : (activeSlide && activeSlide.title) || 'Slide') }),
          el('span', { className: 'ps-brand-meta ps-num', text: maxMs + 'ms' }),
        ]),
        el('div', { className: 'ps-topbar-group' }, [
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm',
            onClick: function () {
              state.playNonce += 1;
              render();
            },
          }, [icon('play'), 'Replay']),
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm',
            text: state.timelineOpen ? 'Collapse' : 'Expand',
            onClick: function () {
              state.timelineOpen = !state.timelineOpen;
              render();
            },
          }),
        ]),
      ]),
      state.timelineOpen
        ? el(
            'div',
            { className: 'ps-timeline-tracks' },
            layers.map(function (l) {
              var delay = (l.animation && l.animation.delayMs) || 0;
              var dur = (l.animation && l.animation.durationMs) || 650;
              var leftPct = (delay / maxMs) * 100;
              var widthPct = Math.max(4, (dur / maxMs) * 100);
              return el('div', {
                className: 'ps-track-row',
                style: { cursor: 'pointer' },
                onClick: function () {
                  state.selectedLayerId = l.id;
                  state.inspectorTab = 'layer';
                  render();
                },
              }, [
                el('span', {
                  style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: l.id === state.selectedLayerId ? '700' : '500', color: l.id === state.selectedLayerId ? '#1d4ed8' : '#334155' },
                  text: l.name || l.type,
                }),
                el('div', { className: 'ps-track-bar-bg' }, [
                  el('div', {
                    className: 'ps-track-bar-fill' + (isOverlayMode ? ' is-overlay' : ''),
                    style: { left: leftPct + '%', width: widthPct + '%' },
                  }),
                ]),
                el('span', { className: 'ps-brand-meta ps-num', text: delay + 'ms + ' + dur + 'ms' }),
              ]);
            })
          )
        : null,
    ]);

    var centerCol = el('section', { className: 'ps-center-col', 'aria-label': 'Visual slider canvas' }, [
      el('div', { className: 'ps-stage-wrap' }, [
        el('div', { className: 'ps-stage-caption' + (isFullWidthDesktop ? ' is-fullwidth' : '') }, [
          el('span', { className: 'ps-num', text: (isOverlayMode ? 'Static Overlay · ' : ((activeSlide && activeSlide.title) || 'Slide') + ' / ') + stageCaptionText }),
          el('span', { text: 'Drag to move · Drag right handle to resize' }),
        ]),
        isOverlayMode
          ? el('div', { className: 'ps-stage-banner' }, [
              el('span', { text: 'Editing Static Overlay — Pinned above all slides (empty space is click-through)' }),
              el('button', {
                type: 'button',
                className: 'ps-btn ps-btn-sm',
                text: 'Back to Slides',
                onClick: function () {
                  state.editTarget = 'slide';
                  render();
                },
              }),
            ])
          : null,
        canvasFrame,
      ]),
      timelineEl,
    ]);

    // Right Inspector (matches Studio InspectorPanel 1:1)
    var inspectorContent = [];
    if (state.inspectorTab === 'layer') {
      if (!selectedLayer) {
        inspectorContent.push(
          el('div', { className: 'ps-brand-meta', style: { padding: '16px', border: '1px dashed #e2e8f0', borderRadius: '8px', textAlign: 'center' }, text: 'Click any layer on the canvas or in the Layer Tree to edit its content, responsive width, and typography.' })
        );
      } else {
        var sBox = resolveLayerBox(selectedLayer, state.device);
        inspectorContent.push(
          el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9' } }, [
            el('div', { style: { minWidth: '0', flex: '1' } }, [
              el('input', {
                type: 'text',
                className: 'ps-input',
                style: { fontWeight: '600', fontSize: '13px', borderColor: 'transparent', padding: '2px 4px', minHeight: '26px' },
                value: selectedLayer.name || selectedLayer.type,
                onInput: function (e) {
                  selectedLayer.name = e.target.value;
                  markDirty();
                },
              }),
              el('div', { className: 'ps-brand-meta', style: { fontSize: '11px', paddingLeft: '4px', textTransform: 'capitalize' }, text: (isOverlayMode ? 'Static overlay · ' : '') + selectedLayer.type + ' layer · ' + state.device + ' view' }),
            ]),
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '2px', flexShrink: '0' } }, [
              el('button', {
                type: 'button',
                className: 'ps-icon-btn',
                title: 'Duplicate layer',
                'aria-label': 'Duplicate layer',
                onClick: function () {
                  pushUndoSnapshot();
                  var list = getActiveLayersList();
                  var copy = deepClone(selectedLayer);
                  copy.id = uid('lyr');
                  copy.name = (selectedLayer.name || selectedLayer.type) + ' Copy';
                  copy.x = clamp((selectedLayer.x || 7) + 3, 0, 90);
                  copy.y = clamp((selectedLayer.y || 20) + 4, 0, 88);
                  copy.zIndex = (selectedLayer.zIndex || 2) + 1;
                  list.push(copy);
                  state.selectedLayerId = copy.id;
                  markDirty();
                  render();
                },
              }, [icon('copy')]),
              el('button', {
                type: 'button',
                className: 'ps-icon-btn is-danger',
                title: 'Delete layer',
                'aria-label': 'Delete layer',
                onClick: function () {
                  pushUndoSnapshot();
                  var list = getActiveLayersList();
                  var idx = list.findIndex(function (x) { return x.id === selectedLayer.id; });
                  if (idx >= 0) {
                    list.splice(idx, 1);
                    state.selectedLayerId = (list[0] && list[0].id) || null;
                    markDirty();
                    render();
                  }
                },
              }, [icon('trash')]),
            ]),
          ])
        );

        if (selectedLayer.type !== 'shape') {
          inspectorContent.push(
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: selectedLayer.type === 'image' ? 'Alt Text / Caption' : 'Text' }),
              el('textarea', {
                className: 'ps-textarea',
                'data-ps-focus': 'layer-content',
                value: selectedLayer.content || '',
                onInput: function (e) {
                  selectedLayer.content = e.target.value;
                  markDirty();
                  render();
                },
              }),
            ])
          );
        }

        if (selectedLayer.type === 'button' || selectedLayer.type === 'image' || selectedLayer.type === 'video' || selectedLayer.type === 'counter') {
          var subLabel =
            selectedLayer.type === 'button'
              ? 'Link URL'
              : selectedLayer.type === 'image'
              ? 'Image URL'
              : selectedLayer.type === 'video'
              ? 'Embed URL'
              : 'Unit Suffix';
          inspectorContent.push(
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: subLabel }),
              el('input', {
                type: 'text',
                className: 'ps-input',
                'data-ps-focus': 'layer-subvalue',
                value: selectedLayer.subValue || '',
                onInput: function (e) {
                  selectedLayer.subValue = e.target.value;
                  markDirty();
                  render();
                },
              }),
              selectedLayer.type === 'image'
                ? el('button', {
                    type: 'button',
                    className: 'ps-btn ps-btn-sm',
                    style: { marginTop: '4px' },
                    onClick: function () {
                      openWpMediaLibrary('Select Layer Image', function (media) {
                        if (media.url) {
                          selectedLayer.subValue = media.url;
                          if (media.alt) selectedLayer.content = media.alt;
                          markDirty();
                          render();
                        }
                      });
                    },
                  }, [icon('image'), 'Choose from WordPress Media Library'])
                : null,
            ])
          );
        }

        if (selectedLayer.type === 'counter' || selectedLayer.type === 'progress') {
          inspectorContent.push(
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: selectedLayer.type === 'progress' ? 'Percent (0-100)' : 'Target Number' }),
              el('input', {
                type: 'number',
                className: 'ps-input ps-num',
                value: selectedLayer.numericValue !== undefined ? selectedLayer.numericValue : 100,
                onInput: function (e) {
                  selectedLayer.numericValue = Number(e.target.value);
                  markDirty();
                  render();
                },
              }),
            ])
          );
        }

        // Position & 4-Mode Width Section
        var widthInputsNode = null;
        if (sBox.widthMode === 'fixed') {
          widthInputsNode = el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Fixed Width (px)' }),
            el('input', {
              type: 'number',
              min: '40',
              max: '1600',
              step: '10',
              className: 'ps-input ps-num',
              value: sBox.fixedWidthPx,
              onInput: function (e) {
                updateLayerBox(selectedLayer, state.device, { fixedWidthPx: Number(e.target.value) });
                markDirty();
                render();
              },
            }),
          ]);
        } else if (sBox.widthMode === 'percent') {
          widthInputsNode = el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Width (%)' }),
            el('input', {
              type: 'number',
              min: '5',
              max: '100',
              className: 'ps-input ps-num',
              value: Math.round(sBox.width),
              onInput: function (e) {
                updateLayerBox(selectedLayer, state.device, { width: Number(e.target.value) });
                markDirty();
                render();
              },
            }),
          ]);
        } else if (sBox.widthMode === 'range') {
          widthInputsNode = el('div', { className: 'ps-field-row-3' }, [
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Min (px)' }),
              el('input', {
                type: 'number',
                min: '40',
                max: '1400',
                step: '10',
                className: 'ps-input ps-num',
                value: sBox.minWidthPx,
                onInput: function (e) {
                  updateLayerBox(selectedLayer, state.device, { minWidthPx: Number(e.target.value) });
                  markDirty();
                  render();
                },
              }),
            ]),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Target (%)' }),
              el('input', {
                type: 'number',
                min: '5',
                max: '100',
                className: 'ps-input ps-num',
                value: Math.round(sBox.width),
                onInput: function (e) {
                  updateLayerBox(selectedLayer, state.device, { width: Number(e.target.value) });
                  markDirty();
                  render();
                },
              }),
            ]),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Max (px)' }),
              el('input', {
                type: 'number',
                min: '60',
                max: '1600',
                step: '10',
                className: 'ps-input ps-num',
                value: sBox.maxWidthPx,
                onInput: function (e) {
                  updateLayerBox(selectedLayer, state.device, { maxWidthPx: Number(e.target.value) });
                  markDirty();
                  render();
                },
              }),
            ]),
          ]);
        } else {
          widthInputsNode = el('div', { className: 'ps-field-row' }, [
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Min Guard (px)' }),
              el('input', {
                type: 'number',
                min: '40',
                max: '1400',
                step: '10',
                className: 'ps-input ps-num',
                value: sBox.minWidthPx,
                onInput: function (e) {
                  updateLayerBox(selectedLayer, state.device, { minWidthPx: Number(e.target.value) });
                  markDirty();
                  render();
                },
              }),
            ]),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Max Guard (px)' }),
              el('input', {
                type: 'number',
                min: '60',
                max: '1600',
                step: '10',
                className: 'ps-input ps-num',
                value: sBox.maxWidthPx,
                onInput: function (e) {
                  updateLayerBox(selectedLayer, state.device, { maxWidthPx: Number(e.target.value) });
                  markDirty();
                  render();
                },
              }),
            ]),
          ]);
        }

        inspectorContent.push(
          el('div', { className: 'ps-inspector-divider' }, [
            el('div', { className: 'ps-section-head' }, [
              el('h4', { className: 'ps-section-title', style: { textTransform: 'capitalize' }, text: 'Position & Width (' + state.device + ')' }),
              el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px' } }, [
                state.device !== 'desktop' && sBox.hasOverrides
                  ? el('button', {
                      type: 'button',
                      className: 'ps-btn ps-btn-sm',
                      style: { minHeight: '22px', padding: '0 6px', fontSize: '11px', borderColor: 'transparent' },
                      onClick: function () {
                        pushUndoSnapshot();
                        if (selectedLayer.responsive) delete selectedLayer.responsive[state.device];
                        markDirty();
                        render();
                      },
                    }, [icon('rotate'), 'Reset'])
                  : null,
                el('label', { className: 'ps-checkbox-row', style: { fontSize: '11.5px', gap: '4px' } }, [
                  el('input', {
                    type: 'checkbox',
                    checked: sBox.hidden,
                    onChange: function (e) {
                      updateLayerBox(selectedLayer, state.device, { hidden: e.target.checked });
                      markDirty();
                      render();
                    },
                  }),
                  'Hide',
                ]),
              ]),
            ]),
            state.device !== 'desktop'
              ? el('button', {
                  type: 'button',
                  className: 'ps-autofit-btn',
                  onClick: function () {
                    pushUndoSnapshot();
                    autoFitLayersForDevice(getActiveLayersList(), state.device);
                    markDirty();
                    showToast('Auto-fitted layer widths & fonts for ' + state.device + '.');
                    render();
                  },
                }, [icon('wand'), 'Auto-Fit Slide for ' + state.device.charAt(0).toUpperCase() + state.device.slice(1)])
              : null,
            el('div', { className: 'ps-field-row' }, [
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Left (%)' }),
                el('input', {
                  type: 'number',
                  className: 'ps-input ps-num',
                  value: Math.round(sBox.x),
                  onInput: function (e) {
                    updateLayerBox(selectedLayer, state.device, { x: Number(e.target.value) });
                    markDirty();
                    render();
                  },
                }),
              ]),
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Top (%)' }),
                el('input', {
                  type: 'number',
                  className: 'ps-input ps-num',
                  value: Math.round(sBox.y),
                  onInput: function (e) {
                    updateLayerBox(selectedLayer, state.device, { y: Number(e.target.value) });
                    markDirty();
                    render();
                  },
                }),
              ]),
            ]),
            el('div', { className: 'ps-field' }, [
              el('div', { className: 'ps-section-head' }, [
                el('span', { className: 'ps-label', text: 'Width Sizing' }),
                el('span', { className: 'ps-label ps-num', text: formatWidthLabel(sBox) }),
              ]),
              el(
                'div',
                { className: 'ps-segmented ps-segmented-grid-4', role: 'group', 'aria-label': 'Layer width sizing mode' },
                [
                  ['auto', 'Auto'],
                  ['fixed', 'Fixed'],
                  ['percent', '%'],
                  ['range', 'Range'],
                ].map(function (wm) {
                  return el('button', {
                    type: 'button',
                    className: 'ps-seg-btn' + (sBox.widthMode === wm[0] ? ' is-active' : ''),
                    text: wm[1],
                    onClick: function () {
                      pushUndoSnapshot();
                      updateLayerBox(selectedLayer, state.device, { widthMode: wm[0] });
                      markDirty();
                      render();
                    },
                  });
                })
              ),
            ]),
            widthInputsNode,
            (selectedLayer.type === 'image' || selectedLayer.type === 'video' || selectedLayer.type === 'shape')
              ? el('div', { className: 'ps-field' }, [
                  el('label', { className: 'ps-label', text: 'Height (px · ' + state.device + ')' }),
                  el('input', {
                    type: 'number',
                    min: '2',
                    max: '800',
                    className: 'ps-input ps-num',
                    value: sBox.height !== undefined ? sBox.height : (selectedLayer.type === 'shape' ? 6 : 200),
                    onInput: function (e) {
                      updateLayerBox(selectedLayer, state.device, { height: Number(e.target.value) });
                      markDirty();
                      render();
                    },
                  }),
                ])
              : null,
          ]),

          // Typography & Appearance Section
          el('div', { className: 'ps-inspector-divider' }, [
            el('div', { className: 'ps-section-head' }, [
              el('h4', { className: 'ps-section-title', text: 'Typography & Appearance' }),
              sBox.isAutoFontSize
                ? el('span', { style: { fontSize: '10.5px', fontWeight: '600', color: '#2563eb' }, text: 'Auto-scaled' })
                : null,
            ]),
            el('div', { className: 'ps-field-row' }, [
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Font Size (px)' }),
                el('input', {
                  type: 'number',
                  min: '10',
                  max: '120',
                  className: 'ps-input ps-num',
                  value: sBox.fontSize,
                  onInput: function (e) {
                    updateLayerBox(selectedLayer, state.device, { fontSize: Number(e.target.value) });
                    markDirty();
                    render();
                  },
                }),
              ]),
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Line Height' }),
                el('input', {
                  type: 'number',
                  step: '0.05',
                  min: '0.9',
                  max: '2.2',
                  className: 'ps-input ps-num',
                  value: sBox.lineHeight,
                  onInput: function (e) {
                    updateLayerBox(selectedLayer, state.device, { lineHeight: Number(e.target.value) });
                    markDirty();
                    render();
                  },
                }),
              ]),
            ]),
            el('div', { className: 'ps-field-row' }, [
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Font Family' }),
                el(
                  'select',
                  {
                    className: 'ps-select',
                    value: (selectedLayer.style && selectedLayer.style.fontFamily) || 'display',
                    onChange: function (e) {
                      selectedLayer.style.fontFamily = e.target.value;
                      markDirty();
                      render();
                    },
                  },
                  [
                    ['display', 'Display'],
                    ['sans', 'Sans'],
                    ['mono', 'Mono'],
                  ].map(function (ff) {
                    return el('option', { value: ff[0], text: ff[1], selected: ((selectedLayer.style && selectedLayer.style.fontFamily) || 'display') === ff[0] });
                  })
                ),
              ]),
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Weight' }),
                el(
                  'select',
                  {
                    className: 'ps-select',
                    value: String((selectedLayer.style && selectedLayer.style.fontWeight) || 600),
                    onChange: function (e) {
                      selectedLayer.style.fontWeight = Number(e.target.value);
                      markDirty();
                      render();
                    },
                  },
                  [
                    ['400', 'Regular 400'],
                    ['500', 'Medium 500'],
                    ['600', 'SemiBold 600'],
                    ['700', 'Bold 700'],
                    ['800', 'ExtraBold 800'],
                  ].map(function (fw) {
                    return el('option', { value: fw[0], text: fw[1], selected: String((selectedLayer.style && selectedLayer.style.fontWeight) || 600) === fw[0] });
                  })
                ),
              ]),
            ]),
            el('div', { className: 'ps-field-row-3' }, [
              el('div', { className: 'ps-field' }, [
                el('span', { className: 'ps-label', text: 'Align' }),
                el(
                  'div',
                  { className: 'ps-segmented ps-segmented-grid-3', role: 'group', 'aria-label': 'Text alignment' },
                  [
                    ['left', 'alignLeft'],
                    ['center', 'alignCenter'],
                    ['right', 'alignRight'],
                  ].map(function (al) {
                    return el('button', {
                      type: 'button',
                      className: 'ps-seg-btn' + (sBox.textAlign === al[0] ? ' is-active' : ''),
                      style: { padding: '2px' },
                      'aria-label': 'Align ' + al[0],
                      onClick: function () {
                        updateLayerBox(selectedLayer, state.device, { textAlign: al[0] });
                        markDirty();
                        render();
                      },
                    }, [icon(al[1])]);
                  })
                ),
              ]),
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Pad X (px)' }),
                el('input', {
                  type: 'number',
                  min: '0',
                  max: '96',
                  className: 'ps-input ps-num',
                  value: sBox.paddingX,
                  onInput: function (e) {
                    updateLayerBox(selectedLayer, state.device, { paddingX: Number(e.target.value) });
                    markDirty();
                    render();
                  },
                }),
              ]),
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Pad Y (px)' }),
                el('input', {
                  type: 'number',
                  min: '0',
                  max: '64',
                  className: 'ps-input ps-num',
                  value: sBox.paddingY,
                  onInput: function (e) {
                    updateLayerBox(selectedLayer, state.device, { paddingY: Number(e.target.value) });
                    markDirty();
                    render();
                  },
                }),
              ]),
            ]),
            el('div', { className: 'ps-field-row' }, [
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Text Color' }),
                el('input', {
                  type: 'color',
                  className: 'ps-input',
                  style: { padding: '2px' },
                  value: (selectedLayer.style && selectedLayer.style.color && selectedLayer.style.color.charAt(0) === '#') ? selectedLayer.style.color : '#ffffff',
                  onInput: function (e) {
                    selectedLayer.style.color = e.target.value;
                    markDirty();
                    render();
                  },
                }),
              ]),
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Fill Color' }),
                el('input', {
                  type: 'text',
                  className: 'ps-input',
                  value: (selectedLayer.style && selectedLayer.style.backgroundColor) || 'transparent',
                  onInput: function (e) {
                    selectedLayer.style.backgroundColor = e.target.value;
                    markDirty();
                    render();
                  },
                }),
              ]),
            ]),
          ]),

          // Opacity, Drop Shadow & Glow Section
          el('div', { className: 'ps-inspector-divider' }, [
            el('h4', { className: 'ps-section-title', text: 'Opacity, Shadow & Glow' }),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Layer Opacity (' + Math.round(((selectedLayer.style && selectedLayer.style.opacity !== undefined) ? selectedLayer.style.opacity : 1) * 100) + '%)' }),
              el('input', {
                type: 'range',
                min: '0',
                max: '1',
                step: '0.05',
                value: String((selectedLayer.style && selectedLayer.style.opacity !== undefined) ? selectedLayer.style.opacity : 1),
                onInput: function (e) {
                  selectedLayer.style.opacity = clamp(e.target.value, 0, 1);
                  markDirty();
                  render();
                },
              }),
            ]),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Drop Shadow / Glow' }),
              el(
                'select',
                {
                  className: 'ps-select',
                  value: (selectedLayer.style && selectedLayer.style.shadow) || 'none',
                  onChange: function (e) {
                    var nextPreset = e.target.value;
                    var isGlow = nextPreset === 'glow-soft' || nextPreset === 'glow-strong';
                    var curColor = selectedLayer.style.shadowColor;
                    if (isGlow && (!curColor || curColor.toLowerCase() === '#000000')) {
                      selectedLayer.style.shadowColor = '#3b82f6';
                    } else if (!isGlow && !curColor) {
                      selectedLayer.style.shadowColor = '#000000';
                    }
                    selectedLayer.style.shadow = nextPreset;
                    if (selectedLayer.style.shadowStrength === undefined) {
                      selectedLayer.style.shadowStrength = 60;
                    }
                    markDirty();
                    render();
                  },
                },
                [
                  ['none', 'None'],
                  ['soft', 'Soft Shadow'],
                  ['elevated', 'Elevated Shadow'],
                  ['glow-soft', 'Soft Glow'],
                  ['glow-strong', 'Strong Glow'],
                ].map(function (opt) {
                  return el('option', { value: opt[0], text: opt[1], selected: ((selectedLayer.style && selectedLayer.style.shadow) || 'none') === opt[0] });
                })
              ),
            ]),
            selectedLayer.style && selectedLayer.style.shadow && selectedLayer.style.shadow !== 'none'
              ? el('div', { className: 'ps-field-row' }, [
                  el('div', { className: 'ps-field' }, [
                    el('label', { className: 'ps-label', text: 'Effect Color' }),
                    el('input', {
                      type: 'color',
                      className: 'ps-input',
                      style: { padding: '2px' },
                      value: selectedLayer.style.shadowColor || (selectedLayer.style.shadow.indexOf('glow') === 0 ? '#3b82f6' : '#000000'),
                      onInput: function (e) {
                        selectedLayer.style.shadowColor = e.target.value;
                        markDirty();
                        render();
                      },
                    }),
                  ]),
                  el('div', { className: 'ps-field' }, [
                    el('label', { className: 'ps-label', text: 'Strength (' + (selectedLayer.style.shadowStrength !== undefined ? selectedLayer.style.shadowStrength : 60) + '%)' }),
                    el('input', {
                      type: 'range',
                      min: '10',
                      max: '100',
                      step: '5',
                      value: String(selectedLayer.style.shadowStrength !== undefined ? selectedLayer.style.shadowStrength : 60),
                      onInput: function (e) {
                        selectedLayer.style.shadowStrength = clamp(e.target.value, 10, 100);
                        markDirty();
                        render();
                      },
                    }),
                  ]),
                ])
              : null,
          ]),

          // Layer Animation Section
          el('div', { className: 'ps-inspector-divider' }, [
            el('h4', { className: 'ps-section-title', text: 'Layer Animation' }),
            el('div', { className: 'ps-field-row' }, [
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Entrance' }),
                el(
                  'select',
                  {
                    className: 'ps-select',
                    value: (selectedLayer.animation && selectedLayer.animation.inEffect) || 'fade',
                    onChange: function (e) {
                      selectedLayer.animation.inEffect = e.target.value;
                      markDirty();
                      render();
                    },
                  },
                  ['none', 'fade', 'slideUp', 'slideDown', 'slideLeft', 'slideRight', 'zoomIn', 'revealClip', 'blurIn', 'rotateIn'].map(function (eff) {
                    return el('option', { value: eff, text: eff, selected: ((selectedLayer.animation && selectedLayer.animation.inEffect) || 'fade') === eff });
                  })
                ),
              ]),
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Loop Effect' }),
                el(
                  'select',
                  {
                    className: 'ps-select',
                    value: (selectedLayer.animation && selectedLayer.animation.loopEffect) || 'none',
                    onChange: function (e) {
                      selectedLayer.animation.loopEffect = e.target.value;
                      markDirty();
                      render();
                    },
                  },
                  [['none', 'None'], ['float', 'Gentle Float'], ['pulse', 'Subtle Pulse']].map(function (opt) {
                    return el('option', { value: opt[0], text: opt[1], selected: ((selectedLayer.animation && selectedLayer.animation.loopEffect) || 'none') === opt[0] });
                  })
                ),
              ]),
            ]),
            el('div', { className: 'ps-field-row' }, [
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Delay (ms)' }),
                el('input', {
                  type: 'number',
                  className: 'ps-input ps-num',
                  value: (selectedLayer.animation && selectedLayer.animation.delayMs) || 0,
                  onInput: function (e) {
                    selectedLayer.animation.delayMs = clamp(e.target.value, 0, 10000);
                    markDirty();
                    render();
                  },
                }),
              ]),
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Duration (ms)' }),
                el('input', {
                  type: 'number',
                  className: 'ps-input ps-num',
                  value: (selectedLayer.animation && selectedLayer.animation.durationMs) || 650,
                  onInput: function (e) {
                    selectedLayer.animation.durationMs = clamp(e.target.value, 100, 5000);
                    markDirty();
                    render();
                  },
                }),
              ]),
            ]),
          ])
        );
      }
    } else if (state.inspectorTab === 'slide') {
      if (isOverlayMode && overlay) {
        inspectorContent.push(
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Static Overlay Title' }),
            el('input', {
              type: 'text',
              className: 'ps-input',
              value: overlay.title || 'Static Overlay',
              onInput: function (e) {
                overlay.title = e.target.value;
                markDirty();
              },
            }),
          ]),
          el('label', { className: 'ps-checkbox-row' }, [
            el('span', { text: 'Enable Static Overlay on Frontend' }),
            el('input', {
              type: 'checkbox',
              checked: Boolean(overlay.enabled),
              onChange: function (e) {
                overlay.enabled = e.target.checked;
                markDirty();
                render();
              },
            }),
          ]),
          el('label', { className: 'ps-checkbox-row' }, [
            el('span', { text: 'Show Ghost Preview on Regular Slides' }),
            el('input', {
              type: 'checkbox',
              checked: Boolean(overlay.showInEditor),
              onChange: function (e) {
                overlay.showInEditor = e.target.checked;
                markDirty();
                render();
              },
            }),
          ]),
          el('div', { className: 'ps-inspector-divider' }, [
            el('h4', { className: 'ps-section-title', text: 'Overlay Backdrop Tint' }),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Tint Color' }),
              el('input', {
                type: 'color',
                className: 'ps-input',
                style: { padding: '2px' },
                value: overlay.backdropColor || '#0f172a',
                onInput: function (e) {
                  overlay.backdropColor = e.target.value;
                  markDirty();
                  render();
                },
              }),
            ]),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Tint Opacity (' + Math.round((overlay.backdropOpacity || 0) * 100) + '%)' }),
              el('input', {
                type: 'range',
                min: '0',
                max: '0.85',
                step: '0.05',
                value: String(overlay.backdropOpacity || 0),
                onInput: function (e) {
                  overlay.backdropOpacity = clamp(e.target.value, 0, 0.85);
                  markDirty();
                  render();
                },
              }),
            ]),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Backdrop Blur (' + (overlay.backdropBlurPx || 0) + 'px)' }),
              el('input', {
                type: 'range',
                min: '0',
                max: '16',
                step: '1',
                value: String(overlay.backdropBlurPx || 0),
                onInput: function (e) {
                  overlay.backdropBlurPx = clamp(e.target.value, 0, 16);
                  markDirty();
                  render();
                },
              }),
            ]),
          ])
        );
      } else if (activeSlide) {
        var bg = activeSlide.background;
        inspectorContent.push(
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Slide Title' }),
            el('input', {
              type: 'text',
              className: 'ps-input',
              value: activeSlide.title || '',
              onInput: function (e) {
                activeSlide.title = e.target.value;
                markDirty();
                render();
              },
            }),
          ]),
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Backdrop Type' }),
            el(
              'select',
              {
                className: 'ps-select',
                value: bg.type || 'gradient',
                onChange: function (e) {
                  bg.type = e.target.value;
                  markDirty();
                  render();
                },
              },
              ['image', 'video', 'gradient', 'color'].map(function (t) {
                return el('option', { value: t, text: t.charAt(0).toUpperCase() + t.slice(1), selected: bg.type === t });
              })
            ),
          ]),
          bg.type === 'image'
            ? el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Background Image URL' }),
                el('input', {
                  type: 'text',
                  className: 'ps-input',
                  value: bg.imageUrl || '',
                  onInput: function (e) {
                    bg.imageUrl = e.target.value;
                    markDirty();
                    render();
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'ps-btn ps-btn-sm ps-btn-primary',
                  text: 'Choose from WordPress Media Library',
                  onClick: function () {
                    openWpMediaLibrary('Select Slide Background Image', function (media) {
                      if (media.url) {
                        bg.type = 'image';
                        bg.imageUrl = media.url;
                        bg.imageAlt = media.alt || bg.imageAlt || '';
                        markDirty();
                        render();
                      }
                    });
                  },
                }),
              ])
            : null,
          bg.type === 'video'
            ? el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Background Video URL (MP4 / WebM)' }),
                el('input', {
                  type: 'text',
                  className: 'ps-input',
                  placeholder: 'https://example.com/hero.mp4',
                  value: bg.videoUrl || '',
                  onInput: function (e) {
                    bg.videoUrl = e.target.value;
                    markDirty();
                    render();
                  },
                }),
              ])
            : null,
          el('div', { className: 'ps-field-row' }, [
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Base Color' }),
              el('input', {
                type: 'color',
                className: 'ps-input',
                style: { padding: '2px' },
                value: (bg.color && bg.color.charAt(0) === '#') ? bg.color : '#0f172a',
                onInput: function (e) {
                  bg.color = e.target.value;
                  markDirty();
                  render();
                },
              }),
            ]),
            bg.type !== 'color'
              ? el('div', { className: 'ps-field' }, [
                  el('label', { className: 'ps-label', text: 'Blend Mode' }),
                  el(
                    'select',
                    {
                      className: 'ps-select',
                      value: bg.blendMode || 'normal',
                      onChange: function (e) {
                        bg.blendMode = e.target.value;
                        markDirty();
                        render();
                      },
                    },
                    ['normal', 'multiply', 'screen', 'overlay', 'soft-light', 'darken', 'lighten'].map(function (bm) {
                      return el('option', { value: bm, text: bm, selected: (bg.blendMode || 'normal') === bm });
                    })
                  ),
                ])
              : null,
          ]),
          bg.type !== 'color'
            ? el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Media Opacity (' + Math.round((bg.mediaOpacity !== undefined ? bg.mediaOpacity : 1) * 100) + '%)' }),
                el('input', {
                  type: 'range',
                  min: '0.1',
                  max: '1',
                  step: '0.05',
                  value: String(bg.mediaOpacity !== undefined ? bg.mediaOpacity : 1),
                  onInput: function (e) {
                    bg.mediaOpacity = clamp(e.target.value, 0.1, 1);
                    markDirty();
                    render();
                  },
                }),
              ])
            : null,
          bg.type !== 'color'
            ? el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Background Blur (' + (bg.blurPx || 0) + 'px)' }),
                el('input', {
                  type: 'range',
                  min: '0',
                  max: '24',
                  step: '1',
                  value: String(bg.blurPx || 0),
                  onInput: function (e) {
                    bg.blurPx = clamp(e.target.value, 0, 24);
                    markDirty();
                    render();
                  },
                }),
              ])
            : null,
          el('div', { className: 'ps-inspector-divider' }, [
            el('h4', { className: 'ps-section-title', text: 'Scrim & Vignette Overlay' }),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Overlay Style' }),
              el(
                'select',
                {
                  className: 'ps-select',
                  value: bg.scrimDirection || 'full',
                  onChange: function (e) {
                    bg.scrimDirection = e.target.value;
                    markDirty();
                    render();
                  },
                },
                [
                  ['none', 'None'],
                  ['full', 'Solid Wash'],
                  ['left', 'Left Fade'],
                  ['right', 'Right Fade'],
                  ['top', 'Top Fade'],
                  ['bottom', 'Bottom Fade'],
                  ['radial', 'Radial Vignette'],
                  ['gradient', 'Dual-Tone Gradient'],
                ].map(function (opt) {
                  return el('option', { value: opt[0], text: opt[1], selected: (bg.scrimDirection || 'full') === opt[0] });
                })
              ),
            ]),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Dark Scrim Opacity (' + Math.round((bg.scrimOpacity || 0) * 100) + '%)' }),
              el('input', {
                type: 'range',
                min: '0',
                max: '0.95',
                step: '0.05',
                value: String(bg.scrimOpacity || 0),
                onInput: function (e) {
                  bg.scrimOpacity = clamp(e.target.value, 0, 0.95);
                  markDirty();
                  render();
                },
              }),
            ]),
            el('div', { className: 'ps-field-row' }, [
              el('div', { className: 'ps-field' }, [
                el('label', { className: 'ps-label', text: 'Overlay Color' }),
                el('input', {
                  type: 'color',
                  className: 'ps-input',
                  style: { padding: '2px' },
                  value: bg.scrimColor || '#0f172a',
                  onInput: function (e) {
                    bg.scrimColor = e.target.value;
                    markDirty();
                    render();
                  },
                }),
              ]),
              bg.scrimDirection === 'gradient'
                ? el('div', { className: 'ps-field' }, [
                    el('label', { className: 'ps-label', text: 'Second Color' }),
                    el('input', {
                      type: 'color',
                      className: 'ps-input',
                      style: { padding: '2px' },
                      value: bg.scrimColorEnd || '#1e3a8a',
                      onInput: function (e) {
                        bg.scrimColorEnd = e.target.value;
                        markDirty();
                        render();
                      },
                    }),
                  ])
                : null,
            ]),
          ]),
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Ken Burns Motion' }),
            el(
              'select',
              {
                className: 'ps-select',
                value: bg.kenBurns || 'none',
                onChange: function (e) {
                  bg.kenBurns = e.target.value;
                  markDirty();
                },
              },
              ['none', 'zoomIn', 'zoomOut', 'panLeft', 'panRight'].map(function (kb) {
                return el('option', { value: kb, text: kb, selected: (bg.kenBurns || 'none') === kb });
              })
            ),
          ]),
          project.slides.length > 1
            ? el('button', {
                type: 'button',
                className: 'ps-btn ps-btn-sm ps-btn-danger',
                text: 'Delete Current Slide',
                onClick: function () {
                  project.slides.splice(state.activeSlideIndex, 1);
                  state.activeSlideIndex = Math.max(0, state.activeSlideIndex - 1);
                  state.selectedLayerId = (project.slides[0] && project.slides[0].layers[0] && project.slides[0].layers[0].id) || null;
                  markDirty();
                  render();
                },
              })
            : null
        );
      }
    } else {
      // Slider Settings Tab
      var curLayout = resolveProjectLayout(project);
      function setProjectLayoutPatch(patch) {
        project.layout = Object.assign({}, resolveProjectLayout(project), patch);
        markDirty();
        render();
      }
      inspectorContent.push(
        el('div', { className: 'ps-field' }, [
          el('label', { className: 'ps-label', text: 'Slider Name' }),
          el('input', {
            type: 'text',
            className: 'ps-input',
            value: project.name || '',
            onInput: function (e) {
              project.name = e.target.value;
              markDirty();
            },
          }),
        ]),
        el('div', { className: 'ps-field' }, [
          el('label', { className: 'ps-label', text: 'Shortcode Slug' }),
          el('input', {
            type: 'text',
            className: 'ps-input',
            value: project.slug || '',
            onInput: function (e) {
              project.slug = e.target.value;
              markDirty();
            },
          }),
        ]),
        el('div', { className: 'ps-field-row' }, [
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Slide Transition' }),
            el(
              'select',
              {
                className: 'ps-select',
                value: project.transition || 'slide',
                onChange: function (e) {
                  project.transition = e.target.value;
                  markDirty();
                },
              },
              [
                ['slide', 'Horizontal Slide'],
                ['fade', 'Crossfade'],
                ['zoom', 'Cinematic Zoom'],
                ['parallax-slide', 'Parallax Slide'],
              ].map(function (opt) {
                return el('option', { value: opt[0], text: opt[1], selected: (project.transition || 'slide') === opt[0] });
              })
            ),
          ]),
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Duration (' + (project.transitionDurationMs || 600) + 'ms)' }),
            el('input', {
              type: 'range',
              min: '250',
              max: '1500',
              step: '50',
              value: String(project.transitionDurationMs || 600),
              onInput: function (e) {
                project.transitionDurationMs = clamp(e.target.value, 250, 1500);
                markDirty();
                render();
              },
            }),
          ]),
        ]),
        el('div', { className: 'ps-field' }, [
          el('label', { className: 'ps-label', text: 'Layout Width Mode' }),
          el(
            'select',
            {
              className: 'ps-select',
              value: curLayout.mode,
              onChange: function (e) {
                setProjectLayoutPatch({ mode: e.target.value === 'fullwidth' ? 'fullwidth' : 'boxed' });
              },
            },
            [
              el('option', { value: 'boxed', text: 'Boxed Container', selected: curLayout.mode === 'boxed' }),
              el('option', { value: 'fullwidth', text: 'Full Width (Boxed Content)', selected: curLayout.mode === 'fullwidth' }),
            ]
          ),
        ]),
        curLayout.mode === 'fullwidth'
          ? el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Inner Content Width Source' }),
              el(
                'select',
                {
                  className: 'ps-select',
                  value: curLayout.contentWidthMode,
                  onChange: function (e) {
                    setProjectLayoutPatch({ contentWidthMode: e.target.value === 'custom' ? 'custom' : 'theme' });
                  },
                },
                [
                  el('option', { value: 'theme', text: 'Match Theme Content Width', selected: curLayout.contentWidthMode === 'theme' }),
                  el('option', { value: 'custom', text: 'Custom Max Width (px)', selected: curLayout.contentWidthMode === 'custom' }),
                ]
              ),
            ])
          : null,
        curLayout.mode === 'fullwidth'
          ? el('div', { className: 'ps-field' }, [
              el('label', {
                className: 'ps-label',
                text: curLayout.contentWidthMode === 'theme' ? 'Preview / Fallback Max Width (px)' : 'Custom Content Max Width (px)',
              }),
              el('input', {
                type: 'number',
                className: 'ps-input ps-num',
                min: '640',
                max: '1920',
                step: '20',
                value: curLayout.contentMaxWidth,
                onChange: function (e) {
                  setProjectLayoutPatch({ contentMaxWidth: clamp(e.target.value, 640, 1920) });
                },
              }),
            ])
          : null,
        curLayout.mode === 'fullwidth'
          ? el('label', { className: 'ps-checkbox-row' }, [
              el('span', { text: 'Show Safe-Area Guides on Canvas' }),
              el('input', {
                type: 'checkbox',
                checked: Boolean(curLayout.showSafeAreaGuides),
                onChange: function (e) {
                  setProjectLayoutPatch({ showSafeAreaGuides: e.target.checked });
                },
              }),
            ])
          : null,
        curLayout.mode === 'fullwidth'
          ? el('label', { className: 'ps-checkbox-row' }, [
              el('span', { text: 'Force Full-Width Breakout' }),
              el('input', {
                type: 'checkbox',
                checked: Boolean(curLayout.forceFullWidth),
                onChange: function (e) {
                  setProjectLayoutPatch({ forceFullWidth: e.target.checked });
                },
              }),
            ])
          : null,
        curLayout.mode === 'fullwidth' && curLayout.forceFullWidth
          ? el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Columns, Sidebars & Clipped Containers' }),
              el(
                'select',
                {
                  className: 'ps-select',
                  value: curLayout.breakoutContainment,
                  onChange: function (e) {
                    setProjectLayoutPatch({ breakoutContainment: e.target.value === 'force' ? 'force' : 'contain' });
                  },
                },
                [
                  el('option', { value: 'contain', text: 'Stay Inside Container (Smart Guard)', selected: curLayout.breakoutContainment === 'contain' }),
                  el('option', { value: 'force', text: 'Force Edge-to-Edge (Always Breakout)', selected: curLayout.breakoutContainment === 'force' }),
                ]
              ),
            ])
          : null,
        curLayout.mode === 'fullwidth'
          ? el('p', {
              className: 'ps-help',
              text: curLayout.forceFullWidth
                ? curLayout.breakoutContainment === 'contain'
                  ? 'Breaks out edge-to-edge on classic boxed themes using measured offsets, while staying safely inside sidebars, columns, and clipped containers.'
                  : 'Always aligns edge-to-edge across the viewport using measured parent offsets (LTR & RTL safe).'
                : 'Off (Recommended): Uses clean container width and native WordPress alignfull—safe in block themes, page builders, columns, and mobile.',
            })
          : null,
        el('div', { className: 'ps-field-row' }, [
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Desktop Height' }),
            el('input', {
              type: 'number',
              className: 'ps-input ps-num',
              value: project.height || 580,
              onInput: function (e) {
                project.height = clamp(e.target.value, 240, 1200);
                markDirty();
                render();
              },
            }),
          ]),
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Mobile Height' }),
            el('input', {
              type: 'number',
              className: 'ps-input ps-num',
              value: project.mobileHeight || 420,
              onInput: function (e) {
                project.mobileHeight = clamp(e.target.value, 200, 900);
                markDirty();
                render();
              },
            }),
          ]),
        ]),
        el('label', { className: 'ps-checkbox-row' }, [
          el('span', { text: 'Show Navigation Arrows' }),
          el('input', {
            type: 'checkbox',
            checked: Boolean(project.controls && project.controls.arrows),
            onChange: function (e) {
              project.controls.arrows = e.target.checked;
              markDirty();
            },
          }),
        ]),
        el('label', { className: 'ps-checkbox-row' }, [
          el('span', { text: 'Autoplay Slides' }),
          el('input', {
            type: 'checkbox',
            checked: Boolean(project.controls && project.controls.autoplay),
            onChange: function (e) {
              project.controls.autoplay = e.target.checked;
              markDirty();
            },
          }),
        ]),
        el('label', { className: 'ps-checkbox-row' }, [
          el('span', { text: 'Touch Swipe Gestures' }),
          el('input', {
            type: 'checkbox',
            checked: Boolean(project.controls && project.controls.touchSwipe),
            onChange: function (e) {
              project.controls.touchSwipe = e.target.checked;
              markDirty();
            },
          }),
        ])
      );
    }

    var rightSidebar = el('aside', { className: 'ps-sidebar-right', 'aria-label': 'Property inspector' }, [
      el('div', { className: 'ps-tabs', role: 'tablist' }, [
        ['layer', 'Layer', 'layers'],
        ['slide', isOverlayMode ? 'Overlay' : 'Slide', 'sparkles'],
        ['slider', 'Slider', 'sliders'],
      ].map(function (t) {
        return el('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': state.inspectorTab === t[0] ? 'true' : 'false',
          className: 'ps-tab' + (state.inspectorTab === t[0] ? ' is-active' : ''),
          onClick: function () {
            state.inspectorTab = t[0];
            render();
          },
        }, [icon(t[2]), t[1]]);
      })),
      el('div', { className: 'ps-inspector-body' }, inspectorContent),
    ]);

    var workspace = el('div', { className: 'ps-workspace' }, [leftSidebar, centerCol, rightSidebar]);
    return [topbar, addLayerBar, workspace];
  }

  function previewGoTo(nextIdx, explicitDir) {
    if (!state.previewProject || !state.previewProject.slides.length) return;
    var total = state.previewProject.slides.length;
    var target = ((nextIdx % total) + total) % total;
    if (target === state.previewSlideIdx) return;
    state.previewTransDir = explicitDir || (nextIdx >= state.previewSlideIdx ? 'next' : 'prev');
    state.previewPrevSlideIdx = state.previewSlideIdx;
    state.previewSlideIdx = target;
    if (state.previewTransTimer) {
      window.clearTimeout(state.previewTransTimer);
    }
    var dur = clamp(state.previewProject.transitionDurationMs || 600, 250, 1500);
    state.previewTransTimer = window.setTimeout(function () {
      state.previewPrevSlideIdx = null;
      state.previewTransTimer = null;
      if (state.previewProject) render();
    }, dur + 80);
    render();
  }

  function openPreviewModal(project) {
    closePreviewModal();
    state.previewProject = deepClone(project);
    state.previewDevice = 'desktop';
    state.previewSlideIdx = 0;
    state.previewPrevSlideIdx = null;
    state.previewTransDir = 'next';
    if (project.controls && project.controls.autoplay && project.slides.length > 1) {
      state.previewTimer = window.setInterval(function () {
        if (!state.previewProject) return;
        previewGoTo(state.previewSlideIdx + 1, 'next');
      }, project.controls.autoplayIntervalMs || 5000);
    }
    render();
  }

  function closePreviewModal() {
    if (state.previewTimer) {
      window.clearInterval(state.previewTimer);
      state.previewTimer = null;
    }
    if (state.previewTransTimer) {
      window.clearTimeout(state.previewTransTimer);
      state.previewTransTimer = null;
    }
    state.previewProject = null;
    state.previewPrevSlideIdx = null;
  }

  function buildPreviewSlideSlot(slideObj, isFocused, prevScale, isPrevFullDesktop, prevBoxPct) {
    var slot = el('div', { className: 'ps-preview-frame-slot' });
    slot.appendChild(buildSlideBackdropNode(slideObj.background, slideObj.title, isFocused, false));

    var scrimCss = getScrimCss(slideObj.background);
    if (scrimCss !== 'none') {
      slot.appendChild(
        el('div', {
          className: 'ps-canvas-scrim',
          style: { background: scrimCss },
        })
      );
    }

    var previewContentBox = el('div', {
      className: 'ps-content-box',
      style: { maxWidth: isPrevFullDesktop ? prevBoxPct + '%' : '100%' },
    });

    (slideObj.layers || []).forEach(function (l) {
      var box = resolveLayerBox(l, state.previewDevice);
      if (!l.visible || box.hidden) return;
      var wCss = computeLayerWidthStyle(box, prevScale);
      var animCss = getLayerAnimCss(l, isFocused);
      previewContentBox.appendChild(
        el('div', {
          className: 'ps-preview-layer',
          style: {
            position: 'absolute',
            left: box.x + '%',
            top: box.y + '%',
            width: wCss.width,
            minWidth: wCss.minWidth,
            maxWidth: wCss.maxWidth,
            boxSizing: 'border-box',
            zIndex: String((l.zIndex || 2) + 5),
            animation: animCss || 'none',
          },
        }, [buildLayerContentNode(l, box, prevScale, true)])
      );
    });
    slot.appendChild(previewContentBox);
    return slot;
  }

  function renderPreviewModal() {
    if (!state.previewProject) return null;
    var proj = state.previewProject;
    var slide = proj.slides[state.previewSlideIdx] || proj.slides[0];
    var maxW = state.previewDevice === 'mobile' ? 'min(100%, 390px)' : state.previewDevice === 'tablet' ? 'min(100%, 768px)' : '100%';
    var h = state.previewDevice === 'mobile' ? proj.mobileHeight || 460 : state.previewDevice === 'tablet' ? proj.tabletHeight || 500 : Math.min(proj.height || 580, 520);

    var prevLayout = resolveProjectLayout(proj);
    var isPrevFullDesktop = prevLayout.mode === 'fullwidth' && state.previewDevice === 'desktop';
    var prevFullRef = Math.max(1600, prevLayout.contentMaxWidth + 240);
    var prevBoxPct = Math.min(88, Math.max(50, Math.round((prevLayout.contentMaxWidth / prevFullRef) * 1000) / 10));
    var prevScale = state.previewDevice === 'desktop' ? 0.92 : 1;
    var transType = proj.transition || 'slide';
    var transDur = clamp(proj.transitionDurationMs || 600, 250, 1500);

    var stage = el('div', {
      className: 'ps-preview-stage',
      style: { maxWidth: maxW, height: h + 'px' },
    });

    if (
      state.previewPrevSlideIdx !== null &&
      state.previewPrevSlideIdx !== state.previewSlideIdx &&
      proj.slides[state.previewPrevSlideIdx]
    ) {
      var outSlot = buildPreviewSlideSlot(
        proj.slides[state.previewPrevSlideIdx],
        false,
        prevScale,
        isPrevFullDesktop,
        prevBoxPct
      );
      outSlot.style.zIndex = '1';
      outSlot.style.pointerEvents = 'none';
      outSlot.style.animation = getSlideTransitionAnimCss(transType, 'out', state.previewTransDir, transDur);
      stage.appendChild(outSlot);
    }

    var inSlot = buildPreviewSlideSlot(slide, true, prevScale, isPrevFullDesktop, prevBoxPct);
    inSlot.style.zIndex = '2';
    if (state.previewPrevSlideIdx !== null && state.previewPrevSlideIdx !== state.previewSlideIdx) {
      inSlot.style.animation = getSlideTransitionAnimCss(transType, 'in', state.previewTransDir, transDur);
    }
    stage.appendChild(inSlot);

    if (
      proj.staticOverlay &&
      proj.staticOverlay.enabled &&
      ((Array.isArray(proj.staticOverlay.layers) && proj.staticOverlay.layers.length) ||
        (proj.staticOverlay.backdropOpacity || 0) > 0 ||
        (proj.staticOverlay.backdropBlurPx || 0) > 0)
    ) {
      var overlayNode = el('div', { className: 'ps-preview-static-overlay' });
      var ovBackdropCss = getOverlayBackdropCss(proj.staticOverlay);
      if (ovBackdropCss) {
        overlayNode.appendChild(el('div', { className: 'ps-overlay-backdrop', style: ovBackdropCss }));
      }
      var overlayBox = el('div', {
        className: 'ps-content-box',
        style: { maxWidth: isPrevFullDesktop ? prevBoxPct + '%' : '100%', pointerEvents: 'none', zIndex: '16' },
      });
      (proj.staticOverlay.layers || []).forEach(function (ol) {
        var obox = resolveLayerBox(ol, state.previewDevice);
        if (!ol.visible || obox.hidden) return;
        var owCss = computeLayerWidthStyle(obox, prevScale);
        var oAnimCss = getLayerAnimCss(ol, true);
        overlayBox.appendChild(
          el('div', {
            className: 'ps-preview-layer',
            style: {
              position: 'absolute',
              left: obox.x + '%',
              top: obox.y + '%',
              width: owCss.width,
              minWidth: owCss.minWidth,
              maxWidth: owCss.maxWidth,
              boxSizing: 'border-box',
              zIndex: String((ol.zIndex || 16) + 2),
              animation: oAnimCss || 'none',
            },
          }, [buildLayerContentNode(ol, obox, prevScale, true)])
        );
      });
      overlayNode.appendChild(overlayBox);
      stage.appendChild(overlayNode);
    }

    return el('div', {
      className: 'ps-modal-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Live slider preview',
      onClick: function (e) {
        if (e.target === e.currentTarget) {
          closePreviewModal();
          render();
        }
      },
    }, [
      el('div', { className: 'ps-modal is-preview-dark' }, [
        el('div', { className: 'ps-modal-head' }, [
          el('div', {}, [
            el('strong', { style: { fontSize: '14px' }, text: proj.name }),
            el('div', { style: { fontSize: '11.5px', color: '#94a3b8' }, text: 'Slide ' + (state.previewSlideIdx + 1) + ' of ' + proj.slides.length + ' · ' + state.previewDevice + ' · ' + transType + ' transition' }),
          ]),
          el('div', { className: 'ps-segmented', role: 'group', 'aria-label': 'Preview device' }, [
            ['desktop', 'Desktop', 'monitor'],
            ['tablet', 'Tablet', 'tablet'],
            ['mobile', 'Mobile', 'smartphone'],
          ].map(function (d) {
            return el('button', {
              type: 'button',
              className: 'ps-seg-btn' + (state.previewDevice === d[0] ? ' is-active' : ''),
              onClick: function () {
                state.previewDevice = d[0];
                render();
              },
            }, [icon(d[2]), d[1]]);
          })),
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm',
            style: { background: '#1e293b', borderColor: '#334155', color: '#f8fafc' },
            text: 'Close',
            onClick: function () {
              closePreviewModal();
              render();
            },
          }),
        ]),
        el('div', { className: 'ps-modal-body' }, [
          stage,
          proj.slides.length > 1
            ? el('div', { className: 'ps-topbar-group', style: { justifyContent: 'center', marginTop: '14px' } }, [
                el('button', {
                  type: 'button',
                  className: 'ps-btn ps-btn-sm',
                  style: { background: '#1e293b', borderColor: '#334155', color: '#f8fafc' },
                  text: '‹ Previous',
                  onClick: function () {
                    previewGoTo(state.previewSlideIdx - 1, 'prev');
                  },
                }),
                el('span', {
                  className: 'ps-num',
                  style: { fontSize: '12px', color: '#94a3b8' },
                  text: 'Slide ' + (state.previewSlideIdx + 1) + ' of ' + proj.slides.length,
                }),
                el('button', {
                  type: 'button',
                  className: 'ps-btn ps-btn-sm',
                  style: { background: '#1e293b', borderColor: '#334155', color: '#f8fafc' },
                  text: 'Next ›',
                  onClick: function () {
                    previewGoTo(state.previewSlideIdx + 1, 'next');
                  },
                }),
              ])
            : null,
        ]),
      ]),
    ]);
  }

  function renderImportModal() {
    if (!state.importModalOpen) return null;
    var fileInput = el('input', {
      type: 'file',
      accept: '.ss3,.zip,.json',
      className: 'ps-input',
      'aria-label': 'Choose Smart Slider 3 .ss3 or JSON archive',
    });

    return el('div', {
      className: 'ps-modal-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Import Smart Slider 3 archive',
      onClick: function (e) {
        if (e.target === e.currentTarget) {
          state.importModalOpen = false;
          render();
        }
      },
    }, [
      el('div', { className: 'ps-modal ps-modal-sm' }, [
        el('div', { className: 'ps-modal-head' }, [
          el('strong', { text: 'Import Smart Slider 3 (.ss3) Archive' }),
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm',
            text: 'Close',
            onClick: function () {
              state.importModalOpen = false;
              render();
            },
          }),
        ]),
        el('div', { className: 'ps-modal-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
          el('p', {
            style: { margin: '0', fontSize: '13px', color: '#475569' },
            text: 'Upload an exported .ss3 archive or ProSliders JSON file. Slides, layers, and Static Overlay definitions will be saved directly to WordPress.',
          }),
          fileInput,
          state.importError
            ? el('div', { style: { color: '#b91c1c', fontSize: '12.5px', fontWeight: '600' }, text: state.importError })
            : null,
          state.importResult
            ? el('div', { style: { background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '10px', fontSize: '12.5px', color: '#166534' } }, [
                el('div', { text: 'Imported "' + state.importResult.name + '" (' + (state.importResult.slides ? state.importResult.slides.length : 0) + ' slides).' }),
              ])
            : null,
          el('div', { className: 'ps-topbar-group', style: { justifyContent: 'flex-end' } }, [
            state.importResult
              ? el('button', {
                  type: 'button',
                  className: 'ps-btn ps-btn-primary',
                  text: 'Open in Builder',
                  onClick: function () {
                    var target = state.importResult;
                    state.importModalOpen = false;
                    openBuilder(target);
                  },
                })
              : el('button', {
                  type: 'button',
                  className: 'ps-btn ps-btn-primary',
                  disabled: state.importBusy,
                  text: state.importBusy ? 'Importing...' : 'Upload & Import',
                  onClick: function () {
                    if (!fileInput.files || !fileInput.files.length) {
                      state.importError = 'Please select a .ss3, .zip, or .json file first.';
                      render();
                      return;
                    }
                    state.importBusy = true;
                    state.importError = null;
                    render();
                    var fd = new FormData();
                    fd.append('ss3_file', fileInput.files[0]);
                    apiRequest('import-ss3', { method: 'POST', body: fd })
                      .then(function (res) {
                        var imported = res.project || res;
                        state.sliders.unshift(imported);
                        state.importResult = imported;
                        showToast('Imported "' + imported.name + '".');
                      })
                      .catch(function (err) {
                        state.importError = err.message || 'Import failed.';
                      })
                      .finally(function () {
                        state.importBusy = false;
                        render();
                      });
                  },
                }),
          ]),
        ]),
      ]),
    ]);
  }

  function renderSyncModal() {
    if (!state.syncModalOpen) return null;
    return el('div', {
      className: 'ps-modal-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Sync Studio Bundle',
      onClick: function (e) {
        if (e.target === e.currentTarget) {
          state.syncModalOpen = false;
          render();
        }
      },
    }, [
      el('div', { className: 'ps-modal ps-modal-sm' }, [
        el('div', { className: 'ps-modal-head' }, [
          el('strong', { text: 'Sync Sliders from Studio Plugin Bundle' }),
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm',
            text: 'Close',
            onClick: function () {
              state.syncModalOpen = false;
              render();
            },
          }),
        ]),
        el('div', { className: 'ps-modal-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
          el('p', {
            style: { margin: '0', fontSize: '13px', color: '#475569', lineHeight: '1.5' },
            text:
              'Plugin v' +
              (cfg.version || '${config.version}') +
              ' contains ' +
              state.bundledCount +
              ' slider(s) packaged from ProSliders Studio. You currently have ' +
              state.sliders.length +
              ' slider(s) stored in WordPress.',
          }),
          el('p', {
            style: { margin: '0', fontSize: '12.5px', color: '#475569', lineHeight: '1.5' },
            text: 'Merge Updates updates matching sliders with the latest Studio settings and adds new bundled sliders while preserving sliders created exclusively inside WordPress. Replace All resets WordPress sliders to match the uploaded ZIP bundle exactly.',
          }),
          state.syncError
            ? el('div', { style: { color: '#b91c1c', fontSize: '12.5px', fontWeight: '600' }, text: state.syncError })
            : null,
          el('div', { className: 'ps-topbar-group', style: { justifyContent: 'flex-end', marginTop: '4px' } }, [
            el('button', {
              type: 'button',
              className: 'ps-btn ps-btn-danger',
              disabled: state.syncBusy,
              text: state.syncBusy ? 'Syncing...' : 'Replace All with Bundle',
              onClick: function () { handleSyncBundled('replace'); },
            }),
            el('button', {
              type: 'button',
              className: 'ps-btn ps-btn-primary',
              disabled: state.syncBusy,
              text: state.syncBusy ? 'Syncing...' : 'Merge Updates (Recommended)',
              onClick: function () { handleSyncBundled('merge'); },
            }),
          ]),
        ]),
      ]),
    ]);
  }

  function renderUpdaterModal() {
    if (!state.updaterModalOpen || !state.updater) return null;
    var u = state.updater;
    var pluginsHref = sanitizeSafeUrl(u.pluginsUrl || cfg.pluginsUrl || '', false);
    var draftSrc = state.updaterDraftSource === 'github' ? 'github' : 'google-drive';
    var draftFb = !!state.updaterDraftFallback;
    var showGithubFields = draftSrc === 'github' || draftFb;
    var showDriveFields = draftSrc === 'google-drive' || draftFb;
    var secondaryLabel = draftSrc === 'github' ? 'Google Drive' : 'GitHub Releases';
    var primaryLabel = draftSrc === 'github' ? 'GitHub Releases' : 'Google Drive';
    var activeSourceLabel = (u.activeSource === 'github' ? 'GitHub Releases' : 'Google Drive') +
      (u.usedFallback ? ' (Automatic Fallback)' : '');
    var hasConfiguredTarget =
      (u.source === 'github' && !!u.githubRepo) ||
      (u.source !== 'github' && !!u.manifestUrl) ||
      (!!u.fallbackEnabled && (!!u.githubRepo || !!u.manifestUrl));
    var hasDraftTarget =
      (draftSrc === 'github' && !!state.updaterDraftGithubRepo.trim()) ||
      (draftSrc === 'google-drive' && !!state.updaterDraftUrl.trim()) ||
      (draftFb && (!!state.updaterDraftGithubRepo.trim() || !!state.updaterDraftUrl.trim()));

    var statusText = !hasConfiguredTarget
      ? 'No update source configured yet'
      : u.updateAvailable
      ? 'Update available: v' + (u.remoteVersion || '') + (u.remoteBuildId ? ' (Build ' + u.remoteBuildId + ')' : '')
      : u.lastStatus === 'error'
      ? 'Last check failed'
      : u.lastCheckedAt
      ? 'Up to date (v' + (u.installedVersion || cfg.version || '') + ') via ' + activeSourceLabel
      : 'Ready to check ' + (u.source === 'github' ? 'GitHub Releases' : 'Google Drive');

    return el('div', {
      className: 'ps-modal-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Plugin Updates & Auto-Updater',
      onClick: function (e) {
        if (e.target === e.currentTarget) {
          state.updaterModalOpen = false;
          render();
        }
      },
    }, [
      el('div', { className: 'ps-modal ps-modal-sm', style: { maxWidth: '600px' } }, [
        el('div', { className: 'ps-modal-head' }, [
          el('div', {}, [
            el('strong', { text: 'Releases & WordPress Auto-Updater' }),
            el('div', {
              className: 'ps-num',
              style: { fontSize: '11px', color: '#64748b', marginTop: '2px' },
              text:
                'Plugin v' +
                (u.installedVersion || cfg.version || '') +
                (u.installedBuildId ? ' · Build ' + u.installedBuildId : '') +
                ' · SHA-256 Verified Packages',
            }),
          ]),
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm',
            text: 'Close',
            onClick: function () {
              state.updaterModalOpen = false;
              render();
            },
          }),
        ]),
        el('div', { className: 'ps-modal-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
          el('div', {
            style: {
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid ' + (u.updateAvailable ? '#fcd34d' : '#e2e8f0'),
              background: u.updateAvailable ? '#fffbeb' : '#f8fafc',
              fontSize: '12.5px',
              color: '#0f172a',
              lineHeight: '1.5',
            },
          }, [
            el('div', { style: { fontWeight: '700' }, text: statusText }),
            el('div', {
              className: 'ps-num',
              style: { color: '#475569', fontSize: '11.5px', marginTop: '2px' },
              text:
                'Drive Manifest: ' +
                (state.updaterDraftUrl.trim() ? 'Configured' : 'Not set') +
                ' · GitHub Repo: ' +
                (state.updaterDraftGithubRepo.trim() || 'Not set') +
                (u.lastCheckedAt ? ' · Checked: ' + u.lastCheckedAt : ''),
            }),
            u.remoteSha256
              ? el('div', {
                  className: 'ps-num',
                  style: { color: '#475569', fontSize: '11px', marginTop: '3px', wordBreak: 'break-all' },
                  text: 'Last SHA-256 Digest: ' + u.remoteSha256,
                })
              : null,
          ]),
          el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' } }, [
            el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, [
              el('label', {
                style: { fontSize: '11.5px', fontWeight: '600', color: '#334155' },
                text: 'Primary WordPress Update Source',
              }),
              el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', padding: '3px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc' } }, [
                el('button', {
                  type: 'button',
                  className: 'ps-btn ps-btn-sm' + (draftSrc === 'google-drive' ? ' ps-btn-active' : ''),
                  text: 'Google Drive',
                  onClick: function () {
                    state.updaterDraftSource = 'google-drive';
                    state.updaterError = null;
                    render();
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'ps-btn ps-btn-sm' + (draftSrc === 'github' ? ' ps-btn-active' : ''),
                  text: 'GitHub Releases',
                  onClick: function () {
                    state.updaterDraftSource = 'github';
                    state.updaterError = null;
                    render();
                  },
                }),
              ]),
            ]),
            el('label', {
              style: {
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '9px 11px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                cursor: 'pointer',
              },
            }, [
              el('div', {}, [
                el('div', { style: { fontSize: '12px', fontWeight: '600', color: '#0f172a' }, text: 'Automatic Fallback' }),
                el('div', {
                  style: { fontSize: '11px', color: '#64748b', marginTop: '2px', lineHeight: '1.35' },
                  text: 'If ' + primaryLabel + ' is unreachable, check ' + secondaryLabel + ' when configured.',
                }),
              ]),
              el('input', {
                type: 'checkbox',
                checked: draftFb,
                style: { marginTop: '2px' },
                onChange: function (e) {
                  state.updaterDraftFallback = !!e.target.checked;
                  render();
                },
              }),
            ]),
          ]),
          el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#1e293b', cursor: 'pointer' } }, [
            el('input', {
              type: 'checkbox',
              checked: !!state.updaterDraftEnabled,
              onChange: function (e) {
                state.updaterDraftEnabled = !!e.target.checked;
                render();
              },
            }),
            el('span', { text: 'Enable self-hosted plugin auto-updater checks' }),
          ]),
          showGithubFields
            ? el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#ffffff' } }, [
                el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } }, [
                  el('label', {
                    style: { fontSize: '12px', fontWeight: '700', color: '#0f172a' },
                    text: 'GitHub Releases Feed ' + (draftSrc === 'github' ? '· Primary' : '· Fallback'),
                  }),
                  u.defaultGithubRepo && u.defaultGithubRepo !== state.updaterDraftGithubRepo
                    ? el('button', {
                        type: 'button',
                        className: 'ps-btn ps-btn-sm',
                        style: { minHeight: '24px', padding: '0 8px', fontSize: '11px' },
                        text: 'Use Bundled GitHub Repo',
                        onClick: function () {
                          state.updaterDraftGithubRepo = u.defaultGithubRepo;
                          state.updaterError = null;
                          state.updaterConvertedNotice = 'Restored the bundled GitHub repository.';
                          render();
                        },
                      })
                    : null,
                ]),
                el('div', { style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '8px' } }, [
                  el('div', { style: { display: 'flex', flexDirection: 'column', gap: '3px' } }, [
                    el('label', { style: { fontSize: '11px', fontWeight: '600', color: '#475569' }, text: 'GitHub Repository (owner/repo or URL)' }),
                    el('input', {
                      type: 'text',
                      className: 'ps-input',
                      'data-ps-focus': 'updater-github-repo',
                      placeholder: 'your-org/prosliders',
                      value: state.updaterDraftGithubRepo,
                      onInput: function (e) {
                        state.updaterDraftGithubRepo = e.target.value;
                        state.updaterConvertedNotice = '';
                      },
                      onBlur: function (e) {
                        var val = String(e.target.value || '').trim();
                        if (!val) return;
                        var norm = normalizeGithubRepo(val);
                        if (norm.ok) {
                          state.updaterDraftGithubRepo = norm.normalizedRepo;
                          state.updaterError = null;
                          state.updaterConvertedNotice = norm.wasConverted
                            ? 'Normalized GitHub repository to ' + norm.normalizedRepo + '.'
                            : '';
                          render();
                        } else {
                          state.updaterError = norm.message;
                          state.updaterConvertedNotice = '';
                          render();
                        }
                      },
                    }),
                  ]),
                  el('div', { style: { display: 'flex', flexDirection: 'column', gap: '3px' } }, [
                    el('label', { style: { fontSize: '11px', fontWeight: '600', color: '#475569' }, text: 'ZIP Asset Name (optional)' }),
                    el('input', {
                      type: 'text',
                      className: 'ps-input',
                      'data-ps-focus': 'updater-github-asset',
                      placeholder: 'prosliders.zip (auto)',
                      value: state.updaterDraftGithubAssetName,
                      onInput: function (e) {
                        state.updaterDraftGithubAssetName = e.target.value;
                      },
                    }),
                  ]),
                ]),
                el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11.5px', color: '#334155', cursor: 'pointer' } }, [
                  el('input', {
                    type: 'checkbox',
                    checked: !!state.updaterDraftAllowPrereleases,
                    onChange: function (e) {
                      state.updaterDraftAllowPrereleases = !!e.target.checked;
                      render();
                    },
                  }),
                  el('span', { text: 'Allow WordPress to track GitHub pre-releases (beta / RC tags)' }),
                ]),
                el('div', { style: { display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '4px', borderTop: '1px solid #f1f5f9' } }, [
                  el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } }, [
                    el('label', {
                      style: { fontSize: '11px', fontWeight: '600', color: '#334155' },
                      text: 'Private Repository Read-Only Token (Optional)',
                    }),
                    !u.githubTokenViaConstant && u.hasGithubToken && !state.updaterDraftClearGithubToken
                      ? el('button', {
                          type: 'button',
                          className: 'ps-btn ps-btn-sm',
                          style: { minHeight: '22px', padding: '0 8px', fontSize: '11px', color: '#b91c1c' },
                          text: 'Remove Saved Token',
                          onClick: function () {
                            state.updaterDraftClearGithubToken = true;
                            state.updaterDraftGithubToken = '';
                            render();
                          },
                        })
                      : null,
                  ]),
                  u.githubTokenViaConstant
                    ? el('div', {
                        style: {
                          padding: '7px 10px',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          fontSize: '11.5px',
                          color: '#334155',
                        },
                        text: 'Configured securely via PROSLIDERS_GITHUB_TOKEN in wp-config.php.',
                      })
                    : el('input', {
                        type: 'password',
                        autocomplete: 'new-password',
                        className: 'ps-input',
                        'data-ps-focus': 'updater-github-token',
                        placeholder: state.updaterDraftClearGithubToken
                          ? 'Saved token will be removed on Save'
                          : u.hasGithubToken
                          ? 'Saved token hidden — enter a new token to replace'
                          : 'Leave blank for public repos (Contents: Read-only token for private repos)',
                        value: state.updaterDraftGithubToken,
                        onInput: function (e) {
                          state.updaterDraftGithubToken = e.target.value;
                          if (e.target.value) state.updaterDraftClearGithubToken = false;
                        },
                      }),
                  el('div', {
                    style: { fontSize: '11px', color: '#64748b' },
                    text: 'WordPress sends the token only to api.github.com, never forwards it to CDN download hosts, and never returns it to the browser.',
                  }),
                ]),
              ])
            : null,
          showDriveFields
            ? el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#ffffff' } }, [
                el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } }, [
                  el('label', {
                    style: { fontSize: '12px', fontWeight: '700', color: '#0f172a' },
                    text: 'Google Drive Manifest Feed ' + (draftSrc === 'google-drive' ? '· Primary' : '· Fallback'),
                  }),
                  u.defaultManifestUrl && u.defaultManifestUrl !== state.updaterDraftUrl
                    ? el('button', {
                        type: 'button',
                        className: 'ps-btn ps-btn-sm',
                        style: { minHeight: '24px', padding: '0 8px', fontSize: '11px' },
                        text: 'Use Bundled Drive URL',
                        onClick: function () {
                          state.updaterDraftUrl = u.defaultManifestUrl;
                          state.updaterError = null;
                          state.updaterConvertedNotice = 'Restored the bundled Google Drive Manifest URL.';
                          render();
                        },
                      })
                    : null,
                ]),
                el('input', {
                  type: 'url',
                  className: 'ps-input',
                  'data-ps-focus': 'updater-manifest-url',
                  placeholder: 'Paste a Google Drive file share link or direct manifest download URL',
                  value: state.updaterDraftUrl,
                  onInput: function (e) {
                    state.updaterDraftUrl = e.target.value;
                    state.updaterConvertedNotice = '';
                  },
                  onBlur: function (e) {
                    var val = String(e.target.value || '').trim();
                    if (!val) return;
                    var norm = normalizeDriveManifestUrl(val);
                    if (norm.ok) {
                      state.updaterDraftUrl = norm.normalizedUrl;
                      state.updaterError = null;
                      state.updaterConvertedNotice = norm.wasConverted
                        ? 'Converted Google Drive share link to direct download URL.'
                        : '';
                      render();
                    } else {
                      state.updaterError = norm.message;
                      state.updaterConvertedNotice = '';
                      render();
                    }
                  },
                }),
                el('div', {
                  style: { fontSize: '11px', color: '#64748b' },
                  text: 'Standard Google Drive file share links (/file/d/.../view) are automatically converted to direct download URLs.',
                }),
              ])
            : null,
          el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#1e293b', cursor: 'pointer' } }, [
            el('input', {
              type: 'checkbox',
              checked: !!state.updaterDraftRequireSha256,
              onChange: function (e) {
                state.updaterDraftRequireSha256 = !!e.target.checked;
                render();
              },
            }),
            el('span', { text: 'Require SHA-256 checksum verification before WordPress installs updates' }),
          ]),
          state.updaterConvertedNotice
            ? el('div', {
                style: {
                  padding: '8px 10px',
                  borderRadius: '6px',
                  border: '1px solid #a7f3d0',
                  background: '#ecfdf5',
                  color: '#065f46',
                  fontSize: '11.5px',
                  fontWeight: '600',
                },
                text: state.updaterConvertedNotice,
              })
            : null,
          state.updaterError
            ? el('div', { style: { color: '#b91c1c', fontSize: '12px', fontWeight: '600' }, text: state.updaterError })
            : null,
          el('div', { className: 'ps-topbar-group', style: { justifyContent: 'space-between', marginTop: '4px' } }, [
            pluginsHref
              ? el('a', {
                  href: pluginsHref,
                  className: 'ps-btn',
                  style: { textDecoration: 'none' },
                  text: 'Open WordPress Plugins',
                })
              : el('span'),
            el('div', { className: 'ps-topbar-group' }, [
              el('button', {
                type: 'button',
                className: 'ps-btn',
                disabled: state.updaterBusy || state.updaterCheckBusy,
                text: state.updaterBusy ? 'Saving...' : 'Save Settings',
                onClick: handleSaveUpdaterSettings,
              }),
              el('button', {
                type: 'button',
                className: 'ps-btn ps-btn-primary',
                disabled: state.updaterCheckBusy || state.updaterBusy || !hasDraftTarget,
                text: state.updaterCheckBusy ? 'Checking...' : 'Check for Updates Now',
                onClick: handleCheckUpdatesNow,
              }),
            ]),
          ]),
        ]),
      ]),
    ]);
  }

  function render() {
    var activeFocusKey =
      document.activeElement &&
      root.contains(document.activeElement) &&
      document.activeElement.getAttribute('data-ps-focus');
    var selStart = activeFocusKey ? document.activeElement.selectionStart : null;
    var selEnd = activeFocusKey ? document.activeElement.selectionEnd : null;

    var scrollSelectors = [
      '.ps-slide-list',
      '.ps-layers-scroll',
      '.ps-stage-wrap',
      '.ps-inspector-body',
      '.ps-timeline-tracks',
    ];
    var savedScrollTops = {};
    for (var si = 0; si < scrollSelectors.length; si++) {
      var sEl = root.querySelector(scrollSelectors[si]);
      if (sEl) savedScrollTops[scrollSelectors[si]] = sEl.scrollTop;
    }

    root.classList.toggle('is-fullscreen', state.isFullscreen);
    var nodes = state.view === 'editor' && state.activeProject ? renderEditor() : renderDashboard();
    var previewModal = renderPreviewModal();
    var importModal = renderImportModal();
    var syncModal = renderSyncModal();
    var updaterModal = renderUpdaterModal();
    if (previewModal) nodes.push(previewModal);
    if (importModal) nodes.push(importModal);
    if (syncModal) nodes.push(syncModal);
    if (updaterModal) nodes.push(updaterModal);
    root.replaceChildren.apply(root, nodes);

    for (var ri = 0; ri < scrollSelectors.length; ri++) {
      var rKey = scrollSelectors[ri];
      if (typeof savedScrollTops[rKey] === 'number') {
        var rEl = root.querySelector(rKey);
        if (rEl) rEl.scrollTop = savedScrollTops[rKey];
      }
    }

    if (activeFocusKey) {
      var restored = root.querySelector('[data-ps-focus="' + activeFocusKey + '"]');
      if (restored) {
        try {
          restored.focus({ preventScroll: true });
        } catch (e) {
          restored.focus();
        }
        if (typeof selStart === 'number' && typeof restored.setSelectionRange === 'function') {
          try {
            restored.setSelectionRange(selStart, selEnd);
          } catch (e) {}
        }
      }
    }
  }

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (state.previewProject) {
        closePreviewModal();
        render();
        return;
      }
      if (state.importModalOpen) {
        state.importModalOpen = false;
        render();
        return;
      }
      if (state.syncModalOpen) {
        state.syncModalOpen = false;
        render();
        return;
      }
      if (state.updaterModalOpen) {
        state.updaterModalOpen = false;
        render();
        return;
      }
      if (state.isFullscreen) {
        state.isFullscreen = false;
        render();
        return;
      }
    }
    if (state.previewProject) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        previewGoTo(state.previewSlideIdx + 1, 'next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        previewGoTo(state.previewSlideIdx - 1, 'prev');
      }
      return;
    }
    if (state.importModalOpen || state.syncModalOpen || state.updaterModalOpen) return;
    if (state.view !== 'editor' || !state.activeProject) return;
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    var lyr = getSelectedLayer();
    if (!lyr || lyr.locked) return;
    var step = e.shiftKey ? 5 : 1;
    var box = resolveLayerBox(lyr, state.device);
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      updateLayerBox(lyr, state.device, { x: box.x - step });
      markDirty();
      render();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      updateLayerBox(lyr, state.device, { x: box.x + step });
      markDirty();
      render();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      updateLayerBox(lyr, state.device, { y: box.y - step });
      markDirty();
      render();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      updateLayerBox(lyr, state.device, { y: box.y + step });
      markDirty();
      render();
    }
  });

  var deepLinkTarget = null;
  try {
    var params = new URLSearchParams(window.location.search || '');
    var editParam = params.get('edit');
    if (editParam) {
      for (var sIdx = 0; sIdx < state.sliders.length; sIdx++) {
        if (state.sliders[sIdx].id === editParam || state.sliders[sIdx].slug === editParam) {
          deepLinkTarget = state.sliders[sIdx];
          break;
        }
      }
    }
  } catch (e) {}

  if (deepLinkTarget) {
    openBuilder(deepLinkTarget);
  } else {
    render();
  }
})();
`;
}
