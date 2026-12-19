import { FileNode } from "../types";

// Note: The "Path Collector"
// Imagine you have a big box (a folder) and you want a list of EVERY single item inside it.
// If it finds a sub-box (another folder), it calls itself to open that one up and grab its items too! (This is called recursion).
// We use this when you click a folder's checkbox so we instantly know the paths of all 100 files hidden inside it.
export const getAllPaths = (
  node: FileNode,
  includeDisabled = false,
): string[] => {
  if (node.is_disabled && !includeDisabled) return [];

  let paths = [node.path];

  if (node.children) {
    node.children.forEach((child) => {
      paths = paths.concat(getAllPaths(child, includeDisabled));
    });
  }
  return paths;
};
