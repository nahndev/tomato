"use client";

import { AutoFocusPlugin } from "@lexical/react/LexicalAutoFocusPlugin";
import { type InitialConfigType, LexicalComposer } from "@lexical/react/LexicalComposer";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { PlainTextPlugin } from "@lexical/react/LexicalPlainTextPlugin";
import { Typography } from "@tomato/ui";
import { TimeTokenNode } from "./time-token-node";
import { TimeTokenPlugin } from "./time-token-plugin";

const initialConfig: InitialConfigType = {
  namespace: "todo-title",
  nodes: [TimeTokenNode],
  onError: (error) => {
    throw error;
  },
};

interface TodoTitleEditorProps {
  placeholder: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
}

export function TodoTitleEditor({ placeholder, onChange, onSubmit }: TodoTitleEditorProps) {
  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="relative min-w-0 flex-1">
        <PlainTextPlugin
          contentEditable={
            <ContentEditable
              aria-label="Todo"
              aria-placeholder={placeholder}
              placeholder={
                <Typography className="pointer-events-none absolute inset-x-3 top-1/2 -translate-y-1/2 truncate text-sm text-muted-foreground">
                  {placeholder}
                </Typography>
              }
              className="h-10 w-full overflow-hidden rounded-lg border border-input bg-background px-3 py-2.5 text-sm whitespace-pre text-foreground motion-base hover:border-[color-mix(in_oklab,var(--input)_70%,var(--foreground))] focus-visible:border-focus focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--focus)_25%,transparent)] focus-visible:outline-hidden"
            />
          }
          ErrorBoundary={LexicalErrorBoundary}
        />
        <AutoFocusPlugin />
        <TimeTokenPlugin onChange={onChange} onSubmit={onSubmit} />
      </div>
    </LexicalComposer>
  );
}
