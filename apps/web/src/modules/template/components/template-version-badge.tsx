import { Badge, Typography } from "@tomato/ui";

export function TemplateVersionBadge({ version }: { version?: string }) {
  return version ? (
    <Badge className="success"><Typography>v{version}</Typography></Badge>
  ) : (
    <Badge className="neutral"><Typography>Not published</Typography></Badge>
  );
}
