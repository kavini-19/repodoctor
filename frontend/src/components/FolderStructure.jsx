import { useState } from "react";
import { ChevronRight, ChevronDown, Folder, File, Copy, Check } from "lucide-react";
import { copyToClipboard } from "../services/utils";

function TreeNode({ node, depth = 0 }) {
  const [open, setOpen] = useState(depth < 1);
  const isTree = node.type === "tree";
  const hasChildren = isTree && node.children && node.children.length > 0;

  return (
    <div>
      <div
        className={`flex items-center gap-1.5 py-0.5 px-1.5 rounded hover:bg-[var(--bg-soft)] cursor-default text-sm ${
          isTree ? "cursor-pointer" : ""
        }`}
        style={{ paddingLeft: `${depth * 12 + 6}px` }}
        onClick={() => hasChildren && setOpen((o) => !o)}
      >
        {hasChildren ? (
          open ? <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)]" /> : <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
        ) : (
          <span className="w-3.5" />
        )}
        {isTree ? (
          <Folder className="w-4 h-4 text-amber-500 flex-shrink-0" />
        ) : (
          <File className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0" />
        )}
        <span className="truncate text-[var(--text)]">{node.name}</span>
      </div>
      {hasChildren && open && (
        <div>
          {node.children.map((child, i) => (
            <TreeNode key={`${child.path}-${i}`} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function FolderStructure({ tree = [], truncated = false }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const lines = [];
    const walk = (nodes, d = 0) => {
      nodes.forEach((n) => {
        lines.push(`${"  ".repeat(d)}${n.type === "tree" ? "+" : "-"} ${n.name}`);
        if (n.children) walk(n.children, d + 1);
      });
    };
    walk(tree);
    copyToClipboard(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (!tree || tree.length === 0) {
    return (
      <div className="card p-4 text-sm text-[var(--text-muted)]">
        No folder structure available.
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b bg-[var(--bg-soft)]">
        <span className="text-sm font-medium">Folder Structure</span>
        <button onClick={handleCopy} className="btn-ghost text-xs py-1">
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="font-mono text-xs max-h-96 overflow-y-auto py-2">
        {tree.map((node, i) => (
          <TreeNode key={`${node.path}-${i}`} node={node} />
        ))}
      </div>
      {truncated && (
        <div className="px-4 py-2 text-xs text-[var(--text-muted)] border-t bg-amber-50 dark:bg-amber-900/20">
          Tree is truncated. Showing top 200 entries.
        </div>
      )}
    </div>
  );
}
