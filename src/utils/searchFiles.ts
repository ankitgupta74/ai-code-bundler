import { FileNode } from "../types";
import { getRelativePath } from "./getRelativePath";

export interface SearchMatch {
  node: FileNode;
  relativePath: string;
}

export const searchFiles = (
  rootNode: FileNode,
  rootPath: string,
  query: string,
  limit = 30,
  includeDisabled = false,
): SearchMatch[] => {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const matches: SearchMatch[] = [];

  const walk = (node: FileNode) => {
    if (matches.length >= limit) return;
    if (node.is_disabled && !includeDisabled) return;

    if (!node.is_dir) {
      const relativePath = getRelativePath(rootPath, node.path);
      if (
        node.name.toLowerCase().includes(trimmed) ||
        relativePath.toLowerCase().includes(trimmed)
      ) {
        matches.push({ node, relativePath });
      }
      return;
    }

    if (node.children) {
      for (const child of node.children) {
        if (matches.length >= limit) break;
        walk(child);
      }
    }
  };

  walk(rootNode);
  return matches;
};
