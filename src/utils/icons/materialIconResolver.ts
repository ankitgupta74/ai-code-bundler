import manifest from "../../../node_modules/material-icon-theme/dist/material-icons.json";

const modules = import.meta.glob(
  "../../../node_modules/material-icon-theme/icons/*.svg",
  { eager: true, query: "?url", import: "default" },
);

const iconUrlMap = new Map<string, string>();
for (const [path, url] of Object.entries(modules)) {
  const name = path.split("/").pop()?.replace(".svg", "") || "";
  iconUrlMap.set(name, url as string);
}

type MaterialManifest = {
  fileNames?: Record<string, string>;
  fileExtensions?: Record<string, string>;
  folderNames?: Record<string, string>;
  folderNamesExpanded?: Record<string, string>;
  file?: string;
  folder?: string;
  folderExpanded?: string;
};

const typedManifest = manifest as MaterialManifest;

export function getMaterialIcon(name: string): string | null {
  return iconUrlMap.get(name) ?? null;
}

export function resolveMaterialFileIconName(fileName: string): string {
  const lower = fileName.toLowerCase();
  const fileNames = typedManifest.fileNames ?? {};
  const fileExtensions = typedManifest.fileExtensions ?? {};

  if (fileNames[lower]) {
    return fileNames[lower];
  }

  const parts = lower.split(".");
  for (let i = 1; i < parts.length; i++) {
    const candidateExt = parts.slice(i).join(".");
    if (fileExtensions[candidateExt]) {
      return fileExtensions[candidateExt];
    }
  }

  return typedManifest.file ?? "file";
}

export function resolveMaterialFolderIconName(
  folderName: string,
  isOpen: boolean,
): string {
  const lower = folderName.toLowerCase();
  const expandedMap = typedManifest.folderNamesExpanded ?? {};
  const regularMap = typedManifest.folderNames ?? {};

  if (isOpen && expandedMap[lower]) {
    return expandedMap[lower];
  }
  if (regularMap[lower]) {
    return regularMap[lower];
  }

  return isOpen
    ? (typedManifest.folderExpanded ?? "folder-open")
    : (typedManifest.folder ?? "folder");
}
