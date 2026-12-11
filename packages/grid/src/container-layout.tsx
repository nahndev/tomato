import { CollisionPriority } from "@dnd-kit/abstract";
import { pointerIntersection } from "@dnd-kit/collision";
import { useDragDropMonitor, useDroppable } from "@dnd-kit/react";
import clsx from "clsx";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { useDebounceValue, useMap } from "usehooks-ts";
import { ContainerGrid } from "./container-grid";
import {
  ContainerSettingsProvider,
  type ContainerSettings,
} from "./container-settings";
import {
  COLUMN_WIDTH,
  CONTAINER_MIN_HEIGHT,
  GRID_COLUMNS,
} from "./grid.constants";
import {
  GridDndType,
  type ContainerOptions,
  type GridLayoutRect,
  type LayoutRect,
  type MovingLayout,
} from "./grid.types";
import {
  AbsoluteLayoutUtils,
  LayoutIdx,
  getColumn,
  getMaxHeight,
  getSpan,
  setMaxHeight,
} from "./grid.utils";
import { ItemLayout } from "./item-layout";
import { ResizableBox } from "./resizable-box";

/** Places each item, in order, right below the items already placed in its columns. */
function stack(items: LayoutRect[], columnWidth: number) {
  let maxHeights = new Array<number>(GRID_COLUMNS).fill(0);
  for (const item of items) {
    item.top = getMaxHeight(maxHeights, item, columnWidth);
    maxHeights = setMaxHeight(maxHeights, item, columnWidth);
  }
}

function isInsideSource(source: object, element: Element | null): boolean {
  const sourceElement = "element" in source ? source.element : undefined;
  return !!element && sourceElement instanceof Element && sourceElement.contains(element);
}

export interface ContainerLayoutProps {
  id: string;
  layouts: Record<string, GridLayoutRect>;
  children: (id: string) => ReactNode;
  onMoving?: (id: string, column: number, idx: string) => void;
  onResize?: (id: string, span: number) => void;
  /** Whether an item may be dropped here; any item by default. */
  accept?: (id: string) => boolean;
  /** Inside another container's item: only a drop under the pointer counts, and it wins over the outer container. */
  isNested?: boolean;
  isDisabled?: boolean;
  options?: ContainerOptions;
  /** Drawn where the dragged item will land. */
  placeholder?: ReactNode;
}

export function ContainerLayout({
  id,
  children,
  layouts,
  onMoving,
  onResize,
  accept,
  isNested,
  isDisabled,
  options,
  placeholder,
}: ContainerLayoutProps) {
  const [heightMap, { set: setHeight }] = useMap<string, number>();
  const elementRef = useRef<HTMLDivElement | null>(null);
  const { ref: droppableRef, isDropTarget } = useDroppable({
    id,
    // Never accept an item that contains this container (e.g. a container widget over its own nested grid)
    accept: (source) =>
      source.type === GridDndType.WIDGET &&
      !isInsideSource(source, elementRef.current) &&
      (accept?.(String(source.id)) ?? true),
    ...(isNested && {
      collisionDetector: pointerIntersection,
      collisionPriority: CollisionPriority.Highest,
    }),
  });
  const [version, setVersion] = useState<number>(0);
  const [moving, setMoving] = useState<MovingLayout | null>(null);
  const [hidden, setHidden] = useState<string | null>(null);
  const isGridVisible = options?.isGridVisible ?? false;
  const columnWidth = options?.columnWidth ?? COLUMN_WIDTH;
  const settings = useMemo<ContainerSettings>(
    () => ({
      columnWidth,
      isGridVisible,
      isDisabled: isDisabled ?? false,
      isNested: isNested ?? false,
    }),
    [columnWidth, isGridVisible, isDisabled, isNested],
  );

  const { computedLayouts, ghost, dropIndex } = useMemo(() => {
    const absoluteLayouts = Object.entries(layouts)
      .map(([widgetId, gridLayout]) =>
        AbsoluteLayoutUtils.fromGridLayout(
          widgetId,
          gridLayout,
          heightMap.get(widgetId) ?? 0,
          columnWidth,
        ),
      )
      .sort((a, b) => (a.idx > b.idx ? 1 : -1));
    // The hidden (dragged) item keeps its element mounted but takes no space
    const others = absoluteLayouts.filter((layout) => layout.id !== hidden);
    if (!moving) {
      stack(others, columnWidth);
      return { computedLayouts: absoluteLayouts, ghost: null, dropIndex: -1 };
    }

    // Same rule as the drop: before the first item (at rest) that starts below the moving item
    stack(others, columnWidth);
    const nextIndex = others.findIndex((layout) => layout.top > moving.top);
    const dropIndex = nextIndex > -1 ? nextIndex : others.length;
    const ghost: LayoutRect = {
      left: getColumn(moving, columnWidth) * columnWidth,
      top: 0,
      width: getSpan(moving, columnWidth) * columnWidth,
      height: moving.height,
    };
    stack([...others.slice(0, dropIndex), ghost, ...others.slice(dropIndex)], columnWidth);
    return { computedLayouts: absoluteLayouts, ghost, dropIndex };
  }, [layouts, heightMap, moving, hidden, version, columnWidth]);

  const containerHeight = useMemo(() => {
    const maxBottom = computedLayouts.reduce(
      (max, { top, height }) => Math.max(max, top + height),
      0,
    );

    const movingBottom =
      moving && moving.top + moving.height > maxBottom
        ? maxBottom + moving.height
        : 0;

    const ghostBottom = ghost ? ghost.top + ghost.height : 0;

    return Math.max(maxBottom, movingBottom, ghostBottom, CONTAINER_MIN_HEIGHT);
  }, [computedLayouts, moving, ghost]);
  const [containerHeightDebounced] = useDebounceValue(containerHeight, 20);
  // Height at drag start: the container must not shrink while an item is dragged
  const [lockedHeight, setLockedHeight] = useState<number | null>(null);

  useDragDropMonitor({
    onDragStart() {
      setLockedHeight(containerHeightDebounced);
    },
    onDragMove({ operation: { source, target } }) {
      const droppableRect = target?.element?.getBoundingClientRect();
      const draggableRect = source?.element?.getBoundingClientRect();
      if (source) {
        setHidden(source.id as string);
      }
      if (isDropTarget && source && droppableRect && draggableRect) {
        setMoving({
          id: source.id as string,
          left: draggableRect.left - droppableRect.left,
          top: draggableRect.top - droppableRect.top,
          width: draggableRect.width,
          height: draggableRect.height,
        });
      } else {
        setMoving(null);
      }
    },
    onDragEnd({ operation: { source } }) {
      if (isDropTarget && moving && source && onMoving) {
        const sorted = computedLayouts
          .filter((layout) => layout.id !== source.id)
          .map((layout) => layout.idx);
        onMoving(
          source.id as string,
          getColumn(moving, columnWidth),
          LayoutIdx.after(sorted, dropIndex - 1),
        );
      }
      setMoving(null);
      setHidden(null);
      setLockedHeight(null);
      setVersion(Date.now());
    },
  });

  return (
    <ContainerSettingsProvider {...settings}>
      <div
        ref={(element) => {
          elementRef.current = element;
          droppableRef(element);
        }}
        className={clsx("relative", hidden && "duration-300")}
        style={{
          width: GRID_COLUMNS * columnWidth,
          height: Math.max(containerHeightDebounced, lockedHeight ?? 0),
        }}
      >
        <ContainerGrid />
        {ghost && placeholder && (
          <div
            className="pointer-events-none absolute"
            style={{
              left: ghost.left,
              top: ghost.top,
              width: ghost.width,
              height: ghost.height,
            }}
          >
            {placeholder}
          </div>
        )}
        {computedLayouts.map((layout) => (
          <div
            className={clsx(
              // Scoped per item: nested items reset it, so only the hovered item's own handle reacts
              "absolute [--grid-item-handle:transparent] hover:[--grid-item-handle:var(--color-primary)]",
              moving && moving.id !== layout.id && "duration-300",
            )}
            key={layout.id}
            style={{
              left: layout.left,
              top: layout.top,
              width: layout.width,
              height: layout.height,
            }}
          >
            <ResizableBox
              value={layout}
              onChange={onResize && ((span) => onResize(layout.id, span))}
            >
              {(isResizing) => (
                <ItemLayout
                  setHeight={setHeight}
                  computedLayout={layout}
                  isResizing={isResizing}
                  isDisabled={isResizing}
                >
                  {children(layout.id)}
                </ItemLayout>
              )}
            </ResizableBox>
          </div>
        ))}
      </div>
    </ContainerSettingsProvider>
  );
}
