import { SubmissionTreeNodeKind } from "../submission.constants";
import type { SubmissionDependency, SubmissionGraph, SubmissionGraphNode } from "@/modules/submission-dependency";
import type { SubmissionTreeNode } from "../submission.types";

/** An edge `source → target` nests the target (child) under the source (parent). */
export class Graph {
  private readonly nodeIds: string[];
  private readonly titles: Map<string, string>;
  private readonly children = new Map<string, SubmissionDependency[]>();
  private readonly parentIds = new Map<string, string[]>();

  constructor({ nodes, edges }: SubmissionGraph) {
    this.nodeIds = nodes.map((node) => node.id);
    this.titles = new Map(nodes.map((node) => [node.id, node.title]));
    const order = new Map(this.nodeIds.map((id, index) => [id, index]));

    for (const edge of edges) {
      this.parentIds.set(edge.targetId, [...(this.parentIds.get(edge.targetId) ?? []), edge.sourceId]);
      const list = this.children.get(edge.sourceId) ?? [];
      list.push(edge);
      this.children.set(edge.sourceId, list);
    }
    for (const list of this.children.values()) {
      list.sort((a, b) => (order.get(a.targetId) ?? 0) - (order.get(b.targetId) ?? 0));
    }
  }

  getChildren(id: string): SubmissionGraphNode[] {
    const childIds = new Set((this.children.get(id) ?? []).map((edge) => edge.targetId));
    return [...childIds].map((childId) => this.getNode(childId));
  }

  /** The shortest way from a root to `id`, both included; only `id` when it is in a cycle no root leads to. */
  getPath(id: string): SubmissionGraphNode[] {
    const childIdOf = new Map<string, string | null>([[id, null]]);
    // A `Map` also visits the entries added while it is iterated.
    for (const [currentId] of childIdOf) {
      const parentIds = this.parentIds.get(currentId);
      if (!parentIds) {
        const path: SubmissionGraphNode[] = [];
        for (let next: string | null = currentId; next !== null; next = childIdOf.get(next) ?? null) path.push(this.getNode(next));
        return path;
      }
      for (const parentId of parentIds) {
        if (!childIdOf.has(parentId)) childIdOf.set(parentId, currentId);
      }
    }
    return [this.getNode(id)];
  }

  private getNode(id: string): SubmissionGraphNode {
    return { id, title: this.titles.get(id) ?? "" };
  }

  toTree(): SubmissionTreeNode[] {
    const visited = new Set<string>();

    const build = (id: string, edge: SubmissionDependency | null, depth: number): SubmissionTreeNode => {
      const title = this.titles.get(id) ?? "";
      if (visited.has(id)) return { id, title, kind: SubmissionTreeNodeKind.REFER, depth, edge, children: [] };
      visited.add(id);
      const children = (this.children.get(id) ?? []).map((child) => build(child.targetId, child, depth + 1));
      return { id, title, kind: SubmissionTreeNodeKind.NODE, depth, edge, children };
    };

    const roots = this.nodeIds.filter((id) => !this.parentIds.has(id)).map((id) => build(id, null, 0));
    // Nodes only reachable through a cycle have no root.
    for (const id of this.nodeIds) {
      if (!visited.has(id)) roots.push(build(id, null, 0));
    }
    return roots;
  }
}
