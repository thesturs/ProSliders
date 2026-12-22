import React, { useEffect, useState } from 'react';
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
import { exportProjectToSS3Bytes } from './utils/ss3Parser';
import { TopBar, type ActiveRoute } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { TemplateLibraryView } from './components/TemplateLibraryView';
import { EditorWorkspace } from './components/EditorWorkspace';
import { LivePreviewModal } from './components/LivePreviewModal';
import { ImportSS3Modal } from './components/ImportSS3Modal';
import { WordPressPluginView } from './components/WordPressPluginView';
import { HelpDocsModal } from './components/HelpDocsModal';

const STORAGE_KEY = 'prosliders_projects_v1';
const LEGACY_STORAGE_KEY = 'slidestudio_pro_projects_v1';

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

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Storage quota full; keep active memory state intact
    }
  }, [projects]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3400);
  };

  const activeProject =
    projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  const handleOpenEditor = (projectId: string) => {
    setActiveProjectId(projectId);
    setRoute('editor');
  };

  const handleCreateBlank = () => {
    const fresh = createBlankProject(`Custom Slider ${projects.length + 1}`);
    setProjects((prev) => [fresh, ...prev]);
    setActiveProjectId(fresh.id);
    setRoute('editor');
    showToast(`Created "${fresh.name}".`);
  };

  const handleUseTemplate = (template: SliderTemplate) => {
    const imported: SliderProject = {
      ...structuredClone(template.project),
      id: createId('slider'),
      slug: slugify(`${template.project.slug}-${projects.length + 1}`),
      updatedAt: new Date().toISOString(),
      sourceFormat: 'template',
    };
    setProjects((prev) => [imported, ...prev]);
    setActiveProjectId(imported.id);
    setRoute('editor');
    showToast(`Imported template "${template.name}".`);
  };

  const handlePreviewTemplate = (template: SliderTemplate) => {
    setPreviewProject({
      ...structuredClone(template.project),
      id: `preview_${template.id}`,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleConfirmSS3Import = (imported: SliderProject) => {
    setProjects((prev) => [imported, ...prev]);
    setActiveProjectId(imported.id);
    setImportModalOpen(false);
    setRoute('editor');
    showToast(`Imported "${imported.name}" (${imported.slides.length} slides).`);
  };

  const handleDuplicateProject = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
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
  };

  const handleDeleteProject = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== projectId);
      if (activeProjectId === projectId) {
        setActiveProjectId(next[0]?.id || '');
      }
      return next;
    });
    if (target) {
      showToast(`Deleted "${target.name}".`);
    }
  };

  const handleUpdateActiveProject = (updated: SliderProject) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleExportSS3 = async (project: SliderProject) => {
    try {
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
  };

  return (
    <div
      className={`flex min-h-screen flex-col bg-slate-50 text-slate-900 ${
        route === 'editor' ? 'lg:h-screen lg:overflow-hidden' : ''
      }`}
    >
      <TopBar
        activeRoute={route}
        onNavigate={(next) => {
          if (next === 'editor' && !activeProject && projects.length === 0) {
            handleCreateBlank();
            return;
          }
          setRoute(next);
        }}
        onPrimaryExport={() => setRoute('wp-plugin')}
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
            onOpenImportSS3={() => setImportModalOpen(true)}
            onOpenTemplates={() => setRoute('templates')}
            onPreviewProject={(proj) => setPreviewProject(proj)}
            onDuplicateProject={handleDuplicateProject}
            onDeleteProject={handleDeleteProject}
            onExportSS3={handleExportSS3}
          />
        )}

        {route === 'templates' && (
          <TemplateLibraryView
            onUseTemplate={handleUseTemplate}
            onPreviewTemplate={handlePreviewTemplate}
          />
        )}

        {route === 'editor' && activeProject && (
          <EditorWorkspace
            project={activeProject}
            onChangeProject={handleUpdateActiveProject}
            onBackToDashboard={() => setRoute('projects')}
            onOpenPreview={() => setPreviewProject(activeProject)}
            onExportSS3={handleExportSS3}
          />
        )}

        {route === 'wp-plugin' && (
          <WordPressPluginView
            projects={projects}
            onExportSS3={handleExportSS3}
            onNotify={showToast}
          />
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
                onClick={() => setImportModalOpen(true)}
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
                <span>Documentation & Help</span>
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* Modals */}
      <LivePreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />

      <ImportSS3Modal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onConfirmImport={handleConfirmSS3Import}
      />

      <HelpDocsModal
        open={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
      />

      {/* Non-intrusive Action Toast */}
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
