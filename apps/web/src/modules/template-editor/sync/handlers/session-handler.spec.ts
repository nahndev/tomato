import { SessionNestedType, WidgetType } from "@/shared/constants/template.constants";
import { describe, expect, it, vi } from "vitest";
import { SyncDoc } from "@/shared/lib/sync";
import { SessionRemovedEvent } from "../sync.events";
import { LayoutHandler } from "./layout-handler";
import { SessionHandler } from "./session-handler";
import { WidgetHandler } from "./widget-handler";

function createHandlers() {
  const syncDoc = new SyncDoc();
  const sessionHandler = syncDoc.registerHandler(new SessionHandler(syncDoc));
  const widgetHandler = syncDoc.registerHandler(new WidgetHandler(syncDoc));
  const layoutHandler = syncDoc.registerHandler(new LayoutHandler(syncDoc));
  return { syncDoc, sessionHandler, widgetHandler, layoutHandler };
}

describe("SessionHandler.removeSession", () => {
  it("removes the session from the sessions map", () => {
    const { sessionHandler } = createHandlers();
    sessionHandler.addSession("s1", { name: "Section 1" });
    sessionHandler.addSession("s2", { name: "Section 2" });

    sessionHandler.removeSession("s2");

    expect(sessionHandler.getSession("s2")).toBeUndefined();
    expect(sessionHandler.getSession("s1")).toBeDefined();
  });

  it("cascade-deletes widgets of the removed session with their layout", () => {
    const { sessionHandler, widgetHandler, layoutHandler } = createHandlers();
    sessionHandler.addSession("s1", { name: "Section 1" });
    sessionHandler.addSession("s2", { name: "Section 2" });
    widgetHandler.addWidget("w1", WidgetType.TEXT, null);
    layoutHandler.setLayout("w1", "s2", {});

    sessionHandler.removeSession("s2");

    expect(widgetHandler.getWidget("w1")).toBeUndefined();
    expect(layoutHandler.getLayout("w1")).toBeUndefined();
  });

  it("leaves widgets belonging to other sessions untouched", () => {
    const { sessionHandler, widgetHandler, layoutHandler } = createHandlers();
    sessionHandler.addSession("s1", { name: "Section 1" });
    sessionHandler.addSession("s2", { name: "Section 2" });
    widgetHandler.addWidget("w1", WidgetType.TEXT, null);
    layoutHandler.setLayout("w1", "s1", {});

    sessionHandler.removeSession("s2");

    expect(widgetHandler.getWidget("w1")).toBeDefined();
    expect(layoutHandler.getLayout("w1")).toBeDefined();
  });

  it("refuses to remove the last remaining session", () => {
    const { sessionHandler } = createHandlers();
    sessionHandler.addSession("s1", { name: "Only session" });

    sessionHandler.removeSession("s1");

    expect(sessionHandler.getSession("s1")).toBeDefined();
  });

  it("emits a SessionRemovedEvent for the removed session", () => {
    const { syncDoc, sessionHandler } = createHandlers();
    sessionHandler.addSession("s1", { name: "Section 1" });
    sessionHandler.addSession("s2", { name: "Section 2" });
    const listener = vi.fn();
    syncDoc.on(SessionRemovedEvent, listener);

    sessionHandler.removeSession("s2");

    expect(listener).toHaveBeenCalledWith(expect.objectContaining({ sessionId: "s2" }));
  });

  it("does nothing when the session does not exist", () => {
    const { syncDoc, sessionHandler } = createHandlers();
    sessionHandler.addSession("s1", { name: "Section 1" });
    const listener = vi.fn();
    syncDoc.on(SessionRemovedEvent, listener);

    sessionHandler.removeSession("missing");

    expect(listener).not.toHaveBeenCalled();
  });
});

describe("SessionHandler.updateSession", () => {
  it("merges the patch into the session", () => {
    const { sessionHandler } = createHandlers();
    sessionHandler.addSession("s1", { name: "Section 1" });

    sessionHandler.updateSession("s1", { name: "Renamed" });

    expect(sessionHandler.getSession("s1")).toEqual({ id: "s1", name: "Renamed", idx: "a0" });
  });
});

describe("SessionHandler.addSession", () => {
  it("orders each new session after the last one", () => {
    const { sessionHandler } = createHandlers();
    sessionHandler.addSession("s1", { name: "Section 1" });
    sessionHandler.addSession("s2", { name: "Section 2" });
    sessionHandler.addSession("s3", { name: "Section 3" });

    const [idx1, idx2, idx3] = ["s1", "s2", "s3"].map((id) => sessionHandler.getSession(id)!.idx!);

    expect(idx1 < idx2 && idx2 < idx3).toBe(true);
  });

  it("orders a new session after the default one", () => {
    const { sessionHandler } = createHandlers();
    const defaultId = sessionHandler.getOrCreateDefaultSessionId();
    sessionHandler.addSession("s2", { name: "Section 2" });

    expect(sessionHandler.getSession(defaultId)!.idx! < sessionHandler.getSession("s2")!.idx!).toBe(true);
  });
});

describe("canvas widgets", () => {
  function createCanvas() {
    const handlers = createHandlers();
    handlers.sessionHandler.addSession("s1", { name: "Section 1" });
    handlers.widgetHandler.addWidget("canvas", WidgetType.CANVAS, null);
    const contentId = handlers.widgetHandler.getWidget("canvas")!.session!.id;
    return { ...handlers, contentId };
  }

  it("holds its content session itself, not in the sessions map", () => {
    const { sessionHandler, widgetHandler, layoutHandler, contentId } = createCanvas();

    expect(widgetHandler.getWidget("canvas")?.session?.nested).toEqual({ type: SessionNestedType.WIDGET, uuid: "canvas" });
    expect(sessionHandler.getSession(contentId)).toBeUndefined();
    expect(layoutHandler.getSessionId("canvas")).toBe("s1");
  });

  it("puts a widget added after a canvas child inside the canvas", () => {
    const { widgetHandler, layoutHandler, contentId } = createCanvas();
    widgetHandler.addWidget("w1", WidgetType.TEXT, null);
    layoutHandler.setLayout("w1", contentId, {});

    widgetHandler.addWidget("w2", WidgetType.TEXT, widgetHandler.getWidget("w1")!);

    expect(layoutHandler.getSessionId("w2")).toBe(contentId);
  });

  it("removes the widgets inside it with it", () => {
    const { widgetHandler, layoutHandler, contentId } = createCanvas();
    widgetHandler.addWidget("w1", WidgetType.TEXT, null);
    layoutHandler.setLayout("w1", contentId, {});

    widgetHandler.removeWidget("canvas");

    expect(widgetHandler.getWidget("w1")).toBeUndefined();
    expect(layoutHandler.getLayout("w1")).toBeUndefined();
  });

  it("is removed with its session", () => {
    const { sessionHandler, widgetHandler, layoutHandler, contentId } = createCanvas();
    sessionHandler.addSession("s2", { name: "Section 2" });
    widgetHandler.addWidget("w1", WidgetType.TEXT, null);
    layoutHandler.setLayout("w1", contentId, {});

    sessionHandler.removeSession("s1");

    expect(widgetHandler.getWidget("canvas")).toBeUndefined();
    expect(widgetHandler.getWidget("w1")).toBeUndefined();
  });
});
