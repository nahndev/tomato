import { AutoSaveIndicator } from "@/shared/components/auto-save-indicator";
import { AutoSaveStatus } from "@/shared/hooks/use-auto-save";
import { Typography } from "@tomato/ui";

interface SettingSaveStatusProps {
  status: AutoSaveStatus;
  invalidMessage?: string;
}

export function SettingSaveStatus({ status, invalidMessage }: SettingSaveStatusProps) {
  return (
    <div role="status" className="flex shrink-0 items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground">
      {status === AutoSaveStatus.IDLE && !invalidMessage ? (
        <Typography>Changes save automatically</Typography>
      ) : (
        <AutoSaveIndicator status={status} errorMessage="Could not save" invalidMessage={invalidMessage} />
      )}
    </div>
  );
}
