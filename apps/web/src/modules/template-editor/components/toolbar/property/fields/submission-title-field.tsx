"use client";

import { WidgetType } from "@/shared/constants/template.constants";
import { Checkbox, Label, Typography } from "@tomato/ui";
import type { TemplateSnapshot } from "@/shared/types/template.types";
import type { PropertyFieldProps } from "../../../../template-editor.types";
import { findContainerWidgetId } from "../../../../utils/container-widget";
import { useTemplateSnapshot } from "../../../provider/template-snapshot-provider";

/** A widget in a mixed or repeat view has one value per tab, which the api does not read. */
function hasValuePerTab({ widgets, widgetToSession }: TemplateSnapshot, widgetId: string): boolean {
  let sessionId = widgetToSession[widgetId];
  while (sessionId) {
    const containerId = findContainerWidgetId(widgets, sessionId);
    if (!containerId) return false;
    if (widgets[containerId].type !== WidgetType.CANVAS) return true;
    sessionId = widgetToSession[containerId];
  }
  return false;
}

export function SubmissionTitleField({ widgetId, value, onChange }: PropertyFieldProps<"isSubmissionTitle">) {
  const isUnavailable = useTemplateSnapshot((snapshot) => hasValuePerTab(snapshot, widgetId));

  return (
    <div className="flex items-start gap-2">
      <Checkbox
        id="prop-submission-title"
        checked={Boolean(value)}
        disabled={isUnavailable && !value}
        onCheckedChange={(checked) => onChange(checked === true)}
      />
      <div className="flex flex-col gap-1">
        <Label htmlFor="prop-submission-title">
          <Typography>Use as submission title</Typography>
        </Label>
        <Typography as="p" className="text-xs text-muted-foreground">
          {isUnavailable
            ? "Not available inside a mixed or repeat view."
            : "The value of this widget names the submission. Replaces the widget used before."}
        </Typography>
      </div>
    </div>
  );
}
