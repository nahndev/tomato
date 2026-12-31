"use client";

import { Checkbox, Label, Typography } from "@tomato/ui";
import type { PropertyFieldProps } from "../../../../template-editor.types";

export function ShowHistoryField({ value, onChange }: PropertyFieldProps<"isShowHistory">) {
  return (
    <div className="flex items-start gap-2">
      <Checkbox id="prop-show-history" checked={Boolean(value)} onCheckedChange={(checked) => onChange(checked === true)} />
      <div className="flex flex-col gap-1">
        <Label htmlFor="prop-show-history">
          <Typography>Show click history</Typography>
        </Label>
        <Typography as="p" className="text-xs text-muted-foreground">
          Lists who clicked the button and when, below it.
        </Typography>
      </div>
    </div>
  );
}
