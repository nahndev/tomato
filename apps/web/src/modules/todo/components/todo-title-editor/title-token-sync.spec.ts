import { $createParagraphNode, $createTextNode, $getRoot, $getSelection, $isRangeSelection, createEditor } from "lexical";
import { describe, expect, it } from "vitest";
import { $isTagTokenNode, TagTokenNode } from "./tag-token-node";
import { $isTimeTokenNode, TimeTokenNode } from "./time-token-node";
import { $syncTitleTokens } from "./title-token-sync";

function setup(text: string, caret = text.length) {
  const editor = createEditor({ nodes: [TimeTokenNode, TagTokenNode], onError: (error) => { throw error; } });
  editor.update(
    () => {
      const textNode = $createTextNode(text);
      $getRoot().append($createParagraphNode().append(textNode));
      textNode.select(caret, caret);
    },
    { discrete: true },
  );
  editor.update($syncTitleTokens, { discrete: true });
  return editor;
}

function readSegments(editor: ReturnType<typeof createEditor>) {
  return editor.getEditorState().read(() =>
    $getRoot()
      .getAllTextNodes()
      .map((node) => [node.getTextContent(), $isTimeTokenNode(node)]),
  );
}

describe("$syncTitleTokens", () => {
  it("splits the detected time info into token nodes", () => {
    expect(readSegments(setup("Demo 22/12 at 14:00 notes"))).toEqual([
      ["Demo ", false],
      ["22/12", true],
      [" ", false],
      ["at 14:00", true],
      [" notes", false],
    ]);
  });

  it("splits the tags into tag token nodes", () => {
    const editor = setup("#design review tomorrow");
    const kinds = editor.getEditorState().read(() =>
      $getRoot()
        .getAllTextNodes()
        .map((node) => [node.getTextContent(), $isTagTokenNode(node), $isTimeTokenNode(node)]),
    );
    expect(kinds).toEqual([
      ["#design", true, false],
      [" review ", false, false],
      ["tomorrow", false, true],
    ]);
  });

  it("turns a token back into plain text when it is no longer valid", () => {
    const editor = setup("Call tomorrow");
    editor.update(
      () => {
        const token = $getRoot().getAllTextNodes().find($isTimeTokenNode);
        token?.setTextContent("tomorrowx");
      },
      { discrete: true },
    );
    editor.update($syncTitleTokens, { discrete: true });
    expect(readSegments(editor)).toEqual([["Call tomorrowx", false]]);
  });

  it("keeps the caret at the same text offset", () => {
    const editor = setup("Call tomorrow please", 8);
    const caret = editor.getEditorState().read(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) return null;
      return [selection.anchor.getNode().getTextContent(), selection.anchor.offset];
    });
    expect(caret).toEqual(["tomorrow", 3]);
  });
});
