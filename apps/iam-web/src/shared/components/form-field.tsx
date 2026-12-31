import { Input, Label, Typography } from "@tomato/ui";
import { type ComponentProps, useId } from "react";

interface FormFieldProps extends Omit<ComponentProps<typeof Input>, "id" | "onChange"> {
  label: string;
  hint?: string;
  error?: string | null;
  onChange: (value: string) => void;
}

export function FormField({ label, hint, error, onChange, ...props }: FormFieldProps) {
  const id = useId();
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        <Typography>{label}</Typography>
      </Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${id}-message` : undefined}
        onChange={(event) => onChange(event.target.value)}
        {...props}
      />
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
