"use client";

import { Button, toast, Typography } from "@tomato/ui";
import { LogOutIcon } from "lucide-react";
import { useState } from "react";
import { logout } from "../services/auth.service";

export function LogoutButton() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      window.location.assign("/login");
    } catch {
      toast.error("Could not log out");
      setIsLoggingOut(false);
    }
  }

  return (
    <Button variant="ghost" size="sm" disabled={isLoggingOut} onClick={() => void handleLogout()}>
      <LogOutIcon />
      <Typography>Log out</Typography>
    </Button>
  );
}
