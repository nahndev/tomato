import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { describe, expect, it, vi } from "vitest";
import { ExamSidebar } from "./exam-sidebar";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));
vi.mock("@/modules/auth", () => ({ usePins: () => ({ isPinned: () => false, toggle: vi.fn() }) }));

describe("ExamSidebar", () => {
  it("shows the logo with its subtitle and a link back to the main application", () => {
    vi.mocked(usePathname).mockReturnValue("/exam");
    render(<ExamSidebar />);

    expect(screen.getByRole("link", { name: "Tomato Exam" })).toHaveAttribute("href", "/exam");
    expect(screen.getByText("Exam")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Tomato" })).toHaveAttribute("href", "/system");
  });

  it("selects only the open page, not My tests", () => {
    vi.mocked(usePathname).mockReturnValue("/exam/test-kits/1");
    render(<ExamSidebar />);

    expect(screen.getByRole("link", { name: "Test kits" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "My tests" })).not.toHaveAttribute("aria-current");
  });
});
