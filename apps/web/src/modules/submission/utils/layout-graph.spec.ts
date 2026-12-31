import type { SubmissionDependency } from "@/modules/submission-dependency";
import { describe, expect, it } from "vitest";
import { Graph } from "./graph";
import { layoutGraph } from "./layout-graph";

function layout(ids: string[], edges: [sourceId: string, targetId: string][]) {
  return layoutGraph(
    new Graph({
      nodes: ids.map((id) => ({ id, title: "" })),
      edges: edges.map(([sourceId, targetId]) => ({ id: `${sourceId}-${targetId}`, sourceId, targetId }) as SubmissionDependency),
    }).toTree(),
  );
}

describe("layoutGraph", () => {
  it("puts children in the next column and centers their parent", () => {
    const { nodes } = layout(["a", "b", "c"], [["a", "b"], ["a", "c"]]);
    const [a, b, c] = nodes;

    expect(b.x).toBe(c.x);
    expect(b.x).toBeGreaterThan(a.x);
    expect(c.y).toBeGreaterThan(b.y);
    expect(a.y).toBe((b.y + c.y) / 2);
  });

  it("places a shared child once and links it to every parent", () => {
    const { nodes, links } = layout(["a", "b", "c"], [["a", "c"], ["b", "c"]]);

    expect(nodes.map((node) => node.id)).toEqual(["a", "c", "b"]);
    expect(links.map(({ id, isRefer }) => [id, isRefer])).toEqual([["a-c", false], ["b-c", true]]);
    expect(new Set(nodes.map((node) => `${node.x}:${node.y}`)).size).toBe(3);
  });

  it("covers every node with its size", () => {
    const { nodes, width, height } = layout(["a", "b"], []);

    expect(width).toBeGreaterThan(Math.max(...nodes.map((node) => node.x)));
    expect(height).toBeGreaterThan(Math.max(...nodes.map((node) => node.y)));
  });
});
