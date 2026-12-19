import "./App.css";
import { useState } from "react";
import { Link2, Copy, CheckCircle2 } from "lucide-react";

import { TreeNode } from "./components/TreeNode";
import { AppHeader } from "./components/AppHeader";
import { EmptyState } from "./components/EmptyState";
import { SearchBar } from "./components/SearchBar";

import { useFolder } from "./hooks/useFolder";
import { useSelection } from "./hooks/useSelection";
import { useClipboard } from "./hooks/useClipboard";
import { useBundle } from "./hooks/useBundle";
import { useSearch } from "./hooks/useSearch";
import { useTreeNavigation } from "./hooks/useTreeNavigation";

function App() {
  const {
    treeData,
    checkedPaths,
    setCheckedPaths,
    isScanning,
    handleSelectFolder,
    handleRefresh,
  } = useFolder();
  const { handleToggleNode } = useSelection(setCheckedPaths);
  const clipboard = useClipboard(treeData, checkedPaths);
  const bundle = useBundle(treeData, checkedPaths);
  const search = useSearch(treeData);
  const nav = useTreeNavigation();

  const [copiedResultPath, setCopiedResultPath] = useState<string | null>(null);
  const [copiedContentPath, setCopiedContentPath] = useState<string | null>(
    null,
  );

  const onSelectFolder = () => {
    search.setSearchQuery("");
    bundle.reset();
    handleSelectFolder();
  };

  const onRefresh = () => {
    search.setSearchQuery("");
    bundle.reset();
    handleRefresh();
  };

  const handleJump = (node: any) => {
    nav.handleJumpToFile(treeData, node, () => search.setSearchQuery(""));
  };

  return (
    <div className="h-screen flex flex-col p-4 md:p-6 lg:p-8 xl:p-10 selection:bg-neutral-800 overflow-hidden bg-[#080808]">
      <div className="max-w-7xl w-full mx-auto flex flex-col h-full gap-4 md:gap-5 lg:gap-6 xl:gap-8">
        <AppHeader
          treeData={treeData}
          isScanning={isScanning}
          isExporting={bundle.isExporting}
          exportSuccess={bundle.exportSuccess}
          includeFullTree={bundle.includeFullTree}
          setIncludeFullTree={bundle.setIncludeFullTree}
          checkedPathsSize={checkedPaths.size}
          onSelectFolder={onSelectFolder}
          onRefresh={onRefresh}
          onExportBundle={bundle.handleExportBundle}
        />

        {treeData && (
          <div className="flex flex-col gap-2 shrink-0">
            <SearchBar
              value={search.searchQuery}
              onChange={search.setSearchQuery}
              onClear={() => search.setSearchQuery("")}
              includeDisabled={search.includeDisabled}
              onToggleDisabled={() => search.setIncludeDisabled((v) => !v)}
            />

            {search.searchQuery.trim() && (
              <div className="max-h-52 overflow-auto rounded-lg border border-neutral-800/80 bg-neutral-900/70 divide-y divide-neutral-800/60 custom-scrollbar">
                {search.searchMatches.length > 0 ? (
                  search.searchMatches.map(({ node, relativePath }: any) => (
                    <div
                      key={node.path}
                      onClick={() => handleJump(node)}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-xs hover:bg-white/[0.04] cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={checkedPaths.has(node.path)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            handleToggleNode(node, e.currentTarget.checked)
                          }
                          className="w-3.5 h-3.5 rounded-sm accent-neutral-300 cursor-pointer shrink-0"
                        />
                        <span className="font-mono text-neutral-200 truncate">
                          {node.name}
                        </span>
                        <span className="font-mono text-[11px] text-neutral-500 truncate">
                          {relativePath}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            clipboard.handleCopyPath(node, () => {
                              setCopiedResultPath(node.path);
                              setTimeout(() => setCopiedResultPath(null), 1500);
                            });
                          }}
                          title="Copy Path"
                          className="p-1.5 rounded text-neutral-400 hover:bg-neutral-700 hover:text-white"
                        >
                          <Link2
                            size={14}
                            className={
                              copiedResultPath === node.path
                                ? "text-emerald-400"
                                : undefined
                            }
                          />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            clipboard.handleCopyNode(node, () => {
                              setCopiedContentPath(node.path);
                              setTimeout(
                                () => setCopiedContentPath(null),
                                1500,
                              );
                            });
                          }}
                          title="Copy Content"
                          className="p-1.5 rounded text-neutral-400 hover:bg-neutral-700 hover:text-white"
                        >
                          {copiedContentPath === node.path ? (
                            <CheckCircle2
                              size={14}
                              className="text-emerald-400"
                            />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-3 text-xs font-mono text-neutral-500">
                    No matching files found for &ldquo;
                    {search.searchQuery.trim()}&rdquo;
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {treeData ? (
          <div
            ref={nav.treeContainerRef}
            className="flex-1 overflow-auto border border-neutral-800/60 rounded-xl bg-neutral-900/20 p-4 md:p-5 lg:p-6 xl:p-8 shadow-inner custom-scrollbar"
          >
            <TreeNode
              node={treeData}
              checkedPaths={checkedPaths}
              expandedPaths={nav.expandedPaths}
              highlightedPath={nav.highlightedPath}
              onToggle={handleToggleNode}
              onCopy={clipboard.handleCopyNode}
              onCopySelected={clipboard.handleCopySelectedNode}
              onCopyPath={clipboard.handleCopyPath}
              onCopyStructure={clipboard.handleCopyStructure}
              onCopySelectedStructure={clipboard.handleCopySelectedStructure}
              defaultOpen={true}
            />
          </div>
        ) : (
          <EmptyState onSelectFolder={onSelectFolder} />
        )}
      </div>
    </div>
  );
}

export default App;
