import { Badge, Typography } from "@tomato/ui";
import { QUESTION_TYPE_LABELS, QuestionType } from "../../exam.constants";
import type { TestKit } from "../../exam.types";

export function QuestionTypeCounts({ typeCounts }: Pick<TestKit, "typeCounts">) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {Object.values(QuestionType)
        .filter((type) => typeCounts[type] > 0)
        .map((type) => (
          <Badge key={type} className="neutral">
            <Typography>{`${QUESTION_TYPE_LABELS[type]}: ${typeCounts[type]}`}</Typography>
          </Badge>
        ))}
    </div>
  );
}
