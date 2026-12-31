"use client";

import { Checkbox, Label, Typography } from "@tomato/ui";
import type { PropertyFieldProps } from "../../../../template-editor.types";

export function OnceField({ value, onChange }: PropertyFieldProps<"isOnce">) {
  return (
    <div className="flex items-start gap-2">
      <Checkbox id="prop-once" checked={Boolean(value)} onCheckedChange={(checked) => onChange(checked === true)} />
      <div className="flex flex-col gap-1">
        <Label htmlFor="prop-once">
          <Typography>Click once</Typography>
        </Label>
        <Typography as="p" className="text-xs text-muted-foreground">
          The button is disabled for everyone after its first click in a submission.
        </Typography>
      </div>
    </div>
  );
}
