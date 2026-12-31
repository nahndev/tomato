import { Button, Typography } from "@tomato/ui";
import { NfcIcon } from "lucide-react";
import { LoginHeading } from "./login-heading";

interface RfidLoginProps {
  onBack: () => void;
}

export function RfidLogin({ onBack }: RfidLoginProps) {
  return (
    <div className="flex flex-col gap-4">
      <LoginHeading title="Log in with your card" description="RFID login is not available yet." />
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border p-8 text-muted-foreground">
        <NfcIcon className="size-12" strokeWidth={1.5} />
        <Typography as="p" className="text-sm">
          Hold your card near the reader.
        </Typography>
      </div>
      <Button variant="ghost" onClick={onBack}>
        <Typography>Other ways to log in</Typography>
      </Button>
    </div>
  );
}
