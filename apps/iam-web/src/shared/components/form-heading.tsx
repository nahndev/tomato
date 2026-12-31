import { Typography } from "@tomato/ui";

interface FormHeadingProps {
  title: string;
  description: string;
}

export function FormHeading({ title, description }: FormHeadingProps) {
  return (
    <div className="flex flex-col gap-1">
      <Typography as="h1" className="text-lg font-semibold">
        {title}
      </Typography>
      <Typography as="p" className="text-sm text-muted-foreground">
        {description}
      </Typography>
    </div>
  );
}
