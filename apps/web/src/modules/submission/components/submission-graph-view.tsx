"use client";

import { cn, Typography } from "@tomato/ui";
import { FileTextIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { getSubmissionPath } from "@/modules/submission-dependency";
import { GRAPH_NODE_HEIGHT, GRAPH_NODE_WIDTH } from "../submission.constants";
import type { Graph } from "../utils/graph";
import { layoutGraph } from "../utils/layout-graph";
import { SubmissionName } from "./submission-name";

interface SubmissionGraphViewProps {
  graph: Graph;
  submissionId: string;
  onNavigate: () => void;
}

export function SubmissionGraphView({ graph, submissionId, onNavigate }: SubmissionGraphViewProps) {
  const currentRef = useRef<HTMLAnchorElement>(null);
  const { nodes, links, width, height } = useMemo(() => layoutGraph(graph.toTree()), [graph]);
  const pathIds = useMemo(() => graph.getPath(submissionId).map((node) => node.id), [graph, submissionId]);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "center", inline: "center" });
  }, [submissionId]);

  function isOnPath(sourceId: string, targetId: string) {
    const index = pathIds.indexOf(sourceId);
    return index !== -1 && pathIds[index + 1] === targetId;
  }

  return (
    <nav aria-label="Hierarchy" className="flex min-h-0 flex-1 overflow-auto rounded-lg border border-border bg-canvas p-6">
      <div className="relative m-auto shrink-0" style={{ width, height }}>
        <svg aria-hidden width={width} height={height} className="absolute inset-0 overflow-visible">
          {links.map((link) => (
            <path
              key={link.id}
              d={link.path}
              fill="none"
              strokeWidth={1.5}
              strokeDasharray={link.isRefer ? "4 4" : undefined}
              className={isOnPath(link.sourceId, link.targetId) ? "stroke-primary" : "stroke-muted-foreground/50"}
            />
          ))}
        </svg>
        {nodes.map((node) => {
          const isCurrent = node.id === submissionId;
          return (
            <Link
              key={node.id}
              ref={isCurrent ? currentRef : undefined}
              href={getSubmissionPath(node.id)}
              aria-current={isCurrent ? "page" : undefined}
              onClick={onNavigate}
              style={{ left: node.x, top: node.y, width: GRAPH_NODE_WIDTH, height: GRAPH_NODE_HEIGHT }}
              className={cn(
                "absolute flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 text-sm text-foreground shadow-xs transition-colors hover:border-primary focus-ring",
                pathIds.includes(node.id) && "border-primary/60",
                isCurrent && "border-primary font-medium ring-2 ring-primary/25",
              )}
            >
              <FileTextIcon
                className={cn("size-4 shrink-0", isCurrent ? "text-primary" : "text-muted-foreground")}
                strokeWidth={1.75}
              />
              <span className="flex min-w-0 flex-col">
                <SubmissionName node={node} />
                {node.childCount > 0 && (
                  <Typography className="text-xs font-normal text-muted-foreground">
                    {node.childCount === 1 ? "1 child" : `${node.childCount} children`}
                  </Typography>
                )}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
