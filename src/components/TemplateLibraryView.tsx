import React, { useMemo, useState } from 'react';
import { ArrowRight, Play, Search } from 'lucide-react';
import { TEMPLATE_LIBRARY } from '../data/templates';
import type { SliderTemplate } from '../types/slider';

interface TemplateLibraryViewProps {
  onUseTemplate: (template: SliderTemplate) => void;
  onPreviewTemplate: (template: SliderTemplate) => void;
}

const CATEGORIES: Array<'All' | SliderTemplate['category']> = [
  'All',
  'Hero',
  'E-Commerce',
  'Carousel',
  'Showcase',
  'Editorial',
  'Dynamic',
];

export const TemplateLibraryView = React.memo(function TemplateLibraryView({
  onUseTemplate,
  onPreviewTemplate,
}: TemplateLibraryViewProps) {
  const [category, setCategory] = useState<'All' | SliderTemplate['category']>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TEMPLATE_LIBRARY.filter((tpl) => {
      const matchesCat = category === 'All' || tpl.category === category;
      const matchesQuery =
        !q ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.summary.toLowerCase().includes(q) ||
        tpl.features.some((f) => f.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [category, search]);

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:py-10">
      <section className="border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Pro Template Library
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Production-ready responsive templates covering Simple heroes, multi-card Carousels,
            3D Showcases, Hero Blocks, WooCommerce spotlights, and WordPress dynamic post feeds.
          </p>
        </div>

        {/* Category Filter Tabs & Search */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Template categories"
            className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <label htmlFor="template-search" className="sr-only">
              Search templates
            </label>
            <input
              id="template-search"
              type="search"
              placeholder="Search templates or effects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-base font-semibold text-slate-900">No templates match your search</h2>
          <p className="mt-1 text-sm text-slate-500">
            Try switching categories or clearing the search keyword.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setSearch('');
            }}
            className="mt-4 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Show All Templates
          </button>
        </section>
      ) : (
        <section
          aria-label="Template catalog"
          className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
          {filtered.map((tpl, idx) => (
            <article
              key={tpl.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
                {tpl.previewImage ? (
                  <img
                    src={tpl.previewImage}
                    alt={tpl.name}
                    referrerPolicy="no-referrer"
                    loading={idx < 3 ? 'eager' : 'lazy'}
                    decoding="async"
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div
                    className="flex h-full w-full flex-col justify-between p-6 text-white"
                    style={{
                      background:
                        'linear-gradient(135deg, #0F172A 0%, #172554 55%, #1E293B 100%)',
                    }}
                  >
                    <span className="font-mono text-xs text-blue-300">99% Lighthouse · 14 KB</span>
                    <div>
                      <p className="font-[var(--font-display)] text-xl font-bold leading-snug">
                        Ship Faster WordPress Landing Pages
                      </p>
                      <div className="mt-3 h-2 w-44 rounded-full bg-white/15 overflow-hidden">
                        <div className="h-full w-[92%] rounded-full bg-blue-500" />
                      </div>
                    </div>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-200 capitalize">
                    {tpl.category.toLowerCase() === tpl.sliderType.toLowerCase()
                      ? `${tpl.category} · ${tpl.slideCount} ${tpl.slideCount === 1 ? 'slide' : 'slides'}`
                      : `${tpl.category} · ${tpl.sliderType} · ${tpl.slideCount} ${tpl.slideCount === 1 ? 'slide' : 'slides'}`}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-base font-bold text-slate-900">{tpl.name}</h2>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{tpl.summary}</p>

                {/* Clean Unboxed Feature Metadata */}
                <p className="mt-3 text-xs text-slate-500">
                  {tpl.features.join(' · ')}
                </p>

                <div className="mt-auto flex items-center gap-2.5 pt-5">
                  <button
                    type="button"
                    aria-label={`Use template ${tpl.name}`}
                    onClick={() => onUseTemplate(tpl)}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                  >
                    <span>Use Template</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onPreviewTemplate(tpl)}
                    aria-label={`Live preview ${tpl.name}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
});
