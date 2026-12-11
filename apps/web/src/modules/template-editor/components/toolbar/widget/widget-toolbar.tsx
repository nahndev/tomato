"use client";

import { useDragDropMonitor, useDraggable } from "@dnd-kit/react";
import { ScrollArea, Typography, cn } from "@tomato/ui";
import { generateId } from "@tomato/protocol";
import { useMemo, useState } from "react";
import {
  EditorIcon,
  WIDGET_GROUP_LABELS,
  WIDGET_GROUP_ORDER,
  WidgetItemList,
  type WidgetItemDefinition,
} from "@/modules/template-widget";
import { useTemplateSnapshot } from "../../provider/template-snapshot-provider";
import { useWidgetActions } from "../../../sync/hooks/use-widget-actions";
import { useSelectedWidget, useSelectWidget } from "../../provider/widget-selection-provider";

interface WidgetCreationButtonProps {
  definition: WidgetItemDefinition;
}

function WidgetCreationButton({ definition }: WidgetCreationButtonProps) {
  const selected = useSelectedWidget();
  const select = useSelectWidget();
  const [id, setId] = useState(() => generateId());
  const { addWidget } = useWidgetActions();
  const { ref: draggableRef, isDragging } = useDraggable({ id });

  function handleAddWidget() {
    addWidget(id, definition.type, selected);
    select(id);
  }

  useDragDropMonitor({
    onDragStart({ operation: { source } }) {
      if (source && source.id === id) handleAddWidget();
    },
    onDragEnd() {
      setId(generateId());
    },
  });

  return (
    <button
      ref={draggableRef}
      type="button"
      onClick={handleAddWidget}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left text-sm motion-base hover:bg-muted focus-ring",
        isDragging && "bg-card shadow-lg ring-1 ring-border",
      )}
    >
      <div className="flex size-7 shrink-0 items-center justify-center rounded bg-primary/10">
        <EditorIcon icon={definition.icon} className="size-3.5 text-primary" />
      </div>
      <div>
        <Typography as="p" className="leading-none font-medium">{definition.label}</Typography>
        <Typography as="p" className="mt-0.5 text-xs text-muted-foreground">{definition.description}</Typography>
      </div>
    </button>
  );
}

export function WidgetToolbar() {
  const widgets = useTemplateSnapshot((snapshot) => snapshot.widgets);
  const widgetCount = Object.keys(widgets).length;

  const groups = useMemo(
    () =>
      WIDGET_GROUP_ORDER.map((group) => ({
        group,
        definitions: WidgetItemList.filter((definition) => definition.group === group),
      })).filter(({ definitions }) => definitions.length > 0),
    [],
  );

  return (
    <ScrollArea className="size-full">
      {groups.map(({ group, definitions }) => (
        <div key={group} className="flex flex-col gap-1 py-2">
          <Typography as="h6" className="px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {WIDGET_GROUP_LABELS[group]}
          </Typography>
          {definitions.map((definition) => (
            <WidgetCreationButton key={definition.type + widgetCount} definition={definition} />
          ))}
        </div>
      ))}
    </ScrollArea>
  );
}
