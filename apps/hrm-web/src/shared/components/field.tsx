import { Label, Typography } from "@tomato/ui";
import { type ReactNode, useId } from "react";

interface FieldControlProps {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string | null;
  children: (props: FieldControlProps) => ReactNode;
}

export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const message = error ?? hint;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>
        <Typography>{label}</Typography>
      </Label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": message ? `${id}-message` : undefined,
      })}
      {message && (
        <Typography
          as="p"
          id={`${id}-message`}
          role={error ? "alert" : undefined}
          className={error ? "text-sm text-danger" : "text-sm text-muted-foreground"}
        >
          {message}
        </Typography>
      )}
    </div>
  );
}
