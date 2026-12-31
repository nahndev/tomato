import { WidgetType } from "@/shared/constants/template.constants";
import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { TemplateDocKey } from "../../template-editor.constants";
import { createTemplateSyncDoc } from "../create-template-sync-doc";
import { TemplateHandler } from "./template-handler";

function widgetTypes(doc: Y.Doc): string[] {
  return [...doc.getMap<{ type: string }>(TemplateDocKey.WIDGETS).values()].map((widget) => widget.type).sort();
}

const DEFAULT_WIDGET_TYPES = [
  WidgetType.CREATED_AT,
  WidgetType.UPDATED_AT,
  WidgetType.TEMPLATE,
  WidgetType.SUBMISSION_TITLE,
  WidgetType.SUBMITTED_BY,
].sort();

describe("TemplateInitHandler", () => {
  it("seeds the system widgets once the doc has synced", () => {
    const syncDoc = createTemplateSyncDoc();

    syncDoc.synced();

    expect(widgetTypes(syncDoc.doc)).toEqual(DEFAULT_WIDGET_TYPES);
    expect(syncDoc.getHandler(TemplateHandler).isReady()).toBe(true);
  });

  it("does not seed again on a second sync", () => {
    const syncDoc = createTemplateSyncDoc();

    syncDoc.synced();
    const before = Y.encodeStateAsUpdate(syncDoc.doc);
    syncDoc.synced();

    expect(Y.encodeStateAsUpdate(syncDoc.doc)).toEqual(before);
  });

  it("does not duplicate the system widgets when two clients seed a fresh doc", () => {
    const first = createTemplateSyncDoc();
    const second = createTemplateSyncDoc();
    first.synced();
    second.synced();

    Y.applyUpdate(first.doc, Y.encodeStateAsUpdate(second.doc));

    expect(widgetTypes(first.doc)).toHaveLength(DEFAULT_WIDGET_TYPES.length);
  });

  it("adds the default widgets a ready doc is missing", () => {
    const syncDoc = createTemplateSyncDoc();
    syncDoc.synced();
    syncDoc.doc.getMap(TemplateDocKey.WIDGETS).delete(`system-${WidgetType.UPDATED_AT}`);

    syncDoc.synced();

    expect(widgetTypes(syncDoc.doc)).toEqual(DEFAULT_WIDGET_TYPES);
  });
});
