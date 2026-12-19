import { File } from "lucide-react";
import { FileNode } from "../../types";
import {
  getMaterialIcon,
  resolveMaterialFileIconName,
} from "./materialIconResolver";

export const getFileIcon = (node: FileNode) => {
  const iconName = resolveMaterialFileIconName(node.name);
  const url =
    getMaterialIcon(iconName) ??
    getMaterialIcon(resolveMaterialFileIconName("file"));

  if (url) {
    return <img src={url} alt={node.name} className="w-4 h-4 ml-1 shrink-0" />;
  }

  return <File size={16} className="text-neutral-600 ml-1 shrink-0" />;
};
