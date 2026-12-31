import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QuestionType } from "../../exam.constants";
import type { Question } from "../../exam.types";
import { QuestionFormDialog } from "./question-form-dialog";

const OPTIONS = [
  { id: "a", label: "Red" },
  { id: "b", label: "Blue" },
];
const QUESTIONS: Question[] = [
  { id: "1", type: QuestionType.SINGLE_CHOICE, content: "Which one?", options: OPTIONS, answer: "a" },
  { id: "2", type: QuestionType.MULTIPLE_CHOICE, content: "Which ones?", options: OPTIONS, answer: ["a", "b"] },
  { id: "3", type: QuestionType.TRUE_FALSE, content: "Sure?", options: [], answer: false },
  { id: "4", type: QuestionType.SHORT_TEXT, content: "Capital?", options: [], answer: ["Paris", "Lutetia"] },
];

describe("QuestionFormDialog", () => {
  const onSubmit = vi.fn();
  const onClose = vi.fn();

  function openForm(question: Question | null) {
    render(<QuestionFormDialog isOpen question={question} onSubmit={onSubmit} onClose={onClose} />);
    return userEvent.setup();
  }

  beforeEach(() => {
    vi.resetAllMocks();
    onSubmit.mockResolvedValue(undefined);
  });

  it.each(QUESTIONS)("opens and saves a $type unchanged", async (question) => {
    const user = openForm(question);
    await user.click(screen.getByRole("button", { name: "Save" }));

    const { type, content, options, answer } = question;
    expect(onSubmit).toHaveBeenCalledWith({ type, content, options, answer });
    expect(onClose).toHaveBeenCalled();
  });

  it("refuses a choice without a correct option", async () => {
    const user = openForm(null);
    await user.type(screen.getByLabelText("Question"), "Which one?");
    await user.type(screen.getByLabelText("Option 1"), "Red");
    await user.type(screen.getByLabelText("Option 2"), "Blue");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Choose the correct option.");
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole("radio", { name: "Option 2 is correct" }));
    await user.click(screen.getByRole("button", { name: "Add" }));
    const [{ options, answer }] = onSubmit.mock.calls[0];
    expect(answer).toBe(options[1].id);
  });

  it("forgets the answer of a removed option, and needs two options", async () => {
    const user = openForm(QUESTIONS[0]);
    await user.click(screen.getByRole("button", { name: "Remove option 1" }));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(screen.getAllByRole("alert").map(({ textContent }) => textContent)).toEqual([
      "Add at least 2 options.",
      "Choose the correct option.",
    ]);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("stays open when the question could not be saved", async () => {
    onSubmit.mockRejectedValue(new Error());
    const user = openForm(QUESTIONS[2]);
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save the question.");
    expect(onClose).not.toHaveBeenCalled();
  });
});
