import { invoke } from "@tauri-apps/api/core";
import { FileNode } from "../types";
import { getAllPaths, generateTreeString, getRelativePath } from "../utils";

export function useClipboard(
  treeData: FileNode | null,
  checkedPaths: Set<string>,
) {
  const handleCopyNode = async (
    node: FileNode,
    onSuccess: () => void,
    inDisabled = false,
  ) => {
    if (!treeData) return;
    try {
      const paths = node.is_dir
        ? getAllPaths(node, node.is_disabled || inDisabled)
        : [node.path];
      const contentString = await invoke<string>("get_file_contents_for_copy", {
        filePaths: paths,
        rootPath: treeData.path,
      });
      if (!contentString?.trim()) return;
      await navigator.clipboard.writeText(contentString);
      onSuccess();
    } catch (e) {
      console.error("copy failed", e);
    }
  };

  const handleCopySelectedNode = async (
    node: FileNode,
    onSuccess: () => void,
    inDisabled = false,
  ) => {
    if (!treeData) return;
    const off = node.is_disabled || inDisabled;
    const selectedPaths = getAllPaths(node, off).filter((p) =>
      checkedPaths.has(p),
    );
    if (!selectedPaths.length) return;
    try {
      const contentString = await invoke<string>("get_file_contents_for_copy", {
        filePaths: selectedPaths,
        rootPath: treeData.path,
      });
      if (!contentString?.trim()) return;
      await navigator.clipboard.writeText(contentString);
      onSuccess();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCopyPath = async (node: FileNode, onSuccess: () => void) => {
    if (!treeData) return;
    try {
      const relPath = getRelativePath(treeData.path, node.path);
      await navigator.clipboard.writeText(relPath);
      onSuccess();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCopyStructure = async (
    node: FileNode,
    onSuccess: () => void,
    inDisabled = false,
  ) => {
    try {
      const treeString =
        `${node.name}/\n` +
        generateTreeString(node, null, "", node.is_disabled || inDisabled);
      await navigator.clipboard.writeText(`\`\`\`text\n${treeString}\`\`\``);
      onSuccess();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCopySelectedStructure = async (
    node: FileNode,
    onSuccess: () => void,
    inDisabled = false,
  ) => {
    const off = node.is_disabled || inDisabled;
    const treeString =
      `${node.name}/\n` +
            generateTreeString(node, checkedPaths, "", off);
    await navigator.clipboard.writeText(`\`\`\`text\n${treeString}\`\`\``);
    onSuccess();
  };

  return {
    handleCopyNode,
    handleCopySelectedNode,
    handleCopyPath,
    handleCopyStructure,
    handleCopySelectedStructure,
  };
}
