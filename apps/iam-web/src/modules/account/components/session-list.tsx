"use client";

import { Badge, Button, DataState, toast, Typography } from "@tomato/ui";
import { useTimeAgo } from "@tomato/use-relative-time";
import type { Session } from "../account.types";
import { describeDevice } from "../account.utils";
import { useSessions } from "../hooks/use-sessions";

interface SessionItemProps {
  session: Session;
  onRevoke: (id: string) => Promise<void>;
}

function SessionItem({ session, onRevoke }: SessionItemProps) {
  const lastUsed = useTimeAgo(session.lastUsedAt);
  const loggedIn = useTimeAgo(session.loggedInAt);
  const device = describeDevice(session.userAgent);

  return (
    <li className="flex items-center gap-4 border-b border-border px-6 py-4 last:border-b-0">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <Typography className="truncate text-sm font-medium">{device}</Typography>
          {session.isCurrent && (
            <Badge className="success">
              <Typography>This device</Typography>
            </Badge>
          )}
        </div>
        <Typography className="text-sm text-muted-foreground">
          Last used {lastUsed}
          {loggedIn && `, logged in ${loggedIn}`}
        </Typography>
      </div>
      {!session.isCurrent && (
        <Button variant="outline" size="sm" aria-label={`Log out ${device}`} onClick={() => void onRevoke(session.id)}>
          <Typography>Log out</Typography>
        </Button>
      )}
    </li>
  );
}

export function SessionList() {
  const { sessions, isLoading, hasError, revoke } = useSessions();

  async function handleRevoke(id: string) {
    try {
      await revoke(id);
      toast.success("Session logged out");
    } catch {
      toast.error("Could not log out the session");
    }
  }

  return (
    <section aria-labelledby="sessions-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Typography as="h2" id="sessions-heading" className="text-lg font-semibold">
          Sessions
        </Typography>
        <Typography as="p" className="text-sm text-muted-foreground">
          A session you log out loses access to the apps within 15 minutes.
        </Typography>
      </div>
      <DataState isLoading={isLoading} hasError={hasError} errorMessage="Could not load the sessions.">
        <ul className="rounded-lg bg-card shadow-card">
          {sessions.map((session) => (
            <SessionItem key={session.id} session={session} onRevoke={handleRevoke} />
          ))}
        </ul>
      </DataState>
    </section>
  );
}
