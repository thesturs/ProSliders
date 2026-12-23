import type { WordPressPluginConfig } from './wpPluginGenerator';

function escapeJsSingleQuoted(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export function generateGutenbergBlockEditorCss(config: WordPressPluginConfig): string {
  return `/* ${config.pluginName} Gutenberg Block Editor Styles v${config.version} */
.prosliders-block-editor-wrap {
  position: relative;
  display: block;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}

.prosliders-block-editor-wrap *,
.prosliders-block-editor-wrap *::before,
.prosliders-block-editor-wrap *::after {
  box-sizing: border-box;
}

.prosliders-block-editor-wrap img,
.prosliders-block-editor-wrap video {
  max-width: none;
  border: 0;
  box-shadow: none;
  margin: 0;
  padding: 0;
  vertical-align: middle;
}

.prosliders-block-editor-wrap .ps-gutenberg-stage {
  position: relative;
  width: 100%;
  overflow: hidden;
  contain: layout style paint;
  border-radius: 6px;
  background-color: #0f172a;
  border: 1px solid #e2e8f0;
  user-select: none;
}

.prosliders-block-editor-wrap .ps-gutenberg-slide {
  position: absolute;
  inset: 0;
  overflow: hidden;
  transition: opacity 220ms ease;
}

.prosliders-block-editor-wrap .ps-gutenberg-media-el {
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  object-fit: cover;
  display: block;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  pointer-events: none;
}

.prosliders-block-editor-wrap .ps-gutenberg-scrim {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}

.prosliders-block-editor-wrap .ps-gutenberg-overlay-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 12;
}

.prosliders-block-editor-wrap .ps-gutenberg-content-box {
  position: relative;
  width: 100%;
  height: 100%;
  margin: 0 auto;
  z-index: 5;
}

.prosliders-block-editor-wrap .ps-gutenberg-layer {
  position: absolute;
  line-height: 1.25;
  margin: 0;
  max-width: 100%;
  box-sizing: border-box;
  overflow-wrap: break-word;
  word-break: break-word;
  float: none;
  clear: none;
  text-indent: 0;
  text-transform: none;
  letter-spacing: normal;
}

.prosliders-block-editor-wrap .ps-gutenberg-layer img,
.prosliders-block-editor-wrap .ps-gutenberg-layer video {
  width: 100%;
  height: 100%;
  max-width: 100%;
  object-fit: cover;
  display: block;
}

.prosliders-block-editor-wrap .ps-gutenberg-static-overlay {
  position: absolute;
  inset: 0;
  z-index: 15;
  pointer-events: none;
}

.prosliders-block-editor-wrap .ps-gutenberg-static-overlay .ps-gutenberg-content-box {
  pointer-events: none;
}

.prosliders-block-editor-wrap .ps-gutenberg-static-overlay .ps-gutenberg-layer {
  pointer-events: auto;
}

.prosliders-block-editor-wrap button.ps-gutenberg-arrow,
.prosliders-block-editor-wrap .ps-gutenberg-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 25;
  width: 40px;
  height: 40px;
  min-width: 0;
  min-height: 0;
  margin: 0;
  padding: 0;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(15, 23, 42, 0.68);
  background-image: none;
  box-shadow: none;
  color: #ffffff;
  font-size: 22px;
  font-weight: 400;
  line-height: 1;
  text-shadow: none;
  text-transform: none;
  letter-spacing: 0;
  appearance: none;
  -webkit-appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 140ms ease;
}

.prosliders-block-editor-wrap button.ps-gutenberg-arrow:hover,
.prosliders-block-editor-wrap button.ps-gutenberg-arrow:active,
.prosliders-block-editor-wrap .ps-gutenberg-arrow:hover {
  background: rgba(15, 23, 42, 0.88);
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.36);
}

.prosliders-block-editor-wrap .ps-gutenberg-arrow:focus-visible,
.prosliders-block-editor-wrap .ps-gutenberg-dot:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}

.prosliders-block-editor-wrap .ps-gutenberg-prev {
  left: 14px;
}

.prosliders-block-editor-wrap .ps-gutenberg-next {
  right: 14px;
}

.prosliders-block-editor-wrap .ps-gutenberg-dots {
  position: absolute;
  left: 50%;
  bottom: 14px;
  transform: translateX(-50%);
  z-index: 25;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 5px 10px;
  list-style: none;
  border-radius: 9999px;
  background: rgba(15, 23, 42, 0.55);
}

.prosliders-block-editor-wrap button.ps-gutenberg-dot,
.prosliders-block-editor-wrap .ps-gutenberg-dot {
  position: relative;
  width: 9px;
  height: 9px;
  min-width: 0;
  min-height: 0;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.45);
  background-image: none;
  box-shadow: none;
  appearance: none;
  -webkit-appearance: none;
  cursor: pointer;
  transition: transform 140ms ease, background-color 140ms ease;
}

.prosliders-block-editor-wrap .ps-gutenberg-dot::after {
  content: '';
  position: absolute;
  inset: -8px;
}

.prosliders-block-editor-wrap button.ps-gutenberg-dot.is-active,
.prosliders-block-editor-wrap .ps-gutenberg-dot.is-active {
  background: #ffffff;
  transform: scale(1.2);
}

@media (max-width: 520px) {
  .prosliders-block-editor-wrap button.ps-gutenberg-arrow,
  .prosliders-block-editor-wrap .ps-gutenberg-arrow {
    top: auto;
    bottom: 10px;
    transform: none;
    width: 40px;
    height: 40px;
  }
  .prosliders-block-editor-wrap .ps-gutenberg-prev { left: 10px; }
  .prosliders-block-editor-wrap .ps-gutenberg-next { right: 10px; }
  .prosliders-block-editor-wrap .ps-gutenberg-footer-bar {
    font-size: 11px;
    padding: 8px 10px;
  }
}

.prosliders-block-editor-wrap .ps-gutenberg-footer-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-top: 0;
  border-radius: 0 0 6px 6px;
  font-size: 12px;
  color: #475569;
  font-variant-numeric: tabular-nums;
}

.prosliders-block-editor-wrap .ps-gutenberg-stage.has-footer {
  border-radius: 6px 6px 0 0;
}

.prosliders-block-editor-wrap .ps-gutenberg-footer-title {
  font-weight: 600;
  color: #0f172a;
}

.prosliders-block-editor-wrap .ps-gutenberg-overlay-note {
  color: #4f46e5;
  font-weight: 600;
}

.prosliders-block-editor-wrap .ps-gutenberg-skeleton {
  width: 100%;
  height: 360px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #64748b;
  font-size: 13px;
}

.ps-gutenberg-inspector-meta {
  font-size: 12px;
  color: #64748b;
  margin: 0 0 12px 0;
  font-variant-numeric: tabular-nums;
}

.ps-gutenberg-inspector-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

@media (prefers-reduced-motion: reduce) {
  .prosliders-block-editor-wrap .ps-gutenberg-slide,
  .prosliders-block-editor-wrap .ps-gutenberg-arrow,
  .prosliders-block-editor-wrap .ps-gutenberg-dot {
    transition: none !important;
  }
}
`;
}

export function generateGutenbergBlockJs(config: WordPressPluginConfig): string {
  const pluginName = escapeJsSingleQuoted(config.pluginName);

  return `/**
 * ${config.pluginName} Gutenberg Block with Live Interactive Preview v${config.version}
 * Supports Block Inserter preview card, BlockControls toolbar, InspectorControls,
 * Wide/Full alignment, per-block responsive height overrides, and Edit Slider deep-link.
 */
(function (wp) {
  'use strict';

  if (!wp || !wp.blocks || !wp.element || !wp.components || !wp.blockEditor) {
    return;
  }

  var registerBlockType = wp.blocks.registerBlockType;
  var el = wp.element.createElement;
  var Fragment = wp.element.Fragment;
  var useEffect = wp.element.useEffect;
  var useState = wp.element.useState;
  var useCallback = wp.element.useCallback;
  var useRef = wp.element.useRef;

  var useBlockProps = wp.blockEditor.useBlockProps || function (extra) { return extra || {}; };
  var BlockControls = wp.blockEditor.BlockControls;
  var InspectorControls = wp.blockEditor.InspectorControls;

  var SelectControl = wp.components.SelectControl;
  var TextControl = wp.components.TextControl;
  var Placeholder = wp.components.Placeholder;
  var Spinner = wp.components.Spinner;
  var Button = wp.components.Button;
  var PanelBody = wp.components.PanelBody;
  var ToolbarGroup = wp.components.ToolbarGroup;
  var ToolbarButton = wp.components.ToolbarButton;

  var blockCfg = window.ProSlidersBlock || {};

  function sanitizeSafeUrl(raw, allowImageData) {
    if (typeof raw !== 'string') return '';
    var trimmed = raw.trim();
    if (!trimmed || /[\\r\\n"'()]/.test(trimmed)) return '';
    if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) return trimmed;
    if (allowImageData && /^data:image\\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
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

  function clampHeight(val) {
    var n = parseInt(val, 10);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(1200, Math.max(200, n));
  }

  function clampContentMaxWidth(val) {
    var n = parseInt(val, 10);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(1920, Math.max(640, n));
  }

  function buildEditUrl(slider) {
    var base = blockCfg.adminUrl || 'admin.php?page=${config.pluginSlug.replace(/[^a-z0-9-]/gi, '-').toLowerCase() || 'prosliders'}';
    if (!slider || !slider.id) return base;
    var sep = base.indexOf('?') >= 0 ? '&' : '?';
    return base + sep + 'edit=' + encodeURIComponent(String(slider.id));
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

  function renderSlideBackdrop(bg, title) {
    if (!bg) return el('div', { style: { position: 'absolute', inset: 0, backgroundColor: '#0f172a' } });
    var baseColor = bg.color || '#0f172a';
    var mediaOp = bg.mediaOpacity !== undefined ? Math.min(1, Math.max(0, Number(bg.mediaOpacity))) : 1;
    var blurPx = bg.blurPx !== undefined ? Math.min(24, Math.max(0, Number(bg.blurPx) || 0)) : 0;
    var blend = bg.blendMode || 'normal';
    var mediaStyle = {
      opacity: mediaOp,
      filter: blurPx > 0 ? 'blur(' + blurPx + 'px)' : 'none',
      transform: blurPx > 0 ? 'scale(1.06)' : 'none',
      mixBlendMode: blend !== 'normal' ? blend : 'normal',
      objectPosition: (bg.focalX !== undefined ? bg.focalX : 50) + '% ' + (bg.focalY !== undefined ? bg.focalY : 50) + '%',
    };
    var safeImg = sanitizeSafeUrl(bg.imageUrl || '', true);
    var safeVid = bg.type === 'video' ? sanitizeSafeUrl(bg.videoUrl || '', false) : '';
    var child = null;
    if (bg.type === 'video' && safeVid) {
      child = el('video', {
        className: 'ps-gutenberg-media-el',
        src: safeVid,
        autoPlay: true,
        muted: true,
        loop: true,
        playsInline: true,
        poster: safeImg || undefined,
        style: mediaStyle,
      });
    } else if ((bg.type === 'image' || bg.type === 'video') && safeImg) {
      child = el('img', {
        className: 'ps-gutenberg-media-el',
        src: safeImg,
        alt: bg.imageAlt || title || 'Slide background',
        style: mediaStyle,
      });
    } else if (bg.type === 'gradient') {
      child = el('div', {
        style: {
          width: '100%',
          height: '100%',
          backgroundImage: bg.gradient || 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
          opacity: mediaOp,
          filter: mediaStyle.filter,
          transform: mediaStyle.transform,
          mixBlendMode: mediaStyle.mixBlendMode,
        },
      });
    }
    return el('div', { style: { position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: baseColor } }, child);
  }

  function getScrimStyle(bg) {
    if (!bg || bg.scrimDirection === 'none') return null;
    var op = Math.min(0.95, Math.max(0, Number(bg.scrimOpacity) || 0));
    if (op <= 0) return null;
    var c1 = bg.scrimColor || '#0f172a';
    var c2 = bg.scrimColorEnd || '#1e3a8a';
    var mid = op * 0.55;
    var soft = op * 0.08;
    if (bg.scrimDirection === 'left') {
      return { background: 'linear-gradient(90deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 52%, ' + hexToRgba(c1, soft) + ' 100%)' };
    }
    if (bg.scrimDirection === 'right') {
      return { background: 'linear-gradient(270deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 52%, ' + hexToRgba(c1, soft) + ' 100%)' };
    }
    if (bg.scrimDirection === 'top') {
      return { background: 'linear-gradient(180deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 48%, ' + hexToRgba(c1, soft * 0.7) + ' 100%)' };
    }
    if (bg.scrimDirection === 'bottom') {
      return { background: 'linear-gradient(0deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c1, mid) + ' 48%, ' + hexToRgba(c1, soft * 0.7) + ' 100%)' };
    }
    if (bg.scrimDirection === 'radial') {
      return { background: 'radial-gradient(ellipse at center, ' + hexToRgba(c1, op * 0.12) + ' 0%, ' + hexToRgba(c1, mid) + ' 58%, ' + hexToRgba(c1, op) + ' 100%)' };
    }
    if (bg.scrimDirection === 'gradient') {
      return { background: 'linear-gradient(135deg, ' + hexToRgba(c1, op) + ' 0%, ' + hexToRgba(c2, op * 0.72) + ' 100%)' };
    }
    return { background: hexToRgba(c1, op) };
  }

  function getOverlayBackdropStyle(overlay) {
    if (!overlay) return null;
    var op = Math.min(0.85, Math.max(0, Number(overlay.backdropOpacity) || 0));
    var blur = Math.min(16, Math.max(0, Number(overlay.backdropBlurPx) || 0));
    if (op <= 0 && blur <= 0) return null;
    var st = {};
    if (op > 0) st.backgroundColor = hexToRgba(overlay.backdropColor || '#0f172a', op);
    if (blur > 0) {
      st.backdropFilter = 'blur(' + blur + 'px)';
      st.WebkitBackdropFilter = 'blur(' + blur + 'px)';
    }
    return st;
  }

  function getPreviewShadowStyle(layer) {
    var style = (layer && layer.style) || {};
    var preset = style.shadow || 'none';
    if (preset === 'none') return {};
    var isGlow = preset === 'glow-soft' || preset === 'glow-strong';
    var color = style.shadowColor || (isGlow ? '#3b82f6' : '#000000');
    var strengthRaw = Number.isFinite(Number(style.shadowStrength)) ? Number(style.shadowStrength) : 60;
    var s = Math.min(1, Math.max(0.05, strengthRaw / 100));
    var bgVal = String(style.backgroundColor || '').trim().toLowerCase();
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

  var FONT_FAMILIES = {
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
    display: "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif",
  };

  function clampPx(val, min, max, fallback) {
    var n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.round(Math.min(max, Math.max(min, n)));
  }

  function getDefaultWidthConfig(type, legacyWidth) {
    var pct = typeof legacyWidth === 'number' && Number.isFinite(legacyWidth) ? legacyWidth : 40;
    if (type === 'button') return { widthMode: 'auto', width: pct || 22, fixedWidthPx: 190, minWidthPx: 132, maxWidthPx: 320 };
    if (type === 'heading') return { widthMode: 'range', width: pct || 58, fixedWidthPx: 540, minWidthPx: 220, maxWidthPx: 720 };
    if (type === 'text') return { widthMode: 'range', width: pct || 50, fixedWidthPx: 460, minWidthPx: 200, maxWidthPx: 620 };
    if (type === 'image' || type === 'video') return { widthMode: 'range', width: pct || 38, fixedWidthPx: 360, minWidthPx: 180, maxWidthPx: 560 };
    if (type === 'progress') return { widthMode: 'range', width: pct || 42, fixedWidthPx: 360, minWidthPx: 180, maxWidthPx: 540 };
    if (type === 'counter') return { widthMode: 'fixed', width: pct || 20, fixedWidthPx: 180, minWidthPx: 120, maxWidthPx: 280 };
    if (type === 'shape') return { widthMode: 'fixed', width: pct || 22, fixedWidthPx: 220, minWidthPx: 80, maxWidthPx: 480 };
    return { widthMode: 'percent', width: pct, fixedWidthPx: 320, minWidthPx: 160, maxWidthPx: 640 };
  }

  function computeAutoFontSize(baseSize, type, device) {
    var base = Math.max(10, Number(baseSize) || 16);
    if (device === 'desktop') return Math.round(base);
    if (device === 'tablet') {
      var tRatio = base >= 34 ? 0.82 : base >= 22 ? 0.88 : 0.94;
      var tScaled = Math.round(base * tRatio);
      var tFloor = type === 'heading' || type === 'counter' ? 20 : type === 'button' ? 13 : 12;
      return Math.max(tFloor, Math.min(base, tScaled));
    }
    var mRatio = base >= 40 ? 0.6 : base >= 28 ? 0.68 : base >= 20 ? 0.78 : 0.88;
    var mScaled = Math.round(base * mRatio);
    var mFloor = type === 'heading' ? 20 : type === 'counter' ? 18 : type === 'button' ? 13 : 12;
    var mCeil = type === 'heading' ? 34 : type === 'counter' ? 30 : 28;
    return Math.max(mFloor, Math.min(Math.min(base, mCeil), mScaled));
  }

  function computeAutoPadding(basePad, device) {
    var base = Math.max(0, Number(basePad) || 0);
    if (device === 'desktop' || base === 0) return Math.round(base);
    var ratio = device === 'tablet' ? 0.88 : 0.75;
    return Math.max(base >= 8 ? 6 : 0, Math.round(base * ratio));
  }

  function computeAutoHeight(baseHeight, device) {
    if (!Number.isFinite(baseHeight) || baseHeight <= 0) return undefined;
    if (device === 'desktop') return Math.round(baseHeight);
    var ratio = device === 'tablet' ? 0.85 : 0.72;
    return Math.max(36, Math.round(baseHeight * ratio));
  }

  function resolvePreviewLayerGeo(layer, device) {
    var ov = (layer.responsive && device !== 'desktop' && layer.responsive[device]) || {};
    var style = layer.style || {};
    var defaults = getDefaultWidthConfig(layer.type, layer.width);
    var baseMode = layer.widthMode || 'percent';
    var widthMode = ov.widthMode || baseMode;
    var width = ov.width !== undefined ? ov.width : (layer.width !== undefined ? layer.width : defaults.width);
    var fixedWidthPx = clampPx(ov.fixedWidthPx !== undefined ? ov.fixedWidthPx : (layer.fixedWidthPx !== undefined ? layer.fixedWidthPx : defaults.fixedWidthPx), 40, 1600, defaults.fixedWidthPx);
    var minWidthPx = clampPx(ov.minWidthPx !== undefined ? ov.minWidthPx : (layer.minWidthPx !== undefined ? layer.minWidthPx : defaults.minWidthPx), 40, 1400, defaults.minWidthPx);
    var rawMax = clampPx(ov.maxWidthPx !== undefined ? ov.maxWidthPx : (layer.maxWidthPx !== undefined ? layer.maxWidthPx : defaults.maxWidthPx), 60, 1600, defaults.maxWidthPx);
    var maxWidthPx = Math.max(minWidthPx, rawMax);
    var baseFont = style.fontSize || 16;
    var fontSize = ov.fontSize !== undefined ? ov.fontSize : computeAutoFontSize(baseFont, layer.type, device);
    var lineHeight = ov.lineHeight !== undefined ? ov.lineHeight : (style.lineHeight || 1.25);
    var textAlign = ov.textAlign !== undefined ? ov.textAlign : (style.textAlign || 'left');
    var paddingX = ov.paddingX !== undefined ? ov.paddingX : computeAutoPadding(style.paddingX || 0, device);
    var paddingY = ov.paddingY !== undefined ? ov.paddingY : computeAutoPadding(style.paddingY || 0, device);
    var height = ov.height !== undefined ? ov.height : computeAutoHeight(layer.height, device);
    return {
      hidden: Boolean(ov.hidden),
      x: ov.x !== undefined ? ov.x : (layer.x !== undefined ? layer.x : 10),
      y: ov.y !== undefined ? ov.y : (layer.y !== undefined ? layer.y : 20),
      widthMode: widthMode,
      width: width,
      fixedWidthPx: fixedWidthPx,
      minWidthPx: minWidthPx,
      maxWidthPx: maxWidthPx,
      height: height,
      fontSize: fontSize,
      lineHeight: lineHeight,
      textAlign: textAlign,
      paddingX: paddingX,
      paddingY: paddingY,
    };
  }

  function computePreviewWidthCss(geo, scale) {
    var s = Number.isFinite(scale) && scale > 0 ? scale : 1;
    var leftPct = Math.max(0, Math.min(95, Number(geo.x) || 0));
    var avail = leftPct > 0 ? 'calc(100% - ' + leftPct + '%)' : '100%';
    var fixedPx = Math.max(36, Math.round(geo.fixedWidthPx * s));
    var minPx = Math.max(36, Math.round(geo.minWidthPx * s));
    var maxPx = Math.max(minPx, Math.round(geo.maxWidthPx * s));
    if (geo.widthMode === 'auto') {
      return { width: 'fit-content', minWidth: 'min(' + avail + ', ' + minPx + 'px)', maxWidth: 'min(' + avail + ', ' + maxPx + 'px)' };
    }
    if (geo.widthMode === 'fixed') {
      return { width: 'min(' + avail + ', ' + fixedPx + 'px)', maxWidth: avail };
    }
    if (geo.widthMode === 'range') {
      return { width: 'clamp(' + minPx + 'px, ' + geo.width + '%, ' + maxPx + 'px)', maxWidth: avail };
    }
    return { width: 'min(' + avail + ', ' + geo.width + '%)', maxWidth: avail };
  }

  function renderPreviewLayer(layer, keyPrefix, device, fluidScale) {
    if (!layer || !layer.visible) return null;
    var geo = resolvePreviewLayerGeo(layer, device || 'desktop');
    if (geo.hidden) return null;
    var style = layer.style || {};
    var scale = Number.isFinite(fluidScale) && fluidScale > 0 ? fluidScale : 1;
    var fontSize = Math.max(11, Math.round(geo.fontSize * scale));
    var padX = Math.max(0, Math.round(geo.paddingX * scale));
    var padY = Math.max(0, Math.round(geo.paddingY * scale));
    var widthCss = computePreviewWidthCss(geo, scale);

    var shadowStyle = getPreviewShadowStyle(layer);
    var outerStyle = {
      left: geo.x + '%',
      top: geo.y + '%',
      width: widthCss.width,
      minWidth: widthCss.minWidth,
      maxWidth: widthCss.maxWidth,
      zIndex: layer.zIndex || 2,
      color: style.color || '#ffffff',
      fontFamily: FONT_FAMILIES[style.fontFamily] || FONT_FAMILIES.sans,
      fontSize: fontSize + 'px',
      fontWeight: style.fontWeight || 500,
      lineHeight: geo.lineHeight || 1.25,
      textAlign: geo.textAlign || 'left',
      opacity: style.opacity !== undefined ? style.opacity : 1,
      backgroundColor:
        style.backgroundColor && style.backgroundColor !== 'transparent'
          ? style.backgroundColor
          : 'transparent',
      borderRadius: (style.borderRadius || 0) + 'px',
      padding: padY + 'px ' + padX + 'px',
      textShadow: layer.type === 'progress' ? undefined : shadowStyle.textShadow,
      boxShadow: layer.type === 'progress' ? undefined : shadowStyle.boxShadow,
    };

    var inner = null;
    if (layer.type === 'button') {
      var safeHref = sanitizeSafeUrl(layer.subValue || '#', false) || '#';
      inner = el(
        'a',
        {
          href: safeHref,
          onClick: function (e) { e.preventDefault(); },
          style: {
            color: 'inherit',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            minHeight: '40px',
            textAlign: 'center',
          },
        },
        layer.content || 'Button'
      );
    } else if (layer.type === 'image') {
      var safeSrc = sanitizeSafeUrl(layer.subValue || '', true);
      var imgH = Math.max(48, Math.round((geo.height || 140) * scale));
      inner = safeSrc
        ? el('img', {
            src: safeSrc,
            alt: layer.content || 'Slide image',
            style: {
              width: '100%',
              height: imgH + 'px',
              objectFit: 'cover',
              display: 'block',
              borderRadius: (style.borderRadius || 4) + 'px',
            },
          })
        : el('div', { style: { padding: '12px', border: '1px dashed rgba(255,255,255,0.45)', fontSize: '12px' } }, layer.content || 'Image');
    } else if (layer.type === 'counter') {
      inner = el(
        Fragment,
        null,
        el('div', { style: { fontSize: Math.round(fontSize * 1.45) + 'px', fontWeight: 800, lineHeight: 1.1 } }, String(layer.numericValue || 0) + (layer.subValue || '')),
        el('div', { style: { fontSize: Math.max(11, Math.round(fontSize * 0.48)) + 'px', opacity: 0.85 } }, layer.content || '')
      );
    } else if (layer.type === 'progress') {
      var pct = Math.min(100, Math.max(0, Number(layer.numericValue) || 70));
      inner = el(
        Fragment,
        null,
        el(
          'div',
          { style: { display: 'flex', justifyContent: 'space-between', fontSize: Math.max(11, Math.round(fontSize * 0.85)) + 'px', marginBottom: '4px' } },
          el('span', null, layer.content || 'Progress'),
          el('span', null, pct + '%')
        ),
        el(
          'div',
          { style: { height: '8px', borderRadius: '999px', background: 'rgba(255,255,255,0.25)', overflow: 'hidden' } },
          el('div', { style: { width: pct + '%', height: '100%', background: '#3b82f6' } })
        )
      );
    } else if (layer.type === 'shape') {
      outerStyle.minHeight = Math.max(32, Math.round((geo.height || 72) * scale)) + 'px';
      inner = null;
    } else if (layer.type === 'video') {
      outerStyle.minHeight = Math.max(64, Math.round((geo.height || 140) * scale)) + 'px';
      outerStyle.display = 'flex';
      outerStyle.alignItems = 'center';
      outerStyle.justifyContent = 'center';
      outerStyle.backgroundColor = 'rgba(15, 23, 42, 0.72)';
      inner = '▶ ' + (layer.content || 'Video');
    } else {
      inner = layer.content || '';
    }

    return el(
      'div',
      {
        key: keyPrefix + '-' + (layer.id || Math.random()),
        className: 'ps-gutenberg-layer',
        style: outerStyle,
      },
      inner
    );
  }

  function renderInserterExampleCard() {
    return el(
      'div',
      { className: 'prosliders-block-editor-wrap' },
      el(
        'div',
        {
          className: 'ps-gutenberg-stage',
          style: {
            height: '240px',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 58%, #2563eb 100%)',
          },
        },
        el(
          'div',
          {
            className: 'ps-gutenberg-static-overlay',
          },
          el(
            'div',
            {
              className: 'ps-gutenberg-layer',
              style: { left: '6%', top: '10%', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', color: '#c7d2fe' },
            },
            'STATIC OVERLAY · PROSLIDERS'
          )
        ),
        el(
          'div',
          {
            className: 'ps-gutenberg-layer',
            style: { left: '6%', top: '30%', width: '78%', fontSize: '26px', fontWeight: 800, color: '#ffffff' },
          },
          'Responsive Live Slider Block'
        ),
        el(
          'div',
          {
            className: 'ps-gutenberg-layer',
            style: { left: '6%', top: '54%', width: '72%', fontSize: '13px', color: 'rgba(255,255,255,0.85)' },
          },
          'Interactive multi-layer slides, Static Overlay, and per-block responsive heights.'
        ),
        el(
          'div',
          {
            className: 'ps-gutenberg-layer',
            style: {
              left: '6%',
              top: '74%',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 600,
              padding: '7px 14px',
              borderRadius: '6px',
            },
          },
          'Explore Slider'
        ),
        el(
          'div',
          { className: 'ps-gutenberg-dots', 'aria-hidden': 'true' },
          el('span', { className: 'ps-gutenberg-dot is-active' }),
          el('span', { className: 'ps-gutenberg-dot' }),
          el('span', { className: 'ps-gutenberg-dot' })
        )
      )
    );
  }

  registerBlockType('prosliders/slider', {
    apiVersion: 3,
    title: '${pluginName}',
    description: 'Embed a responsive ProSliders slider with live interactive preview, Static Overlay, and per-block height controls.',
    icon: 'slides',
    category: 'media',
    supports: {
      align: ['wide', 'full'],
      anchor: true,
      customClassName: true,
      spacing: {
        margin: ['top', 'bottom'],
      },
      html: false,
    },
    attributes: {
      id: { type: 'string', default: '' },
      alias: { type: 'string', default: '' },
      layoutMode: { type: 'string', default: '' },
      desktopHeight: { type: 'number', default: 0 },
      tabletHeight: { type: 'number', default: 0 },
      mobileHeight: { type: 'number', default: 0 },
      contentWidthMode: { type: 'string', default: '' },
      contentMaxWidth: { type: 'number', default: 0 },
      forceFullWidth: { type: 'string', default: '' },
      breakoutContainment: { type: 'string', default: '' },
      isPreviewExample: { type: 'boolean', default: false },
    },
    example: {
      viewportWidth: 720,
      attributes: {
        isPreviewExample: true,
      },
    },
    edit: function (props) {
      var attrs = props.attributes;
      var setAttributes = props.setAttributes;
      var blockProps = useBlockProps({ className: 'prosliders-block-editor-wrap' });

      if (attrs.isPreviewExample) {
        return el('div', blockProps, renderInserterExampleCard());
      }

      var slidersState = useState([]);
      var sliders = slidersState[0];
      var setSliders = slidersState[1];

      var loadingState = useState(true);
      var loading = loadingState[0];
      var setLoading = loadingState[1];

      var errorState = useState('');
      var loadError = errorState[0];
      var setLoadError = errorState[1];

      var slideIdxState = useState(0);
      var slideIdx = slideIdxState[0];
      var setSlideIdx = slideIdxState[1];

      var isMountedRef = useRef(true);
      useEffect(function () {
        isMountedRef.current = true;
        return function () {
          isMountedRef.current = false;
        };
      }, []);

      var fetchSliders = useCallback(function () {
        setLoading(true);
        setLoadError('');
        wp.apiFetch({ path: '/prosliders/v1/sliders?_ts=' + Date.now() })
          .then(function (data) {
            if (!isMountedRef.current) return;
            setSliders(Array.isArray(data) ? data : []);
            setLoading(false);
          })
          .catch(function () {
            if (!isMountedRef.current) return;
            setLoadError('Unable to load sliders from WordPress.');
            setLoading(false);
          });
      }, []);

      useEffect(function () {
        fetchSliders();
      }, [fetchSliders]);

      var selectedTarget = attrs.alias || attrs.id || '';
      var selectedSlider = null;
      for (var i = 0; i < sliders.length; i++) {
        if (sliders[i].slug === selectedTarget || sliders[i].id === selectedTarget) {
          selectedSlider = sliders[i];
          break;
        }
      }

      var slides = selectedSlider && Array.isArray(selectedSlider.slides) ? selectedSlider.slides : [];
      var safeSlideIdx = slides.length ? ((slideIdx % slides.length) + slides.length) % slides.length : 0;
      var activeSlide = slides[safeSlideIdx] || null;

      var options = [{ label: 'Select a slider...', value: '' }].concat(
        sliders.map(function (s) {
          var count = Array.isArray(s.slides) ? s.slides.length : 0;
          return { label: s.name + ' (' + count + ' slide' + (count === 1 ? '' : 's') + ')', value: s.slug };
        })
      );

      var handleSelectSlider = function (val) {
        setAttributes({ alias: val, id: '' });
        setSlideIdx(0);
      };

      var hasOverlay = Boolean(
        selectedSlider &&
          selectedSlider.staticOverlay &&
          selectedSlider.staticOverlay.enabled &&
          Array.isArray(selectedSlider.staticOverlay.layers) &&
          selectedSlider.staticOverlay.layers.length > 0
      );

      var stageRef = useRef(null);
      var stageWidthState = useState(960);
      var stageWidth = stageWidthState[0];
      var setStageWidth = stageWidthState[1];

      useEffect(function () {
        var node = stageRef.current;
        if (!node) return;
        var updateWidth = function () {
          var w = node.clientWidth || 960;
          setStageWidth(w);
        };
        updateWidth();
        if (typeof ResizeObserver !== 'undefined') {
          var ro = new ResizeObserver(updateWidth);
          ro.observe(node);
          return function () { ro.disconnect(); };
        }
        window.addEventListener('resize', updateWidth);
        return function () { window.removeEventListener('resize', updateWidth); };
      }, [selectedSlider ? selectedSlider.id : 'none', loading]);

      var previewDevice = stageWidth <= 520 ? 'mobile' : stageWidth <= 860 ? 'tablet' : 'desktop';
      var baselineWidth = previewDevice === 'mobile' ? 390 : previewDevice === 'tablet' ? 768 : 1120;
      var fluidScale = Math.min(1, Math.max(0.76, stageWidth / baselineWidth));

      var editUrl = buildEditUrl(selectedSlider);
      var stageHeight =
        previewDevice === 'mobile'
          ? (attrs.mobileHeight && attrs.mobileHeight >= 200 ? attrs.mobileHeight : (selectedSlider && selectedSlider.mobileHeight) || 420)
          : previewDevice === 'tablet'
          ? (attrs.tabletHeight && attrs.tabletHeight >= 200 ? attrs.tabletHeight : (selectedSlider && selectedSlider.tabletHeight) || 480)
          : (attrs.desktopHeight && attrs.desktopHeight >= 200 ? attrs.desktopHeight : (selectedSlider && selectedSlider.height) || 460);

      var sliderLayout = (selectedSlider && selectedSlider.layout) || {};
      var isFullWidth =
        attrs.layoutMode === 'fullwidth'
          ? true
          : attrs.layoutMode === 'boxed'
          ? false
          : attrs.align === 'full' || sliderLayout.mode === 'fullwidth';
      var effectiveWidthMode = attrs.contentWidthMode || sliderLayout.contentWidthMode || 'theme';
      var effectiveMaxPx =
        attrs.contentMaxWidth > 0
          ? clampContentMaxWidth(attrs.contentMaxWidth)
          : clampContentMaxWidth(sliderLayout.contentMaxWidth || 1200) || 1200;
      var contentBoxMaxWidth = isFullWidth
        ? effectiveWidthMode === 'custom'
          ? effectiveMaxPx + 'px'
          : 'var(--wp--style--global--wide-size, var(--wp--style--global--content-size, ' + effectiveMaxPx + 'px))'
        : '100%';

      // Block Toolbar Controls
      var toolbar = el(
        BlockControls,
        null,
        selectedSlider && slides.length > 1
          ? el(
              ToolbarGroup,
              null,
              el(ToolbarButton, {
                icon: 'arrow-left-alt2',
                label: 'Previous slide',
                onClick: function () { setSlideIdx((safeSlideIdx - 1 + slides.length) % slides.length); },
              }),
              el(ToolbarButton, {
                icon: 'arrow-right-alt2',
                label: 'Next slide',
                onClick: function () { setSlideIdx((safeSlideIdx + 1) % slides.length); },
              })
            )
          : null,
        el(
          ToolbarGroup,
          null,
          el(ToolbarButton, {
            icon: 'update',
            label: 'Refresh sliders',
            onClick: fetchSliders,
          }),
          selectedSlider
            ? el(ToolbarButton, {
                icon: 'edit',
                label: 'Edit Slider in ProSliders',
                href: editUrl,
                target: '_blank',
                rel: 'noopener noreferrer',
              })
            : null
        )
      );

      // Right Sidebar Inspector Controls
      var inspector = el(
        InspectorControls,
        null,
        el(
          PanelBody,
          { title: 'Slider Selection', initialOpen: true },
          el(SelectControl, {
            label: 'Active Slider',
            value: selectedTarget,
            options: options,
            onChange: handleSelectSlider,
          }),
          selectedSlider
            ? el(
                'p',
                { className: 'ps-gutenberg-inspector-meta' },
                (selectedSlider.type ? selectedSlider.type.charAt(0).toUpperCase() + selectedSlider.type.slice(1) : 'Simple') +
                  ' · ' +
                  slides.length +
                  ' slide' +
                  (slides.length === 1 ? '' : 's') +
                  (hasOverlay ? ' · Static Overlay' : '')
              )
            : null,
          el(
            'div',
            { className: 'ps-gutenberg-inspector-actions' },
            selectedSlider
              ? el(
                  Button,
                  {
                    variant: 'primary',
                    href: editUrl,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  },
                  'Edit Slider'
                )
              : null,
            el(
              Button,
              {
                variant: 'secondary',
                onClick: fetchSliders,
              },
              'Refresh'
            )
          ),
          el(
            'p',
            { className: 'ps-gutenberg-inspector-meta', style: { marginTop: '12px', marginBottom: 0 } },
            'ProSliders v' + (blockCfg.version || '${config.version}')
          )
        ),
        el(
          PanelBody,
          { title: 'Layout & Content Width', initialOpen: true },
          el(SelectControl, {
            label: 'Block Layout Mode',
            help: 'Full Width uses clean container sizing and native theme alignfull by default so sliders never shift off-screen.',
            value: attrs.layoutMode || '',
            options: [
              { label: 'Inherit Slider Setting', value: '' },
              { label: 'Boxed Container', value: 'boxed' },
              { label: 'Full Width (Boxed Content)', value: 'fullwidth' },
            ],
            onChange: function (val) { setAttributes({ layoutMode: val }); },
          }),
          el(SelectControl, {
            label: 'Force Full-Width Breakout',
            help: 'Optional measured-offset breakout for classic boxed themes without native alignfull support.',
            value: attrs.forceFullWidth || '',
            options: [
              { label: 'Inherit Slider Setting', value: '' },
              { label: 'Off — Safe Container / Theme Alignfull', value: 'off' },
              { label: 'On — Measured Viewport Breakout', value: 'on' },
            ],
            onChange: function (val) { setAttributes({ forceFullWidth: val }); },
          }),
          (attrs.forceFullWidth === 'on' || (attrs.forceFullWidth === '' && Boolean(sliderLayout.forceFullWidth)))
            ? el(SelectControl, {
                label: 'Columns & Clipped Containers',
                help: 'Choose whether breakout stays inside sidebars/columns/overflow-hidden containers or always forces full viewport width.',
                value: attrs.breakoutContainment || '',
                options: [
                  { label: 'Inherit Slider Setting', value: '' },
                  { label: 'Stay Inside Container (Smart Guard)', value: 'contain' },
                  { label: 'Force Edge-to-Edge (Always Breakout)', value: 'force' },
                ],
                onChange: function (val) { setAttributes({ breakoutContainment: val }); },
              })
            : null,
          el(SelectControl, {
            label: 'Inner Content Width',
            help: 'When Full Width is active, backgrounds fill the container while slide layers and Static Overlay stay boxed.',
            value: attrs.contentWidthMode || '',
            options: [
              { label: 'Inherit Slider Setting', value: '' },
              { label: 'Match Theme Width', value: 'theme' },
              { label: 'Custom Max Width (px)', value: 'custom' },
            ],
            onChange: function (val) { setAttributes({ contentWidthMode: val }); },
          }),
          el(TextControl, {
            label: 'Content Max Width (px)',
            type: 'number',
            help: 'Applies when Custom Max Width is selected or as theme fallback (640-1920px).',
            value: attrs.contentMaxWidth > 0 ? String(attrs.contentMaxWidth) : '',
            onChange: function (val) {
              setAttributes({ contentMaxWidth: val === '' ? 0 : clampContentMaxWidth(val) });
            },
          }),
          attrs.layoutMode || attrs.contentWidthMode || attrs.contentMaxWidth > 0 || attrs.forceFullWidth || attrs.breakoutContainment
            ? el(
                Button,
                {
                  variant: 'link',
                  isDestructive: true,
                  onClick: function () {
                    setAttributes({
                      layoutMode: '',
                      contentWidthMode: '',
                      contentMaxWidth: 0,
                      forceFullWidth: '',
                      breakoutContainment: '',
                    });
                  },
                },
                'Reset Layout & Content Width'
              )
            : null
        ),
        el(
          PanelBody,
          { title: 'Responsive Height Override', initialOpen: false },
          el(TextControl, {
            label: 'Desktop Height (px)',
            type: 'number',
            help: 'Leave empty to use slider default (' + ((selectedSlider && selectedSlider.height) || 580) + 'px).',
            value: attrs.desktopHeight > 0 ? String(attrs.desktopHeight) : '',
            onChange: function (val) { setAttributes({ desktopHeight: val === '' ? 0 : clampHeight(val) }); },
          }),
          el(TextControl, {
            label: 'Tablet Height (px)',
            type: 'number',
            help: 'Default: ' + ((selectedSlider && selectedSlider.tabletHeight) || 480) + 'px',
            value: attrs.tabletHeight > 0 ? String(attrs.tabletHeight) : '',
            onChange: function (val) { setAttributes({ tabletHeight: val === '' ? 0 : clampHeight(val) }); },
          }),
          el(TextControl, {
            label: 'Mobile Height (px)',
            type: 'number',
            help: 'Default: ' + ((selectedSlider && selectedSlider.mobileHeight) || 420) + 'px',
            value: attrs.mobileHeight > 0 ? String(attrs.mobileHeight) : '',
            onChange: function (val) { setAttributes({ mobileHeight: val === '' ? 0 : clampHeight(val) }); },
          }),
          attrs.desktopHeight > 0 || attrs.tabletHeight > 0 || attrs.mobileHeight > 0
            ? el(
                Button,
                {
                  variant: 'link',
                  isDestructive: true,
                  onClick: function () { setAttributes({ desktopHeight: 0, tabletHeight: 0, mobileHeight: 0 }); },
                },
                'Reset to Slider Defaults'
              )
            : null
        )
      );

      // Main Canvas Rendering
      var mainContent;
      if (loading) {
        mainContent = el(
          'div',
          { className: 'ps-gutenberg-skeleton' },
          el(Spinner),
          el('span', null, 'Loading ProSliders preview...')
        );
      } else if (loadError) {
        mainContent = el(
          Placeholder,
          { icon: 'slides', label: '${pluginName}', instructions: loadError },
          el(Button, { variant: 'secondary', onClick: fetchSliders }, 'Retry')
        );
      } else if (!selectedSlider || !activeSlide) {
        mainContent = el(
          Placeholder,
          {
            icon: 'slides',
            label: '${pluginName}',
            instructions: 'Choose a slider to render its live interactive preview on this page.',
          },
          el(SelectControl, {
            label: 'Slider',
            value: selectedTarget,
            options: options,
            onChange: handleSelectSlider,
          }),
          el(
            Button,
            {
              variant: 'secondary',
              href: buildEditUrl(null),
              target: '_blank',
              rel: 'noopener noreferrer',
            },
            'Open ProSliders Builder'
          )
        );
      } else {
        var scrimStyle = getScrimStyle(activeSlide.background);
        var slideLayers = Array.isArray(activeSlide.layers)
          ? activeSlide.layers.map(function (lyr) { return renderPreviewLayer(lyr, 'sl-' + safeSlideIdx, previewDevice, fluidScale); })
          : [];

        var overlayBackdropStyle = hasOverlay ? getOverlayBackdropStyle(selectedSlider.staticOverlay) : null;
        var overlayNode = hasOverlay
          ? el(
              'div',
              {
                className: 'ps-gutenberg-static-overlay',
                'aria-label': selectedSlider.staticOverlay.title || 'Static Overlay',
              },
              overlayBackdropStyle ? el('div', { className: 'ps-gutenberg-overlay-backdrop', style: overlayBackdropStyle }) : null,
              el(
                'div',
                {
                  className: 'ps-gutenberg-content-box',
                  style: { maxWidth: contentBoxMaxWidth, zIndex: 16 },
                },
                selectedSlider.staticOverlay.layers.map(function (ol) { return renderPreviewLayer(ol, 'ov', previewDevice, fluidScale); })
              )
            )
          : null;

        var arrows =
          slides.length > 1
            ? el(
                Fragment,
                null,
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'ps-gutenberg-arrow ps-gutenberg-prev',
                    'aria-label': 'Previous slide',
                    onClick: function () { setSlideIdx((safeSlideIdx - 1 + slides.length) % slides.length); },
                  },
                  '‹'
                ),
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'ps-gutenberg-arrow ps-gutenberg-next',
                    'aria-label': 'Next slide',
                    onClick: function () { setSlideIdx((safeSlideIdx + 1) % slides.length); },
                  },
                  '›'
                )
              )
            : null;

        var dots =
          slides.length > 1
            ? el(
                'div',
                { className: 'ps-gutenberg-dots', role: 'tablist', 'aria-label': 'Slide navigation' },
                slides.map(function (s, idx) {
                  return el('button', {
                    key: s.id || idx,
                    type: 'button',
                    role: 'tab',
                    'aria-selected': idx === safeSlideIdx ? 'true' : 'false',
                    'aria-label': 'Go to slide ' + (idx + 1),
                    className: 'ps-gutenberg-dot' + (idx === safeSlideIdx ? ' is-active' : ''),
                    onClick: function () { setSlideIdx(idx); },
                  });
                })
              )
            : null;

        mainContent = el(
          Fragment,
          null,
          el(
            'div',
            {
              ref: stageRef,
              className: 'ps-gutenberg-stage has-footer',
              style: { height: stageHeight + 'px' },
            },
            el(
              'div',
              {
                className: 'ps-gutenberg-slide',
              },
              renderSlideBackdrop(activeSlide.background, activeSlide.title),
              scrimStyle ? el('div', { className: 'ps-gutenberg-scrim', style: scrimStyle }) : null,
              el(
                'div',
                {
                  className: 'ps-gutenberg-content-box',
                  style: { maxWidth: contentBoxMaxWidth },
                },
                slideLayers
              )
            ),
            overlayNode,
            arrows,
            dots
          ),
          el(
            'div',
            { className: 'ps-gutenberg-footer-bar' },
            el(
              'span',
              null,
              el('span', { className: 'ps-gutenberg-footer-title' }, selectedSlider.name),
              ' · Slide ' +
                (safeSlideIdx + 1) +
                ' of ' +
                slides.length +
                ' · ' +
                stageHeight +
                'px' +
                (isFullWidth
                  ? ' · Full-Width (' +
                    (effectiveWidthMode === 'custom' ? effectiveMaxPx + 'px box' : 'Theme width') +
                    ')'
                  : '')
            ),
            hasOverlay ? el('span', { className: 'ps-gutenberg-overlay-note' }, 'Static Overlay Active') : null
          )
        );
      }

      return el('div', blockProps, toolbar, inspector, mainContent);
    },
    save: function () {
      return null; // Dynamic PHP render callback
    },
  });
})(window.wp);
`;
}
