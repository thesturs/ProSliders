import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileUp,
  Layers,
  LayoutTemplate,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { SliderProject, SliderType } from '../types/slider';

interface DashboardViewProps {
  projects: SliderProject[];
  onOpenEditor: (projectId: string) => void;
  onCreateBlank: () => void;
  onOpenImportSS3: () => void;
  onOpenTemplates: () => void;
  onPreviewProject: (project: SliderProject) => void;
  onDuplicateProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onExportSS3: (project: SliderProject) => void;
}

export const DashboardView = React.memo(function DashboardView({
  projects,
  onOpenEditor,
  onCreateBlank,
  onOpenImportSS3,
  onOpenTemplates,
  onPreviewProject,
  onDuplicateProject,
  onDeleteProject,
  onExportSS3,
}: DashboardViewProps) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | SliderType>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesType = typeFilter === 'all' || p.type === typeFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [projects, query, typeFilter]);

  const handleCopyShortcode = (project: SliderProject) => {
    const shortcode = `[prosliders alias="${project.slug}"]`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shortcode).catch(() => {});
    }
    setCopiedId(project.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === project.id ? null : prev)), 1800);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:py-10">
      {/* Studio Overview Header */}
      <section className="flex flex-col gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            WordPress Slider Projects
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Build responsive multi-layer sliders with drag-and-drop animations, import existing
            Smart Slider 3 (.ss3) archives, and package everything into a WordPress 6.7+ plugin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onCreateBlank}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>New Slider</span>
          </button>
          <button
            type="button"
            onClick={onOpenImportSS3}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <FileUp className="h-4 w-4 text-blue-600" />
            <span>Import .ss3</span>
          </button>
          <button
            type="button"
            onClick={onOpenTemplates}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <LayoutTemplate className="h-4 w-4 text-slate-600" />
            <span>Template Library</span>
          </button>
        </div>
      </section>

      {/* Search & Filter Row */}
      <section className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <label htmlFor="project-search" className="sr-only">
            Search slider projects
          </label>
          <input
            id="project-search"
            type="search"
            placeholder="Search sliders or shortcodes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by slider type"
          className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1"
        >
          {(
            [
              ['all', 'All Types'],
              ['simple', 'Simple'],
              ['carousel', 'Carousel'],
              ['showcase', 'Showcase'],
              ['block', 'Hero Block'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTypeFilter(val)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                typeFilter === val
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Projects Grid */}
      {filtered.length === 0 ? (
        <section className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Layers className="mx-auto h-9 w-9 text-slate-400" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">
            {projects.length === 0 ? 'No slider projects yet' : 'No matching sliders found'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            {projects.length === 0
              ? 'Start from scratch, import a Smart Slider 3 (.ss3) export, or choose a ready-made template.'
              : 'Clear your search filter or switch slider type tabs to view all projects.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {projects.length === 0 ? (
              <>
                <button
                  type="button"
                  onClick={onCreateBlank}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Create First Slider
                </button>
                <button
                  type="button"
                  onClick={onOpenTemplates}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Browse Templates
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setTypeFilter('all');
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            )}
          </div>
        </section>
      ) : (
        <section
          aria-label="Slider project cards"
          className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
          {filtered.map((project, idx) => {
            const cover = project.slides[0];
            const overlayLayersCount = project.staticOverlay?.enabled
              ? project.staticOverlay.layers.length
              : 0;
            const totalLayers =
              project.slides.reduce((sum, s) => sum + s.layers.length, 0) + overlayLayersCount;
            const shortcode = `[prosliders alias="${project.slug}"]`;

            return (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
              >
                {/* Cover Preview */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
                  {cover?.background.type === 'image' && cover.background.imageUrl ? (
                    <img
                      src={cover.background.imageUrl}
                      alt={project.name}
                      referrerPolicy="no-referrer"
                      loading={idx < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      fetchPriority={idx === 0 ? 'high' : 'auto'}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center p-6 text-center"
                      style={{
                        background:
                          cover?.background.gradient ||
                          'linear-gradient(135deg, #0F172A, #1E293B)',
                      }}
                    >
                      <span className="font-[var(--font-display)] text-lg font-bold text-white">
                        {project.name}
                      </span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-200 capitalize">
                      {project.type} · {project.slides.length}{' '}
                      {project.slides.length === 1 ? 'slide' : 'slides'} · {totalLayers} layers
                    </span>
                    <button
                      type="button"
                      onClick={() => onPreviewProject(project)}
                      aria-label={`Preview ${project.name}`}
                      className="inline-flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-900 shadow-xs transition-colors hover:bg-white"
                    >
                      <Play className="h-3 w-3 fill-slate-900" />
                      <span>Preview</span>
                    </button>
                  </div>
                </div>

                {/* Card Details */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-bold text-slate-900">
                        {project.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600 leading-relaxed">
                        {project.description}
                      </p>
                    </div>
                  </div>

                  {/* Clean Metadata Row (Zero Pill Clutter) */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="tabular-nums">
                      {project.width} × {project.height}px
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{project.transition} transition</span>
                    {overlayLayersCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-indigo-700">Static Overlay</span>
                      </>
                    )}
                    {project.dynamicSource.enabled && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-blue-700">WP Dynamic</span>
                      </>
                    )}
                    {project.sourceFormat === 'ss3-import' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>SS3 Import</span>
                      </>
                    )}
                  </div>

                  {/* Shortcode Copy Line */}
                  <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <code className="truncate font-mono text-[11px] text-slate-700">
                      {shortcode}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyShortcode(project)}
                      aria-label={`Copy shortcode for ${project.name}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
                    >
                      {copiedId === project.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Primary & Secondary Card Actions */}
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => onOpenEditor(project.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Open Builder</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onExportSS3(project)}
                        aria-label={`Export ${project.name} as .ss3`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateProject(project.id)}
                        aria-label={`Duplicate ${project.name}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProject(project.id)}
                        aria-label={`Delete ${project.name}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
});
