import { Label, Textarea, Typography } from "@tomato/ui";
import { useId } from "react";

interface UrisFieldProps {
  label: string;
  hint: string;
  placeholder: string;
  isRequired?: boolean;
  value: string;
  onChange: (value: string) => void;
}

export function UrisField({ label, hint, placeholder, isRequired, value, onChange }: UrisFieldProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        <Typography>{label}</Typography>
      </Label>
      <Textarea
        id={id}
        required={isRequired}
        spellCheck={false}
        placeholder={placeholder}
        aria-describedby={`${id}-hint`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <Typography as="p" id={`${id}-hint`} className="text-sm text-muted-foreground">
        {hint}
      </Typography>
    </div>
  );
}
