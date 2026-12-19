import { FolderOpen } from "lucide-react";

type EmptyStateProps = {
  onSelectFolder: () => void;
};

export function EmptyState({ onSelectFolder }: EmptyStateProps) {
  return (
    <div
      className="flex-1 flex flex-col items-center justify-center border border-neutral-800/40 border-dashed rounded-xl bg-neutral-900/10 gap-4 transition-all duration-300 cursor-pointer group"
      onClick={onSelectFolder}
    >
      <FolderOpen
        size={36}
        className="text-neutral-700 group-hover:text-neutral-500 transition-colors duration-200"
      />
      <div className="flex flex-col items-center gap-1">
        <p className="text-neutral-400 text-xs lg:text-sm font-medium">
          Drop a folder, or click to browse
        </p>
        <p className="text-neutral-600 text-[11px] font-mono">
          Select a directory to bundle for AI context
        </p>
      </div>
    </div>
  );
}
