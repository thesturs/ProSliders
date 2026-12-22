import React, { useState } from 'react';
import { BookOpen, Keyboard, Package, UploadCloud, X } from 'lucide-react';
import { APP_VERSION, WP_PLUGIN_VERSION, WP_TESTED_UP_TO } from '../types/slider';

interface HelpDocsModalProps {
  open: boolean;
  onClose: () => void;
}

type DocSection = 'quickstart' | 'shortcuts' | 'ss3' | 'wordpress';

export function HelpDocsModal({ open, onClose }: HelpDocsModalProps) {
  const [section, setSection] = useState<DocSection>('quickstart');

  if (!open) return null;

  const nav: Array<{ id: DocSection; label: string; icon: React.ReactNode }> = [
    { id: 'quickstart', label: 'Quick Start', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'shortcuts', label: 'Builder Shortcuts', icon: <Keyboard className="h-4 w-4" /> },
    { id: 'ss3', label: 'Smart Slider 3 Import', icon: <UploadCloud className="h-4 w-4" /> },
    { id: 'wordpress', label: 'WordPress Install', icon: <Package className="h-4 w-4" /> },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-docs-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 id="help-docs-title" className="text-base font-bold text-slate-900">
              ProSliders Documentation & Help
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              App v{APP_VERSION} · WordPress Plugin v{WP_PLUGIN_VERSION} · Tested with WordPress{' '}
              {WP_TESTED_UP_TO}+
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close documentation"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col sm:flex-row min-h-0 overflow-hidden">
          <nav
            aria-label="Documentation sections"
            className="flex sm:w-52 shrink-0 gap-1 overflow-x-auto sm:flex-col border-b sm:border-b-0 sm:border-r border-slate-200 bg-slate-50 p-3"
          >
            {nav.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap ${
                  section === item.id
                    ? 'bg-white text-blue-700 font-semibold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex-1 overflow-y-auto p-6 text-sm text-slate-700 space-y-4 leading-relaxed">
            {section === 'quickstart' && (
              <>
                <h3 className="text-base font-bold text-slate-900">
                  Building Responsive WordPress Sliders
                </h3>
                <p>
                  Start from the <strong>Template Library</strong> for pre-configured Simple heroes,
                  multi-card Carousels, Showcase perspectives, Hero Blocks, and WP_Query dynamic
                  feeds—or create a blank project in <strong>Projects</strong>.
                </p>
                <ol className="list-decimal space-y-2 pl-5 text-xs sm:text-sm text-slate-600">
                  <li>
                    Switch between <strong>Desktop</strong>, <strong>Tablet</strong>, and{' '}
                    <strong>Mobile</strong> in the Editor toolbar to customize per-device position,
                    width sizing, font size, line height, alignment, padding, and visibility without
                    breaking desktop geometry. Unset Tablet and Mobile font sizes, padding, and
                    media heights automatically scale proportionally so every slide stays readable
                    across phones and tablets—or click <strong>Auto-Fit Slide</strong> in the
                    Inspector to arrange all layers for the active screen size in one click.
                  </li>
                  <li>
                    Choose from four per-device <strong>Width Sizing</strong> modes in the Layer
                    Inspector—<strong>Auto</strong> (content-sized with min/max bounds),{' '}
                    <strong>Fixed (px)</strong>, <strong>Percent (%)</strong>, and{' '}
                    <strong>Min–Max Range</strong> (<code className="font-mono text-xs">clamp()</code>
                    )—with smart defaults per layer type and automatic edge-safe clamping so layers
                    never clip past the slide boundary.
                  </li>
                  <li>
                    Drag layers directly on the canvas, resize widths with the right-edge handle,
                    and adjust entrance or loop animations in the bottom{' '}
                    <strong>Animation Timeline</strong>.
                  </li>
                  <li>
                    Use the pinned <strong>Static Overlay</strong> card at the top of the Slides
                    strip to place logos, navigation headers, or CTA buttons that stay fixed while
                    background slides transition underneath—complete with optional{' '}
                    <strong>Overlay Backdrop Tint</strong> color, opacity, and blur. Empty overlay
                    space passes clicks through automatically, and you can toggle live preview
                    visibility while editing regular slides.
                  </li>
                  <li>
                    Fine-tune slide readability under the <strong>Slide</strong> tab with image or
                    video backgrounds, <strong>Base Color</strong>, <strong>Blend Mode</strong>,{' '}
                    <strong>Media Opacity</strong>, <strong>Background Blur</strong>, and{' '}
                    <strong>Scrim &amp; Vignette Overlay</strong> (Solid, Directional, Radial
                    Vignette, or Dual-Tone Gradient with custom color and opacity). Under the{' '}
                    <strong>Layer</strong> tab, adjust <strong>Layer Opacity</strong> and{' '}
                    <strong>Drop Shadow / Glow</strong> presets with custom color and strength.
                  </li>
                  <li>
                    Configure Ken Burns motion, Parallax depth, Particles, and Top/Bottom Shape
                    Dividers under the <strong>Slide</strong> tab, or set slide transitions
                    (<strong>Slide</strong>, <strong>Fade</strong>, <strong>Zoom</strong>,{' '}
                    <strong>Parallax Slide</strong> with 250–1500ms duration) and{' '}
                    <strong>Full Width</strong> boxed layouts under the <strong>Slider</strong> tab.
                  </li>
                  <li>
                    Verify playback across breakpoints in <strong>Live Preview</strong>, then export
                    an installable WordPress plugin from <strong>WP Plugin</strong>.
                  </li>
                </ol>
              </>
            )}

            {section === 'shortcuts' && (
              <>
                <h3 className="text-base font-bold text-slate-900">
                  Editor Keyboard & Pointer Controls
                </h3>
                <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 text-xs">
                  {[
                    ['Arrow Keys', 'Nudge selected layer in fine increments'],
                    ['Shift + Arrow Keys', 'Nudge selected layer in larger steps'],
                    ['Delete / Backspace', 'Remove the currently selected layer'],
                    ['Ctrl / Cmd + Z', 'Undo last slider edit'],
                    ['Ctrl / Cmd + Shift + Z', 'Redo undone edit'],
                    ['Left / Right Arrows (Preview)', 'Navigate between slides in Live Preview'],
                    ['Escape', 'Close active modal or Live Preview'],
                  ].map(([keys, desc]) => (
                    <div key={keys} className="flex items-center justify-between gap-4 px-3.5 py-2.5">
                      <kbd className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
                        {keys}
                      </kbd>
                      <span className="text-slate-600 text-right">{desc}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {section === 'ss3' && (
              <>
                <h3 className="text-base font-bold text-slate-900">
                  Migrating Smart Slider 3 (.ss3) Exports
                </h3>
                <p>
                  Export any slider from Smart Slider 3 via{' '}
                  <em>Slider Settings → Export as .ss3</em>, then upload the resulting{' '}
                  <code className="font-mono text-xs">.ss3</code> archive via{' '}
                  <strong>Import .ss3</strong> on the Projects dashboard.
                </p>
                <ul className="list-disc space-y-2 pl-5 text-xs sm:text-sm text-slate-600">
                  <li>
                    Automatically unpacks ZIP archives, extracts embedded imagery as inline previews,
                    maps Smart Slider 3 slide backgrounds, Ken Burns motion, layers, keyframe
                    delays, and extracts Smart Slider 3 <strong>Static Overlay</strong> slides into
                    your project&apos;s pinned Static Overlay.
                  </li>
                  <li>
                    The generated WordPress plugin also registers both{' '}
                    <code className="font-mono text-xs">[prosliders]</code> and the{' '}
                    <code className="font-mono text-xs">[smartslider3]</code> migration shortcode
                    alias so existing WordPress pages transition cleanly.
                  </li>
                </ul>
              </>
            )}

            {section === 'wordpress' && (
              <>
                <h3 className="text-base font-bold text-slate-900">
                  Installing &amp; Upgrading on WordPress {WP_TESTED_UP_TO}+
                </h3>
                <ol className="list-decimal space-y-2.5 pl-5 text-xs sm:text-sm text-slate-600">
                  <li>
                    Open <strong>WP Plugin</strong>, verify{' '}
                    <strong>Built-In WP Admin Visual Editor</strong> is checked, and click{' '}
                    <strong>Download WordPress Plugin (.zip)</strong>.
                  </li>
                  <li>
                    In your WordPress dashboard, go to{' '}
                    <strong>Plugins → Add New → Upload Plugin</strong>, upload the downloaded{' '}
                    <code className="font-mono text-xs">.zip</code> file, and click{' '}
                    <strong>Activate</strong> (or <strong>Replace current with uploaded</strong>{' '}
                    when upgrading an older install).
                  </li>
                  <li>
                    <strong>Automatic Upgrade Sync:</strong> When replacing an older version,
                    ProSliders v{WP_PLUGIN_VERSION} automatically detects the new version or Studio
                    bundle hash, migrates existing sliders with new settings, merges updated Studio
                    sliders while keeping WordPress-only sliders intact, and automatically
                    cache-busts Admin, Gutenberg, and Frontend assets.
                  </li>
                  <li>
                    Click <strong>ProSliders</strong> in the WordPress Admin left sidebar
                    (Administrators only) to confirm <strong>v{WP_PLUGIN_VERSION}</strong> is
                    active. The built-in WordPress Admin Builder mirrors ProSliders Studio&apos;s
                    3-pane layout with independent scrolling panels and a pinned Animation Timeline,
                    segmented device switcher, 4-mode layer width controls, responsive typography
                    overrides, scrim &amp; vignette overlays, media opacity/blur/blend modes, layer
                    opacity/shadow/glow, Undo/Redo, and dark responsive Live Preview with full slide
                    transitions, layer animations, and Ken Burns motion. Use{' '}
                    <strong>Sync Studio Bundle</strong> anytime to manually{' '}
                    <em>Merge Updates</em> or <em>Replace All</em> from the uploaded ZIP, click{' '}
                    <strong>Open Builder</strong> to edit or pick WordPress Media Library images,
                    and click <strong>Save Slider</strong>.
                  </li>
                  <li>
                    Insert the <strong>ProSliders</strong> Gutenberg block in any post or page to
                    see an interactive container-aware live preview with matching scrims, overlays,
                    layer shadow/glow effects, layer width modes, and responsive font scaling, the
                    open-by-default <strong>Layout &amp; Content Width</strong> panel (including
                    theme-independent <strong>Block Layout Mode</strong> for Full Width or Boxed
                    layouts), responsive height overrides, and an <strong>Edit Slider</strong>{' '}
                    toolbar shortcut—or paste{' '}
                    <code className="font-mono text-xs">[prosliders alias="..."]</code> into
                    Elementor, Divi, Bricks, or classic pages.
                  </li>
                </ol>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
