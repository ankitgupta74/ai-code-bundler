import { Folder, FolderOpen } from "lucide-react";
import {
  getMaterialIcon,
  resolveMaterialFolderIconName,
} from "./materialIconResolver";

export const getFolderIcon = (name: string, isOpen: boolean) => {
  const iconName = resolveMaterialFolderIconName(name, isOpen);
  const url =
    getMaterialIcon(iconName) ??
    getMaterialIcon(isOpen ? "folder-open" : "folder");

  if (url) {
    return <img src={url} alt={name} className="w-4 h-4 ml-1 shrink-0" />;
  }

  return isOpen ? (
    <FolderOpen size={16} className="text-neutral-300 ml-1 shrink-0" />
  ) : (
    <Folder size={16} className="text-neutral-500 ml-1 shrink-0" />
  );
};
