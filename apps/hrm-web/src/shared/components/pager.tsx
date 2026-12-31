import { Button, Typography } from "@tomato/ui";

interface PagerProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}

export function Pager({ page, pageCount, onChange }: PagerProps) {
  if (pageCount <= 1 && page === 1) return null;

  return (
    <nav aria-label="Pages" className="flex items-center justify-end gap-3">
      <Button variant="outline" size="sm" disabled={page === 1} onClick={() => onChange(page - 1)}>
        <Typography>Previous</Typography>
      </Button>
      <Typography className="text-sm text-muted-foreground">
        Page {page} of {pageCount}
      </Typography>
      <Button variant="outline" size="sm" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
        <Typography>Next</Typography>
      </Button>
    </nav>
  );
}
