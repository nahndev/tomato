import type { SubmissionDependency } from "@/modules/submission-dependency";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Graph } from "../utils/graph";
import { SubmissionBreadcrumb } from "./submission-breadcrumb";
import { SubmissionHierarchyDialog } from "./submission-hierarchy-dialog";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

function createGraph(edges: [sourceId: string, targetId: string][]) {
  const ids = [...new Set(edges.flat())];
  return new Graph({
    nodes: ids.map((id) => ({ id, title: `Title ${id}` })),
    edges: edges.map(([sourceId, targetId]) => ({ id: `${sourceId}-${targetId}`, sourceId, targetId }) as SubmissionDependency),
  });
}

const GRAPH = createGraph([["a", "b"], ["b", "c"], ["a", "d"]]);

describe("SubmissionBreadcrumb", () => {
  beforeEach(() => push.mockClear());

  it("lists the ancestors as links, then the current submission", () => {
    render(<SubmissionBreadcrumb graph={GRAPH} submissionId="c">Current</SubmissionBreadcrumb>);

    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Title a", "Title b", "Current"]);
    expect(screen.getByRole("link", { name: "Title b" })).toHaveAttribute("href", "/submissions/b");
    expect(screen.queryByRole("button", { name: "Children of Title c" })).not.toBeInTheDocument();
  });

  it("lists the children on hover, and keeps the list open on click", async () => {
    render(<SubmissionBreadcrumb graph={GRAPH} submissionId="c">Current</SubmissionBreadcrumb>);

    const button = screen.getByRole("button", { name: "Children of Title a" });
    await userEvent.hover(button);
    expect(await screen.findByRole("menuitem", { name: "Title d" })).toHaveAttribute("href", "/submissions/d");

    await userEvent.click(button);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("opens a child that has children itself on click", async () => {
    render(<SubmissionBreadcrumb graph={GRAPH} submissionId="c">Current</SubmissionBreadcrumb>);
    await userEvent.click(screen.getByRole("button", { name: "Children of Title a" }));

    await userEvent.click(await screen.findByRole("menuitem", { name: "Title b" }));

    expect(push).toHaveBeenCalledExactlyOnceWith("/submissions/b");
    expect(await screen.findByRole("menuitem", { name: "Title c" })).toBeInTheDocument();
  });

  it("moves the middle ancestors of a long path into a menu", async () => {
    const graph = createGraph([["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"], ["e", "f"]]);
    render(<SubmissionBreadcrumb graph={graph} submissionId="f">Current</SubmissionBreadcrumb>);

    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(["Title a", "Title d", "Title e"]);
    await userEvent.click(screen.getByRole("button", { name: "Show hidden ancestors" }));
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Title b", "Title c"]);
  });
});

describe("SubmissionHierarchyDialog", () => {
  it("shows every submission, marks the current one and closes once one is picked", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    render(<SubmissionHierarchyDialog graph={GRAPH} hasError={false} submissionId="b" />);
    await userEvent.click(screen.getByRole("button", { name: "Show the hierarchy" }));

    const links = within(screen.getByRole("navigation", { name: "Hierarchy" })).getAllByRole("link");
    expect(links).toHaveLength(4);
    expect(links.filter((link) => link.getAttribute("aria-current") === "page")).toHaveLength(1);

    links[0].addEventListener("click", (event) => event.preventDefault());
    await userEvent.click(links[0]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
