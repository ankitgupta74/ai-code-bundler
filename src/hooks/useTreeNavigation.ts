import { useState, useEffect, useRef } from "react";
import { FileNode } from "../types";

const getAncestorFolderPaths = (
  current: FileNode,
  targetPath: string,
  chain: string[] = [],
): string[] | null => {
  if (current.path === targetPath)
    return current.is_dir ? [...chain, current.path] : chain;
  if (!current.is_dir || !current.children) return null;
  const nextChain = [...chain, current.path];
  for (const child of current.children) {
    const found = getAncestorFolderPaths(child, targetPath, nextChain);
    if (found) return found;
  }
  return null;
};

export function useTreeNavigation() {
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set());
  const [highlightedPath, setHighlightedPath] = useState<string | null>(null);
  const treeContainerRef = useRef<HTMLDivElement>(null);

  const handleJumpToFile = (
    treeData: FileNode | null,
    targetNode: FileNode,
    onAfter?: () => void,
  ) => {
    if (!treeData) return;
    const ancestors = getAncestorFolderPaths(treeData, targetNode.path) ?? [];
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      ancestors.forEach((p) => next.add(p));
      return next;
    });
    setHighlightedPath(targetNode.path);
    onAfter?.();
    setTimeout(() => setHighlightedPath(null), 2000);
  };

  useEffect(() => {
    if (!highlightedPath) return;
    let rafId = 0;
    let attempts = 0;
    const scrollToTarget = () => {
      const el = treeContainerRef.current?.querySelector(
        `[data-node-path="${CSS.escape(highlightedPath)}"]`,
      );
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (attempts++ < 10) rafId = requestAnimationFrame(scrollToTarget);
    };
    rafId = requestAnimationFrame(scrollToTarget);
    return () => cancelAnimationFrame(rafId);
  }, [highlightedPath, expandedPaths]);

  return { expandedPaths, highlightedPath, treeContainerRef, handleJumpToFile };
}
