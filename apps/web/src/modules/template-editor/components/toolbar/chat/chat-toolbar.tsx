"use client";

import {
  CopilotChat,
  useConfigureSuggestions,
} from "@copilotkit/react-core/v2";
import { Typography, cn } from "@tomato/ui";
import { SparklesIcon } from "lucide-react";
import { forwardRef, type HTMLAttributes, type ReactElement } from "react";

interface ChatWelcomeScreenProps {
  input: ReactElement;
  suggestionView: ReactElement;
}

function ChatWelcomeScreen({ input, suggestionView }: ChatWelcomeScreenProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <SparklesIcon className="size-5" />
        </div>
        <Typography as="h2" className="text-base font-semibold text-foreground">
          Edit with the assistant
        </Typography>
        <Typography as="p" className="max-w-64 text-sm text-muted-foreground">
          Describe the widgets to add, remove or change, and the assistant
          updates this template.
        </Typography>
      </div>
      <div className="flex flex-col gap-3 px-3 pt-3">
        {suggestionView}
        {input}
      </div>
    </div>
  );
}

const SuggestionList = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(function SuggestionList({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      className={cn("flex flex-wrap gap-2", className)}
      {...props}
    />
  );
});

export function ChatToolbar() {
  useConfigureSuggestions(
    {
      suggestions: [],
    },
    [],
  );

  return (
    <div className="h-full overflow-hidden">
      <CopilotChat
        className="h-full"
        welcomeScreen={ChatWelcomeScreen}
        suggestionView={{ container: SuggestionList }}
        input={{ addMenuButton: () => null }}
        labels={{
          chatInputPlaceholder: "Ask for a change…",
          chatDisclaimerText:
            "AI can make mistakes. Review changes before saving.",
        }}
      />
    </div>
  );
}
