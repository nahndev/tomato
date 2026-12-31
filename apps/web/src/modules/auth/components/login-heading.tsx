import { Typography } from "@tomato/ui";

interface LoginHeadingProps {
  title: string;
  description: string;
}

export function LoginHeading({ title, description }: LoginHeadingProps) {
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
