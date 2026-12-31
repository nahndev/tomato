"use client";

import { PageActionPortal } from "@/modules/system";
import { DragDropProvider, type DragEndEvent } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { Button, DataState, toast, Typography } from "@tomato/ui";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import type { Question } from "../../exam.types";
import { useQuestions } from "../../hooks/use-questions";
import { QuestionCard } from "./question-card";
import { QuestionFormDialog } from "./question-form-dialog";

export function QuestionList({ testKitId }: { testKitId: string }) {
  const { questions, isLoading, hasError, add, edit, remove, move } = useQuestions(testKitId);
  const [edited, setEdited] = useState<Question | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  function openForm(question: Question | null) {
    setEdited(question);
    setIsFormOpen(true);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { source, target, canceled } = event.operation;
    if (canceled || typeof source?.id !== "string" || !target || !isSortable(target)) return;
    move(source.id, target.index).catch(() => toast.error("Could not reorder the questions"));
  }

  return (
    <>
      <PageActionPortal>
        <Button onClick={() => openForm(null)}>
          <PlusIcon />
          <Typography>New question</Typography>
        </Button>
      </PageActionPortal>
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={questions.length === 0}
        errorMessage="Could not load the questions."
        emptyMessage="No questions yet."
      >
        <DragDropProvider onDragEnd={handleDragEnd}>
          <ol className="flex flex-col gap-2">
            {questions.map((question, index) => (
              <QuestionCard
                key={question.id}
                question={question}
                index={index}
                onOpen={() => openForm(question)}
                onDelete={() => remove(question.id).catch(() => toast.error("Could not delete the question"))}
              />
            ))}
          </ol>
        </DragDropProvider>
      </DataState>
      <QuestionFormDialog
        isOpen={isFormOpen}
        question={edited}
        onSubmit={(input) => (edited ? edit(edited.id, input) : add(input))}
        onClose={() => setIsFormOpen(false)}
      />
    </>
  );
}
