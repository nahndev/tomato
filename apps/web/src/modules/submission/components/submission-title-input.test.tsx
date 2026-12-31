import { SubmissionDocKey, SubmissionDocMetaKey } from "@tomato/constants";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type * as Y from "yjs";
import { SubmissionDocProvider } from "./submission-doc-provider";
import { SubmissionTitleInput } from "./submission-title-input";

const collab = vi.hoisted(() => ({ doc: null as unknown, storedTitle: undefined as string | undefined }));

vi.mock("@hocuspocus/provider", () => ({
  HocuspocusProvider: class {
    constructor({ document, onSynced }: { document: Y.Doc; onSynced: () => void }) {
      collab.doc = document;
      if (collab.storedTitle !== undefined) document.getMap("meta").set("title", collab.storedTitle);
      queueMicrotask(onSynced);
    }
    destroy() {}
  },
}));

function getStoredTitle() {
  return (collab.doc as Y.Doc).getMap(SubmissionDocKey.META).get(SubmissionDocMetaKey.TITLE);
}

async function renderInput(storedTitle?: string) {
  collab.storedTitle = storedTitle;
  render(
    <SubmissionDocProvider submissionId="s1">
      <SubmissionTitleInput initialTitle="Intake of Ada" placeholder="Intake" />
    </SubmissionDocProvider>,
  );
  return screen.findByRole("textbox", { name: "Submission title" });
}

describe("SubmissionTitleInput", () => {
  it("shows the title given at creation without writing it to the document", async () => {
    const input = await renderInput();

    await userEvent.click(input);
    await userEvent.tab();

    expect(input).toHaveValue("Intake of Ada");
    expect(getStoredTitle()).toBeUndefined();
  });

  it("prefers the title of the document", async () => {
    expect(await renderInput("Renamed")).toHaveValue("Renamed");
  });

  it("stays empty once the title is cleared", async () => {
    const input = await renderInput();

    await userEvent.clear(input);
    await userEvent.tab();

    expect(input).toHaveValue("");
    expect(getStoredTitle()).toBe("");
  });
});
