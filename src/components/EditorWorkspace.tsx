import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Copy,
  Download,
  Eye,
  EyeOff,
  Grid,
  Hash,
  Image as ImageIcon,
  Layers,
  Lock,
  Monitor,
  MousePointerClick,
  Play,
  Plus,
  Redo2,
  Smartphone,
  Square,
  Tablet,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Video,
} from 'lucide-react';
import type {
  DeviceMode,
  LayerType,
  Slide,
  SlideLayer,
  SliderProject,
  StaticOverlayConfig,
} from '../types/slider';
import {
  autoFitSlideLayersForDevice,
  createBlankSlide,
  createDefaultLayer,
  createDefaultStaticOverlay,
  duplicateLayer,
  duplicateSlide,
} from '../utils/sliderReducer';
import { EditorCanvas } from './EditorCanvas';
import { InspectorPanel, type InspectorTab } from './InspectorPanel';
import { TimelinePanel } from './TimelinePanel';
import {
  IMG_ALPINE_EXPEDITION,
  IMG_ARCH_PAVILION,
  IMG_ESPRESSO_BAR,
} from '../data/templates';

interface EditorWorkspaceProps {
  project: SliderProject;
  onChangeProject: (updated: SliderProject) => void;
  onBackToDashboard: () => void;
  onOpenPreview: () => void;
  onExportSS3: (project: SliderProject) => void;
}

const LAYER_TOOLBOX: Array<{ type: LayerType; label: string; icon: React.ReactNode }> = [
  { type: 'heading', label: 'Heading', icon: <Type className="h-3.5 w-3.5" /> },
  { type: 'text', label: 'Text', icon: <Type className="h-3.5 w-3.5 opacity-70" /> },
  { type: 'button', label: 'Button', icon: <MousePointerClick className="h-3.5 w-3.5" /> },
  { type: 'image', label: 'Image', icon: <ImageIcon className="h-3.5 w-3.5" /> },
  { type: 'counter', label: 'Counter', icon: <Hash className="h-3.5 w-3.5" /> },
  { type: 'progress', label: 'Progress', icon: <BarChart3 className="h-3.5 w-3.5" /> },
  { type: 'video', label: 'Video', icon: <Video className="h-3.5 w-3.5" /> },
  { type: 'shape', label: 'Shape', icon: <Square className="h-3.5 w-3.5" /> },
];

export function EditorWorkspace({
  project,
  onChangeProject,
  onBackToDashboard,
  onOpenPreview,
  onExportSS3,
}: EditorWorkspaceProps) {
  const pickInitialLayerId = (layers?: SlideLayer[]): string | null => {
    if (!layers || layers.length === 0) return null;
    return layers.find((l) => l.type === 'heading')?.id || layers[0].id;
  };

  const [editTarget, setEditTarget] = useState<'slide' | 'static-overlay'>('slide');
  const [activeSlideId, setActiveSlideId] = useState<string>(project.slides[0]?.id || '');
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(() =>
    pickInitialLayerId(project.slides[0]?.layers)
  );
  const [device, setDevice] = useState<DeviceMode>('desktop');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('layer');
  const [showGrid, setShowGrid] = useState(false);
  const [timelineCollapsed, setTimelineCollapsed] = useState(false);
  const [playKey, setPlayKey] = useState(0);
  const [undoStack, setUndoStack] = useState<SliderProject[]>([]);
  const [redoStack, setRedoStack] = useState<SliderProject[]>([]);

  // Ensure activeSlideId and editTarget remain valid when switching projects or undoing
  useEffect(() => {
    if (!project.slides.some((s) => s.id === activeSlideId)) {
      const first = project.slides[0];
      setActiveSlideId(first?.id || '');
      setEditTarget('slide');
      setSelectedLayerId(pickInitialLayerId(first?.layers));
    }
  }, [project.id, project.slides, activeSlideId]);

  useEffect(() => {
    if (editTarget === 'static-overlay' && !project.staticOverlay) {
      setEditTarget('slide');
      setSelectedLayerId(pickInitialLayerId(project.slides[0]?.layers));
    }
  }, [editTarget, project.staticOverlay, project.slides]);

  const activeSlide =
    project.slides.find((s) => s.id === activeSlideId) || project.slides[0];
  const staticOverlay = project.staticOverlay;
  const isEditingStaticOverlay = editTarget === 'static-overlay' && Boolean(staticOverlay);
  const activeLayers: SlideLayer[] = isEditingStaticOverlay
    ? staticOverlay?.layers || []
    : activeSlide?.layers || [];

  const selectedLayer =
    activeLayers.find((l) => l.id === selectedLayerId) || null;

  const pushHistorySnapshot = () => {
    setUndoStack((prev) => [...prev.slice(-24), project]);
    setRedoStack([]);
  };

  const commitProject = (next: SliderProject, skipHistory = false) => {
    if (!skipHistory) {
      setUndoStack((prev) => [...prev.slice(-24), project]);
      setRedoStack([]);
    }
    onChangeProject({ ...next, updatedAt: new Date().toISOString() });
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, project]);
    onChangeProject(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, project]);
    onChangeProject(next);
  };

  const undoRedoRef = useRef({ handleUndo, handleRedo });
  undoRedoRef.current = { handleUndo, handleRedo };

  // Global Cmd/Ctrl+Z and Cmd/Ctrl+Shift+Z shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        if (e.shiftKey) undoRedoRef.current.handleRedo();
        else undoRedoRef.current.handleUndo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!activeSlide) {
    return null;
  }

  const updateSlide = (updatedSlide: Slide, skipHistory = false) => {
    commitProject(
      {
        ...project,
        slides: project.slides.map((s) => (s.id === updatedSlide.id ? updatedSlide : s)),
      },
      skipHistory
    );
  };

  const updateStaticOverlay = (
    updatedOverlay: StaticOverlayConfig | undefined,
    skipHistory = false
  ) => {
    commitProject(
      {
        ...project,
        staticOverlay: updatedOverlay,
      },
      skipHistory
    );
    if (!updatedOverlay && editTarget === 'static-overlay') {
      setEditTarget('slide');
      setSelectedLayerId(pickInitialLayerId(activeSlide.layers));
    }
  };

  const updateActiveLayers = (nextLayers: SlideLayer[], skipHistory = false) => {
    if (isEditingStaticOverlay && staticOverlay) {
      updateStaticOverlay(
        {
          ...staticOverlay,
          layers: nextLayers,
        },
        skipHistory
      );
    } else {
      updateSlide(
        {
          ...activeSlide,
          layers: nextLayers,
        },
        skipHistory
      );
    }
  };

  const updateLayer = (updatedLayer: SlideLayer, options?: { skipHistory?: boolean }) => {
    updateActiveLayers(
      activeLayers.map((l) => (l.id === updatedLayer.id ? updatedLayer : l)),
      Boolean(options?.skipHistory)
    );
  };

  const handleAddLayer = (type: LayerType) => {
    const layer = createDefaultLayer(type, activeLayers.length);
    updateActiveLayers([...activeLayers, layer]);
    setSelectedLayerId(layer.id);
    setInspectorTab('layer');
  };

  const handleDeleteLayer = (id: string) => {
    updateActiveLayers(activeLayers.filter((l) => l.id !== id));
    if (selectedLayerId === id) {
      setSelectedLayerId(null);
    }
  };

  const handleDuplicateLayer = (id: string) => {
    const target = activeLayers.find((l) => l.id === id);
    if (!target) return;
    const copy = duplicateLayer(target);
    updateActiveLayers([...activeLayers, copy]);
    setSelectedLayerId(copy.id);
  };

  const handleAutoFitDevice = () => {
    if (device === 'desktop') return;
    updateActiveLayers(autoFitSlideLayersForDevice(activeLayers, device));
  };

  const handleEnableStaticOverlay = () => {
    const created = createDefaultStaticOverlay(true);
    commitProject({
      ...project,
      staticOverlay: created,
    });
    setEditTarget('static-overlay');
    setSelectedLayerId(created.layers[0]?.id || null);
    setInspectorTab('layer');
  };

  const handleSelectStaticOverlay = () => {
    if (!staticOverlay) {
      handleEnableStaticOverlay();
      return;
    }
    setEditTarget('static-overlay');
    setSelectedLayerId(pickInitialLayerId(staticOverlay.layers));
  };

  const handleToggleOverlayPreviewInEditor = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!staticOverlay) return;
    updateStaticOverlay({
      ...staticOverlay,
      showInEditor: !staticOverlay.showInEditor,
    });
  };

  const handleAddSlide = () => {
    const fallbackImages = [IMG_ARCH_PAVILION, IMG_ALPINE_EXPEDITION, IMG_ESPRESSO_BAR];
    const nextSlide = createBlankSlide(
      project.slides.length,
      fallbackImages[project.slides.length % fallbackImages.length]
    );
    commitProject({
      ...project,
      slides: [...project.slides, nextSlide],
    });
    setEditTarget('slide');
    setActiveSlideId(nextSlide.id);
    setSelectedLayerId(nextSlide.layers[0]?.id || null);
  };

  const handleDuplicateSlide = (slide: Slide) => {
    const copy = duplicateSlide(slide);
    commitProject({
      ...project,
      slides: [...project.slides, copy],
    });
    setEditTarget('slide');
    setActiveSlideId(copy.id);
    setSelectedLayerId(copy.layers[0]?.id || null);
  };

  const handleDeleteSlide = (slideId: string) => {
    if (project.slides.length <= 1) return;
    const remaining = project.slides.filter((s) => s.id !== slideId);
    commitProject({ ...project, slides: remaining });
    if (activeSlideId === slideId) {
      setActiveSlideId(remaining[0].id);
      if (editTarget === 'slide') {
        setSelectedLayerId(remaining[0].layers[0]?.id || null);
      }
    }
  };

  return (
    <div className="flex flex-1 min-h-[calc(100vh-64px)] lg:min-h-0 lg:h-full lg:overflow-hidden flex-col bg-slate-100">
      {/* Editor Sub-Toolbar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Projects</span>
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-slate-900">{project.name}</h1>
            <p className="text-[11px] text-slate-500">
              <span className="capitalize">{project.type} slider</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">
                {project.slides.length} {project.slides.length === 1 ? 'slide' : 'slides'}
              </span>
              {staticOverlay?.enabled && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-medium text-indigo-700">Static overlay</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Center Responsive Device Switcher */}
        <div
          role="group"
          aria-label="Preview breakpoint"
          className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {(
            [
              ['desktop', 'Desktop', <Monitor className="h-3.5 w-3.5" key="d" />],
              ['tablet', 'Tablet', <Tablet className="h-3.5 w-3.5" key="t" />],
              ['mobile', 'Mobile', <Smartphone className="h-3.5 w-3.5" key="m" />],
            ] as const
          ).map(([mode, label, icon]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setDevice(mode)}
              aria-label={`${label} view`}
              aria-pressed={device === mode}
              title={`${label} view`}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 sm:py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                device === mode
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {icon}
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Right Editor Actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            aria-label="Undo"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            aria-label="Redo"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-35"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            aria-pressed={showGrid}
            aria-label="Toggle canvas grid"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
              showGrid
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Grid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onExportSS3(project)}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export .ss3</span>
          </button>
          <button
            type="button"
            onClick={onOpenPreview}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5 fill-white" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Add Layer Strip */}
      <div className="shrink-0 flex items-center gap-2 overflow-x-auto border-b border-slate-200 bg-slate-50 px-4 py-2">
        <span className="text-xs font-semibold text-slate-500 whitespace-nowrap shrink-0 pr-1">
          {isEditingStaticOverlay ? 'Add Overlay Layer:' : 'Add Layer:'}
        </span>
        {LAYER_TOOLBOX.map((item) => (
          <button
            key={item.type}
            type="button"
            onClick={() => handleAddLayer(item.type)}
            className={`inline-flex items-center gap-1.5 rounded-md border bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors ${
              isEditingStaticOverlay
                ? 'border-indigo-200 hover:border-indigo-400 hover:text-indigo-700'
                : 'border-slate-200 hover:border-blue-300 hover:text-blue-700'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Main 3-Pane Studio Grid */}
      <div className="flex flex-1 flex-col lg:flex-row min-h-0 lg:overflow-hidden">
        {/* Left Sidebar: Pinned Static Overlay, Slides & Layer Tree */}
        <aside
          aria-label="Slides and layer hierarchy"
          className="flex w-full lg:w-64 lg:h-full lg:min-h-0 lg:overflow-hidden shrink-0 flex-col border-b lg:border-b-0 lg:border-r border-slate-200 bg-white"
        >
          {/* Slides List */}
          <div className="shrink-0 border-b border-slate-200 p-3">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-800">Slides</h2>
              <button
                type="button"
                onClick={handleAddSlide}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Slide</span>
              </button>
            </div>

            {/* Pinned Static Overlay Card */}
            <div className="mb-2.5 pb-2.5 border-b border-slate-100">
              {!staticOverlay ? (
                <div
                  data-testid="static-overlay-card"
                  className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-2"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <div
                      className="flex h-9 w-14 shrink-0 items-center justify-center rounded border border-slate-200 text-slate-500"
                      style={{
                        backgroundImage:
                          'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
                        backgroundSize: '8px 8px',
                        backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
                        backgroundColor: '#ffffff',
                      }}
                    >
                      <Layers className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-800">
                        Static Overlay
                      </div>
                      <div className="text-[11px] text-slate-500">Pinned above slides</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleEnableStaticOverlay}
                    className="rounded-md bg-indigo-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
                  >
                    Add
                  </button>
                </div>
              ) : (
                <div
                  data-testid="static-overlay-card"
                  className={`flex items-center justify-between gap-1.5 rounded-lg border p-2 transition-colors ${
                    isEditingStaticOverlay
                      ? 'border-indigo-500 bg-indigo-50/70'
                      : 'border-slate-200 bg-white hover:border-indigo-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={handleSelectStaticOverlay}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <div
                      className="flex h-9 w-14 shrink-0 items-center justify-center rounded border border-indigo-200 text-indigo-600"
                      style={{
                        backgroundImage:
                          'linear-gradient(45deg, #e0e7ff 25%, transparent 25%), linear-gradient(-45deg, #e0e7ff 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e0e7ff 75%), linear-gradient(-45deg, transparent 75%, #e0e7ff 75%)',
                        backgroundSize: '8px 8px',
                        backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
                        backgroundColor: '#ffffff',
                      }}
                    >
                      <Layers className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-900">
                        {staticOverlay.title || 'Static Overlay'}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {staticOverlay.layers.length}{' '}
                        {staticOverlay.layers.length === 1 ? 'layer' : 'layers'} ·{' '}
                        <span className={staticOverlay.enabled ? 'text-indigo-700 font-medium' : ''}>
                          {staticOverlay.enabled ? 'Active' : 'Off'}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleToggleOverlayPreviewInEditor}
                      aria-pressed={staticOverlay.showInEditor}
                      aria-label={
                        staticOverlay.showInEditor
                          ? 'Hide static overlay preview on regular slides'
                          : 'Show static overlay preview on regular slides'
                      }
                      title={
                        staticOverlay.showInEditor
                          ? 'Visible on regular slides'
                          : 'Hidden while editing slides'
                      }
                      className={`inline-flex h-8 w-8 lg:h-7 lg:w-7 items-center justify-center rounded transition-colors ${
                        staticOverlay.showInEditor
                          ? 'text-indigo-600 hover:bg-indigo-100'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                      }`}
                    >
                      {staticOverlay.showInEditor ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateStaticOverlay(undefined);
                      }}
                      aria-label="Remove static overlay"
                      className="inline-flex h-8 w-8 lg:h-7 lg:w-7 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Numbered Regular Slides */}
            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto lg:max-h-48 pb-1 lg:pb-0">
              {project.slides.map((slide, idx) => {
                const isActive = !isEditingStaticOverlay && slide.id === activeSlide.id;
                const isBackdropRef = isEditingStaticOverlay && slide.id === activeSlide.id;
                return (
                  <div
                    key={slide.id}
                    className={`group flex shrink-0 lg:shrink items-center justify-between gap-2 rounded-lg border p-2 transition-colors ${
                      isActive
                        ? 'border-blue-500 bg-blue-50/60'
                        : isBackdropRef
                        ? 'border-slate-300 bg-slate-50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setEditTarget('slide');
                        setActiveSlideId(slide.id);
                        setSelectedLayerId(pickInitialLayerId(slide.layers));
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <div className="h-9 w-14 shrink-0 overflow-hidden rounded bg-slate-900">
                        {slide.background.type === 'image' && slide.background.imageUrl ? (
                          <img
                            src={slide.background.imageUrl}
                            alt={slide.title}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div
                            className="h-full w-full"
                            style={{
                              background: slide.background.gradient || slide.background.color,
                            }}
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-900">
                          {idx + 1}. {slide.title}
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {slide.layers.length} layers
                          {isBackdropRef ? ' · Backdrop' : ''}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDuplicateSlide(slide)}
                        aria-label={`Duplicate slide ${slide.title}`}
                        className="inline-flex h-8 w-8 lg:h-7 lg:w-7 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {project.slides.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSlide(slide.id)}
                          aria-label={`Delete slide ${slide.title}`}
                          className="inline-flex h-8 w-8 lg:h-7 lg:w-7 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Layer Tree */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-800">
                {isEditingStaticOverlay ? 'Static Overlay Layers' : 'Layers'}
              </h2>
              <span className="text-[11px] tabular-nums text-slate-500">
                {activeLayers.length} total
              </span>
            </div>

            {activeLayers.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 p-3 text-center text-xs text-slate-500">
                {isEditingStaticOverlay
                  ? 'Add persistent brand marks, headings, or CTA buttons that stay pinned over every slide.'
                  : 'Use the Add Layer toolbar above to place headings, buttons, counters, or media.'}
              </p>
            ) : (
              <div className="space-y-1">
                {activeLayers
                  .slice()
                  .sort((a, b) => b.zIndex - a.zIndex)
                  .map((layer) => {
                    const isSelected = layer.id === selectedLayerId;
                    return (
                      <div
                        key={layer.id}
                        className={`flex items-center justify-between gap-1 rounded-md px-2 py-1.5 text-xs ${
                          isSelected
                            ? isEditingStaticOverlay
                              ? 'bg-indigo-50 text-indigo-900 font-medium'
                              : 'bg-blue-50 text-blue-900 font-medium'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLayerId(layer.id);
                            setInspectorTab('layer');
                          }}
                          className="min-w-0 flex-1 truncate text-left"
                        >
                          {layer.name}
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              updateLayer({ ...layer, visible: !layer.visible })
                            }
                            aria-label={`${layer.visible ? 'Hide' : 'Show'} ${layer.name}`}
                            className="inline-flex h-8 w-8 lg:h-7 lg:w-7 items-center justify-center rounded text-slate-400 hover:text-slate-700"
                          >
                            {layer.visible ? (
                              <Eye className="h-3.5 w-3.5" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateLayer({ ...layer, locked: !layer.locked })
                            }
                            aria-label={`${layer.locked ? 'Unlock' : 'Lock'} ${layer.name}`}
                            className="inline-flex h-8 w-8 lg:h-7 lg:w-7 items-center justify-center rounded text-slate-400 hover:text-slate-700"
                          >
                            {layer.locked ? (
                              <Lock className="h-3.5 w-3.5 text-amber-600" />
                            ) : (
                              <Unlock className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </aside>

        {/* Center Canvas + Bottom Timeline */}
        <div className="flex flex-1 flex-col min-w-0 min-h-0 lg:overflow-hidden">
          <EditorCanvas
            project={project}
            slide={activeSlide}
            staticOverlay={staticOverlay}
            isEditingStaticOverlay={isEditingStaticOverlay}
            device={device}
            selectedLayerId={selectedLayerId}
            playKey={playKey}
            showGrid={showGrid}
            onSelectLayer={(id) => {
              setSelectedLayerId(id);
              if (id) setInspectorTab('layer');
            }}
            onUpdateLayer={updateLayer}
            onRecordHistorySnapshot={pushHistorySnapshot}
            onDeleteLayer={handleDeleteLayer}
          />

          <TimelinePanel
            layers={activeLayers}
            targetLabel={isEditingStaticOverlay ? 'Static Overlay' : activeSlide.title}
            isStaticOverlay={isEditingStaticOverlay}
            selectedLayerId={selectedLayerId}
            collapsed={timelineCollapsed}
            onToggleCollapse={() => setTimelineCollapsed((c) => !c)}
            onReplayAnimations={() => setPlayKey((k) => k + 1)}
            onResetAnimations={() => setPlayKey(0)}
            onSelectLayer={(id) => {
              setSelectedLayerId(id);
              setInspectorTab('layer');
            }}
            onUpdateLayer={updateLayer}
          />
        </div>

        {/* Right Inspector Panel */}
        <InspectorPanel
          project={project}
          slide={activeSlide}
          staticOverlay={staticOverlay}
          isEditingStaticOverlay={isEditingStaticOverlay}
          selectedLayer={selectedLayer}
          device={device}
          activeTab={inspectorTab}
          onChangeTab={setInspectorTab}
          onUpdateLayer={updateLayer}
          onDuplicateLayer={handleDuplicateLayer}
          onDeleteLayer={handleDeleteLayer}
          onAutoFitDevice={handleAutoFitDevice}
          onUpdateSlide={updateSlide}
          onUpdateStaticOverlay={updateStaticOverlay}
          onUpdateProject={commitProject}
        />
      </div>
    </div>
  );
}
