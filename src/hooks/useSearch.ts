import { useState, useMemo } from "react";
import { FileNode } from "../types";
import { searchFiles } from "../utils";

export function useSearch(treeData: FileNode | null) {
  const [searchQuery, setSearchQuery] = useState("");
  const [includeDisabled, setIncludeDisabled] = useState(false);

  const searchMatches = useMemo(() => {
    if (!treeData) return [];
    return searchFiles(
      treeData,
      treeData.path,
      searchQuery,
      30,
      includeDisabled,
    );
  }, [treeData, searchQuery, includeDisabled]);

  return {
    searchQuery,
    setSearchQuery,
    includeDisabled,
    setIncludeDisabled,
    searchMatches,
  };
}
