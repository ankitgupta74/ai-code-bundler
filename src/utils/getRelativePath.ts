export const getRelativePath = (
  rootPath: string,
  targetPath: string,
): string => {
  const normalizedRoot = rootPath.replace(/[\\/]+$/, "");
  const normalizedTarget = targetPath.replace(/[\\/]+$/, "");
  const rootName = normalizedRoot.split(/[\\/]/).pop() ?? "";

  if (normalizedTarget === normalizedRoot) {
    return rootName;
  }

  const rootWithSep = `${normalizedRoot}/`;
  const targetForward = normalizedTarget.replace(/\\/g, "/");
  const rootForward = rootWithSep.replace(/\\/g, "/");

  if (targetForward.toLowerCase().startsWith(rootForward.toLowerCase())) {
    const innerPath = targetForward.slice(rootForward.length);
    return rootName ? `${rootName}/${innerPath}` : innerPath;
  }

  return targetForward;
};
