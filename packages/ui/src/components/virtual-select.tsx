"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { Badge } from "./badge";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Input } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Typography } from "./typography";

const ITEM_HEIGHT = 36;
const GROUP_HEIGHT = 32;
const MAX_LIST_HEIGHT = 240;
const OVERSCAN = 6;
const MAX_TRIGGER_LABELS = 2;

interface VirtualSelectOption {
  value: string;
  label: string;
  /** Shorter text for the multiple select trigger, e.g. a name without its email. */
  shortLabel?: string;
  disabled?: boolean;
}

interface VirtualSelectProps {
  options: VirtualSelectOption[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  isDisabled?: boolean;
  renderOption?: (option: VirtualSelectOption) => ReactNode;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
}

interface VirtualMultiSelectProps extends Omit<VirtualSelectProps, "value" | "onValueChange"> {
  value: string[];
  onValueChange: (value: string[]) => void;
  /** `count` shows only the placeholder and the count, for tight places such as filter bars. */
  display?: "labels" | "count";
}

type ListRow =
  | { type: "group"; label: string; isFirst: boolean }
  | { type: "option"; option: VirtualSelectOption };

interface VirtualListProps {
  options: VirtualSelectOption[];
  selected: ReadonlySet<string>;
  /** Values listed first, in their own group (multiple selection). */
  pinned?: ReadonlySet<string>;
  isMultiple?: boolean;
  searchPlaceholder: string;
  emptyMessage: string;
  renderOption?: (option: VirtualSelectOption) => ReactNode;
  onSelect: (value: string) => void;
}

function toRows(options: VirtualSelectOption[], pinned?: ReadonlySet<string>): ListRow[] {
  const toOptionRow = (option: VirtualSelectOption): ListRow => ({ type: "option", option });
  if (!pinned || pinned.size === 0) return options.map(toOptionRow);

  const pinnedOptions = options.filter((option) => pinned.has(option.value));
  const others = options.filter((option) => !pinned.has(option.value));
  return [
    ...(pinnedOptions.length > 0
      ? [{ type: "group", label: `Selected (${pinnedOptions.length})`, isFirst: true } as const, ...pinnedOptions.map(toOptionRow)]
      : []),
    ...(others.length > 0
      ? [{ type: "group", label: "Others", isFirst: pinnedOptions.length === 0 } as const, ...others.map(toOptionRow)]
      : []),
  ];
}

function filterRows(options: VirtualSelectOption[], query: string, pinned?: ReadonlySet<string>): ListRow[] {
  const keyword = query.trim().toLowerCase();
  const filtered = keyword ? options.filter((option) => option.label.toLowerCase().includes(keyword)) : options;
  return toRows(filtered, pinned);
}

function isOptionRow(row: ListRow | undefined): row is Extract<ListRow, { type: "option" }> {
  return row?.type === "option";
}

function VirtualList({
  options,
  selected,
  pinned,
  isMultiple,
  searchPlaceholder,
  emptyMessage,
  renderOption,
  onSelect,
}: VirtualListProps) {
  const listId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");

  const rows = useMemo(() => filterRows(options, query, pinned), [options, pinned, query]);

  const [activeIndex, setActiveIndex] = useState(() => {
    const selectedIndex = isMultiple ? -1 : rows.findIndex((row) => isOptionRow(row) && selected.has(row.option.value));
    return selectedIndex > -1 ? selectedIndex : Math.max(0, rows.findIndex(isOptionRow));
  });

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: (index) => (rows[index].type === "group" ? GROUP_HEIGHT : ITEM_HEIGHT),
    overscan: OVERSCAN,
  });

  useEffect(() => {
    virtualizer.scrollToIndex(activeIndex);
    // Only on mount: jump to the selected option.
  }, []);

  function moveActive(step: 1 | -1) {
    for (let index = activeIndex + step; index >= 0 && index < rows.length; index += step) {
      if (isOptionRow(rows[index])) {
        setActiveIndex(index);
        virtualizer.scrollToIndex(index);
        return;
      }
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const row = rows[activeIndex];
      if (isOptionRow(row) && !row.option.disabled) onSelect(row.option.value);
    }
  }

  return (
    <div className="grid gap-1">
      <Input
        autoFocus
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(Math.max(0, filterRows(options, event.target.value, pinned).findIndex(isOptionRow)));
        }}
        onKeyDown={handleKeyDown}
        placeholder={searchPlaceholder}
        aria-label={searchPlaceholder}
        aria-controls={listId}
        className="h-8"
      />
      {rows.length === 0 ? (
        <Typography as="p" className="px-2 py-3 text-center text-sm text-muted-foreground">{emptyMessage}</Typography>
      ) : (
        <div
          ref={scrollRef}
          id={listId}
          role="listbox"
          aria-multiselectable={isMultiple || undefined}
          className="overflow-auto"
          style={{ maxHeight: MAX_LIST_HEIGHT }}
        >
          <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const row = rows[virtualRow.index];
              const style = { height: virtualRow.size, transform: `translateY(${virtualRow.start}px)` };

              if (row.type === "group") {
                return (
                  <div
                    key={`group-${row.label}`}
                    role="presentation"
                    className={cn(
                      "absolute top-0 left-0 flex w-full items-end px-2 pb-1 text-xs font-medium text-muted-foreground",
                      !row.isFirst && "border-t border-border",
                    )}
                    style={style}
                  >
                    <Typography>{row.label}</Typography>
                  </div>
                );
              }

              const { option } = row;
              const isSelected = selected.has(option.value);
              return (
                <div
                  key={option.value}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled}
                  data-active={virtualRow.index === activeIndex || undefined}
                  onMouseMove={() => setActiveIndex(virtualRow.index)}
                  onClick={() => !option.disabled && onSelect(option.value)}
                  className={cn(
                    "absolute top-0 left-0 flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pl-2 text-sm select-none",
                    isMultiple ? "pr-2" : "pr-8",
                    "data-[active]:bg-muted data-[active]:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-50",
                  )}
                  style={style}
                >
                  {isMultiple && <Checkbox checked={isSelected} tabIndex={-1} aria-hidden className="pointer-events-none" />}
                  <Typography className="line-clamp-1">{renderOption ? renderOption(option) : option.label}</Typography>
                  {!isMultiple && isSelected && <CheckIcon className="absolute right-2 size-4" />}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const VirtualSelectTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<"button"> & { isOpen: boolean; isPlaceholder: boolean }
>(function VirtualSelectTrigger({ isOpen, isPlaceholder, className, children, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      role="combobox"
      aria-expanded={isOpen}
      data-slot="virtual-select-trigger"
      data-placeholder={isPlaceholder ? "" : undefined}
      className={cn(
        "flex h-10 w-fit min-w-0 items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-sm whitespace-nowrap text-foreground motion-base outline-hidden enabled:hover:border-[color-mix(in_oklab,var(--input)_70%,var(--foreground))] focus-visible:border-focus focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--focus)_25%,transparent)] aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-muted-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});

function VirtualSelect({
  options,
  value,
  onValueChange,
  placeholder = "Select",
  searchPlaceholder = "Search",
  emptyMessage = "No results",
  isDisabled,
  renderOption,
  className,
  ...triggerProps
}: VirtualSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  const selectedValues = useMemo(() => new Set(value === undefined ? [] : [value]), [value]);

  function handleSelect(nextValue: string) {
    onValueChange(nextValue);
    setIsOpen(false);
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen} modal>
      <PopoverTrigger asChild>
        <VirtualSelectTrigger
          isOpen={isOpen}
          isPlaceholder={!selected}
          {...triggerProps}
          disabled={isDisabled}
          className={className}
        >
          <Typography className="line-clamp-1">
            {selected ? (renderOption ? renderOption(selected) : selected.label) : placeholder}
          </Typography>
          <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
        </VirtualSelectTrigger>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-48 p-1">
        <VirtualList
          options={options}
          selected={selectedValues}
          searchPlaceholder={searchPlaceholder}
          emptyMessage={emptyMessage}
          renderOption={renderOption}
          onSelect={handleSelect}
        />
      </PopoverContent>
    </Popover>
  );
}

function toSummary(labels: string[]): string {
  if (labels.length <= MAX_TRIGGER_LABELS) return labels.join(", ");
  const rest = labels.length - MAX_TRIGGER_LABELS;
  return `${labels.slice(0, MAX_TRIGGER_LABELS).join(", ")} and ${rest} more`;
}

/** Picks several values in one go: the choice is a draft until Apply, and the trigger stays one line high. */
function VirtualMultiSelect({
  options,
  value,
  onValueChange,
  display = "labels",
  placeholder = "Select",
  searchPlaceholder = "Search",
  emptyMessage = "No results",
  isDisabled,
  renderOption,
  className,
  ...triggerProps
}: VirtualMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>(value);
  const [pinned, setPinned] = useState<ReadonlySet<string>>(new Set());
  const draftSet = useMemo(() => new Set(draft), [draft]);
  const labelsByValue = useMemo(() => new Map(options.map((option) => [option.value, option.shortLabel ?? option.label])), [options]);
  const count = value.length;

  function handleOpenChange(nextIsOpen: boolean) {
    if (nextIsOpen) {
      setDraft(value);
      // Pinned once per opening, so rows do not jump while they are toggled
      setPinned(new Set(value));
    }
    setIsOpen(nextIsOpen);
  }

  function toggle(optionValue: string) {
    setDraft((current) =>
      current.includes(optionValue) ? current.filter((item) => item !== optionValue) : [...current, optionValue],
    );
  }

  function apply() {
    onValueChange(draft);
    setIsOpen(false);
  }

  const summary =
    display === "count" || count === 0
      ? placeholder
      : toSummary(value.map((item) => labelsByValue.get(item) ?? item));

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <VirtualSelectTrigger
          isOpen={isOpen}
          isPlaceholder={count === 0}
          {...triggerProps}
          disabled={isDisabled}
          className={className}
        >
          <Typography className="min-w-0 flex-1 truncate text-left">{summary}</Typography>
          {count > 0 && (
            <Badge variant="default" className="min-w-5 px-1.5">
              {count}
            </Badge>
          )}
        </VirtualSelectTrigger>
      </PopoverTrigger>
      <PopoverContent align="start" className="grid w-(--radix-popover-trigger-width) min-w-64 gap-1 p-1">
        <VirtualList
          options={options}
          selected={draftSet}
          pinned={pinned}
          isMultiple
          searchPlaceholder={searchPlaceholder}
          emptyMessage={emptyMessage}
          renderOption={renderOption}
          onSelect={toggle}
        />
        <div className="flex items-center justify-between gap-2 border-t border-border px-1 pt-2 pb-1">
          <Button type="button" variant="outline" size="sm" disabled={draft.length === 0} onClick={() => setDraft([])}>
            Clear all
          </Button>
          <Button type="button" size="sm" onClick={apply}>
            {draft.length > 0 ? `Apply ${draft.length}` : "Apply"}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { VirtualMultiSelect, VirtualSelect };
export type { VirtualMultiSelectProps, VirtualSelectOption, VirtualSelectProps };
