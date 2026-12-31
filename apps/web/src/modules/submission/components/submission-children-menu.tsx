"use client";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@tomato/ui";
import { ChevronDownIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { getSubmissionPath, type SubmissionGraphNode } from "@/modules/submission-dependency";
import { CHILDREN_MENU_CLOSE_DELAY_MS } from "../submission.constants";
import type { Graph } from "../utils/graph";
import { SubmissionName } from "./submission-name";

interface SubmissionChildrenMenuProps {
  graph: Graph;
  node: SubmissionGraphNode;
}

export function SubmissionChildrenMenu({ graph, node }: SubmissionChildrenMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  if (graph.getChildren(node.id).length === 0) return null;

  function open() {
    clearTimeout(closeTimer.current);
    setIsOpen(true);
  }

  const hoverProps = {
    onPointerEnter: (event: PointerEvent) => event.pointerType === "mouse" && open(),
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      closeTimer.current = setTimeout(() => setIsOpen(false), CHILDREN_MENU_CLOSE_DELAY_MS);
    },
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen} modal={false}>
      <DropdownMenuTrigger
        asChild
        {...hoverProps}
        // Radix toggles on pointer down, which would close the menu the hover just opened.
        onPointerDown={(event) => event.preventDefault()}
        onClick={open}
      >
        <Button
          variant="ghost"
          size="icon"
          className="size-6 shrink-0"
          aria-label={`Children of ${node.title || node.id}`}
        >
          <ChevronDownIcon className="size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-w-72" {...hoverProps}>
        <SubmissionChildrenItems graph={graph} parentId={node.id} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SubmissionChildrenItems({ graph, parentId }: { graph: Graph; parentId: string }) {
  const router = useRouter();

  return graph.getChildren(parentId).map((child) => {
    const path = getSubmissionPath(child.id);
    if (graph.getChildren(child.id).length === 0) {
      return (
        <DropdownMenuItem key={child.id} asChild>
          <Link href={path}>
            <SubmissionName node={child} />
          </Link>
        </DropdownMenuItem>
      );
    }
    return (
      <DropdownMenuSub key={child.id}>
        <DropdownMenuSubTrigger
          onClick={() => router.push(path)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            router.push(path);
          }}
        >
          <SubmissionName node={child} />
        </DropdownMenuSubTrigger>
        <DropdownMenuPortal>
          <DropdownMenuSubContent className="max-h-80 max-w-72 overflow-y-auto">
            <SubmissionChildrenItems graph={graph} parentId={child.id} />
          </DropdownMenuSubContent>
        </DropdownMenuPortal>
      </DropdownMenuSub>
    );
  });
}
