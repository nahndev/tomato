import { Badge, Typography } from "@tomato/ui";
import { CertificationDisplayBadge } from "../certification.constants";
import type { Certification } from "../certification.types";
import { getDisplay } from "../certification.utils";

export function CertificationBadge({ certification }: { certification: Certification }) {
  const { label, className } = CertificationDisplayBadge[getDisplay(certification)];

  return (
    <Badge className={className}>
      <Typography>{label}</Typography>
    </Badge>
  );
}
