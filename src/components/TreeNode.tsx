import { useState, useRef, useEffect } from "react";
import {
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Copy,
  CopyCheck,
  ListTree,
  ListChecks,
  Link2,
} from "lucide-react";
import { FileNode } from "../types";
import { getFileIcon, getFolderIcon } from "../utils";

type Props = {
  node: FileNode;
  checkedPaths: Set<string>;
  expandedPaths?: Set<string>;
  highlightedPath?: string | null;
  onToggle: (node: FileNode, isChecked: boolean) => void;
  onCopy: (node: FileNode, onSuccess: () => void, inDisabled?: boolean) => void;
  onCopySelected: (
    node: FileNode,
    onSuccess: () => void,
    inDisabled?: boolean,
  ) => void;
  onCopyPath: (node: FileNode, onSuccess: () => void) => void;
  onCopyStructure: (
    node: FileNode,
    onSuccess: () => void,
    inDisabled?: boolean,
  ) => void;
  onCopySelectedStructure: (
    node: FileNode,
    onSuccess: () => void,
    inDisabled?: boolean,
  ) => void;
  defaultOpen?: boolean;
  isParentDisabled?: boolean;
};

// --- RECURSIVE TREE COMPONENT ---
// Note: Think of this component like a set of Russian Matryoshka dolls.
// A folder renders its files, but if it sees another folder, it calls ITSELF to open that one too!
export const TreeNode = ({
  node,
  checkedPaths,
  expandedPaths,
  highlightedPath,
  onToggle,
  onCopy: onCopyProp,
  onCopySelected: onCopySelectedProp,
  onCopyPath,
  onCopyStructure: onCopyStructureProp,
  onCopySelectedStructure: onCopySelectedStructureProp,
  defaultOpen = false,
  isParentDisabled = false,
}: Props) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const onCopy = (n: FileNode, cb: () => void) =>
    onCopyProp(n, cb, isParentDisabled);
  const onCopySelected = (n: FileNode, cb: () => void) =>
    onCopySelectedProp(n, cb, isParentDisabled);
  const onCopyStructure = (n: FileNode, cb: () => void) =>
    onCopyStructureProp(n, cb, isParentDisabled);
  const onCopySelectedStructure = (n: FileNode, cb: () => void) =>
    onCopySelectedStructureProp(n, cb, isParentDisabled);

  // Note: These states just act as little 2-second timers.
  // We use them to temporarily swap the copy icon for a green checkmark to give the user visual feedback.
  const [isCopied, setIsCopied] = useState(false);
  const [isSelectedCopied, setIsSelectedCopied] = useState(false);
  const [isPathCopied, setIsPathCopied] = useState(false);
  const [isStructureCopied, setIsStructureCopied] = useState(false);
  const [isSelectedStructureCopied, setIsSelectedStructureCopied] =
    useState(false);

  const isChecked = checkedPaths.has(node.path);

  // We use a 'ref' for the timer because refs don't cause the component to re-render when they change.
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (expandedPaths?.has(node.path)) {
      setIsOpen(true);
    }
  }, [expandedPaths, node.path]);

  // Note: The classic web dev problem - separating a single click from a double click.
  // 'e.detail' tells us exactly how many times the user clicked in rapid succession.
  const handleRowAction = (e: React.MouseEvent) => {
    if (node.is_disabled) {
      if (e.detail === 2 && node.is_dir) setIsOpen(!isOpen);
      return;
    }

    if (clickTimer.current) clearTimeout(clickTimer.current);

    if (e.detail === 1) {
      // 1st click: Wait a tiny bit (250ms) to see if they click again. If they don't, toggle the checkbox.
      clickTimer.current = setTimeout(() => onToggle(node, !isChecked), 250);
    } else if (e.detail === 2) {
      // 2nd click: They double-clicked! The timer is cleared, so we skip the checkbox and just expand/collapse the folder.
      if (node.is_dir) setIsOpen(!isOpen);
    }
  };

  return (
    <div className="flex flex-col text-sm">
      <div
        data-node-path={node.path}
        className={`flex items-center gap-2 py-1.5 px-2 my-0.5 rounded-md group transition-colors duration-100 select-none 
        ${
          node.is_disabled || isParentDisabled
            ? "opacity-45 hover:bg-white/[0.03]"
            : highlightedPath === node.path
              ? "bg-amber-500/15 ring-1 ring-amber-400/50 cursor-pointer"
              : "hover:bg-white/4 active:bg-white/[0.07] cursor-pointer"
        }`}
        onClick={handleRowAction}
      >
        <button
          onClick={(e) => {
            // Note: 'e.stopPropagation()' stops the click from "bubbling up" to the parent <div>.
            // Without this, clicking the chevron would ALSO trigger the row click and toggle your checkbox!
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          disabled={!node.is_dir}
          className={`p-0.5 rounded-md text-neutral-500 transition-colors ${!node.is_dir && "invisible"} hover:bg-neutral-700 hover:text-white`}
        >
          {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>

        <input
          title={
            node.is_disabled ? (node.disable_reason ?? undefined) : undefined
          }
          type="checkbox"
          checked={isChecked && !node.is_disabled}
          disabled={node.is_disabled}
          onChange={() => {}}
          onClick={(e) => {
            // Same rule applies here. We stop the bubble so the row doesn't double-fire the toggle.
            e.stopPropagation();
            if (!node.is_disabled) onToggle(node, e.currentTarget.checked);
          }}
          className={`w-4 h-4 rounded-sm border-neutral-600 bg-neutral-900/50 text-white accent-neutral-300 transition-all
            ${node.is_disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
        />

        {node.is_dir ? getFolderIcon(node.name, isOpen) : getFileIcon(node)}

        <span
          className={`truncate font-mono text-[13px] tracking-tight ml-1
          ${node.is_disabled || isParentDisabled ? "line-through text-neutral-500" : "text-neutral-200"}`}
        >
          {node.name}
        </span>

        {/* Note: The Action Bar
          We group our 4 copy buttons here. Notice the 'opacity-0 group-hover:opacity-100'.
          This keeps the UI looking clean and luxurious by hiding the buttons until the user hovers over this specific row.
        */}
        {node.is_disabled ? (
          <div className="ml-auto flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-md border border-neutral-800/60 text-[10px] tracking-wider text-neutral-600 font-mono">
              {node.disable_reason && node.disable_reason !== "Ignored"
                ? `Ignored / ${node.disable_reason}`
                : "Ignored"}
            </span>
            <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-all pointer-events-auto">
              {node.is_dir && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopyStructure(node, () => {
                      setIsStructureCopied(true);
                      setTimeout(() => setIsStructureCopied(false), 2000);
                    });
                  }}
                  title="Copy Full Folder Structure"
                  className="p-1.5 rounded-md text-neutral-400 hover:bg-neutral-700 hover:text-white"
                >
                  {isStructureCopied ? (
                    <CheckCircle2 size={15} className="text-emerald-400" />
                  ) : (
                    <ListTree size={15} />
                  )}
                </button>
              )}

              {node.is_dir && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopySelectedStructure(node, () => {
                      setIsSelectedStructureCopied(true);
                      setTimeout(
                        () => setIsSelectedStructureCopied(false),
                        2000,
                      );
                    });
                  }}
                  title="Copy Selected Folder Structure"
                  className="p-1.5 rounded-md text-neutral-400 hover:bg-neutral-700 hover:text-white"
                >
                  {isSelectedStructureCopied ? (
                    <CheckCircle2 size={15} className="text-emerald-400" />
                  ) : (
                    <ListChecks size={15} />
                  )}
                </button>
              )}

              {!node.is_dir ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopyPath(node, () => {
                      setIsPathCopied(true);
                      setTimeout(() => setIsPathCopied(false), 2000);
                    });
                  }}
                  title="Copy Path"
                  className="p-1.5 rounded-md text-neutral-400 hover:bg-neutral-700 hover:text-white"
                >
                  {isPathCopied ? (
                    <CheckCircle2 size={15} className="text-emerald-400" />
                  ) : (
                    <Link2 size={15} />
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopySelected(node, () => {
                      setIsSelectedCopied(true);
                      setTimeout(() => setIsSelectedCopied(false), 2000);
                    });
                  }}
                  title="Copy Selected Content"
                  className="p-1.5 rounded-md text-neutral-400 hover:bg-neutral-700 hover:text-white"
                >
                  {isSelectedCopied ? (
                    <CheckCircle2 size={15} className="text-emerald-400" />
                  ) : (
                    <CopyCheck size={15} />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCopy(node, () => {
                    setIsCopied(true);
                    setTimeout(() => setIsCopied(false), 2000);
                  });
                }}
                title={node.is_dir ? "Copy All Content" : "Copy Content"}
                className="p-1.5 rounded-md text-neutral-400 hover:bg-neutral-700 hover:text-white"
              >
                {isCopied ? (
                  <CheckCircle2 size={15} className="text-emerald-400" />
                ) : (
                  <Copy size={15} />
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
            {/* Copy FULL Structure Button (Folders Only) */}
            {node.is_dir && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCopyStructure(node, () => {
                    setIsStructureCopied(true);
                    setTimeout(() => setIsStructureCopied(false), 2000);
                  });
                }}
                title="Copy Full Folder Structure"
                className="p-1.5 rounded-md text-neutral-400 hover:bg-neutral-700 hover:text-white"
              >
                {isStructureCopied ? (
                  <CheckCircle2 size={15} className="text-emerald-400" />
                ) : (
                  <ListTree size={15} />
                )}
              </button>
            )}

            {/* Copy SELECTED Structure Button (Folders Only) */}
            {node.is_dir && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCopySelectedStructure(node, () => {
                    setIsSelectedStructureCopied(true);
                    setTimeout(() => setIsSelectedStructureCopied(false), 2000);
                  });
                }}
                title="Copy Selected Folder Structure"
                className="p-1.5 rounded-md text-neutral-400 hover:bg-neutral-700 hover:text-white"
              >
                {isSelectedStructureCopied ? (
                  <CheckCircle2 size={15} className="text-emerald-400" />
                ) : (
                  <ListChecks size={15} />
                )}
              </button>
            )}

            {!node.is_dir ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCopyPath(node, () => {
                    setIsPathCopied(true);
                    setTimeout(() => setIsPathCopied(false), 2000);
                  });
                }}
                title="Copy Path"
                className="p-1.5 rounded-md text-neutral-400 hover:bg-neutral-700 hover:text-white"
              >
                {isPathCopied ? (
                  <CheckCircle2 size={15} className="text-emerald-400" />
                ) : (
                  <Link2 size={15} />
                )}
              </button>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCopySelected(node, () => {
                    setIsSelectedCopied(true);
                    setTimeout(() => setIsSelectedCopied(false), 2000);
                  });
                }}
                title="Copy Selected Content"
                className="p-1.5 rounded-md text-neutral-400 hover:bg-neutral-700 hover:text-white"
              >
                {isSelectedCopied ? (
                  <CheckCircle2 size={15} className="text-emerald-400" />
                ) : (
                  <CopyCheck size={15} />
                )}
              </button>
            )}

            {/* Existing Copy ALL Content Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCopy(node, () => {
                  setIsCopied(true);
                  setTimeout(() => setIsCopied(false), 2000);
                });
              }}
              title={node.is_dir ? "Copy All Content" : "Copy Content"}
              className="p-1.5 rounded-md text-neutral-400 hover:bg-neutral-700 hover:text-white"
            >
              {isCopied ? (
                <CheckCircle2 size={15} className="text-emerald-400" />
              ) : (
                <Copy size={15} />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Note: The Magic Recursion
        If this node is a folder, is expanded (isOpen), and isn't disabled, we loop through its children.
        For every child, we render a brand new <TreeNode />. 
        Because it's a separate component, we MUST pass all our functions (onToggle, onCopy, etc.) down the chain like a bucket brigade so the deepest files can still talk to the main App.
      */}
      {node.is_dir && isOpen && node.children && node.children.length > 0 && (
        <div className="ml-5.5 pl-3 border-l border-neutral-700/30 mt-0.5">
          {node.children.map((child: FileNode) => (
            <TreeNode
              key={child.path}
              node={child}
              checkedPaths={checkedPaths}
              expandedPaths={expandedPaths}
              highlightedPath={highlightedPath}
              onToggle={onToggle}
              onCopy={onCopyProp}
              onCopySelected={onCopySelectedProp}
              onCopyStructure={onCopyStructureProp}
              onCopySelectedStructure={onCopySelectedStructureProp}
              onCopyPath={onCopyPath}
              isParentDisabled={node.is_disabled || isParentDisabled}
            />
          ))}
        </div>
      )}
    </div>
  );
};
