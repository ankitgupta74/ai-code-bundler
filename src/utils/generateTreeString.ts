import { FileNode } from "../types";

const hasChecked = (n: FileNode, checked: Set<string>): boolean => {
  if (!n.is_dir || !n.children?.length) return checked.has(n.path);
  return n.children.some((c) => !c.is_disabled && hasChecked(c, checked));
};

export const generateTreeString = (
  node: FileNode,
  checkedPaths: Set<string> | null,
  prefix: string = "",
  includeDisabled: boolean = false,
): string => {
  if (!includeDisabled && node.is_disabled) return "";

  let result = "";

  if (node.children) {
    const visibleChildren = node.children.filter((child) => {
      if (!includeDisabled && child.is_disabled) return false;
      if (
        checkedPaths &&
        !child.is_disabled &&
        !hasChecked(child, checkedPaths)
      )
        return false;
      return true;
    });

    visibleChildren.forEach((child, index) => {
      const isLast = index === visibleChildren.length - 1;
      const pointer = isLast ? "└── " : "├── ";
      result += `${prefix}${pointer}${child.name}\n`;

      if (child.is_dir) {
        const extension = isLast ? "    " : "│   ";
        result += generateTreeString(
          child,
          checkedPaths,
          prefix + extension,
          includeDisabled,
        );
      }
    });
  }
  return result;
};
