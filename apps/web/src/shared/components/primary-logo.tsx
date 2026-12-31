import { Typography } from "@tomato/ui";
import Image from "next/image";
import { BrandMark } from "./brand-mark";

export function PrimaryLogo({ subtitle }: { subtitle?: string }) {
  return (
    <>
      <BrandMark />
      <Image src="/logo-bar.svg" alt="" width={134} height={36} priority />
      {subtitle && <Typography className="self-end truncate text-sm font-medium text-muted-foreground">{subtitle}</Typography>}
    </>
  );
}
