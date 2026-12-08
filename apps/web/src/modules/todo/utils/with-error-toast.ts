import { toast } from "@tomato/ui";

// Runs `action`, telling the user when it fails.
export function withErrorToast<Args extends unknown[]>(action: (...args: Args) => Promise<void>, message: string) {
  return async (...args: Args) => {
    try {
      await action(...args);
    } catch {
      toast.error(message);
    }
  };
}
