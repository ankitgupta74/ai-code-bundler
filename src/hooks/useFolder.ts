import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { FileNode } from "../types";
import { getAllPaths } from "../utils";

export function useFolder() {
  const [treeData, setTreeData] = useState<FileNode | null>(null);
  const [checkedPaths, setCheckedPaths] = useState<Set<string>>(new Set());
  const [isScanning, setIsScanning] = useState(false);

  const handleSelectFolder = async (onDone?: () => void) => {
    try {
      const selectedPath = await open({ directory: true, multiple: false });
      if (selectedPath && typeof selectedPath === "string") {
        setIsScanning(true);
        const folderTree = await invoke<FileNode>("scan_directory", {
          path: selectedPath,
        });
        setTreeData(folderTree);
        setCheckedPaths(new Set(getAllPaths(folderTree)));
        setIsScanning(false);
        onDone?.();
      }
    } catch (e) {
      console.error(e);
      setIsScanning(false);
    }
  };

  const handleRefresh = async (onDone?: () => void) => {
    if (!treeData) return;
    setIsScanning(true);
    try {
      const folderTree = await invoke<FileNode>("scan_directory", {
        path: treeData.path,
      });
      setTreeData(folderTree);
      onDone?.();
    } catch (e) {
      console.error(e);
    } finally {
      setIsScanning(false);
    }
  };

  return {
    treeData,
    checkedPaths,
    setCheckedPaths,
    isScanning,
    handleSelectFolder,
    handleRefresh,
  };
}
