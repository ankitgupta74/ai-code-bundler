import { FileNode } from "../types";
import { getAllPaths } from "../utils";

export function useSelection(
  setCheckedPaths: React.Dispatch<React.SetStateAction<Set<string>>>,
) {
  const handleToggleNode = (node: FileNode, isChecked: boolean) => {
    const pathsToToggle = getAllPaths(node);
    setCheckedPaths((prev) => {
      const next = new Set(prev);
      if (isChecked) pathsToToggle.forEach((p) => next.add(p));
      else pathsToToggle.forEach((p) => next.delete(p));
      return next;
    });
  };
  return { handleToggleNode };
}
