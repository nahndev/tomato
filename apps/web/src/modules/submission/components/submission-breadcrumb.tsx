"use client";

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@tomato/ui";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { getSubmissionPath, type SubmissionGraphNode } from "@/modules/submission-dependency";
import { MAX_BREADCRUMB_ANCESTORS } from "../submission.constants";
import type { Graph } from "../utils/graph";
import { SubmissionChildrenMenu } from "./submission-children-menu";
import { SubmissionName } from "./submission-name";

interface SubmissionBreadcrumbProps {
  graph: Graph | undefined;
  submissionId: string;
  /** The current submission. */
  children: ReactNode;
}

export function SubmissionBreadcrumb({ graph, submissionId, children }: SubmissionBreadcrumbProps) {
  const path = graph?.getPath(submissionId) ?? [];
  const current = path.at(-1);
  const ancestors = path.slice(0, -1);
  const hidden = ancestors.length > MAX_BREADCRUMB_ANCESTORS ? ancestors.slice(1, 1 - MAX_BREADCRUMB_ANCESTORS) : [];
  const shown = ancestors.filter((node) => !hidden.includes(node));

  return (
    <Breadcrumb className="min-w-0 flex-1">
      <BreadcrumbList className="flex-nowrap gap-1 sm:gap-1">
        {shown.map((node, index) => (
          <Fragment key={node.id}>
            <BreadcrumbItem className="min-w-12 gap-0.5">
              <BreadcrumbLink asChild>
                <Link href={getSubmissionPath(node.id)} className="flex min-w-0 max-w-48">
                  <SubmissionName node={node} />
                </Link>
              </BreadcrumbLink>
              {graph && <SubmissionChildrenMenu graph={graph} node={node} />}
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            {index === 0 && hidden.length > 0 && (
              <>
                <BreadcrumbItem>
                  <HiddenAncestorsMenu nodes={hidden} />
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
          </Fragment>
        ))}
        <BreadcrumbItem className="min-w-32 gap-0.5" aria-current="page">
          {children}
          {graph && current && <SubmissionChildrenMenu graph={graph} node={current} />}
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function HiddenAncestorsMenu({ nodes }: { nodes: SubmissionGraphNode[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Show hidden ancestors" className="rounded-sm hover:text-foreground focus-ring">
        <BreadcrumbEllipsis className="size-6" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-w-72">
        {nodes.map((node) => (
          <DropdownMenuItem key={node.id} asChild>
            <Link href={getSubmissionPath(node.id)}>
              <SubmissionName node={node} />
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
