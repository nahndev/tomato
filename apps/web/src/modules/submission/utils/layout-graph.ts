import {
  GRAPH_COLUMN_GAP,
  GRAPH_NODE_HEIGHT,
  GRAPH_NODE_WIDTH,
  GRAPH_ROW_GAP,
  SubmissionTreeNodeKind,
} from "../submission.constants";
import type { SubmissionGraphLayout, SubmissionGraphLayoutNode, SubmissionTreeNode } from "../submission.types";

type Point = Pick<SubmissionGraphLayoutNode, "x" | "y">;

function toLinkPath(source: Point, target: Point): string {
  const startX = source.x + GRAPH_NODE_WIDTH;
  const startY = source.y + GRAPH_NODE_HEIGHT / 2;
  const endY = target.y + GRAPH_NODE_HEIGHT / 2;
  const bend = Math.max(GRAPH_COLUMN_GAP, Math.abs(target.x - startX)) / 2;
  return `M ${startX} ${startY} C ${startX + bend} ${startY}, ${target.x - bend} ${endY}, ${target.x} ${endY}`;
}

/** One column per depth, left to right; each parent is centered on its children. */
export function layoutGraph(tree: SubmissionTreeNode[]): SubmissionGraphLayout {
  const nodes: SubmissionGraphLayoutNode[] = [];
  const edges: { id: string; sourceId: string; targetId: string; isRefer: boolean }[] = [];
  let rowCount = 0;

  function place({ id, title, depth, children }: SubmissionTreeNode): SubmissionGraphLayoutNode {
    const node = { id, title, childCount: children.length, x: depth * (GRAPH_NODE_WIDTH + GRAPH_COLUMN_GAP), y: 0 };
    nodes.push(node);

    const placed: SubmissionGraphLayoutNode[] = [];
    for (const child of children) {
      const isRefer = child.kind === SubmissionTreeNodeKind.REFER;
      edges.push({ id: child.edge?.id ?? `${id}:${child.id}`, sourceId: id, targetId: child.id, isRefer });
      if (!isRefer) placed.push(place(child));
    }

    const first = placed.at(0);
    const last = placed.at(-1);
    node.y = first && last ? (first.y + last.y) / 2 : rowCount++ * (GRAPH_NODE_HEIGHT + GRAPH_ROW_GAP);
    return node;
  }

  tree.forEach(place);

  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  return {
    nodes,
    links: edges.flatMap((edge) => {
      const source = nodesById.get(edge.sourceId);
      const target = nodesById.get(edge.targetId);
      return source && target ? [{ ...edge, path: toLinkPath(source, target) }] : [];
    }),
    width: Math.max(0, ...nodes.map((node) => node.x + GRAPH_NODE_WIDTH)),
    height: Math.max(0, ...nodes.map((node) => node.y + GRAPH_NODE_HEIGHT)),
  };
}
