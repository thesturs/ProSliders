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
  min-height: 760px;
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
  font-size: 11.5px;
}

.ps-btn-active {
  background: #eff6ff;
  border-color: #2563eb;
  color: #1d4ed8;
}

/* Header & Toolbars */
.ps-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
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
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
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
  grid-template-columns: 248px minmax(0, 1fr) 304px;
  flex: 1;
  min-height: 0;
}

@media (max-width: 1180px) {
  .ps-workspace {
    grid-template-columns: 220px minmax(0, 1fr) 276px;
  }
}

@media (max-width: 960px) {
  .ps-workspace {
    grid-template-columns: 1fr;
  }
}

.ps-sidebar-left,
.ps-sidebar-right {
  background: #ffffff;
  overflow-y: auto;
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
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #475569;
}

/* Pinned Static Overlay Card */
.ps-overlay-card {
  border: 1px solid #c7d2fe;
  background: #eef2ff;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 10px;
}

.ps-overlay-card.is-selected {
  border-color: #4f46e5;
  box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.16);
}

.ps-overlay-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 6px;
}

.ps-overlay-title {
  font-size: 12.5px;
  font-weight: 700;
  color: #312e81;
}

.ps-overlay-sub {
  font-size: 11px;
  color: #4338ca;
  margin-bottom: 8px;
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
  background: #e2e8f0;
}

.ps-stage-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow: auto;
  min-height: 440px;
}

.ps-stage-banner {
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
  max-width: 620px;
}

.ps-canvas-frame.device-mobile {
  max-width: 360px;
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

.ps-resize-handle {
  position: absolute;
  top: 50%;
  right: -6px;
  width: 10px;
  height: 24px;
  transform: translateY(-50%);
  border-radius: 4px;
  background: #2563eb;
  border: 2px solid #ffffff;
  cursor: ew-resize;
}

.ps-canvas-layer.is-overlay .ps-resize-handle {
  background: #4f46e5;
}

/* Timeline */
.ps-timeline {
  background: #ffffff;
  border-top: 1px solid #cbd5e1;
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

/* Inspector */
.ps-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}

.ps-tab {
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  padding: 10px 6px;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
}

.ps-tab.is-active {
  color: #1d4ed8;
  border-bottom-color: #2563eb;
  background: #ffffff;
}

.ps-inspector-body {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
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

.ps-label {
  font-size: 11.5px;
  font-weight: 600;
  color: #475569;
}

.ps-input,
.ps-select,
.ps-textarea {
  width: 100%;
  min-height: 34px;
  padding: 6px 9px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  color: #0f172a;
  font-size: 12.5px;
}

.ps-textarea {
  min-height: 64px;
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

/* Modals & Toast */
.ps-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100050;
  background: rgba(15, 23, 42, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.ps-modal {
  width: 100%;
  max-width: 980px;
  max-height: 90vh;
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 48px rgba(15, 23, 42, 0.35);
}

.ps-modal-sm {
  max-width: 540px;
}

.ps-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 18px;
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
  background: #0f172a;
  border-radius: 8px;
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

@keyframes psAdminFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes psAdminSlideUp { from { opacity: 0; transform: translate3d(0, 26px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes psAdminSlideDown { from { opacity: 0; transform: translate3d(0, -24px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes psAdminSlideLeft { from { opacity: 0; transform: translate3d(28px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes psAdminSlideRight { from { opacity: 0; transform: translate3d(-28px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes psAdminZoomIn { from { opacity: 0; transform: scale3d(0.88, 0.88, 1); } to { opacity: 1; transform: scale3d(1, 1, 1); } }
@keyframes psAdminBlurIn { from { opacity: 0; filter: blur(8px); } to { opacity: 1; filter: blur(0); } }
@keyframes psAdminRotateIn { from { opacity: 0; transform: rotate(-6deg) scale(0.94); } to { opacity: 1; transform: rotate(0) scale(1); } }
@keyframes psAdminReveal { from { opacity: 0; clip-path: inset(0 100% 0 0); } to { opacity: 1; clip-path: inset(0 0 0 0); } }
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
    isDirty: false,
    isSaving: false,
    timelineOpen: true,
    playNonce: 0,
    confirmDeleteId: null,
    previewProject: null,
    previewDevice: 'desktop',
    previewSlideIdx: 0,
    previewTimer: null,
    importModalOpen: false,
    importBusy: false,
    importResult: null,
    importError: null,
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
    if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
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

  function createDefaultLayer(type, index) {
    var base = {
      id: uid('lyr'),
      name: type.charAt(0).toUpperCase() + type.slice(1) + ' ' + (index + 1),
      type: type,
      content: 'New Layer',
      subValue: '',
      numericValue: type === 'counter' ? 98 : type === 'progress' ? 78 : undefined,
      positioning: 'absolute',
      x: 10,
      y: clamp(18 + index * 12, 8, 76),
      width: 44,
      zIndex: index + 2,
      locked: false,
      visible: true,
      style: {
        fontFamily: type === 'heading' ? 'display' : 'sans',
        fontSize: type === 'heading' ? 40 : type === 'text' ? 16 : 14,
        fontWeight: type === 'heading' ? 700 : type === 'button' ? 600 : 500,
        lineHeight: 1.25,
        letterSpacing: 0,
        color: '#ffffff',
        backgroundColor: type === 'button' ? '#2563eb' : type === 'shape' ? 'rgba(37,99,235,0.45)' : 'transparent',
        borderColor: 'transparent',
        borderWidth: 0,
        borderRadius: type === 'button' ? 8 : 6,
        paddingX: type === 'button' ? 18 : 6,
        paddingY: type === 'button' ? 10 : 4,
        textAlign: type === 'button' ? 'center' : 'left',
        opacity: 1,
        shadow: 'none',
      },
      animation: {
        inEffect: 'slideUp',
        durationMs: 650,
        delayMs: index * 140,
        easing: 'ease-out',
        loopEffect: 'none',
        loopDurationMs: 2800,
      },
      responsive: {
        tablet: { fontSize: type === 'heading' ? 32 : undefined },
        mobile: { fontSize: type === 'heading' ? 24 : undefined, width: 82, x: 9 },
      },
    };

    if (type === 'heading') {
      base.content = 'Responsive Slider Headline';
      base.width = 58;
    } else if (type === 'text') {
      base.content = 'Drag anywhere on the canvas or switch breakpoints to adjust mobile typography.';
      base.width = 52;
    } else if (type === 'button') {
      base.content = 'Explore More';
      base.subValue = '#explore';
      base.width = 24;
    } else if (type === 'image') {
      base.content = 'Image Layer';
      base.width = 30;
      base.height = 160;
    } else if (type === 'counter') {
      base.content = 'Client Satisfaction';
      base.subValue = '%';
      base.width = 28;
    } else if (type === 'progress') {
      base.content = 'Performance Score';
      base.width = 36;
    } else if (type === 'video') {
      base.content = 'Featured Video';
      base.width = 36;
      base.height = 180;
    } else if (type === 'shape') {
      base.content = '';
      base.width = 28;
      base.height = 96;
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
      tabletHeight: 480,
      mobileHeight: 420,
      layout: {
        mode: 'boxed',
        contentWidthMode: 'theme',
        contentMaxWidth: 1200,
        showSafeAreaGuides: true,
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
    };
  }

  function resolveLayerBox(layer, device) {
    var ov = (device !== 'desktop' && layer.responsive && layer.responsive[device]) || {};
    return {
      x: ov.x !== undefined ? ov.x : layer.x,
      y: ov.y !== undefined ? ov.y : layer.y,
      width: ov.width !== undefined ? ov.width : layer.width,
      fontSize: ov.fontSize !== undefined ? ov.fontSize : (layer.style && layer.style.fontSize) || 16,
      hidden: Boolean(ov.hidden),
    };
  }

  function updateLayerBox(layer, device, patch) {
    if (device === 'desktop') {
      if (patch.x !== undefined) layer.x = clamp(patch.x, 0, 95);
      if (patch.y !== undefined) layer.y = clamp(patch.y, 0, 95);
      if (patch.width !== undefined) layer.width = clamp(patch.width, 8, 100);
      if (patch.fontSize !== undefined) layer.style.fontSize = clamp(patch.fontSize, 10, 96);
    } else {
      layer.responsive = layer.responsive || {};
      layer.responsive[device] = layer.responsive[device] || {};
      var target = layer.responsive[device];
      if (patch.x !== undefined) target.x = clamp(patch.x, 0, 95);
      if (patch.y !== undefined) target.y = clamp(patch.y, 0, 95);
      if (patch.width !== undefined) target.width = clamp(patch.width, 8, 100);
      if (patch.fontSize !== undefined) target.fontSize = clamp(patch.fontSize, 10, 96);
      if (patch.hidden !== undefined) target.hidden = Boolean(patch.hidden);
    }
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

  function applySlideBackgroundStyle(node, bg) {
    if (!bg) {
      node.style.background = '#0f172a';
      return;
    }
    var safeImg = bg.type === 'image' ? sanitizeSafeUrl(bg.imageUrl || '', true) : '';
    if (safeImg) {
      node.style.backgroundImage = 'url("' + safeImg + '")';
      node.style.backgroundPosition = (bg.focalX || 50) + '% ' + (bg.focalY || 50) + '%';
      node.style.backgroundSize = 'cover';
    } else if (bg.type === 'color') {
      node.style.background = bg.color || '#0f172a';
    } else {
      node.style.background = bg.gradient || '#0f172a';
    }
  }

  function buildLayerContentNode(layer, fontSize, isPreview) {
    var wrap = el('div', {
      style: {
        color: (layer.style && layer.style.color) || '#ffffff',
        fontSize: fontSize + 'px',
        fontWeight: String((layer.style && layer.style.fontWeight) || 500),
        lineHeight: String((layer.style && layer.style.lineHeight) || 1.25),
        textAlign: (layer.style && layer.style.textAlign) || 'left',
        opacity: String(layer.style && layer.style.opacity !== undefined ? layer.style.opacity : 1),
        backgroundColor:
          layer.style && layer.style.backgroundColor && layer.style.backgroundColor !== 'transparent'
            ? layer.style.backgroundColor
            : 'transparent',
        borderRadius: ((layer.style && layer.style.borderRadius) || 0) + 'px',
        padding: ((layer.style && layer.style.paddingY) || 0) + 'px ' + ((layer.style && layer.style.paddingX) || 0) + 'px',
      },
    });

    if (layer.type === 'button') {
      var safeHref = sanitizeSafeUrl(layer.subValue || '#', false) || '#';
      if (isPreview) {
        var link = el('a', {
          href: safeHref,
          text: layer.content || 'Button',
          style: { color: 'inherit', textDecoration: 'none', display: 'block' },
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
            style: { width: '100%', height: (layer.height || 140) + 'px', objectFit: 'cover', display: 'block', borderRadius: ((layer.style && layer.style.borderRadius) || 4) + 'px' },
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
          style: { fontSize: Math.round(fontSize * 1.6) + 'px', fontWeight: '800', lineHeight: '1.1' },
        })
      );
      wrap.appendChild(el('div', { text: layer.content || 'Metric', style: { fontSize: '12px', opacity: '0.85' } }));
    } else if (layer.type === 'progress') {
      var pct = clamp(layer.numericValue || 70, 0, 100);
      wrap.appendChild(
        el('div', {
          style: { display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' },
        }, [
          el('span', { text: layer.content || 'Progress' }),
          el('span', { className: 'ps-num', text: pct + '%' }),
        ])
      );
      wrap.appendChild(
        el('div', {
          style: { height: '8px', borderRadius: '999px', background: 'rgba(255,255,255,0.22)', overflow: 'hidden' },
        }, [
          el('div', { style: { width: pct + '%', height: '100%', background: '#3b82f6' } }),
        ])
      );
    } else if (layer.type === 'shape') {
      wrap.style.minHeight = (layer.height || 80) + 'px';
    } else if (layer.type === 'video') {
      wrap.style.minHeight = (layer.height || 150) + 'px';
      wrap.style.display = 'flex';
      wrap.style.alignItems = 'center';
      wrap.style.justifyContent = 'center';
      wrap.style.backgroundColor = 'rgba(15,23,42,0.72)';
      wrap.style.border = '1px solid rgba(255,255,255,0.25)';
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

    var topbar = el('div', { className: 'ps-topbar' }, [
      el('div', { className: 'ps-brand' }, [
        el('h1', { className: 'ps-brand-title', text: cfg.pluginName || 'ProSliders' }),
        el('span', {
          className: 'ps-brand-meta ps-num',
          text: 'v' + (cfg.version || '${config.version}') + ' · WordPress Visual Editor',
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

      var metaText =
        (slider.type ? slider.type.charAt(0).toUpperCase() + slider.type.slice(1) : 'Simple') +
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

    var body = el('div', { className: 'ps-dashboard-body' }, [
      el('div', { className: 'ps-dashboard-bar' }, [
        searchInput,
        el('div', {
          className: 'ps-brand-meta ps-num',
          text: filtered.length + ' slider' + (filtered.length === 1 ? '' : 's') + ' stored in WordPress',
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

    // Top bar
    var topbar = el('div', { className: 'ps-topbar' }, [
      el('div', { className: 'ps-topbar-group' }, [
        el('button', {
          type: 'button',
          className: 'ps-btn',
          text: '← Projects',
          onClick: function () {
            state.view = 'dashboard';
            render();
          },
        }),
        el('strong', { style: { fontSize: '14px' }, text: project.name }),
        state.isDirty ? el('span', { className: 'ps-unsaved-dot', text: 'Unsaved' }) : null,
      ]),
      el('div', { className: 'ps-topbar-group', role: 'group', 'aria-label': 'Responsive device preview' }, [
        ['desktop', 'Desktop'],
        ['tablet', 'Tablet'],
        ['mobile', 'Mobile'],
      ].map(function (item) {
        return el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm' + (state.device === item[0] ? ' ps-btn-active' : ''),
          text: item[1],
          onClick: function () {
            state.device = item[0];
            render();
          },
        });
      })),
      el('div', { className: 'ps-topbar-group' }, [
        el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm',
          text: state.isFullscreen ? 'Exit Full-Screen' : 'Full-Screen',
          onClick: function () {
            state.isFullscreen = !state.isFullscreen;
            render();
          },
        }),
        el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm',
          text: 'Preview',
          onClick: function () { openPreviewModal(project); },
        }),
        el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm ps-btn-primary',
          disabled: state.isSaving,
          text: state.isSaving ? 'Saving...' : 'Save Slider',
          onClick: handleSaveActiveProject,
        }),
      ]),
    ]);

    // Add Layer Strip
    var layerTypes = [
      ['heading', 'Heading'],
      ['text', 'Text'],
      ['button', 'Button'],
      ['image', 'Image'],
      ['counter', 'Counter'],
      ['progress', 'Progress'],
      ['video', 'Video'],
      ['shape', 'Shape'],
    ];

    var addLayerBar = el('div', { className: 'ps-add-layer-bar' }, [
      el('span', {
        className: 'ps-add-layer-label',
        text: isOverlayMode ? 'Add Static Overlay Layer:' : 'Add Slide Layer:',
      }),
    ].concat(
      layerTypes.map(function (lt) {
        return el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm',
          text: '+ ' + lt[1],
          onClick: function () {
            var targetList = getActiveLayersList();
            var created = createDefaultLayer(lt[0], targetList.length);
            targetList.push(created);
            state.selectedLayerId = created.id;
            state.inspectorTab = 'layer';
            markDirty();
            render();
          },
        });
      })
    ));

    // Left Sidebar: Static Overlay + Slides + Layer Tree
    var overlay = project.staticOverlay;
    var overlayCard;
    if (overlay) {
      overlayCard = el('div', {
        className: 'ps-overlay-card' + (isOverlayMode ? ' is-selected' : ''),
      }, [
        el('div', { className: 'ps-overlay-card-head' }, [
          el('span', { className: 'ps-overlay-title', text: 'Static Overlay' }),
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm',
            text: overlay.showInEditor ? 'Hide Ghost' : 'Show Ghost',
            onClick: function () {
              overlay.showInEditor = !overlay.showInEditor;
              markDirty();
              render();
            },
          }),
        ]),
        el('div', {
          className: 'ps-overlay-sub ps-num',
          text:
            (overlay.enabled ? 'Active' : 'Paused') +
            ' · ' +
            overlay.layers.length +
            ' persistent layer' +
            (overlay.layers.length === 1 ? '' : 's'),
        }),
        el('div', { className: 'ps-topbar-group' }, [
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm ps-btn-indigo',
            text: isOverlayMode ? 'Editing Overlay' : 'Edit Overlay',
            onClick: function () {
              state.editTarget = 'static-overlay';
              state.selectedLayerId = (overlay.layers[0] && overlay.layers[0].id) || null;
              state.inspectorTab = 'slide';
              render();
            },
          }),
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm ps-btn-danger',
            text: 'Remove',
            onClick: function () {
              delete project.staticOverlay;
              state.editTarget = 'slide';
              state.selectedLayerId = (activeSlide && activeSlide.layers[0] && activeSlide.layers[0].id) || null;
              markDirty();
              render();
            },
          }),
        ]),
      ]);
    } else {
      overlayCard = el('div', { className: 'ps-overlay-card' }, [
        el('div', { className: 'ps-overlay-title', text: 'Static Overlay' }),
        el('div', {
          className: 'ps-overlay-sub',
          text: 'Pin logos, headers, or CTAs over all slides.',
        }),
        el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm ps-btn-indigo',
          text: '+ Add Static Overlay',
          onClick: function () {
            var brand = createDefaultLayer('heading', 0);
            brand.name = 'Brand Mark';
            brand.content = 'PROSLIDERS';
            brand.x = 5;
            brand.y = 6;
            brand.width = 24;
            brand.style.fontSize = 15;
            var cta = createDefaultLayer('button', 1);
            cta.name = 'Persistent CTA';
            cta.content = 'Book Demo';
            cta.x = 76;
            cta.y = 6;
            cta.width = 18;
            project.staticOverlay = {
              enabled: true,
              title: 'Static Overlay',
              showInEditor: true,
              layers: [brand, cta],
            };
            state.editTarget = 'static-overlay';
            state.selectedLayerId = brand.id;
            state.inspectorTab = 'slide';
            markDirty();
            render();
          },
        }),
      ]);
    }

    var slideItems = project.slides.map(function (sl, idx) {
      var mini = el('div', { className: 'ps-slide-mini' });
      applySlideBackgroundStyle(mini, sl.background);
      return el('button', {
        type: 'button',
        className: 'ps-slide-item' + (!isOverlayMode && idx === state.activeSlideIndex ? ' is-selected' : ''),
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
      ]);
    });

    var layerRows = layers.map(function (lyr) {
      var isSel = lyr.id === state.selectedLayerId;
      return el('div', {
        className: 'ps-layer-row' + (isSel ? (isOverlayMode ? ' is-overlay-selected' : ' is-selected') : ''),
      }, [
        el('button', {
          type: 'button',
          className: 'ps-layer-select-btn',
          text: (lyr.locked ? '[Locked] ' : '') + (lyr.name || lyr.type),
          onClick: function () {
            state.selectedLayerId = lyr.id;
            state.inspectorTab = 'layer';
            render();
          },
        }),
        el('button', {
          type: 'button',
          className: 'ps-btn ps-btn-sm',
          text: lyr.visible ? 'Hide' : 'Show',
          onClick: function () {
            lyr.visible = !lyr.visible;
            markDirty();
            render();
          },
        }),
      ]);
    });

    var leftSidebar = el('aside', { className: 'ps-sidebar-left', 'aria-label': 'Slides and layers' }, [
      el('div', { className: 'ps-panel-section' }, [
        el('div', { className: 'ps-panel-header' }, [
          el('h2', { className: 'ps-panel-title', text: 'Slides & Overlay' }),
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm',
            text: '+ Slide',
            onClick: function () {
              var nextSlide = createBlankSlider('').slides[0];
              nextSlide.title = 'Slide ' + (project.slides.length + 1);
              project.slides.push(nextSlide);
              state.editTarget = 'slide';
              state.activeSlideIndex = project.slides.length - 1;
              state.selectedLayerId = nextSlide.layers[0].id;
              markDirty();
              render();
            },
          }),
        ]),
        overlayCard,
        el('div', { className: 'ps-slide-list' }, slideItems),
      ]),
      el('div', { className: 'ps-panel-section' }, [
        el('div', { className: 'ps-panel-header' }, [
          el('h2', { className: 'ps-panel-title', text: isOverlayMode ? 'Overlay Layers' : 'Slide Layers' }),
          el('span', { className: 'ps-brand-meta ps-num', text: String(layers.length) }),
        ]),
        layers.length
          ? el('div', { className: 'ps-layer-list' }, layerRows)
          : el('div', { className: 'ps-brand-meta', text: 'No layers yet. Use the top bar to add one.' }),
      ]),
    ]);

    // Center Stage
    var stageHeight =
      state.device === 'mobile'
        ? project.mobileHeight || 420
        : state.device === 'tablet'
        ? project.tabletHeight || 460
        : Math.min(project.height || 520, 480);

    var layout = resolveProjectLayout(project);
    var isFullWidthDesktop = layout.mode === 'fullwidth' && state.device === 'desktop';
    var fullRef = Math.max(1600, layout.contentMaxWidth + 240);
    var contentBoxPct = Math.min(88, Math.max(50, Math.round((layout.contentMaxWidth / fullRef) * 1000) / 10));

    var canvasFrame = el('div', {
      className: 'ps-canvas-frame device-' + state.device + (isFullWidthDesktop ? ' is-fullwidth' : ''),
      style: { height: stageHeight + 'px' },
    });

    var bgRefSlide = isOverlayMode ? project.slides[0] : activeSlide;
    var bgNode = el('div', { className: 'ps-canvas-bg' + (isOverlayMode ? ' is-dimmed' : '') });
    if (bgRefSlide && bgRefSlide.background) {
      applySlideBackgroundStyle(bgNode, bgRefSlide.background);
    }
    canvasFrame.appendChild(bgNode);

    if (bgRefSlide && bgRefSlide.background && bgRefSlide.background.scrimOpacity > 0 && !isOverlayMode) {
      var op = clamp(bgRefSlide.background.scrimOpacity, 0, 0.85);
      canvasFrame.appendChild(
        el('div', {
          className: 'ps-canvas-scrim',
          style: { background: 'rgba(15, 23, 42, ' + op + ')' },
        })
      );
    }

    var contentBox = el('div', {
      className: 'ps-content-box',
      style: { maxWidth: isFullWidthDesktop ? contentBoxPct + '%' : '100%' },
    });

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

    // Active editable layers (always boxed inside contentBox)
    layers.forEach(function (lyr) {
      var box = resolveLayerBox(lyr, state.device);
      if (!lyr.visible || box.hidden) return;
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
          width: box.width + '%',
          zIndex: String((lyr.zIndex || 2) + 5),
          animationDuration: ((lyr.animation && lyr.animation.durationMs) || 650) + 'ms',
          animationDelay: ((lyr.animation && lyr.animation.delayMs) || 0) + 'ms',
        },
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
          function onMove(ev) {
            var dxPct = ((ev.clientX - startX) / rect.width) * 100;
            var dyPct = ((ev.clientY - startY) / rect.height) * 100;
            updateLayerBox(lyr, state.device, { x: Math.round(origX + dxPct), y: Math.round(origY + dyPct) });
            layerEl.style.left = resolveLayerBox(lyr, state.device).x + '%';
            layerEl.style.top = resolveLayerBox(lyr, state.device).y + '%';
            markDirty();
          }
          function onUp() {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            render();
          }
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        },
      }, [buildLayerContentNode(lyr, box.fontSize, false)]);

      if (isSel && !lyr.locked) {
        layerEl.appendChild(
          el('div', {
            className: 'ps-resize-handle',
            title: 'Drag to resize layer width',
            onPointerDown: function (e) {
              e.stopPropagation();
              var rect = contentBox.getBoundingClientRect();
              var startX = e.clientX;
              var origW = box.width;
              function onMove(ev) {
                var dwPct = ((ev.clientX - startX) / rect.width) * 100;
                updateLayerBox(lyr, state.device, { width: Math.round(origW + dwPct) });
                layerEl.style.width = resolveLayerBox(lyr, state.device).width + '%';
                markDirty();
              }
              function onUp() {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                render();
              }
              window.addEventListener('pointermove', onMove);
              window.addEventListener('pointerup', onUp);
            },
          })
        );
      }
      contentBox.appendChild(layerEl);
    });

    // Live Ghost Static Overlay when editing regular slides (boxed inside contentBox)
    if (!isOverlayMode && overlay && overlay.enabled && overlay.showInEditor && overlay.layers.length) {
      var ghostWrap = el('div', { className: 'ps-canvas-overlay-ghost' });
      overlay.layers.forEach(function (ol) {
        var obox = resolveLayerBox(ol, state.device);
        if (!ol.visible || obox.hidden) return;
        ghostWrap.appendChild(
          el('div', {
            style: {
              position: 'absolute',
              left: obox.x + '%',
              top: obox.y + '%',
              width: obox.width + '%',
              opacity: '0.88',
            },
          }, [buildLayerContentNode(ol, obox.fontSize, false)])
        );
      });
      contentBox.appendChild(ghostWrap);
    }

    canvasFrame.appendChild(contentBox);

    // Bottom Animation Timeline
    var maxMs = 2400;
    layers.forEach(function (l) {
      var end = ((l.animation && l.animation.delayMs) || 0) + ((l.animation && l.animation.durationMs) || 650);
      if (end > maxMs) maxMs = end;
    });

    var timelineEl = el('div', { className: 'ps-timeline' }, [
      el('div', { className: 'ps-timeline-head' }, [
        el('div', { className: 'ps-topbar-group' }, [
          el('h2', { className: 'ps-panel-title', text: 'Animation Timeline' }),
          el('span', { className: 'ps-brand-meta ps-num', text: maxMs + 'ms' }),
        ]),
        el('div', { className: 'ps-topbar-group' }, [
          el('button', {
            type: 'button',
            className: 'ps-btn ps-btn-sm',
            text: 'Play Timeline',
            onClick: function () {
              state.playNonce += 1;
              render();
            },
          }),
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
              return el('div', { className: 'ps-track-row' }, [
                el('span', {
                  style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: l.id === state.selectedLayerId ? '700' : '500' },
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
        isOverlayMode
          ? el('div', { className: 'ps-stage-banner' }, [
              el('span', { text: 'Editing Static Overlay — Persistent above all slides (empty space is click-through)' }),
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

    // Right Inspector
    var inspectorContent = [];
    if (state.inspectorTab === 'layer') {
      if (!selectedLayer) {
        inspectorContent.push(
          el('div', { className: 'ps-brand-meta', text: 'Select a layer on the canvas or layer tree to edit its properties.' })
        );
      } else {
        var sBox = resolveLayerBox(selectedLayer, state.device);
        inspectorContent.push(
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Layer Content' }),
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

        if (selectedLayer.type === 'button' || selectedLayer.type === 'image' || selectedLayer.type === 'video' || selectedLayer.type === 'counter') {
          var subLabel =
            selectedLayer.type === 'button'
              ? 'Link URL'
              : selectedLayer.type === 'image'
              ? 'Image URL'
              : selectedLayer.type === 'video'
              ? 'Video URL'
              : 'Counter Suffix';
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
                    text: 'Choose from WordPress Media Library',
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
                  })
                : null,
            ])
          );
        }

        inspectorContent.push(
          el('div', { className: 'ps-field-row' }, [
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'X (%) · ' + state.device }),
              el('input', {
                type: 'number',
                className: 'ps-input ps-num',
                value: sBox.x,
                onInput: function (e) {
                  updateLayerBox(selectedLayer, state.device, { x: Number(e.target.value) });
                  markDirty();
                  render();
                },
              }),
            ]),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Y (%) · ' + state.device }),
              el('input', {
                type: 'number',
                className: 'ps-input ps-num',
                value: sBox.y,
                onInput: function (e) {
                  updateLayerBox(selectedLayer, state.device, { y: Number(e.target.value) });
                  markDirty();
                  render();
                },
              }),
            ]),
          ]),
          el('div', { className: 'ps-field-row' }, [
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Width (%)' }),
              el('input', {
                type: 'number',
                className: 'ps-input ps-num',
                value: sBox.width,
                onInput: function (e) {
                  updateLayerBox(selectedLayer, state.device, { width: Number(e.target.value) });
                  markDirty();
                  render();
                },
              }),
            ]),
            el('div', { className: 'ps-field' }, [
              el('label', { className: 'ps-label', text: 'Font Size (px)' }),
              el('input', {
                type: 'number',
                className: 'ps-input ps-num',
                value: sBox.fontSize,
                onInput: function (e) {
                  updateLayerBox(selectedLayer, state.device, { fontSize: Number(e.target.value) });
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
                value: (selectedLayer.style && selectedLayer.style.color) || '#ffffff',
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
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Entrance Animation' }),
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
          el('div', { className: 'ps-topbar-group' }, [
            el('button', {
              type: 'button',
              className: 'ps-btn ps-btn-sm',
              text: selectedLayer.locked ? 'Unlock Layer' : 'Lock Layer',
              onClick: function () {
                selectedLayer.locked = !selectedLayer.locked;
                markDirty();
                render();
              },
            }),
            el('button', {
              type: 'button',
              className: 'ps-btn ps-btn-sm ps-btn-danger',
              text: 'Delete Layer',
              onClick: function () {
                var list = getActiveLayersList();
                var idx = list.findIndex(function (x) { return x.id === selectedLayer.id; });
                if (idx >= 0) {
                  list.splice(idx, 1);
                  state.selectedLayerId = (list[0] && list[0].id) || null;
                  markDirty();
                  render();
                }
              },
            }),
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
              ['image', 'gradient', 'color'].map(function (t) {
                return el('option', { value: t, text: t.charAt(0).toUpperCase() + t.slice(1), selected: bg.type === t });
              })
            ),
          ]),
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Background Image URL' }),
            el('input', {
              type: 'text',
              className: 'ps-input',
              value: bg.imageUrl || '',
              onInput: function (e) {
                bg.imageUrl = e.target.value;
                if (e.target.value) bg.type = 'image';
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
          ]),
          el('div', { className: 'ps-field' }, [
            el('label', { className: 'ps-label', text: 'Dark Scrim Opacity (' + Math.round((bg.scrimOpacity || 0) * 100) + '%)' }),
            el('input', {
              type: 'range',
              min: '0',
              max: '0.85',
              step: '0.05',
              value: String(bg.scrimOpacity || 0),
              onInput: function (e) {
                bg.scrimOpacity = clamp(e.target.value, 0, 0.85);
                markDirty();
                render();
              },
            }),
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
        ['layer', 'Layer'],
        ['slide', isOverlayMode ? 'Overlay' : 'Slide'],
        ['slider', 'Slider'],
      ].map(function (t) {
        return el('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': state.inspectorTab === t[0] ? 'true' : 'false',
          className: 'ps-tab' + (state.inspectorTab === t[0] ? ' is-active' : ''),
          text: t[1],
          onClick: function () {
            state.inspectorTab = t[0];
            render();
          },
        });
      })),
      el('div', { className: 'ps-inspector-body' }, inspectorContent),
    ]);

    var workspace = el('div', { className: 'ps-workspace' }, [leftSidebar, centerCol, rightSidebar]);
    return [topbar, addLayerBar, workspace];
  }

  function openPreviewModal(project) {
    closePreviewModal();
    state.previewProject = deepClone(project);
    state.previewDevice = 'desktop';
    state.previewSlideIdx = 0;
    if (project.controls && project.controls.autoplay && project.slides.length > 1) {
      state.previewTimer = window.setInterval(function () {
        if (!state.previewProject) return;
        state.previewSlideIdx = (state.previewSlideIdx + 1) % state.previewProject.slides.length;
        render();
      }, project.controls.autoplayIntervalMs || 5000);
    }
    render();
  }

  function closePreviewModal() {
    if (state.previewTimer) {
      window.clearInterval(state.previewTimer);
      state.previewTimer = null;
    }
    state.previewProject = null;
  }

  function renderPreviewModal() {
    if (!state.previewProject) return null;
    var proj = state.previewProject;
    var slide = proj.slides[state.previewSlideIdx] || proj.slides[0];
    var maxW = state.previewDevice === 'mobile' ? '375px' : state.previewDevice === 'tablet' ? '720px' : '100%';
    var h = state.previewDevice === 'mobile' ? proj.mobileHeight || 420 : state.previewDevice === 'tablet' ? proj.tabletHeight || 460 : Math.min(proj.height || 520, 500);

    var prevLayout = resolveProjectLayout(proj);
    var isPrevFullDesktop = prevLayout.mode === 'fullwidth' && state.previewDevice === 'desktop';
    var prevFullRef = Math.max(1600, prevLayout.contentMaxWidth + 240);
    var prevBoxPct = Math.min(88, Math.max(50, Math.round((prevLayout.contentMaxWidth / prevFullRef) * 1000) / 10));

    var stage = el('div', {
      className: 'ps-preview-stage',
      style: { maxWidth: maxW, height: h + 'px' },
    });
    var bg = el('div', { className: 'ps-canvas-bg' });
    applySlideBackgroundStyle(bg, slide.background);
    stage.appendChild(bg);

    var previewContentBox = el('div', {
      className: 'ps-content-box',
      style: { maxWidth: isPrevFullDesktop ? prevBoxPct + '%' : '100%' },
    });

    (slide.layers || []).forEach(function (l) {
      var box = resolveLayerBox(l, state.previewDevice);
      if (!l.visible || box.hidden) return;
      previewContentBox.appendChild(
        el('div', {
          className: 'ps-preview-layer' + (l.animation && l.animation.inEffect !== 'none' ? ' ps-anim-' + l.animation.inEffect : ''),
          style: {
            position: 'absolute',
            left: box.x + '%',
            top: box.y + '%',
            width: box.width + '%',
            zIndex: String(l.zIndex || 2),
            animationDuration: ((l.animation && l.animation.durationMs) || 650) + 'ms',
            animationDelay: ((l.animation && l.animation.delayMs) || 0) + 'ms',
          },
        }, [buildLayerContentNode(l, box.fontSize, true)])
      );
    });
    stage.appendChild(previewContentBox);

    if (proj.staticOverlay && proj.staticOverlay.enabled && Array.isArray(proj.staticOverlay.layers) && proj.staticOverlay.layers.length) {
      var overlayNode = el('div', { className: 'ps-preview-static-overlay' });
      var overlayBox = el('div', {
        className: 'ps-content-box',
        style: { maxWidth: isPrevFullDesktop ? prevBoxPct + '%' : '100%', pointerEvents: 'none' },
      });
      proj.staticOverlay.layers.forEach(function (ol) {
        var obox = resolveLayerBox(ol, state.previewDevice);
        if (!ol.visible || obox.hidden) return;
        overlayBox.appendChild(
          el('div', {
            className: 'ps-preview-layer',
            style: {
              position: 'absolute',
              left: obox.x + '%',
              top: obox.y + '%',
              width: obox.width + '%',
              zIndex: String(ol.zIndex || 16),
            },
          }, [buildLayerContentNode(ol, obox.fontSize, true)])
        );
      });
      overlayNode.appendChild(overlayBox);
      stage.appendChild(overlayNode);
    }

    return el('div', { className: 'ps-modal-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Live slider preview' }, [
      el('div', { className: 'ps-modal' }, [
        el('div', { className: 'ps-modal-head' }, [
          el('strong', { text: 'Live Preview — ' + proj.name }),
          el('div', { className: 'ps-topbar-group' }, [
            ['desktop', 'Desktop'],
            ['tablet', 'Tablet'],
            ['mobile', 'Mobile'],
          ].map(function (d) {
            return el('button', {
              type: 'button',
              className: 'ps-btn ps-btn-sm' + (state.previewDevice === d[0] ? ' ps-btn-active' : ''),
              text: d[1],
              onClick: function () {
                state.previewDevice = d[0];
                render();
              },
            });
          }).concat([
            el('button', {
              type: 'button',
              className: 'ps-btn ps-btn-sm',
              text: 'Close',
              onClick: function () {
                closePreviewModal();
                render();
              },
            }),
          ])),
        ]),
        el('div', { className: 'ps-modal-body' }, [
          stage,
          proj.slides.length > 1
            ? el('div', { className: 'ps-topbar-group', style: { justifyContent: 'center', marginTop: '14px' } }, [
                el('button', {
                  type: 'button',
                  className: 'ps-btn ps-btn-sm',
                  text: '‹ Previous',
                  onClick: function () {
                    state.previewSlideIdx = (state.previewSlideIdx - 1 + proj.slides.length) % proj.slides.length;
                    render();
                  },
                }),
                el('span', {
                  className: 'ps-brand-meta ps-num',
                  text: 'Slide ' + (state.previewSlideIdx + 1) + ' of ' + proj.slides.length,
                }),
                el('button', {
                  type: 'button',
                  className: 'ps-btn ps-btn-sm',
                  text: 'Next ›',
                  onClick: function () {
                    state.previewSlideIdx = (state.previewSlideIdx + 1) % proj.slides.length;
                    render();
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

    return el('div', { className: 'ps-modal-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Import Smart Slider 3 archive' }, [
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

  function render() {
    var activeFocusKey =
      document.activeElement &&
      root.contains(document.activeElement) &&
      document.activeElement.getAttribute('data-ps-focus');
    var selStart = activeFocusKey ? document.activeElement.selectionStart : null;
    var selEnd = activeFocusKey ? document.activeElement.selectionEnd : null;

    root.classList.toggle('is-fullscreen', state.isFullscreen);
    var nodes = state.view === 'editor' && state.activeProject ? renderEditor() : renderDashboard();
    var previewModal = renderPreviewModal();
    var importModal = renderImportModal();
    if (previewModal) nodes.push(previewModal);
    if (importModal) nodes.push(importModal);
    root.replaceChildren.apply(root, nodes);

    if (activeFocusKey) {
      var restored = root.querySelector('[data-ps-focus="' + activeFocusKey + '"]');
      if (restored) {
        restored.focus();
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
      if (state.isFullscreen) {
        state.isFullscreen = false;
        render();
        return;
      }
    }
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
