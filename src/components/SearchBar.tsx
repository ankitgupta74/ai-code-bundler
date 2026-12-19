import { Search, X } from "lucide-react";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onClear: () => void;
  includeDisabled: boolean;
  onToggleDisabled: () => void;
};

export function SearchBar({
  value,
  onChange,
  onClear,
  includeDisabled,
  onToggleDisabled,
}: Props) {
  return (
    <div className="relative flex items-center">
      <Search
        size={15}
        className="absolute left-3.5 text-neutral-500 pointer-events-none"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClear();
        }}
        placeholder="Search files by name or path (e.g. useSelection, src/hooks)..."
        className="w-full bg-neutral-900/50 border border-neutral-800/80 focus:border-neutral-600 rounded-lg pl-9 pr-24 py-2 text-xs lg:text-sm text-neutral-200 placeholder:text-neutral-600 font-mono outline-none transition-colors"
      />
      <div className="absolute right-2 flex items-center gap-1.5">
        {value && (
          <button
            type="button"
            onClick={onClear}
            title="Clear search"
            className="p-1 rounded text-neutral-500 hover:text-neutral-200"
          >
            <X size={14} />
          </button>
        )}
        <button
          type="button"
          onClick={onToggleDisabled}
          title="Include ignored/disabled files in search"
          className={`px-2 py-1 rounded text-[11px] font-mono border transition-colors ${
            includeDisabled
              ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
              : "bg-neutral-800/60 border-neutral-700/60 text-neutral-400 hover:text-neutral-200"
          }`}
        >
          Ignored
        </button>
      </div>
    </div>
  );
}
