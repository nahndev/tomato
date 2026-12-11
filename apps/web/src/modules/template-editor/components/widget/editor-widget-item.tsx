"use client";

import type { Widget } from "@/shared/types/template.types";
import { WidgetView } from "@/modules/template-widget";
import { useItemState } from "@tomato/grid";
import { Button, cn, Typography } from "@tomato/ui";
import { Trash2Icon } from "lucide-react";
import type { PropsWithChildren } from "react";
import { TemplateMode } from "../../template-editor.constants";
import { useWidgetActions } from "../../sync/hooks/use-widget-actions";
import { useTemplateMode } from "../provider/template-mode-provider";
import {
  useIsWidgetSelected,
  useToggleWidget,
} from "../provider/widget-selection-provider";
import { EditorWidgetComponents } from "./editor-widget-registry";
import { isContainerWidget } from "../../utils/container-widget";

interface EditorWidgetItemProps {
  widget: Widget;
}

function WidgetSelectionFrame({
  widget,
  children,
}: PropsWithChildren<EditorWidgetItemProps>) {
  const mode = useTemplateMode();
  const { removeWidget } = useWidgetActions();
  const isSelected = useIsWidgetSelected(widget.id);
  const toggle = useToggleWidget();
  const isSelectionVisible = mode === TemplateMode.EDIT && isSelected;
  const isContainer = isContainerWidget(widget.type);
  const isDragging = useItemState((state) => state.isDragging);

  return (
    <div
      // An outline takes no space, so the widget sits exactly as in the filled form
      className={cn(
        "relative cursor-pointer outline-1 -outline-offset-1 outline-dashed",
        isSelectionVisible ? "z-10 outline-primary" : "outline-transparent",
      )}
      onClick={(event) => {
        event.stopPropagation();
        toggle(widget.id);
      }}
    >
      <div
        inert={!isContainer}
        className={cn(
          "min-w-0 flex-1 rounded-md bg-card motion-base",
          isDragging && "shadow-xl ring-1 ring-primary/40",
        )}
      >
        {children}
      </div>
      {isSelectionVisible && (
        <div className="absolute bottom-full flex w-full flex-row items-center gap-2">
          <div className="bg-primary px-1 py-0.5">
            <Typography
              as="p"
              className="truncate text-xs text-primary-foreground"
            >
              {widget.label || "(no label)"}
            </Typography>
          </div>
          <div className="flex-1" />
          <Button
            size="icon-xs"
            variant="destructive"
            className="rounded-none"
            aria-label="Remove widget"
            onClick={(event) => {
              event.stopPropagation();
              removeWidget(widget.id);
            }}
          >
            <Trash2Icon />
          </Button>
        </div>
      )}
    </div>
  );
}

export function EditorWidgetItem({ widget }: EditorWidgetItemProps) {
  const Component = EditorWidgetComponents[widget.type];
  return (
    <WidgetSelectionFrame widget={widget}>
      <WidgetView widget={widget}>
        <Component widget={widget} />
      </WidgetView>
    </WidgetSelectionFrame>
  );
}
