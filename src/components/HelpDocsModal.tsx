import React, { useEffect, useState } from 'react';
import { BookOpen, CloudUpload, Gauge, Keyboard, Package, UploadCloud, X } from 'lucide-react';
import { APP_VERSION, WP_PLUGIN_VERSION, WP_TESTED_UP_TO } from '../types/slider';

interface HelpDocsModalProps {
  open: boolean;
  onClose: () => void;
}

type DocSection = 'quickstart' | 'drive' | 'performance' | 'shortcuts' | 'ss3' | 'wordpress';

export function HelpDocsModal({ open, onClose }: HelpDocsModalProps) {
  const [section, setSection] = useState<DocSection>('quickstart');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const nav: Array<{ id: DocSection; label: string; icon: React.ReactNode }> = [
    { id: 'quickstart', label: 'Quick Start', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'drive', label: 'Drive & Auto-Updates', icon: <CloudUpload className="h-4 w-4" /> },
    { id: 'performance', label: 'Performance & Speed', icon: <Gauge className="h-4 w-4" /> },
    { id: 'shortcuts', label: 'Builder Shortcuts', icon: <Keyboard className="h-4 w-4" /> },
    { id: 'ss3', label: 'Smart Slider 3 Import', icon: <UploadCloud className="h-4 w-4" /> },
    { id: 'wordpress', label: 'WordPress Install', icon: <Package className="h-4 w-4" /> },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-docs-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 sm:py-4">
          <div className="min-w-0">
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
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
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

            {section === 'drive' && (
              <>
                <h3 className="text-base font-bold text-slate-900">
                  Google Drive Release Publishing &amp; WordPress Auto-Updates (v{APP_VERSION})
                </h3>
                <p>
                  Publish compiled ProSliders plugin ZIPs directly to a folder in your Google Drive
                  so every installed WordPress site can detect, verify, and apply updates natively
                  from <strong>Plugins → Installed Plugins</strong>.
                </p>
                <ol className="list-decimal space-y-2 pl-5 text-xs sm:text-sm text-slate-600">
                  <li>
                    Open <strong>WP Plugin → Drive &amp; Updates</strong> and sign in with Google.
                    Your access token stays strictly in browser memory and is never persisted to
                    browser storage or exported plugin files.
                  </li>
                  <li>
                    Click <strong>Browse Drive Folders</strong> to pick an existing folder via
                    Google Picker (or create a dedicated release folder). If{' '}
                    <code className="font-mono text-xs">prosliders-update-manifest.json</code>{' '}
                    already exists in that folder, Studio auto-fills the Update Manifest URL
                    immediately; otherwise, click <strong>Initialize Manifest Link Now</strong>{' '}
                    (with confirmation) to reserve the permanent HTTPS link right away.
                  </li>
                  <li>
                    Under both <strong>WP Plugin → Drive &amp; Updates</strong> and{' '}
                    <strong>WP Plugin → Package &amp; Code</strong>, the{' '}
                    <strong>Embedded WordPress Plugin Updater Settings</strong> card displays the
                    link as <strong>Auto-Managed by Google Drive</strong> with an{' '}
                    <strong>Enable Self-Hosted Drive Updater</strong> switch and a collapsed{' '}
                    <strong>Manual Override</strong> toggle. Pasting any standard Google Drive file
                    share link (<code className="font-mono text-xs">/file/d/.../view</code>,{' '}
                    <code className="font-mono text-xs">/file/d/.../edit</code>, or{' '}
                    <code className="font-mono text-xs">/open?id=...</code>) in Studio or WordPress
                    Admin automatically normalizes it to{' '}
                    <code className="font-mono text-xs">
                      https://drive.google.com/uc?export=download&amp;id=...
                    </code>{' '}
                    (with strict 10–128 character file ID validation), while compiled ZIP downloads
                    use <code className="font-mono text-xs">confirm=t</code> direct links for
                    reliable WordPress upgrades.
                  </li>
                  <li>
                    Enter optional release notes and click <strong>Publish to Drive</strong>. After
                    you confirm the target folder and files, Studio bakes the permanent manifest URL
                    into the plugin ZIP, computes a{' '}
                    <code className="font-mono text-xs">SHA-256</code> digest, uploads{' '}
                    <code className="font-mono text-xs">prosliders.zip</code> (plus an optional
                    versioned backup archive), and updates the manifest in place.
                  </li>
                  <li>
                    On WordPress, install or upgrade with the published ZIP (existing installs
                    automatically adopt the newly bundled Drive URL, or you can click{' '}
                    <strong>Use Bundled Drive URL</strong> under{' '}
                    <strong>WP Admin → ProSliders → Updates</strong>). On{' '}
                    <strong>Plugins → Installed Plugins</strong>, use the{' '}
                    <strong>Check for updates</strong> link right on the ProSliders row to check
                    Google Drive immediately with a WordPress status notice, use{' '}
                    <strong>Open ProSliders</strong> to jump straight to the builder, or click{' '}
                    <strong>Enable auto-updates</strong> for hands-free background updates. WordPress
                    checks the Drive feed in admin/cron contexts only and verifies both the HTTPS
                    Drive host and <code className="font-mono text-xs">SHA-256</code> checksum
                    before extracting.
                  </li>
                </ol>
              </>
            )}

            {section === 'performance' && (
              <>
                <h3 className="text-base font-bold text-slate-900">
                  Built-In Performance &amp; Core Web Vitals (v{APP_VERSION})
                </h3>
                <p>
                  Both ProSliders Studio and the generated WordPress plugin are tuned for fast page
                  loads, zero layout shift, and smooth 60fps interaction across desktop, tablet, and
                  mobile devices.
                </p>
                <ul className="list-disc space-y-2 pl-5 text-xs sm:text-sm text-slate-600">
                  <li>
                    <strong>Conditional WordPress Asset Loading:</strong> Frontend CSS and deferred
                    JavaScript are enqueued only on WordPress pages that contain a{' '}
                    <code className="font-mono text-xs">[prosliders]</code> shortcode or Gutenberg
                    block—adding zero overhead to pages without sliders.
                  </li>
                  <li>
                    <strong>Fast LCP &amp; Zero CLS:</strong> Slide 1 reserves its responsive height
                    immediately via inline CSS variables, preloads its hero image with{' '}
                    <code className="font-mono text-xs">fetchpriority="high"</code>, and lazily
                    decodes non-active slides with idle next-slide prefetching.
                  </li>
                  <li>
                    <strong>Off-Screen &amp; Reduced-Motion Pausing:</strong> Sliders scrolled out
                    of the viewport or placed in background tabs automatically pause autoplay
                    timers, background videos, Ken Burns motion, and loop animations. Visitors with{' '}
                    <code className="font-mono text-xs">prefers-reduced-motion</code> enabled get
                    calm, instant transitions automatically.
                  </li>
                  <li>
                    <strong>Minified Plugin Assets:</strong> Generated WordPress packages
                    automatically minify frontend, admin builder, and Gutenberg block CSS/JS plus
                    compact bundled JSON (toggleable in <strong>WP Plugin</strong> if you need
                    unminified source).
                  </li>
                  <li>
                    <strong>Responsive 60fps Authoring:</strong> Studio workspaces and export tools
                    load on demand, drag/resize/parallax updates are frame-synced, and local
                    project saves debounce automatically without losing edits on tab close.
                  </li>
                </ul>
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
