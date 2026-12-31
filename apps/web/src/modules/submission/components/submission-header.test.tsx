import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { SubmissionGraph } from "@/modules/submission-dependency";
import type { SubmissionDetail } from "../submission.types";
import { SubmissionHeader } from "./submission-header";

const graph = vi.hoisted(() => ({ data: undefined as SubmissionGraph | undefined }));

vi.mock("@/modules/submission-dependency", () => ({
  useSubmissionGraph: () => ({ data: graph.data, isError: false }),
  getSubmissionPath: (id: string) => `/submissions/${id}`,
}));
vi.mock("./submission-connection", () => ({ SubmissionConnection: () => null }));

it.each([
  { title: "Intake of Ada", expected: "Intake of Ada" },
  { title: "", expected: "Intake" },
])("shows the name as text that cannot be edited (title: '$title')", ({ title, expected }) => {
  const submission = { id: "s1", title, templateVersion: { version: "1.0.0", snapshot: { name: "Intake" } } };
  render(<SubmissionHeader submission={submission as unknown as SubmissionDetail} />);

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(expected);
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

it("follows the live title of the graph", () => {
  graph.data = { nodes: [{ id: "s1", title: "Order of Ada" }], edges: [] };
  const submission = { id: "s1", title: "Given", templateVersion: { version: "1.0.0", snapshot: { name: "Intake" } } };
  render(<SubmissionHeader submission={submission as unknown as SubmissionDetail} />);

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Order of Ada");
});
