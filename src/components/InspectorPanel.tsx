import React from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Copy,
  Database,
  Layers,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import type {
  BackgroundBlendMode,
  DeviceMode,
  InAnimationType,
  KenBurnsType,
  LayerShadowPreset,
  LayerWidthMode,
  LoopAnimationType,
  ParticlePreset,
  ScrimDirection,
  ShapeDividerType,
  Slide,
  SlideLayer,
  SlideTransitionType,
  SliderLayoutConfig,
  SliderProject,
  SliderType,
  StaticOverlayConfig,
} from '../types/slider';
import {
  clampContentMaxWidth,
  formatLayerWidthLabel,
  resetLayerDeviceOverrides,
  resolveLayerForDevice,
  resolveSliderLayout,
  slugify,
  updateLayerWidthConfigForDevice,
} from '../utils/sliderReducer';
import {
  IMG_ALPINE_EXPEDITION,
  IMG_ARCH_PAVILION,
  IMG_BOTANICAL_SERUM,
  IMG_ELECTRIC_GT,
  IMG_ESPRESSO_BAR,
  IMG_STUDIO_WATCH,
} from '../data/templates';

export type InspectorTab = 'layer' | 'slide' | 'slider' | 'dynamic';

interface InspectorPanelProps {
  project: SliderProject;
  slide: Slide;
  staticOverlay?: StaticOverlayConfig;
  isEditingStaticOverlay?: boolean;
  selectedLayer: SlideLayer | null;
  device: DeviceMode;
  activeTab: InspectorTab;
  onChangeTab: (tab: InspectorTab) => void;
  onUpdateLayer: (updated: SlideLayer) => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
  onAutoFitDevice?: () => void;
  onUpdateSlide: (updated: Slide) => void;
  onUpdateStaticOverlay?: (updated: StaticOverlayConfig | undefined) => void;
  onUpdateProject: (updated: SliderProject) => void;
}

const STUDIO_IMAGES = [
  { label: 'Architectural Pavilion', url: IMG_ARCH_PAVILION },
  { label: 'Titanium Chronograph', url: IMG_STUDIO_WATCH },
  { label: 'Dolomites Ridge', url: IMG_ALPINE_EXPEDITION },
  { label: 'Espresso Bar', url: IMG_ESPRESSO_BAR },
  { label: 'Botanical Serum', url: IMG_BOTANICAL_SERUM },
  { label: 'Electric GT Coupe', url: IMG_ELECTRIC_GT },
];

export const InspectorPanel = React.memo(function InspectorPanel({
  project,
  slide,
  staticOverlay,
  isEditingStaticOverlay = false,
  selectedLayer,
  device,
  activeTab,
  onChangeTab,
  onUpdateLayer,
  onDuplicateLayer,
  onDeleteLayer,
  onAutoFitDevice,
  onUpdateSlide,
  onUpdateStaticOverlay,
  onUpdateProject,
}: InspectorPanelProps) {
  const handleImageFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'slide-bg' | 'layer-img'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      if (target === 'slide-bg') {
        onUpdateSlide({
          ...slide,
          background: {
            ...slide.background,
            type: 'image',
            imageUrl: dataUrl,
            imageAlt: file.name,
            scrimOpacity: Math.max(slide.background.scrimOpacity, 0.45),
          },
        });
      } else if (selectedLayer) {
        onUpdateLayer({ ...selectedLayer, subValue: dataUrl });
      }
    };
    reader.readAsDataURL(file);
  };

  const geo = selectedLayer ? resolveLayerForDevice(selectedLayer, device) : null;

  const updateDeviceMetric = (
    field:
      | 'x'
      | 'y'
      | 'width'
      | 'height'
      | 'fontSize'
      | 'lineHeight'
      | 'textAlign'
      | 'paddingX'
      | 'paddingY'
      | 'hidden',
    value: number | boolean | 'left' | 'center' | 'right'
  ) => {
    if (!selectedLayer) return;
    if (device === 'desktop') {
      if (field === 'fontSize' && typeof value === 'number') {
        onUpdateLayer({
          ...selectedLayer,
          style: { ...selectedLayer.style, fontSize: value },
        });
      } else if (field === 'lineHeight' && typeof value === 'number') {
        onUpdateLayer({
          ...selectedLayer,
          style: { ...selectedLayer.style, lineHeight: value },
        });
      } else if (field === 'textAlign' && typeof value === 'string') {
        onUpdateLayer({
          ...selectedLayer,
          style: { ...selectedLayer.style, textAlign: value },
        });
      } else if (field === 'paddingX' && typeof value === 'number') {
        onUpdateLayer({
          ...selectedLayer,
          style: { ...selectedLayer.style, paddingX: Math.max(0, value) },
        });
      } else if (field === 'paddingY' && typeof value === 'number') {
        onUpdateLayer({
          ...selectedLayer,
          style: { ...selectedLayer.style, paddingY: Math.max(0, value) },
        });
      } else if (field === 'hidden' && typeof value === 'boolean') {
        onUpdateLayer({ ...selectedLayer, visible: !value });
      } else if (typeof value === 'number') {
        onUpdateLayer({ ...selectedLayer, [field]: value });
      }
    } else {
      onUpdateLayer({
        ...selectedLayer,
        responsive: {
          ...selectedLayer.responsive,
          [device]: {
            ...selectedLayer.responsive[device],
            [field]: value,
          },
        },
      });
    }
  };

  const tabs: Array<{ id: InspectorTab; label: string; icon: React.ReactNode }> = [
    { id: 'layer', label: 'Layer', icon: <Layers className="h-3.5 w-3.5" /> },
    {
      id: 'slide',
      label: isEditingStaticOverlay ? 'Overlay' : 'Slide',
      icon: <Sparkles className="h-3.5 w-3.5" />,
    },
    { id: 'slider', label: 'Slider', icon: <Sliders className="h-3.5 w-3.5" /> },
    { id: 'dynamic', label: 'Dynamic', icon: <Database className="h-3.5 w-3.5" /> },
  ];

  return (
    <aside
      aria-label="Properties inspector"
      className="flex w-full lg:w-[310px] lg:h-full lg:min-h-0 lg:overflow-hidden shrink-0 flex-col border-t lg:border-t-0 lg:border-l border-slate-200 bg-white"
    >
      {/* Inspector Tabs */}
      <div
        role="tablist"
        aria-label="Inspector sections"
        className="shrink-0 grid grid-cols-4 border-b border-slate-200 bg-slate-50/70 p-1"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onChangeTab(tab.id)}
              className={`flex items-center justify-center gap-1 rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-5 text-sm">
        {activeTab === 'layer' && (
          <>
            {!selectedLayer || !geo ? (
              <div className="rounded-lg border border-dashed border-slate-200 p-5 text-center">
                <p className="text-sm font-medium text-slate-800">No layer selected</p>
                <p className="mt-1 text-xs text-slate-500">
                  Click any layer on the canvas or in the Layer Tree to edit its content,
                  responsive geometry, and animations.
                </p>
              </div>
            ) : (
              <>
                {/* Layer Header & Quick Actions */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="min-w-0">
                    <label htmlFor="layer-name-input" className="sr-only">
                      Layer Name
                    </label>
                    <input
                      id="layer-name-input"
                      type="text"
                      value={selectedLayer.name}
                      onChange={(e) =>
                        onUpdateLayer({ ...selectedLayer, name: e.target.value })
                      }
                      className="w-full rounded border border-transparent px-1.5 py-0.5 text-sm font-semibold text-slate-900 hover:border-slate-200 focus:border-blue-500 focus:outline-none"
                    />
                    <p className="px-1.5 text-xs text-slate-500 capitalize">
                      {isEditingStaticOverlay ? 'Static overlay · ' : ''}
                      {selectedLayer.type} layer · {device} view
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onDuplicateLayer(selectedLayer.id)}
                      aria-label={`Duplicate ${selectedLayer.name}`}
                      className="rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteLayer(selectedLayer.id)}
                      aria-label={`Delete ${selectedLayer.name}`}
                      className="rounded-md p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Content Section */}
                {selectedLayer.type !== 'shape' && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-slate-800">Content</h4>
                    <div>
                      <label
                        htmlFor="layer-content-input"
                        className="mb-1 block text-xs font-medium text-slate-600"
                      >
                        {selectedLayer.type === 'image' ? 'Alt Text / Caption' : 'Text'}
                      </label>
                      <textarea
                        id="layer-content-input"
                        rows={selectedLayer.type === 'text' ? 3 : 2}
                        value={selectedLayer.content}
                        onChange={(e) =>
                          onUpdateLayer({ ...selectedLayer, content: e.target.value })
                        }
                        className="w-full rounded-md border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    {(selectedLayer.type === 'button' || selectedLayer.type === 'video') && (
                      <div>
                        <label
                          htmlFor="layer-subvalue-input"
                          className="mb-1 block text-xs font-medium text-slate-600"
                        >
                          {selectedLayer.type === 'button' ? 'Link URL' : 'Embed URL'}
                        </label>
                        <input
                          id="layer-subvalue-input"
                          type="text"
                          value={selectedLayer.subValue || ''}
                          onChange={(e) =>
                            onUpdateLayer({ ...selectedLayer, subValue: e.target.value })
                          }
                          className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-mono text-slate-900 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    )}

                    {selectedLayer.type === 'image' && (
                      <div className="space-y-2">
                        <label className="block text-xs font-medium text-slate-600">
                          Image Asset
                        </label>
                        <select
                          aria-label="Choose layer studio image"
                          value={selectedLayer.subValue || ''}
                          onChange={(e) =>
                            onUpdateLayer({ ...selectedLayer, subValue: e.target.value })
                          }
                          className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900"
                        >
                          {STUDIO_IMAGES.map((img) => (
                            <option key={img.url} value={img.url}>
                              {img.label}
                            </option>
                          ))}
                        </select>
                        <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload Custom Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => handleImageFileUpload(e, 'layer-img')}
                          />
                        </label>
                      </div>
                    )}

                    {(selectedLayer.type === 'counter' || selectedLayer.type === 'progress') && (
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label
                            htmlFor="layer-numeric-val"
                            className="mb-1 block text-xs font-medium text-slate-600"
                          >
                            {selectedLayer.type === 'progress' ? 'Percent (0-100)' : 'Target Number'}
                          </label>
                          <input
                            id="layer-numeric-val"
                            type="number"
                            value={selectedLayer.numericValue ?? 100}
                            onChange={(e) =>
                              onUpdateLayer({
                                ...selectedLayer,
                                numericValue: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs tabular-nums"
                          />
                        </div>
                        {selectedLayer.type === 'counter' && (
                          <div>
                            <label
                              htmlFor="layer-suffix-val"
                              className="mb-1 block text-xs font-medium text-slate-600"
                            >
                              Unit Suffix
                            </label>
                            <input
                              id="layer-suffix-val"
                              type="text"
                              value={selectedLayer.subValue || ''}
                              onChange={(e) =>
                                onUpdateLayer({ ...selectedLayer, subValue: e.target.value })
                              }
                              className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Responsive Layout, Position & Consistent Width */}
                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-semibold text-slate-800 capitalize">
                      Position & Width ({device})
                    </h4>
                    <div className="flex items-center gap-2">
                      {device !== 'desktop' && geo.hasDeviceOverrides && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateLayer(resetLayerDeviceOverrides(selectedLayer, device))
                          }
                          title={`Reset ${device} overrides to auto-scaled Desktop defaults`}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Reset</span>
                        </button>
                      )}
                      <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={geo.hidden}
                          onChange={(e) => updateDeviceMetric('hidden', e.target.checked)}
                          className="rounded border-slate-300 text-blue-600"
                        />
                        <span>Hide</span>
                      </label>
                    </div>
                  </div>

                  {device !== 'desktop' && onAutoFitDevice && (
                    <button
                      type="button"
                      onClick={onAutoFitDevice}
                      data-testid="inspector-autofit-device"
                      className="flex w-full items-center justify-center gap-1.5 rounded-md border border-blue-200 bg-blue-50/70 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100/80 transition-colors"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      <span className="capitalize">Auto-Fit Slide for {device}</span>
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="pos-x" className="mb-1 block text-[11px] text-slate-500">
                        Left (%)
                      </label>
                      <input
                        id="pos-x"
                        type="number"
                        step="1"
                        min={0}
                        max={95}
                        value={Math.round(geo.x)}
                        onChange={(e) => updateDeviceMetric('x', Number(e.target.value))}
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="pos-y" className="mb-1 block text-[11px] text-slate-500">
                        Top (%)
                      </label>
                      <input
                        id="pos-y"
                        type="number"
                        step="1"
                        min={0}
                        max={92}
                        value={Math.round(geo.y)}
                        onChange={(e) => updateDeviceMetric('y', Number(e.target.value))}
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                  </div>

                  {/* 4-Mode Width Sizing Control */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-600">Width Sizing</span>
                      <span
                        data-testid="inspector-width-summary"
                        className="text-[11px] font-medium text-slate-500 tabular-nums"
                      >
                        {formatLayerWidthLabel(geo)}
                      </span>
                    </div>
                    <div
                      role="group"
                      aria-label="Layer width sizing mode"
                      className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1"
                    >
                      {(
                        [
                          ['auto', 'Auto'],
                          ['fixed', 'Fixed'],
                          ['percent', '%'],
                          ['range', 'Range'],
                        ] as Array<[LayerWidthMode, string]>
                      ).map(([mode, label]) => (
                        <button
                          key={mode}
                          type="button"
                          data-testid={`width-mode-${mode}`}
                          aria-pressed={geo.widthMode === mode}
                          onClick={() =>
                            onUpdateLayer(
                              updateLayerWidthConfigForDevice(selectedLayer, device, {
                                widthMode: mode,
                              })
                            )
                          }
                          className={`rounded-md py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            geo.widthMode === mode
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {geo.widthMode === 'fixed' && (
                      <div>
                        <label htmlFor="width-fixed-px" className="mb-1 block text-[11px] text-slate-500">
                          Fixed Width (px)
                        </label>
                        <input
                          id="width-fixed-px"
                          type="number"
                          step={10}
                          min={40}
                          max={1600}
                          value={geo.fixedWidthPx}
                          onChange={(e) =>
                            onUpdateLayer(
                              updateLayerWidthConfigForDevice(selectedLayer, device, {
                                fixedWidthPx: Number(e.target.value),
                              })
                            )
                          }
                          className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                        />
                      </div>
                    )}

                    {geo.widthMode === 'percent' && (
                      <div>
                        <label htmlFor="pos-w" className="mb-1 block text-[11px] text-slate-500">
                          Width (%)
                        </label>
                        <input
                          id="pos-w"
                          type="number"
                          step={1}
                          min={5}
                          max={100}
                          value={Math.round(geo.width)}
                          onChange={(e) =>
                            onUpdateLayer(
                              updateLayerWidthConfigForDevice(selectedLayer, device, {
                                width: Number(e.target.value),
                              })
                            )
                          }
                          className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                        />
                      </div>
                    )}

                    {geo.widthMode === 'range' && (
                      <div className="grid grid-cols-3 gap-1.5">
                        <div>
                          <label htmlFor="width-min-px" className="mb-1 block text-[11px] text-slate-500">
                            Min (px)
                          </label>
                          <input
                            id="width-min-px"
                            type="number"
                            step={10}
                            min={40}
                            max={1400}
                            value={geo.minWidthPx}
                            onChange={(e) =>
                              onUpdateLayer(
                                updateLayerWidthConfigForDevice(selectedLayer, device, {
                                  minWidthPx: Number(e.target.value),
                                })
                              )
                            }
                            className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                          />
                        </div>
                        <div>
                          <label htmlFor="width-target-pct" className="mb-1 block text-[11px] text-slate-500">
                            Target (%)
                          </label>
                          <input
                            id="width-target-pct"
                            type="number"
                            step={1}
                            min={5}
                            max={100}
                            value={Math.round(geo.width)}
                            onChange={(e) =>
                              onUpdateLayer(
                                updateLayerWidthConfigForDevice(selectedLayer, device, {
                                  width: Number(e.target.value),
                                })
                              )
                            }
                            className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                          />
                        </div>
                        <div>
                          <label htmlFor="width-max-px" className="mb-1 block text-[11px] text-slate-500">
                            Max (px)
                          </label>
                          <input
                            id="width-max-px"
                            type="number"
                            step={10}
                            min={60}
                            max={1600}
                            value={geo.maxWidthPx}
                            onChange={(e) =>
                              onUpdateLayer(
                                updateLayerWidthConfigForDevice(selectedLayer, device, {
                                  maxWidthPx: Number(e.target.value),
                                })
                              )
                            }
                            className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                          />
                        </div>
                      </div>
                    )}

                    {geo.widthMode === 'auto' && (
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor="auto-min-px" className="mb-1 block text-[11px] text-slate-500">
                            Min Guard (px)
                          </label>
                          <input
                            id="auto-min-px"
                            type="number"
                            step={10}
                            min={40}
                            max={1400}
                            value={geo.minWidthPx}
                            onChange={(e) =>
                              onUpdateLayer(
                                updateLayerWidthConfigForDevice(selectedLayer, device, {
                                  minWidthPx: Number(e.target.value),
                                })
                              )
                            }
                            className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                          />
                        </div>
                        <div>
                          <label htmlFor="auto-max-px" className="mb-1 block text-[11px] text-slate-500">
                            Max Guard (px)
                          </label>
                          <input
                            id="auto-max-px"
                            type="number"
                            step={10}
                            min={60}
                            max={1600}
                            value={geo.maxWidthPx}
                            onChange={(e) =>
                              onUpdateLayer(
                                updateLayerWidthConfigForDevice(selectedLayer, device, {
                                  maxWidthPx: Number(e.target.value),
                                })
                              )
                            }
                            className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {(selectedLayer.type === 'image' ||
                    selectedLayer.type === 'video' ||
                    selectedLayer.type === 'shape') && (
                    <div>
                      <label htmlFor="layer-height-px" className="mb-1 block text-[11px] text-slate-500">
                        Height (px · {device})
                      </label>
                      <input
                        id="layer-height-px"
                        type="number"
                        step={selectedLayer.type === 'shape' ? 2 : 10}
                        min={2}
                        max={800}
                        value={geo.height ?? (selectedLayer.type === 'shape' ? 6 : 200)}
                        onChange={(e) => updateDeviceMetric('height', Number(e.target.value))}
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                  )}
                </div>

                {/* Typography & Style */}
                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-slate-800">Typography & Appearance</h4>
                    {geo.isAutoFontSize && (
                      <span className="text-[10px] font-medium text-blue-600">
                        Auto-scaled for {device}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="style-size" className="mb-1 block text-[11px] text-slate-500">
                        Font Size (px)
                      </label>
                      <input
                        id="style-size"
                        type="number"
                        min={10}
                        max={120}
                        value={geo.fontSize}
                        onChange={(e) => updateDeviceMetric('fontSize', Number(e.target.value))}
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="style-line-height" className="mb-1 block text-[11px] text-slate-500">
                        Line Height
                      </label>
                      <input
                        id="style-line-height"
                        type="number"
                        step={0.05}
                        min={0.9}
                        max={2.2}
                        value={geo.lineHeight}
                        onChange={(e) => updateDeviceMetric('lineHeight', Number(e.target.value))}
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="style-family" className="mb-1 block text-[11px] text-slate-500">
                        Font Family
                      </label>
                      <select
                        id="style-family"
                        value={selectedLayer.style.fontFamily}
                        onChange={(e) =>
                          onUpdateLayer({
                            ...selectedLayer,
                            style: {
                              ...selectedLayer.style,
                              fontFamily: e.target.value as SlideLayer['style']['fontFamily'],
                            },
                          })
                        }
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                      >
                        <option value="display">Display</option>
                        <option value="sans">Sans</option>
                        <option value="mono">Mono</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="style-weight" className="mb-1 block text-[11px] text-slate-500">
                        Weight
                      </label>
                      <select
                        id="style-weight"
                        value={selectedLayer.style.fontWeight}
                        onChange={(e) =>
                          onUpdateLayer({
                            ...selectedLayer,
                            style: {
                              ...selectedLayer.style,
                              fontWeight: Number(e.target.value) as SlideLayer['style']['fontWeight'],
                            },
                          })
                        }
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                      >
                        <option value={400}>Regular 400</option>
                        <option value={500}>Medium 500</option>
                        <option value={600}>SemiBold 600</option>
                        <option value={700}>Bold 700</option>
                        <option value={800}>ExtraBold 800</option>
                      </select>
                    </div>
                  </div>

                  {/* Per-Device Text Alignment & Padding */}
                  <div className="grid grid-cols-3 gap-2 items-end">
                    <div>
                      <span className="mb-1 block text-[11px] text-slate-500">Align</span>
                      <div
                        role="group"
                        aria-label="Text alignment"
                        className="grid grid-cols-3 rounded-md bg-slate-100 p-0.5"
                      >
                        {(
                          [
                            ['left', 'Left', <AlignLeft className="h-3.5 w-3.5" key="l" />],
                            ['center', 'Center', <AlignCenter className="h-3.5 w-3.5" key="c" />],
                            ['right', 'Right', <AlignRight className="h-3.5 w-3.5" key="r" />],
                          ] as const
                        ).map(([align, label, icon]) => (
                          <button
                            key={align}
                            type="button"
                            aria-label={`Align ${label}`}
                            aria-pressed={geo.textAlign === align}
                            onClick={() => updateDeviceMetric('textAlign', align)}
                            className={`flex items-center justify-center rounded py-1 ${
                              geo.textAlign === align
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-500 hover:text-slate-900'
                            }`}
                          >
                            {icon}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label htmlFor="style-pad-x" className="mb-1 block text-[11px] text-slate-500">
                        Pad X (px)
                      </label>
                      <input
                        id="style-pad-x"
                        type="number"
                        min={0}
                        max={96}
                        value={geo.paddingX}
                        onChange={(e) => updateDeviceMetric('paddingX', Number(e.target.value))}
                        className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="style-pad-y" className="mb-1 block text-[11px] text-slate-500">
                        Pad Y (px)
                      </label>
                      <input
                        id="style-pad-y"
                        type="number"
                        min={0}
                        max={64}
                        value={geo.paddingY}
                        onChange={(e) => updateDeviceMetric('paddingY', Number(e.target.value))}
                        className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="style-color" className="mb-1 block text-[11px] text-slate-500">
                        Text Color
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="style-color"
                          type="color"
                          value={
                            selectedLayer.style.color.startsWith('#')
                              ? selectedLayer.style.color
                              : '#FFFFFF'
                          }
                          onChange={(e) =>
                            onUpdateLayer({
                              ...selectedLayer,
                              style: { ...selectedLayer.style, color: e.target.value },
                            })
                          }
                          className="h-7 w-8 cursor-pointer rounded border border-slate-200 p-0.5"
                        />
                        <input
                          type="text"
                          aria-label="Text color hex"
                          value={selectedLayer.style.color}
                          onChange={(e) =>
                            onUpdateLayer({
                              ...selectedLayer,
                              style: { ...selectedLayer.style, color: e.target.value },
                            })
                          }
                          className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="style-bg" className="mb-1 block text-[11px] text-slate-500">
                        Fill Color
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="style-bg"
                          type="color"
                          value={
                            selectedLayer.style.backgroundColor.startsWith('#')
                              ? selectedLayer.style.backgroundColor
                              : '#2563EB'
                          }
                          onChange={(e) =>
                            onUpdateLayer({
                              ...selectedLayer,
                              style: { ...selectedLayer.style, backgroundColor: e.target.value },
                            })
                          }
                          className="h-7 w-8 cursor-pointer rounded border border-slate-200 p-0.5"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateLayer({
                              ...selectedLayer,
                              style: { ...selectedLayer.style, backgroundColor: 'transparent' },
                            })
                          }
                          className="rounded border border-slate-200 px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-50"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  </div>
                  {/* Layer Opacity, Drop Shadow & Glow */}
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <h4 className="text-xs font-semibold text-slate-800">Opacity, Shadow & Glow</h4>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px] text-slate-600">
                        <label htmlFor="style-opacity">Layer Opacity</label>
                        <span className="tabular-nums font-medium text-slate-700">
                          {Math.round((selectedLayer.style.opacity ?? 1) * 100)}%
                        </span>
                      </div>
                      <input
                        id="style-opacity"
                        data-testid="inspector-layer-opacity"
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={selectedLayer.style.opacity ?? 1}
                        onChange={(e) =>
                          onUpdateLayer({
                            ...selectedLayer,
                            style: { ...selectedLayer.style, opacity: Number(e.target.value) },
                          })
                        }
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div>
                      <label htmlFor="style-shadow" className="mb-1 block text-[11px] text-slate-500">
                        Drop Shadow / Glow
                      </label>
                      <select
                        id="style-shadow"
                        data-testid="inspector-layer-shadow"
                        value={selectedLayer.style.shadow || 'none'}
                        onChange={(e) => {
                          const nextPreset = e.target.value as LayerShadowPreset;
                          const isGlow =
                            nextPreset === 'glow-soft' || nextPreset === 'glow-strong';
                          const currentColor = selectedLayer.style.shadowColor;
                          const nextColor =
                            isGlow && (!currentColor || currentColor.toLowerCase() === '#000000')
                              ? '#3b82f6'
                              : !isGlow && !currentColor
                              ? '#000000'
                              : currentColor;
                          onUpdateLayer({
                            ...selectedLayer,
                            style: {
                              ...selectedLayer.style,
                              shadow: nextPreset,
                              shadowColor: nextColor,
                              shadowStrength: selectedLayer.style.shadowStrength ?? 60,
                            },
                          });
                        }}
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                      >
                        <option value="none">None</option>
                        <option value="soft">Soft Shadow</option>
                        <option value="elevated">Elevated Shadow</option>
                        <option value="glow-soft">Soft Glow</option>
                        <option value="glow-strong">Strong Glow</option>
                      </select>
                    </div>

                    {selectedLayer.style.shadow && selectedLayer.style.shadow !== 'none' && (
                      <div className="grid grid-cols-2 gap-2 items-end">
                        <div>
                          <label htmlFor="style-shadow-color" className="mb-1 block text-[11px] text-slate-500">
                            Effect Color
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id="style-shadow-color"
                              type="color"
                              value={
                                selectedLayer.style.shadowColor ||
                                (selectedLayer.style.shadow.startsWith('glow') ? '#3b82f6' : '#000000')
                              }
                              onChange={(e) =>
                                onUpdateLayer({
                                  ...selectedLayer,
                                  style: { ...selectedLayer.style, shadowColor: e.target.value },
                                })
                              }
                              className="h-7 w-8 cursor-pointer rounded border border-slate-200 p-0.5"
                            />
                            <input
                              type="text"
                              aria-label="Shadow or glow hex color"
                              value={
                                selectedLayer.style.shadowColor ||
                                (selectedLayer.style.shadow.startsWith('glow') ? '#3b82f6' : '#000000')
                              }
                              onChange={(e) =>
                                onUpdateLayer({
                                  ...selectedLayer,
                                  style: { ...selectedLayer.style, shadowColor: e.target.value },
                                })
                              }
                              className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                            <label htmlFor="style-shadow-strength">Strength</label>
                            <span className="tabular-nums">
                              {selectedLayer.style.shadowStrength ?? 60}%
                            </span>
                          </div>
                          <input
                            id="style-shadow-strength"
                            type="range"
                            min={10}
                            max={100}
                            step={5}
                            value={selectedLayer.style.shadowStrength ?? 60}
                            onChange={(e) =>
                              onUpdateLayer({
                                ...selectedLayer,
                                style: {
                                  ...selectedLayer.style,
                                  shadowStrength: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full accent-blue-600"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Layer Animation */}
                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <h4 className="text-xs font-semibold text-slate-800">Layer Animation</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="anim-in" className="mb-1 block text-[11px] text-slate-500">
                        Entrance
                      </label>
                      <select
                        id="anim-in"
                        value={selectedLayer.animation.inEffect}
                        onChange={(e) =>
                          onUpdateLayer({
                            ...selectedLayer,
                            animation: {
                              ...selectedLayer.animation,
                              inEffect: e.target.value as InAnimationType,
                            },
                          })
                        }
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                      >
                        <option value="none">None</option>
                        <option value="fade">Fade In</option>
                        <option value="slideUp">Slide Up</option>
                        <option value="slideDown">Slide Down</option>
                        <option value="slideLeft">Slide Left</option>
                        <option value="slideRight">Slide Right</option>
                        <option value="zoomIn">Zoom In</option>
                        <option value="revealClip">Reveal Wipe</option>
                        <option value="blurIn">Blur Focus</option>
                        <option value="rotateIn">3D Rotate In</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="anim-loop" className="mb-1 block text-[11px] text-slate-500">
                        Loop Effect
                      </label>
                      <select
                        id="anim-loop"
                        value={selectedLayer.animation.loopEffect}
                        onChange={(e) =>
                          onUpdateLayer({
                            ...selectedLayer,
                            animation: {
                              ...selectedLayer.animation,
                              loopEffect: e.target.value as LoopAnimationType,
                            },
                          })
                        }
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                      >
                        <option value="none">None</option>
                        <option value="float">Gentle Float</option>
                        <option value="pulse">Subtle Pulse</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="anim-delay" className="mb-1 block text-[11px] text-slate-500">
                        Delay (ms)
                      </label>
                      <input
                        id="anim-delay"
                        type="number"
                        step={50}
                        min={0}
                        max={4000}
                        value={selectedLayer.animation.delayMs}
                        onChange={(e) =>
                          onUpdateLayer({
                            ...selectedLayer,
                            animation: {
                              ...selectedLayer.animation,
                              delayMs: Math.max(0, Number(e.target.value)),
                            },
                          })
                        }
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="anim-dur" className="mb-1 block text-[11px] text-slate-500">
                        Duration (ms)
                      </label>
                      <input
                        id="anim-dur"
                        type="number"
                        step={50}
                        min={100}
                        max={3000}
                        value={selectedLayer.animation.durationMs}
                        onChange={(e) =>
                          onUpdateLayer({
                            ...selectedLayer,
                            animation: {
                              ...selectedLayer.animation,
                              durationMs: Math.max(100, Number(e.target.value)),
                            },
                          })
                        }
                        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {activeTab === 'slide' && isEditingStaticOverlay && staticOverlay && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="overlay-title-input"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Overlay Label
              </label>
              <input
                id="overlay-title-input"
                type="text"
                value={staticOverlay.title}
                onChange={(e) =>
                  onUpdateStaticOverlay?.({ ...staticOverlay, title: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900"
              />
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-3">
              <h4 className="text-xs font-semibold text-slate-800">Playback & Visibility</h4>

              <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 cursor-pointer">
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    Active on Live Slider
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Pin overlay layers over every slide in Preview and WordPress
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={staticOverlay.enabled}
                  onChange={(e) =>
                    onUpdateStaticOverlay?.({
                      ...staticOverlay,
                      enabled: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
              </label>

              <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 cursor-pointer">
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    Preview on Regular Slides
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Show ghost reference while editing individual slides
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={staticOverlay.showInEditor}
                  onChange={(e) =>
                    onUpdateStaticOverlay?.({
                      ...staticOverlay,
                      showInEditor: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
              </label>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-3">
              <h4 className="text-xs font-semibold text-slate-800">Overlay Backdrop Tint</h4>
              <div>
                <label htmlFor="overlay-backdrop-color" className="mb-1 block text-[11px] text-slate-500">
                  Tint Color
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="overlay-backdrop-color"
                    type="color"
                    value={staticOverlay.backdropColor || '#0f172a'}
                    onChange={(e) =>
                      onUpdateStaticOverlay?.({
                        ...staticOverlay,
                        backdropColor: e.target.value,
                      })
                    }
                    className="h-7 w-8 cursor-pointer rounded border border-slate-200 p-0.5"
                  />
                  <input
                    type="text"
                    aria-label="Overlay backdrop hex color"
                    value={staticOverlay.backdropColor || '#0f172a'}
                    onChange={(e) =>
                      onUpdateStaticOverlay?.({
                        ...staticOverlay,
                        backdropColor: e.target.value,
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                  <label htmlFor="overlay-backdrop-opacity">Tint Opacity</label>
                  <span className="tabular-nums">
                    {Math.round((staticOverlay.backdropOpacity ?? 0) * 100)}%
                  </span>
                </div>
                <input
                  id="overlay-backdrop-opacity"
                  type="range"
                  min={0}
                  max={0.85}
                  step={0.05}
                  value={staticOverlay.backdropOpacity ?? 0}
                  onChange={(e) =>
                    onUpdateStaticOverlay?.({
                      ...staticOverlay,
                      backdropOpacity: Number(e.target.value),
                    })
                  }
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                  <label htmlFor="overlay-backdrop-blur">Backdrop Blur</label>
                  <span className="tabular-nums">{staticOverlay.backdropBlurPx ?? 0}px</span>
                </div>
                <input
                  id="overlay-backdrop-blur"
                  type="range"
                  min={0}
                  max={16}
                  step={1}
                  value={staticOverlay.backdropBlurPx ?? 0}
                  onChange={(e) =>
                    onUpdateStaticOverlay?.({
                      ...staticOverlay,
                      backdropBlurPx: Number(e.target.value),
                    })
                  }
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600 leading-relaxed">
              <h4 className="font-semibold text-slate-800">Interaction Behavior</h4>
              <p>
                Static Overlay stays transparent and passes clicks through empty areas so underlying
                slide buttons and links stay interactive. Entrance animations play once when the
                slider loads.
              </p>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => onUpdateStaticOverlay?.(undefined)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove Static Overlay</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'slide' && !isEditingStaticOverlay && (
          <div className="space-y-4">
            <div>
              <label htmlFor="slide-title-input" className="mb-1 block text-xs font-medium text-slate-600">
                Slide Name
              </label>
              <input
                id="slide-title-input"
                type="text"
                value={slide.title}
                onChange={(e) => onUpdateSlide({ ...slide, title: e.target.value })}
                className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900"
              />
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-3">
              <h4 className="text-xs font-semibold text-slate-800">Backdrop</h4>
              <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1">
                {(['image', 'video', 'gradient', 'color'] as const).map((bgType) => (
                  <button
                    key={bgType}
                    type="button"
                    onClick={() =>
                      onUpdateSlide({
                        ...slide,
                        background: {
                          ...slide.background,
                          type: bgType,
                          imageUrl:
                            bgType === 'image' && !slide.background.imageUrl
                              ? IMG_ARCH_PAVILION
                              : slide.background.imageUrl,
                        },
                      })
                    }
                    className={`rounded-md py-1.5 text-[11px] font-medium capitalize ${
                      slide.background.type === bgType
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {bgType}
                  </button>
                ))}
              </div>

              {slide.background.type === 'image' && (
                <div className="space-y-2">
                  <select
                    aria-label="Choose studio backdrop image"
                    value={slide.background.imageUrl || ''}
                    onChange={(e) =>
                      onUpdateSlide({
                        ...slide,
                        background: { ...slide.background, imageUrl: e.target.value },
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  >
                    {STUDIO_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                  <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Backdrop Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => handleImageFileUpload(e, 'slide-bg')}
                    />
                  </label>
                </div>
              )}

              {slide.background.type === 'video' && (
                <div className="space-y-1.5">
                  <label htmlFor="bg-video-url" className="block text-[11px] text-slate-500">
                    Background Video URL (MP4 / WebM)
                  </label>
                  <input
                    id="bg-video-url"
                    type="text"
                    placeholder="https://example.com/hero.mp4"
                    value={slide.background.videoUrl || ''}
                    onChange={(e) =>
                      onUpdateSlide({
                        ...slide,
                        background: { ...slide.background, videoUrl: e.target.value },
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 items-end">
                <div>
                  <label htmlFor="bg-base-color" className="mb-1 block text-[11px] text-slate-500">
                    Base Color
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="bg-base-color"
                      type="color"
                      value={
                        slide.background.color?.startsWith('#') ? slide.background.color : '#0f172a'
                      }
                      onChange={(e) =>
                        onUpdateSlide({
                          ...slide,
                          background: { ...slide.background, color: e.target.value },
                        })
                      }
                      className="h-7 w-8 cursor-pointer rounded border border-slate-200 p-0.5"
                    />
                    <input
                      type="text"
                      aria-label="Backdrop base color hex"
                      value={slide.background.color || '#0f172a'}
                      onChange={(e) =>
                        onUpdateSlide({
                          ...slide,
                          background: { ...slide.background, color: e.target.value },
                        })
                      }
                      className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs font-mono"
                    />
                  </div>
                </div>
                {slide.background.type !== 'color' && (
                  <div>
                    <label htmlFor="bg-blend-mode" className="mb-1 block text-[11px] text-slate-500">
                      Blend Mode
                    </label>
                    <select
                      id="bg-blend-mode"
                      value={slide.background.blendMode || 'normal'}
                      onChange={(e) =>
                        onUpdateSlide({
                          ...slide,
                          background: {
                            ...slide.background,
                            blendMode: e.target.value as BackgroundBlendMode,
                          },
                        })
                      }
                      className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                    >
                      <option value="normal">Normal</option>
                      <option value="multiply">Multiply</option>
                      <option value="screen">Screen</option>
                      <option value="overlay">Overlay</option>
                      <option value="soft-light">Soft Light</option>
                      <option value="darken">Darken</option>
                      <option value="lighten">Lighten</option>
                    </select>
                  </div>
                )}
              </div>

              {slide.background.type !== 'color' && (
                <div className="space-y-2.5 pt-1">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                      <label htmlFor="bg-media-opacity">Media Opacity</label>
                      <span className="tabular-nums">
                        {Math.round((slide.background.mediaOpacity ?? 1) * 100)}%
                      </span>
                    </div>
                    <input
                      id="bg-media-opacity"
                      data-testid="inspector-media-opacity"
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={slide.background.mediaOpacity ?? 1}
                      onChange={(e) =>
                        onUpdateSlide({
                          ...slide,
                          background: { ...slide.background, mediaOpacity: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-blue-600"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                      <label htmlFor="bg-blur-px">Background Blur</label>
                      <span className="tabular-nums">{slide.background.blurPx ?? 0}px</span>
                    </div>
                    <input
                      id="bg-blur-px"
                      data-testid="inspector-bg-blur"
                      type="range"
                      min={0}
                      max={24}
                      step={1}
                      value={slide.background.blurPx ?? 0}
                      onChange={(e) =>
                        onUpdateSlide({
                          ...slide,
                          background: { ...slide.background, blurPx: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-blue-600"
                    />
                  </div>
                </div>
              )}

              {/* Scrim, Vignette & Gradient Overlay */}
              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                <h4 className="text-xs font-semibold text-slate-800">Scrim & Vignette Overlay</h4>

                <div>
                  <label htmlFor="scrim-direction" className="mb-1 block text-[11px] text-slate-500">
                    Overlay Style
                  </label>
                  <select
                    id="scrim-direction"
                    data-testid="inspector-scrim-direction"
                    value={slide.background.scrimDirection || 'left'}
                    onChange={(e) =>
                      onUpdateSlide({
                        ...slide,
                        background: {
                          ...slide.background,
                          scrimDirection: e.target.value as ScrimDirection,
                        },
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                  >
                    <option value="none">None</option>
                    <option value="full">Solid Wash</option>
                    <option value="left">Left Fade</option>
                    <option value="right">Right Fade</option>
                    <option value="top">Top Fade</option>
                    <option value="bottom">Bottom Fade</option>
                    <option value="radial">Radial Vignette</option>
                    <option value="gradient">Dual-Tone Gradient</option>
                  </select>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                    <label htmlFor="scrim-opacity">Overlay Opacity</label>
                    <span className="tabular-nums">
                      {Math.round((slide.background.scrimOpacity ?? 0) * 100)}%
                    </span>
                  </div>
                  <input
                    id="scrim-opacity"
                    data-testid="inspector-scrim-opacity"
                    type="range"
                    aria-label="Scrim overlay opacity"
                    min={0}
                    max={0.95}
                    step={0.05}
                    value={slide.background.scrimOpacity ?? 0}
                    onChange={(e) =>
                      onUpdateSlide({
                        ...slide,
                        background: { ...slide.background, scrimOpacity: Number(e.target.value) },
                      })
                    }
                    className="w-full accent-blue-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="scrim-color" className="mb-1 block text-[11px] text-slate-500">
                      Overlay Color
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="scrim-color"
                        type="color"
                        value={slide.background.scrimColor || '#0f172a'}
                        onChange={(e) =>
                          onUpdateSlide({
                            ...slide,
                            background: { ...slide.background, scrimColor: e.target.value },
                          })
                        }
                        className="h-7 w-8 cursor-pointer rounded border border-slate-200 p-0.5"
                      />
                      <input
                        type="text"
                        aria-label="Scrim primary hex color"
                        value={slide.background.scrimColor || '#0f172a'}
                        onChange={(e) =>
                          onUpdateSlide({
                            ...slide,
                            background: { ...slide.background, scrimColor: e.target.value },
                          })
                        }
                        className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs font-mono"
                      />
                    </div>
                  </div>

                  {slide.background.scrimDirection === 'gradient' && (
                    <div>
                      <label htmlFor="scrim-color-end" className="mb-1 block text-[11px] text-slate-500">
                        Second Color
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="scrim-color-end"
                          type="color"
                          value={slide.background.scrimColorEnd || '#1e3a8a'}
                          onChange={(e) =>
                            onUpdateSlide({
                              ...slide,
                              background: { ...slide.background, scrimColorEnd: e.target.value },
                            })
                          }
                          className="h-7 w-8 cursor-pointer rounded border border-slate-200 p-0.5"
                        />
                        <input
                          type="text"
                          aria-label="Scrim second hex color"
                          value={slide.background.scrimColorEnd || '#1e3a8a'}
                          onChange={(e) =>
                            onUpdateSlide({
                              ...slide,
                              background: { ...slide.background, scrimColorEnd: e.target.value },
                            })
                          }
                          className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs font-mono"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Pro Motion Effects */}
            <div className="space-y-3 border-t border-slate-100 pt-3">
              <h4 className="text-xs font-semibold text-slate-800">Pro Motion & Overlays</h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="slide-kb" className="mb-1 block text-[11px] text-slate-500">
                    Ken Burns
                  </label>
                  <select
                    id="slide-kb"
                    value={slide.background.kenBurns}
                    onChange={(e) =>
                      onUpdateSlide({
                        ...slide,
                        background: {
                          ...slide.background,
                          kenBurns: e.target.value as KenBurnsType,
                        },
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                  >
                    <option value="none">Off</option>
                    <option value="zoomIn">Zoom In</option>
                    <option value="zoomOut">Zoom Out</option>
                    <option value="panLeft">Pan Left</option>
                    <option value="panRight">Pan Right</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="slide-particles" className="mb-1 block text-[11px] text-slate-500">
                    Particles
                  </label>
                  <select
                    id="slide-particles"
                    value={slide.particles}
                    onChange={(e) =>
                      onUpdateSlide({
                        ...slide,
                        particles: e.target.value as ParticlePreset,
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                  >
                    <option value="none">None</option>
                    <option value="dust">Floating Dust</option>
                    <option value="polygons">Connected Polygons</option>
                    <option value="bokeh">Soft Bokeh</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                  <span>Parallax Depth</span>
                  <span className="tabular-nums">{slide.parallaxStrength}px</span>
                </div>
                <input
                  type="range"
                  aria-label="Parallax depth"
                  min={0}
                  max={28}
                  step={2}
                  value={slide.parallaxStrength}
                  onChange={(e) =>
                    onUpdateSlide({ ...slide, parallaxStrength: Number(e.target.value) })
                  }
                  className="w-full accent-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="top-divider" className="mb-1 block text-[11px] text-slate-500">
                    Top Shape Divider
                  </label>
                  <select
                    id="top-divider"
                    value={slide.topDivider.type}
                    onChange={(e) =>
                      onUpdateSlide({
                        ...slide,
                        topDivider: {
                          ...slide.topDivider,
                          type: e.target.value as ShapeDividerType,
                        },
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                  >
                    <option value="none">None</option>
                    <option value="wave">Wave</option>
                    <option value="curve">Curve</option>
                    <option value="tilt">Tilt</option>
                    <option value="triangle">Triangle</option>
                    <option value="mountains">Mountains</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="bottom-divider" className="mb-1 block text-[11px] text-slate-500">
                    Bottom Shape Divider
                  </label>
                  <select
                    id="bottom-divider"
                    value={slide.bottomDivider.type}
                    onChange={(e) =>
                      onUpdateSlide({
                        ...slide,
                        bottomDivider: {
                          ...slide.bottomDivider,
                          type: e.target.value as ShapeDividerType,
                        },
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                  >
                    <option value="none">None</option>
                    <option value="wave">Wave</option>
                    <option value="curve">Curve</option>
                    <option value="tilt">Tilt</option>
                    <option value="triangle">Triangle</option>
                    <option value="mountains">Mountains</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'slider' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="slider-name" className="mb-1 block text-xs font-medium text-slate-600">
                Slider Name
              </label>
              <input
                id="slider-name"
                type="text"
                value={project.name}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    name: e.target.value,
                    slug: slugify(e.target.value),
                  })
                }
                className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="slider-type" className="mb-1 block text-xs font-medium text-slate-600">
                  Slider Type
                </label>
                <select
                  id="slider-type"
                  value={project.type}
                  onChange={(e) =>
                    onUpdateProject({ ...project, type: e.target.value as SliderType })
                  }
                  className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                >
                  <option value="simple">Simple</option>
                  <option value="carousel">Carousel</option>
                  <option value="showcase">Showcase</option>
                  <option value="block">Hero Block</option>
                </select>
              </div>
              <div>
                <label htmlFor="slider-transition" className="mb-1 block text-xs font-medium text-slate-600">
                  Transition
                </label>
                <select
                  id="slider-transition"
                  value={project.transition}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      transition: e.target.value as SlideTransitionType,
                    })
                  }
                  className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
                >
                  <option value="slide">Horizontal Slide</option>
                  <option value="fade">Crossfade</option>
                  <option value="zoom">Cinematic Zoom</option>
                  <option value="parallax-slide">Parallax Slide</option>
                </select>
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                <label htmlFor="slider-transition-duration">Transition Duration</label>
                <span className="tabular-nums">{project.transitionDurationMs ?? 600}ms</span>
              </div>
              <input
                id="slider-transition-duration"
                type="range"
                min={250}
                max={1500}
                step={50}
                value={project.transitionDurationMs ?? 600}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    transitionDurationMs: Number(e.target.value),
                  })
                }
                className="w-full accent-blue-600"
              />
            </div>

            {/* Full-Width & Boxed Website Content Width */}
            {(() => {
              const layout = resolveSliderLayout(project);
              const rawMaxWidth = project.layout?.contentMaxWidth ?? layout.contentMaxWidth;
              const updateLayout = (patch: Partial<SliderLayoutConfig>) => {
                onUpdateProject({
                  ...project,
                  layout: {
                    ...layout,
                    ...patch,
                  },
                });
              };

              return (
                <div className="space-y-3 border-t border-slate-100 pt-3">
                  <h4 className="text-xs font-semibold text-slate-800">Layout & Content Width</h4>

                  <div>
                    <span className="mb-1 block text-[11px] text-slate-500">Slider Width</span>
                    <div
                      role="group"
                      aria-label="Slider width mode"
                      className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1"
                    >
                      <button
                        type="button"
                        aria-pressed={layout.mode === 'boxed'}
                        onClick={() => updateLayout({ mode: 'boxed' })}
                        className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                          layout.mode === 'boxed'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Boxed
                      </button>
                      <button
                        type="button"
                        aria-pressed={layout.mode === 'fullwidth'}
                        onClick={() => updateLayout({ mode: 'fullwidth' })}
                        className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                          layout.mode === 'fullwidth'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Full Width
                      </button>
                    </div>
                  </div>

                  {layout.mode === 'fullwidth' && (
                    <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                      <div>
                        <span className="mb-1 block text-[11px] font-medium text-slate-600">
                          Inner Content Container
                        </span>
                        <div
                          role="group"
                          aria-label="Inner content width source"
                          className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/70 p-1"
                        >
                          <button
                            type="button"
                            aria-pressed={layout.contentWidthMode === 'theme'}
                            onClick={() => updateLayout({ contentWidthMode: 'theme' })}
                            className={`rounded-md py-1.5 text-[11px] font-medium transition-colors ${
                              layout.contentWidthMode === 'theme'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Theme Width
                          </button>
                          <button
                            type="button"
                            aria-pressed={layout.contentWidthMode === 'custom'}
                            onClick={() => updateLayout({ contentWidthMode: 'custom' })}
                            className={`rounded-md py-1.5 text-[11px] font-medium transition-colors ${
                              layout.contentWidthMode === 'custom'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Custom Max
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="layout-content-max-width"
                          className="mb-1 block text-[11px] font-medium text-slate-600"
                        >
                          {layout.contentWidthMode === 'theme'
                            ? 'Preview / Fallback Width (px)'
                            : 'Custom Content Max Width (px)'}
                        </label>
                        <input
                          id="layout-content-max-width"
                          type="number"
                          min={640}
                          max={1920}
                          step={20}
                          value={rawMaxWidth}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            if (Number.isFinite(val)) {
                              updateLayout({ contentMaxWidth: val });
                            }
                          }}
                          onBlur={() =>
                            updateLayout({
                              contentMaxWidth: clampContentMaxWidth(rawMaxWidth),
                            })
                          }
                          className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs tabular-nums"
                        />
                        <p className="mt-1 text-[11px] leading-snug text-slate-500">
                          {layout.contentWidthMode === 'theme'
                            ? 'Matches your WordPress theme content width automatically. Backgrounds span full width while slide layers and Static Overlay stay boxed.'
                            : `Keeps slide layers and Static Overlay centered inside ${layout.contentMaxWidth}px while backgrounds bleed edge-to-edge.`}
                        </p>
                      </div>

                      <label className="flex items-center justify-between gap-2 text-xs text-slate-700 cursor-pointer">
                        <span>Show Safe-Area Guides on Canvas</span>
                        <input
                          type="checkbox"
                          checked={layout.showSafeAreaGuides}
                          onChange={(e) =>
                            updateLayout({ showSafeAreaGuides: e.target.checked })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-blue-600"
                        />
                      </label>

                      <div className="space-y-2 border-t border-slate-200/80 pt-2.5">
                        <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                          <span>Force Full-Width Breakout</span>
                          <input
                            type="checkbox"
                            checked={layout.forceFullWidth}
                            onChange={(e) =>
                              updateLayout({ forceFullWidth: e.target.checked })
                            }
                            className="h-4 w-4 rounded border-slate-300 text-blue-600"
                          />
                        </label>
                        <p className="text-[11px] leading-snug text-slate-500">
                          {layout.forceFullWidth
                            ? 'Measures the exact viewport offset on WordPress to span edge-to-edge on classic boxed themes without shifting off-screen.'
                            : 'Off (Recommended): Uses clean container width and native WordPress alignfull—safe in block themes, sidebars, columns, page builders, and mobile.'}
                        </p>

                        {layout.forceFullWidth && (
                          <div className="space-y-1.5 pt-1">
                            <span className="block text-[11px] font-medium text-slate-600">
                              Columns, Sidebars &amp; Clipped Containers
                            </span>
                            <div
                              role="group"
                              aria-label="Breakout containment behavior"
                              className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/70 p-1"
                            >
                              <button
                                type="button"
                                aria-pressed={layout.breakoutContainment === 'contain'}
                                onClick={() =>
                                  updateLayout({ breakoutContainment: 'contain' })
                                }
                                className={`whitespace-nowrap rounded-md py-1.5 px-2 text-[11px] font-medium transition-colors ${
                                  layout.breakoutContainment === 'contain'
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Stay Inside
                              </button>
                              <button
                                type="button"
                                aria-pressed={layout.breakoutContainment === 'force'}
                                onClick={() =>
                                  updateLayout({ breakoutContainment: 'force' })
                                }
                                className={`whitespace-nowrap rounded-md py-1.5 px-2 text-[11px] font-medium transition-colors ${
                                  layout.breakoutContainment === 'force'
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Force Edge-to-Edge
                              </button>
                            </div>
                            <p className="text-[11px] leading-snug text-slate-500">
                              {layout.breakoutContainment === 'contain'
                                ? 'Stays neatly inside sidebars, columns, and overflow-hidden containers while breaking out on boxed pages.'
                                : 'Always aligns edge-to-edge across the full viewport using measured parent offset (LTR & RTL safe).'}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <h4 className="text-xs font-semibold text-slate-800">Responsive Heights (px)</h4>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="h-desk" className="mb-1 block text-[11px] text-slate-500">
                    Desktop
                  </label>
                  <input
                    id="h-desk"
                    type="number"
                    value={project.height}
                    onChange={(e) =>
                      onUpdateProject({ ...project, height: Math.max(260, Number(e.target.value)) })
                    }
                    className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="h-tab" className="mb-1 block text-[11px] text-slate-500">
                    Tablet
                  </label>
                  <input
                    id="h-tab"
                    type="number"
                    value={project.tabletHeight}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        tabletHeight: Math.max(240, Number(e.target.value)),
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="h-mob" className="mb-1 block text-[11px] text-slate-500">
                    Mobile
                  </label>
                  <input
                    id="h-mob"
                    type="number"
                    value={project.mobileHeight}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        mobileHeight: Math.max(240, Number(e.target.value)),
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-3">
              <h4 className="text-xs font-semibold text-slate-800">Controls & Autoplay</h4>
              {(
                [
                  ['arrows', 'Navigation Arrows'],
                  ['bullets', 'Pagination Bullets'],
                  ['thumbnails', 'Thumbnail Strip'],
                  ['progressBar', 'Autoplay Progress Bar'],
                  ['autoplay', 'Autoplay Slides'],
                  ['pauseOnHover', 'Pause on Hover'],
                  ['keyboardNavigation', 'Keyboard Arrow Keys'],
                  ['touchSwipe', 'Touch Swipe Gestures'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between text-xs text-slate-700 cursor-pointer"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={project.controls[key]}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        controls: { ...project.controls, [key]: e.target.checked },
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                </label>
              ))}
              {project.controls.autoplay && (
                <div className="pt-1">
                  <label htmlFor="autoplay-ms" className="mb-1 block text-[11px] text-slate-500">
                    Slide Interval (ms)
                  </label>
                  <input
                    id="autoplay-ms"
                    type="number"
                    step={500}
                    min={2000}
                    max={15000}
                    value={project.controls.autoplayIntervalMs}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        controls: {
                          ...project.controls,
                          autoplayIntervalMs: Math.max(2000, Number(e.target.value)),
                        },
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'dynamic' && (
          <div className="space-y-4">
            <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  WordPress Dynamic Generator
                </div>
                <div className="text-[11px] text-slate-500">
                  Populate slides via WP_Query on activation
                </div>
              </div>
              <input
                type="checkbox"
                checked={project.dynamicSource.enabled}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    dynamicSource: { ...project.dynamicSource, enabled: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
            </label>

            <div className="space-y-3">
              <div>
                <label htmlFor="dyn-source" className="mb-1 block text-xs font-medium text-slate-600">
                  Data Source
                </label>
                <select
                  id="dyn-source"
                  value={project.dynamicSource.sourceType}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      dynamicSource: {
                        ...project.dynamicSource,
                        sourceType: e.target.value as SliderProject['dynamicSource']['sourceType'],
                      },
                    })
                  }
                  className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                >
                  <option value="wp_posts">WordPress Posts</option>
                  <option value="woocommerce_products">WooCommerce Products</option>
                  <option value="custom_post_type">Custom Post Type (CPT)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="dyn-cat" className="mb-1 block text-[11px] text-slate-500">
                    Category Slug
                  </label>
                  <input
                    id="dyn-cat"
                    type="text"
                    value={project.dynamicSource.category}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        dynamicSource: { ...project.dynamicSource, category: e.target.value },
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="dyn-max" className="mb-1 block text-[11px] text-slate-500">
                    Max Slides
                  </label>
                  <input
                    id="dyn-max"
                    type="number"
                    min={1}
                    max={20}
                    value={project.dynamicSource.maxSlides}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        dynamicSource: {
                          ...project.dynamicSource,
                          maxSlides: Math.max(1, Number(e.target.value)),
                        },
                      })
                    }
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 space-y-1.5">
                <p className="font-semibold text-slate-800">Available Dynamic Tokens</p>
                <p className="font-mono text-[11px] text-slate-700">
                  {'{{title}} · {{excerpt}} · {{date}} · {{permalink}}'}
                </p>
                <p className="text-[11px] leading-relaxed text-slate-500">
                  Place tokens inside any layer on Slide 1. When exported as a WordPress plugin,{' '}
                  <code className="font-mono">ProSliders_Dynamic_Generator</code> hydrates them
                  from live WordPress posts.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
});
