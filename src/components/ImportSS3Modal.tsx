import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileArchive,
  Upload,
  X,
} from 'lucide-react';
import type { SS3ImportResult, SliderProject } from '../types/slider';
import { createSampleSS3ArchiveBytes, parseSS3Buffer } from '../utils/ss3Parser';

interface ImportSS3ModalProps {
  open: boolean;
  onClose: () => void;
  onConfirmImport: (project: SliderProject) => void;
}

export function ImportSS3Modal({
  open,
  onClose,
  onConfirmImport,
}: ImportSS3ModalProps) {
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SS3ImportResult | null>(null);

  const handleResetAndClose = useCallback(() => {
    setError(null);
    setResult(null);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleResetAndClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, handleResetAndClose]);

  if (!open) return null;

  const processBuffer = async (bytes: Uint8Array, filename: string) => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const parsed = await parseSS3Buffer(bytes, filename);
      setResult(parsed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to import file. Please verify it is a valid Smart Slider 3 (.ss3) archive or JSON file.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const buffer = await file.arrayBuffer();
    await processBuffer(new Uint8Array(buffer), file.name);
  };

  const handleLoadSample = async () => {
    const sampleBytes = await createSampleSS3ArchiveBytes();
    await processBuffer(sampleBytes, 'smart-slider-3-sample.ss3');
  };

  const handleDownloadSample = async () => {
    const sampleBytes = await createSampleSS3ArchiveBytes();
    const copy = new Uint8Array(sampleBytes.byteLength);
    copy.set(sampleBytes);
    const blob = new Blob([copy.buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smart-slider-3-sample.ss3';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ss3-import-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 sm:py-4">
          <div className="min-w-0">
            <h2 id="ss3-import-title" className="text-base font-bold text-slate-900">
              Import Smart Slider 3 (.ss3) Archive
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Parses .ss3 ZIP packages and exported slider JSON into editable layers and timelines.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close import modal"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-4 p-4 sm:p-5">
          {/* Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-7 text-center transition-colors ${
              dragOver
                ? 'border-blue-500 bg-blue-50/60'
                : 'border-slate-300 bg-slate-50/70'
            }`}
          >
            <FileArchive className="h-8 w-8 text-blue-600" />
            <p className="mt-2.5 text-sm font-semibold text-slate-900">
              Drop a Smart Slider 3 (.ss3) file here
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Supports native .ss3 ZIP archives with embedded media or .json slider exports.
            </p>
            <label className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
              <Upload className="h-3.5 w-3.5" />
              <span>{busy ? 'Parsing Archive...' : 'Choose .ss3 or .json File'}</span>
              <input
                type="file"
                accept=".ss3,.zip,.json"
                className="sr-only"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>
          </div>

          {/* Instant Sample Testing Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <span className="text-xs text-slate-600">
              Want to verify the .ss3 parser immediately?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
              >
                Import Sample .ss3
              </button>
              <button
                type="button"
                onClick={handleDownloadSample}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
              >
                <Download className="h-3 w-3" />
                <span>Download Sample</span>
              </button>
            </div>
          </div>

          {/* Actionable Error Feedback */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>
                <p className="font-semibold">Import validation failed</p>
                <p className="mt-0.5 leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {/* Successful Parse Report */}
          {result && (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900">{result.project.name}</p>
                  <p className="mt-0.5 text-xs text-slate-700 tabular-nums">
                    {result.stats.slidesImported} slides · {result.stats.layersImported} layers ·{' '}
                    {result.stats.mediaEmbedded} embedded media files
                    {result.stats.staticOverlayImported ? ' · Static overlay included' : ''}
                  </p>
                </div>
              </div>

              {result.warnings.length > 0 && (
                <ul className="list-disc pl-5 text-xs text-amber-800 space-y-1">
                  {result.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={handleResetAndClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!result}
            onClick={() => {
              if (!result) return;
              onConfirmImport(result.project);
              setResult(null);
              setError(null);
            }}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-45"
          >
            Open Imported Slider
          </button>
        </div>
      </div>
    </div>
  );
}
