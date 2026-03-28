"use client";

import { Loader2, FilePlus, FilePen, Trash2, FolderInput, FileSearch } from "lucide-react";

interface ToolInvocation {
  toolName: string;
  state: string;
  args?: Record<string, unknown>;
  result?: unknown;
}

interface ToolInvocationBadgeProps {
  tool: ToolInvocation;
}

function getFileName(path: unknown): string {
  if (typeof path !== "string") return "";
  return path.split("/").pop() || path;
}

function getLabel(tool: ToolInvocation): { icon: React.ReactNode; text: string } {
  const args = tool.args ?? {};
  const iconClass = "w-3 h-3 text-emerald-600";

  if (tool.toolName === "str_replace_editor") {
    const command = args.command as string | undefined;
    const file = getFileName(args.path);

    switch (command) {
      case "create":
        return { icon: <FilePlus className={iconClass} />, text: `Creating ${file}` };
      case "str_replace":
      case "insert":
        return { icon: <FilePen className={iconClass} />, text: `Editing ${file}` };
      case "view":
        return { icon: <FileSearch className={iconClass} />, text: `Reading ${file}` };
      default:
        return { icon: <FilePen className={iconClass} />, text: `Editing ${file}` };
    }
  }

  if (tool.toolName === "file_manager") {
    const command = args.command as string | undefined;
    const file = getFileName(args.path);

    if (command === "delete") {
      return { icon: <Trash2 className={iconClass} />, text: `Deleting ${file}` };
    }
    if (command === "rename") {
      const newFile = getFileName(args.new_path);
      return { icon: <FolderInput className={iconClass} />, text: `Renaming ${file} → ${newFile}` };
    }
  }

  return {
    icon: <div className="w-2 h-2 rounded-full bg-emerald-500" />,
    text: tool.toolName,
  };
}

export function ToolInvocationBadge({ tool }: ToolInvocationBadgeProps) {
  const isComplete = tool.state === "result";
  const { icon, text } = getLabel(tool);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {isComplete ? icon : <Loader2 className="w-3 h-3 animate-spin text-blue-600" />}
      <span className="text-neutral-700">{text}</span>
    </div>
  );
}
