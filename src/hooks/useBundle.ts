import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { FileNode } from "../types";
import { generateTreeString } from "../utils";

export function useBundle(
  treeData: FileNode | null,
  checkedPaths: Set<string>,
) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [includeFullTree, setIncludeFullTree] = useState(true);

  const handleExportBundle = async () => {
    if (!treeData) return;
    setIsExporting(true);
    setExportSuccess(false);
    try {
      const treeString = includeFullTree
        ? `${treeData.name}/\n` + generateTreeString(treeData, null)
        : "";
      const outputPath = `${treeData.path}/AI_BUNDLE_${treeData.name}.txt`;
      await invoke("write_bundle", {
        outputPath,
        treeString,
        filePaths: Array.from(checkedPaths),
        rootPath: treeData.path,
      });
      setIsExporting(false);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (e) {
      console.error(e);
      setIsExporting(false);
    }
  };

  const reset = () => setExportSuccess(false);

  return {
    isExporting,
    exportSuccess,
    includeFullTree,
    setIncludeFullTree,
    handleExportBundle,
    reset,
  };
}
