import React from 'react';
import { ChevronDown, ChevronUp, Play, RotateCcw } from 'lucide-react';
import type { SlideLayer } from '../types/slider';
import { getTimelineTotalDurationMs } from '../utils/sliderReducer';

interface TimelinePanelProps {
  layers: SlideLayer[];
  targetLabel?: string;
  isStaticOverlay?: boolean;
  selectedLayerId: string | null;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onReplayAnimations: () => void;
  onResetAnimations: () => void;
  onSelectLayer: (id: string) => void;
  onUpdateLayer: (updated: SlideLayer) => void;
}

export const TimelinePanel = React.memo(function TimelinePanel({
  layers,
  targetLabel,
  isStaticOverlay = false,
  selectedLayerId,
  collapsed,
  onToggleCollapse,
  onReplayAnimations,
  onResetAnimations,
  onSelectLayer,
  onUpdateLayer,
}: TimelinePanelProps) {
  const totalMs = getTimelineTotalDurationMs({ layers });
  const ticks = [0, 500, 1000, 1500, 2000, 2500, 3000].filter((t) => t <= totalMs);

  return (
    <section
      aria-label="Layer animation timeline"
      className="shrink-0 border-t border-slate-200 bg-white"
    >
      {/* Timeline Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={!collapsed}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-blue-600"
          >
            {collapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            <span>Animation Timeline</span>
          </button>
          {targetLabel && (
            <>
              <span className="text-xs text-slate-400">·</span>
              <span
                className={`text-xs font-medium ${
                  isStaticOverlay ? 'text-indigo-700' : 'text-slate-600'
                }`}
              >
                {targetLabel}
              </span>
            </>
          )}
          <span className="text-xs text-slate-400">·</span>
          <span className="text-xs tabular-nums text-slate-500">
            {layers.length} {layers.length === 1 ? 'track' : 'tracks'} · {totalMs}ms
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReplayAnimations}
            className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
          >
            <Play className="h-3 w-3 fill-white" />
            <span>Play Timeline</span>
          </button>
          <button
            type="button"
            onClick={onResetAnimations}
            aria-label="Reset animation preview"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="max-h-44 overflow-y-auto px-4 py-2.5">
          {/* Millisecond Ruler */}
          <div className="mb-2 flex items-center text-[11px] font-mono tabular-nums text-slate-400">
            <div className="w-24 sm:w-40 shrink-0 pr-2 sm:pr-3">Layer Track</div>
            <div className="relative flex-1 h-4 border-b border-slate-200">
              {ticks.map((tick, idx) => {
                const posClass =
                  tick === 0
                    ? 'translate-x-0'
                    : tick === totalMs
                    ? '-translate-x-full'
                    : '-translate-x-1/2';
                const hideOnSmallPhone =
                  ticks.length > 3 && idx % 2 === 1 && tick !== totalMs
                    ? 'hidden sm:inline'
                    : '';
                return (
                  <span
                    key={tick}
                    className={`absolute top-0 ${posClass} ${hideOnSmallPhone}`}
                    style={{ left: `${(tick / totalMs) * 100}%` }}
                  >
                    {tick}ms
                  </span>
                );
              })}
            </div>
            <div className="hidden sm:block w-36 shrink-0 pl-3 text-right">Delay / Duration</div>
          </div>

          {/* Tracks */}
          <div className="space-y-1.5">
            {layers.map((layer) => {
              const selected = layer.id === selectedLayerId;
              const leftPct = Math.min(92, (layer.animation.delayMs / totalMs) * 100);
              const widthPct = Math.max(
                4,
                Math.min(100 - leftPct, (layer.animation.durationMs / totalMs) * 100)
              );

              return (
                <div
                  key={layer.id}
                  className={`flex items-center rounded-md px-1.5 py-1 text-xs transition-colors ${
                    selected
                      ? isStaticOverlay
                        ? 'bg-indigo-50/80'
                        : 'bg-blue-50/80'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectLayer(layer.id)}
                    className={`w-24 sm:w-40 shrink-0 truncate pr-2 sm:pr-3 text-left font-medium ${
                      selected
                        ? isStaticOverlay
                          ? 'text-indigo-700'
                          : 'text-blue-700'
                        : 'text-slate-700'
                    }`}
                  >
                    {layer.name}
                  </button>

                  <div className="relative h-5 flex-1 rounded bg-slate-100">
                    <button
                      type="button"
                      onClick={() => onSelectLayer(layer.id)}
                      aria-label={`Select ${layer.name} animation timing`}
                      className={`absolute top-0.5 bottom-0.5 rounded px-1.5 text-[10px] font-medium text-white truncate transition-all ${
                        selected
                          ? isStaticOverlay
                            ? 'bg-indigo-600'
                            : 'bg-blue-600'
                          : 'bg-slate-700 hover:bg-slate-600'
                      }`}
                      style={{
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                      }}
                    >
                      {layer.animation.inEffect}
                    </button>
                  </div>

                  <div className="hidden sm:flex w-36 shrink-0 items-center justify-end gap-1.5 pl-3">
                    <input
                      type="number"
                      aria-label={`${layer.name} delay milliseconds`}
                      step={50}
                      min={0}
                      max={4000}
                      value={layer.animation.delayMs}
                      onChange={(e) =>
                        onUpdateLayer({
                          ...layer,
                          animation: {
                            ...layer.animation,
                            delayMs: Math.max(0, Number(e.target.value)),
                          },
                        })
                      }
                      className="w-14 rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-mono tabular-nums text-slate-700"
                    />
                    <span className="text-slate-300">/</span>
                    <input
                      type="number"
                      aria-label={`${layer.name} duration milliseconds`}
                      step={50}
                      min={100}
                      max={3000}
                      value={layer.animation.durationMs}
                      onChange={(e) =>
                        onUpdateLayer({
                          ...layer,
                          animation: {
                            ...layer.animation,
                            durationMs: Math.max(100, Number(e.target.value)),
                          },
                        })
                      }
                      className="w-14 rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-mono tabular-nums text-slate-700"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
});
