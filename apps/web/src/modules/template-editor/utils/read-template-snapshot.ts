import { type WidgetBehaviorType } from "@/shared/constants/template.constants";
import type { GridLayout, Session, TemplateSnapshot, Widget, WidgetLink } from "@/shared/types/template.types";
import type * as Y from "yjs";
import { TemplateDocKey } from "../template-editor.constants";

export function readTemplateSnapshot(doc: Y.Doc): TemplateSnapshot {
  return {
    name: doc.getText(TemplateDocKey.NAME).toString(),
    widgets: Object.fromEntries(doc.getMap<Widget>(TemplateDocKey.WIDGETS).entries()),
    sessions: Object.fromEntries(doc.getMap<Session>(TemplateDocKey.SESSIONS).entries()),
    layouts: Object.fromEntries(doc.getMap<GridLayout>(TemplateDocKey.LAYOUTS).entries()),
    widgetToSession: Object.fromEntries(doc.getMap<string>(TemplateDocKey.WIDGET_TO_SESSION).entries()),
    links: Object.fromEntries(doc.getMap<WidgetLink>(TemplateDocKey.LINKS).entries()),
    behaviors: Object.fromEntries(doc.getMap<WidgetBehaviorType[]>(TemplateDocKey.BEHAVIORS).entries()),
  };
}
