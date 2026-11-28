import { useMemo, useState } from 'react';
import {
  Download,
  FileCode2,
  FolderOpen,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { MICROCONTROLLERS } from '../data/mcus';
import { CloudProject, LanguageCode } from '../types/iot';
import { buildProjectCsvBom } from '../utils/projectHelpers';
import { CodeBlock } from './CodeBlock';

interface CloudStorageViewProps {
  language?: LanguageCode;
  projects: CloudProject[];
  loading: boolean;
  loadError?: string | null;
  onRetryLoad?: () => void;
  onOpenInWorkbench: (project: CloudProject) => void;
  onCreateNewProject: (name: string, mcuId: string) => Promise<CloudProject>;
  onDeleteProject: (id: string) => Promise<void>;
  onImportProject: (project: Partial<CloudProject>) => Promise<CloudProject>;
}

export function CloudStorageView({
  language = 'en',
  projects,
  loading,
  loadError,
  onRetryLoad,
  onOpenInWorkbench,
  onCreateNewProject,
  onDeleteProject,
  onImportProject,
}: CloudStorageViewProps) {
  const [selectedId, setSelectedId] = useState<string>(projects[0]?.id ?? '');
  const [activeFileTab, setActiveFileTab] = useState<'firmware' | 'schematic' | 'bom' | 'notes'>('firmware');
  const [newName, setNewName] = useState('');
  const [newMcuId, setNewMcuId] = useState(MICROCONTROLLERS[0].id);
  const [creating, setCreating] = useState(false);
  const [cloudActionError, setCloudActionError] = useState<string | null>(null);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedId) ?? projects[0] ?? null,
    [projects, selectedId]
  );

  function triggerDownload(filename: string, content: string, mime = 'text/plain') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    setCloudActionError(null);
    try {
      const created = await onCreateNewProject(newName.trim(), newMcuId);
      setSelectedId(created.id);
      setNewName('');
    } catch (err) {
      setCloudActionError(err instanceof Error ? err.message : 'Unable to create project.');
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    setCloudActionError(null);
    try {
      await onDeleteProject(id);
    } catch (err) {
      setCloudActionError(err instanceof Error ? err.message : 'Unable to delete project.');
    }
  }

  function handleFileImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCloudActionError(null);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<CloudProject>;
        if (!parsed || typeof parsed.name !== 'string' || !parsed.name.trim() || typeof parsed.mcuId !== 'string' || !parsed.mcuId.trim()) {
          setCloudActionError('Invalid bundle: JSON must include valid "name" and "mcuId" fields.');
          return;
        }
        const imported = await onImportProject(parsed);
        setSelectedId(imported.id);
      } catch (err) {
        setCloudActionError(
          err instanceof Error
            ? `Import failed: ${err.message}`
            : 'Invalid JSON project bundle file.'
        );
      }
    };
    reader.onerror = () => {
      setCloudActionError('Failed to read the selected project file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  const inspectorCode = selectedProject
    ? activeFileTab === 'firmware'
      ? selectedProject.code
      : activeFileTab === 'schematic'
      ? JSON.stringify(
          {
            mcuId: selectedProject.mcuId,
            placedComponents: selectedProject.placedComponents,
            wires: selectedProject.wires,
          },
          null,
          2
        )
      : activeFileTab === 'bom'
      ? buildProjectCsvBom(selectedProject)
      : selectedProject.notes || '# No engineering notes recorded.'
    : '';

  const inspectorLanguage =
    activeFileTab === 'schematic'
      ? 'json'
      : activeFileTab === 'bom'
      ? 'csv'
      : activeFileTab === 'notes'
      ? 'markdown'
      : 'cpp';

  const inspectorFilename =
    activeFileTab === 'firmware'
      ? 'firmware_main.cpp'
      : activeFileTab === 'schematic'
      ? 'schematic.json'
      : activeFileTab === 'bom'
      ? 'bom.csv'
      : 'README.md';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6 animate-cf-enter">
      {/* Header & Quick Create / Import */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            {language === 'vi' ? 'Dự án đã lưu' : 'Saved projects'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
            {language === 'vi'
              ? 'Sơ đồ mạch, firmware và danh sách linh kiện của bạn được lưu ở đây. Mở lại bất kỳ phiên bản nào trên bàn thí nghiệm, hoặc xuất ra file để chia sẻ.'
              : 'Your circuits, firmware and parts lists are kept here. Reopen any version on the workbench, or export it to share.'}
          </p>
        </div>

        <form onSubmit={handleCreateSubmit} className="flex flex-wrap items-center gap-2">
          <label htmlFor="new-cloud-name" className="sr-only">
            New Cloud Project Name
          </label>
          <input
            id="new-cloud-name"
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New project name..."
            className="px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-[#0a0e26] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
          />
          <label htmlFor="new-cloud-mcu" className="sr-only">
            Target Microcontroller
          </label>
          <select
            id="new-cloud-mcu"
            value={newMcuId}
            onChange={(e) => setNewMcuId(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0a0e26] text-slate-900 dark:text-slate-100"
          >
            {MICROCONTROLLERS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.shortName}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0e1431] dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 rounded-lg whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{creating ? 'Creating...' : 'Create Project'}</span>
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#19214a] border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-[#232d60] rounded-lg cursor-pointer whitespace-nowrap">
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Import JSON</span>
            <input type="file" accept=".json,application/json" onChange={handleFileImport} className="sr-only" />
          </label>
        </form>
      </section>

      {(loadError || cloudActionError) && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800 dark:text-rose-200"
        >
          <span>{cloudActionError ?? loadError}</span>
          <div className="flex items-center gap-2">
            {loadError && onRetryLoad && (
              <button
                type="button"
                onClick={onRetryLoad}
                className="px-3 py-1 rounded bg-rose-700 text-white font-medium hover:bg-rose-800"
              >
                Retry Sync
              </button>
            )}
            {cloudActionError && (
              <button
                type="button"
                onClick={() => setCloudActionError(null)}
                className="px-2.5 py-1 rounded border border-rose-300 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/50"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

      {/* Cloud Projects Split View */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] p-12 text-center text-sm text-slate-500 dark:text-slate-400">
          Loading cloud project archives...
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] p-12 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">No cloud projects saved yet</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Create a project above or save your active schematic from the Workbench.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {projects.map((proj) => {
              const mcu = MICROCONTROLLERS.find((m) => m.id === proj.mcuId);
              const selected = selectedProject?.id === proj.id;
              return (
                <div
                  key={proj.id}
                  className={`p-4 flex items-start justify-between gap-3 transition-colors ${
                    selected
                      ? 'bg-cyan-50/80 dark:bg-[#1b2350]'
                      : 'hover:bg-slate-50 dark:hover:bg-[#182050]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(proj.id)}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-cyan-700 dark:text-cyan-400">
                        {proj.version}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{mcu?.shortName ?? proj.mcuId}</span>
                    </div>
                    <div className="mt-1 text-sm font-display font-semibold text-slate-900 dark:text-white truncate">
                      {proj.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
                      {proj.placedComponents.length} modules · {proj.wires.length} wires
                    </div>
                  </button>

                  <button
                    type="button"
                    aria-label={`Delete ${proj.name}`}
                    onClick={() => handleDelete(proj.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </aside>

          {selectedProject && (
            <main className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    ID: {selectedProject.id} · Updated{' '}
                    {new Date(selectedProject.updatedAt).toLocaleDateString()}
                  </div>
                  <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                    {selectedProject.name}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {selectedProject.description || 'Hardware prototype bundle stored in CircuitForge Cloud.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenInWorkbench(selectedProject)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-cyan-700 hover:bg-cyan-800 dark:bg-cyan-600 dark:hover:bg-cyan-500 rounded-lg whitespace-nowrap"
                  >
                    <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open in Workbench</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        `${selectedProject.name.toLowerCase().replace(/\s+/g, '-')}.circuitforge.json`,
                        JSON.stringify(selectedProject, null, 2),
                        'application/json'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#19214a] border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-[#232d60] rounded-lg whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export Bundle</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#0a0e26] border border-slate-200 dark:border-slate-800 rounded-lg">
                  {[
                    { id: 'firmware', label: 'firmware_main' },
                    { id: 'schematic', label: 'schematic.json' },
                    { id: 'bom', label: 'bom.csv' },
                    { id: 'notes', label: 'README.md' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() =>
                        setActiveFileTab(tab.id as 'firmware' | 'schematic' | 'bom' | 'notes')
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-md transition-colors ${
                        activeFileTab === tab.id
                          ? 'bg-white dark:bg-cyan-600 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <FileCode2 className="w-3 h-3" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {activeFileTab === 'bom' && (
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        `${selectedProject.name.toLowerCase().replace(/\s+/g, '-')}-bom.csv`,
                        buildProjectCsvBom(selectedProject),
                        'text/csv'
                      )
                    }
                    className="text-xs font-mono font-medium text-cyan-700 dark:text-cyan-400 hover:underline"
                  >
                    Download bom.csv
                  </button>
                )}
              </div>

              <CodeBlock
                code={inspectorCode}
                language={inspectorLanguage}
                filename={inspectorFilename}
                maxHeightClass="max-h-[380px]"
              />
            </main>
          )}
        </div>
      )}
    </div>
  );
}
