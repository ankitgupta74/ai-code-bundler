import { Download, Loader2, CheckCircle2, RefreshCw } from "lucide-react";
import { FileNode } from "../types";

type AppHeaderProps = {
  treeData: FileNode | null;
  isScanning: boolean;
  isExporting: boolean;
  exportSuccess: boolean;
  includeFullTree: boolean;
  setIncludeFullTree: (v: boolean | ((prev: boolean) => boolean)) => void;
  checkedPathsSize: number;
  onSelectFolder: () => void;
  onRefresh: () => void;
  onExportBundle: () => void;
};

export function AppHeader({
  treeData,
  isScanning,
  isExporting,
  exportSuccess,
  includeFullTree,
  setIncludeFullTree,
  checkedPathsSize,
  onSelectFolder,
  onRefresh,
  onExportBundle,
}: AppHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between shrink-0 bg-neutral-900/40 p-4 md:p-5 lg:p-6 rounded-xl border border-neutral-800/60 shadow-sm gap-4 transition-all duration-300">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-xl md:text-2xl lg:text-3xl font-light tracking-tight text-white transition-all">
          Codebase Bundler
        </h1>
        <p
          className={`text-[10px] md:text-xs text-neutral-500 font-mono tracking-wide truncate max-w-65 md:max-w-md lg:max-w-xl transition-all
            ${treeData ? "px-2.5 py-1 rounded-md bg-neutral-800/60 border border-neutral-700/50 text-neutral-400 inline-block mt-1" : ""}`}
        >
          {treeData
            ? treeData.path
            : "Select a directory to prepare context for AI"}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 lg:gap-4">
        {treeData && (
          <button
            onClick={() => setIncludeFullTree((v) => !v)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200 select-none
              ${includeFullTree ? "bg-neutral-700/60 border-neutral-600 text-neutral-200" : "bg-transparent border-neutral-800 text-neutral-500 hover:border-neutral-700 hover:text-neutral-400"}`}
          >
            <span
              className={`w-2 h-2 rounded-full transition-colors duration-200 ${includeFullTree ? "bg-white" : "bg-neutral-600"}`}
            />
            Full map
          </button>
        )}

        {treeData && (
          <button
            onClick={onRefresh}
            disabled={isScanning || isExporting}
            title="Refresh folder"
            className="p-2 lg:p-2.5 bg-transparent border border-neutral-700/70 rounded-lg hover:bg-neutral-800 hover:border-neutral-600 hover:text-white active:scale-95 transition-all duration-150 text-neutral-400 disabled:opacity-40 flex items-center justify-center"
          >
            <RefreshCw
              size={16}
              className={isScanning ? "animate-spin text-white" : ""}
            />
          </button>
        )}

        <button
          onClick={onSelectFolder}
          disabled={isScanning || isExporting}
          className="px-4 py-2 lg:px-5 lg:py-2.5 bg-transparent border border-neutral-700 rounded-lg shadow-sm hover:bg-neutral-800 hover:text-white transition-all duration-200 text-xs lg:text-sm font-medium text-neutral-300 disabled:opacity-50"
        >
          {isScanning
            ? "Scanning..."
            : treeData
              ? "Change Folder"
              : "Select Folder"}
        </button>

        {treeData && (
          <button
            onClick={onExportBundle}
            disabled={isExporting || checkedPathsSize === 0}
            className={`flex items-center gap-2 px-4 py-2 lg:px-6 lg:py-2.5 rounded-lg transition-all duration-200 text-xs lg:text-sm font-medium disabled:opacity-40 active:scale-[0.97]
              ${exportSuccess ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/50" : "bg-white text-black hover:bg-neutral-100 active:bg-neutral-200 border border-white"}`}
          >
            {isExporting ? (
              <>
                <Loader2 size={16} className="animate-spin" />{" "}
                <span className="hidden sm:inline">Bundling...</span>
              </>
            ) : exportSuccess ? (
              <>
                <CheckCircle2 size={16} />{" "}
                <span className="hidden sm:inline">Success!</span>
              </>
            ) : (
              <>
                <Download size={16} />{" "}
                <span className="hidden sm:inline">Generate .txt</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
