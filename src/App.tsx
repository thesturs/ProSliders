import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import {
  APP_VERSION,
  WP_PLUGIN_VERSION,
  WP_TESTED_UP_TO,
  type SliderProject,
  type SliderTemplate,
} from './types/slider';
import { createInitialProjects } from './data/templates';
import { createBlankProject, createId, slugify } from './utils/sliderReducer';
import { TopBar, type ActiveRoute } from './components/TopBar';
import { DashboardView } from './components/DashboardView';

// Code-split secondary workspaces and modals so the initial Studio bundle stays fast and lean
const TemplateLibraryView = lazy(() =>
  import('./components/TemplateLibraryView').then((m) => ({ default: m.TemplateLibraryView }))
);
const EditorWorkspace = lazy(() =>
  import('./components/EditorWorkspace').then((m) => ({ default: m.EditorWorkspace }))
);
const WordPressPluginView = lazy(() =>
  import('./components/WordPressPluginView').then((m) => ({ default: m.WordPressPluginView }))
);
const LivePreviewModal = lazy(() =>
  import('./components/LivePreviewModal').then((m) => ({ default: m.LivePreviewModal }))
);
const ImportSS3Modal = lazy(() =>
  import('./components/ImportSS3Modal').then((m) => ({ default: m.ImportSS3Modal }))
);
const HelpDocsModal = lazy(() =>
  import('./components/HelpDocsModal').then((m) => ({ default: m.HelpDocsModal }))
);

const STORAGE_KEY = 'prosliders_projects_v1';
const LEGACY_STORAGE_KEY = 'slidestudio_pro_projects_v1';
const SAVE_DEBOUNCE_MS = 350;

function loadSavedProjects(): SliderProject[] {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createInitialProjects();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as SliderProject[];
    }
  } catch {
    // Fall back to deterministic seed projects if localStorage is unavailable
  }
  return createInitialProjects();
}

function WorkspaceSkeleton({ isEditor = false }: { isEditor?: boolean }) {
  if (isEditor) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading visual editor"
        className="flex flex-1 min-h-0 flex-col bg-slate-100"
      >
        <div className="h-12 border-b border-slate-200 bg-white px-4 flex items-center justify-between">
          <div className="h-5 w-44 rounded bg-slate-200/80" />
          <div className="h-7 w-48 rounded-lg bg-slate-200/80" />
          <div className="h-8 w-36 rounded-lg bg-slate-200/80" />
        </div>
        <div className="flex flex-1 min-h-0">
          <div className="hidden lg:block w-60 border-r border-slate-200 bg-white p-4 space-y-3">
            <div className="h-14 rounded-lg bg-slate-100" />
            <div className="h-14 rounded-lg bg-slate-100" />
            <div className="h-14 rounded-lg bg-slate-100" />
          </div>
          <div className="flex-1 p-6 flex items-center justify-center">
            <div className="h-[420px] w-full max-w-[960px] rounded-xl bg-slate-200/70" />
          </div>
          <div className="hidden lg:block w-80 border-l border-slate-200 bg-white p-4 space-y-4">
            <div className="h-8 rounded-lg bg-slate-100" />
            <div className="h-24 rounded-lg bg-slate-100" />
            <div className="h-32 rounded-lg bg-slate-100" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <main
      aria-busy="true"
      aria-label="Loading view"
      className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:py-10"
    >
      <div className="border-b border-slate-200 pb-8 space-y-3">
        <div className="h-8 w-64 rounded-lg bg-slate-200/80" />
        <div className="h-4 w-full max-w-xl rounded bg-slate-200/70" />
      </div>
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <div className="aspect-[16/9] bg-slate-200/70" />
            <div className="p-5 space-y-3">
              <div className="h-5 w-44 rounded bg-slate-200/80" />
              <div className="h-4 w-full rounded bg-slate-100" />
              <div className="h-9 w-full rounded-lg bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function App() {
  const [projects, setProjects] = useState<SliderProject[]>(loadSavedProjects);
  const [route, setRoute] = useState<ActiveRoute>('projects');
  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => loadSavedProjects()[0]?.id || ''
  );
  const [previewProject, setPreviewProject] = useState<SliderProject | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const projectsRef = useRef(projects);
  const toastTimerRef = useRef<number | null>(null);
  projectsRef.current = projects;

  // Debounced localStorage persistence avoids main-thread JSON serialization jank during pointer drags
  useEffect(() => {
    const saveNow = () => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projectsRef.current));
      } catch {
        // Storage quota full; keep active memory state intact
      }
    };

    const timer = window.setTimeout(saveNow, SAVE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [projects]);

  // Flush pending project changes synchronously if the user closes or reloads the tab
  useEffect(() => {
    const flushPending = () => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projectsRef.current));
      } catch {
        // Ignore storage errors on unload
      }
    };
    window.addEventListener('pagehide', flushPending);
    window.addEventListener('beforeunload', flushPending);
    return () => {
      window.removeEventListener('pagehide', flushPending);
      window.removeEventListener('beforeunload', flushPending);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3400);
  }, []);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  const handleOpenEditor = useCallback((projectId: string) => {
    setActiveProjectId(projectId);
    setRoute('editor');
  }, []);

  const handleCreateBlank = useCallback(() => {
    const fresh = createBlankProject(`Custom Slider ${projectsRef.current.length + 1}`);
    setProjects((prev) => [fresh, ...prev]);
    setActiveProjectId(fresh.id);
    setRoute('editor');
    showToast(`Created "${fresh.name}".`);
  }, [showToast]);

  const handleUseTemplate = useCallback(
    (template: SliderTemplate) => {
      const imported: SliderProject = {
        ...structuredClone(template.project),
        id: createId('slider'),
        slug: slugify(`${template.project.slug}-${projectsRef.current.length + 1}`),
        updatedAt: new Date().toISOString(),
        sourceFormat: 'template',
      };
      setProjects((prev) => [imported, ...prev]);
      setActiveProjectId(imported.id);
      setRoute('editor');
      showToast(`Imported template "${template.name}".`);
    },
    [showToast]
  );

  const handlePreviewTemplate = useCallback((template: SliderTemplate) => {
    setPreviewProject({
      ...structuredClone(template.project),
      id: `preview_${template.id}`,
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const handleConfirmSS3Import = useCallback(
    (imported: SliderProject) => {
      setProjects((prev) => [imported, ...prev]);
      setActiveProjectId(imported.id);
      setImportModalOpen(false);
      setRoute('editor');
      showToast(`Imported "${imported.name}" (${imported.slides.length} slides).`);
    },
    [showToast]
  );

  const handleDuplicateProject = useCallback(
    (projectId: string) => {
      const target = projectsRef.current.find((p) => p.id === projectId);
      if (!target) return;
      const copy: SliderProject = {
        ...structuredClone(target),
        id: createId('slider'),
        name: `${target.name} (Copy)`,
        slug: slugify(`${target.slug}-copy`),
        updatedAt: new Date().toISOString(),
      };
      setProjects((prev) => [copy, ...prev]);
      showToast(`Duplicated "${target.name}".`);
    },
    [showToast]
  );

  const handleDeleteProject = useCallback(
    (projectId: string) => {
      const target = projectsRef.current.find((p) => p.id === projectId);
      setProjects((prev) => {
        const next = prev.filter((p) => p.id !== projectId);
        setActiveProjectId((curr) => (curr === projectId ? next[0]?.id || '' : curr));
        return next;
      });
      if (target) {
        showToast(`Deleted "${target.name}".`);
      }
    },
    [showToast]
  );

  const handleUpdateActiveProject = useCallback((updated: SliderProject) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  }, []);

  // Load JSZip & SS3 packer dynamically on demand instead of bloating the initial Studio bundle
  const handleExportSS3 = useCallback(
    async (project: SliderProject) => {
      try {
        const { exportProjectToSS3Bytes } = await import('./utils/ss3Parser');
        const bytes = await exportProjectToSS3Bytes(project);
        const copy = new Uint8Array(bytes.byteLength);
        copy.set(bytes);
        const blob = new Blob([copy.buffer], { type: 'application/zip' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.slug || 'slider'}.ss3`;
        a.click();
        URL.revokeObjectURL(url);
        showToast(`Exported "${project.slug}.ss3" archive.`);
      } catch {
        showToast('Failed to export .ss3 archive. Please try again.');
      }
    },
    [showToast]
  );

  const handleNavigate = useCallback(
    (next: ActiveRoute) => {
      if (next === 'editor' && projectsRef.current.length === 0) {
        handleCreateBlank();
        return;
      }
      setRoute(next);
    },
    [handleCreateBlank]
  );

  const handlePrimaryExport = useCallback(() => setRoute('wp-plugin'), []);
  const handleOpenImport = useCallback(() => setImportModalOpen(true), []);
  const handleOpenTemplates = useCallback(() => setRoute('templates'), []);
  const handleBackToDashboard = useCallback(() => setRoute('projects'), []);
  const handleClosePreview = useCallback(() => setPreviewProject(null), []);
  const handleCloseImport = useCallback(() => setImportModalOpen(false), []);
  const handleCloseHelp = useCallback(() => setHelpModalOpen(false), []);

  return (
    <div
      className={`flex min-h-screen flex-col bg-slate-50 text-slate-900 ${
        route === 'editor' ? 'lg:h-screen lg:overflow-hidden' : ''
      }`}
    >
      <TopBar
        activeRoute={route}
        onNavigate={handleNavigate}
        onPrimaryExport={handlePrimaryExport}
      />

      <div
        className={
          route === 'editor'
            ? 'flex flex-1 min-h-0 flex-col lg:overflow-hidden'
            : 'flex-1'
        }
      >
        {route === 'projects' && (
          <DashboardView
            projects={projects}
            onOpenEditor={handleOpenEditor}
            onCreateBlank={handleCreateBlank}
            onOpenImportSS3={handleOpenImport}
            onOpenTemplates={handleOpenTemplates}
            onPreviewProject={setPreviewProject}
            onDuplicateProject={handleDuplicateProject}
            onDeleteProject={handleDeleteProject}
            onExportSS3={handleExportSS3}
          />
        )}

        {route === 'templates' && (
          <Suspense fallback={<WorkspaceSkeleton />}>
            <TemplateLibraryView
              onUseTemplate={handleUseTemplate}
              onPreviewTemplate={handlePreviewTemplate}
            />
          </Suspense>
        )}

        {route === 'editor' && activeProject && (
          <Suspense fallback={<WorkspaceSkeleton isEditor />}>
            <EditorWorkspace
              project={activeProject}
              onChangeProject={handleUpdateActiveProject}
              onBackToDashboard={handleBackToDashboard}
              onOpenPreview={() => setPreviewProject(activeProject)}
              onExportSS3={handleExportSS3}
            />
          </Suspense>
        )}

        {route === 'wp-plugin' && (
          <Suspense fallback={<WorkspaceSkeleton />}>
            <WordPressPluginView
              projects={projects}
              onExportSS3={handleExportSS3}
              onNotify={showToast}
            />
          </Suspense>
        )}
      </div>

      {/* Clean Quiet Footer with Version & Documentation Link */}
      {route !== 'editor' && (
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
            <div>
              ProSliders · App v{APP_VERSION} · WordPress Plugin v{WP_PLUGIN_VERSION} (WordPress{' '}
              {WP_TESTED_UP_TO}+)
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleOpenImport}
                className="font-medium text-slate-600 hover:text-slate-900"
              >
                Import .ss3
              </button>
              <button
                type="button"
                onClick={() => setHelpModalOpen(true)}
                className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Documentation &amp; Help</span>
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* Lazy-Loaded Modals (Zero Initial Bundle Cost) */}
      {previewProject && (
        <Suspense fallback={null}>
          <LivePreviewModal project={previewProject} onClose={handleClosePreview} />
        </Suspense>
      )}

      {importModalOpen && (
        <Suspense fallback={null}>
          <ImportSS3Modal
            open={importModalOpen}
            onClose={handleCloseImport}
            onConfirmImport={handleConfirmSS3Import}
          />
        </Suspense>
      )}

      {helpModalOpen && (
        <Suspense fallback={null}>
          <HelpDocsModal open={helpModalOpen} onClose={handleCloseHelp} />
        </Suspense>
      )}

      {/* Non-intrusive Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
