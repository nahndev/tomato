import type { Template } from "@/shared/types/template.types";
import {
  Button,
  ConfirmDialog,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Typography,
} from "@tomato/ui";
import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface TemplateMenuProps {
  template: Template;
  className?: string;
  onDelete: (id: string) => void;
}

export function TemplateMenu({ template, className, onDelete }: TemplateMenuProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`More for ${template.name}`}
            className={cn("z-10 bg-card/80 text-muted-foreground backdrop-blur-sm", className)}
          >
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={`/templates/${template.id}`}>
              <PencilIcon />
              <Typography>Edit</Typography>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => setIsConfirmOpen(true)}>
            <Trash2Icon />
            <Typography>Delete</Typography>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={`Delete “${template.name}”?`}
        description="This action cannot be undone."
        destructive="Delete"
        onDestructive={() => onDelete(template.id)}
      />
    </>
  );
}
