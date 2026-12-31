import type { Widget } from "@/shared/types/template.types";
import { SyncHandler, type OnSynced, type SyncDoc } from "@/shared/lib/sync";
import { WidgetItemList } from "@/modules/template-widget";
import { WidgetGroup } from "@/shared/constants/template.constants";
import { SYSTEM_WIDGET_ID_PREFIX, TemplateDocKey } from "../../template-editor.constants";
import { TemplateHandler } from "./template-handler";

const DEFAULT_WIDGET_ITEMS = WidgetItemList.filter((item) => item.group === WidgetGroup.DEFAULT);

/** Bypasses `WidgetHandler.addWidget` (no layout). Ids are deterministic so two clients seeding the same doc write the same keys. */
@SyncHandler()
export class TemplateInitHandler implements OnSynced {
  constructor(private readonly syncDoc: SyncDoc) {}

  onSynced(): void {
    const templateHandler = this.syncDoc.getHandler(TemplateHandler);
    const widgets = this.syncDoc.doc.getMap<Widget>(TemplateDocKey.WIDGETS);
    const missing = DEFAULT_WIDGET_ITEMS.filter(({ type }) => !widgets.has(`${SYSTEM_WIDGET_ID_PREFIX}${type}`));
    if (templateHandler.isReady() && missing.length === 0) return;

    this.syncDoc.doc.transact(() => {
      for (const { type, defaultSettings } of missing) {
        const id = `${SYSTEM_WIDGET_ID_PREFIX}${type}`;
        widgets.set(id, { id, type, ...defaultSettings });
      }
      if (!templateHandler.isReady()) templateHandler.markReady();
    });
  }
}
