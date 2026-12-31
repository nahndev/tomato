import { Input } from "@tomato/ui";
import type { ComponentProps } from "react";
import { Field } from "./field";

interface FormFieldProps extends Omit<ComponentProps<typeof Input>, "id" | "onChange"> {
  label: string;
  hint?: string;
  error?: string | null;
  onChange: (value: string) => void;
}

export function FormField({ label, hint, error, onChange, ...props }: FormFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(controlProps) => <Input {...controlProps} onChange={(event) => onChange(event.target.value)} {...props} />}
    </Field>
  );
}
