import { Button, Input, Label, Typography } from "@tomato/ui";
import { useState } from "react";
import { LoginHeading } from "./login-heading";

interface PinLoginProps {
  onBack: () => void;
}

export function PinLogin({ onBack }: PinLoginProps) {
  const [pin, setPin] = useState("");

  return (
    <div className="flex flex-col gap-4">
      <LoginHeading title="Log in with your PIN" description="PIN login is not available yet." />
      <div className="flex flex-col gap-2">
        <Label htmlFor="pin">
          <Typography>PIN</Typography>
        </Label>
        <Input
          id="pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={pin}
          onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
        />
      </div>
      <Button disabled>
        <Typography>Log in</Typography>
      </Button>
      <Button variant="ghost" onClick={onBack}>
        <Typography>Other ways to log in</Typography>
      </Button>
    </div>
  );
}
