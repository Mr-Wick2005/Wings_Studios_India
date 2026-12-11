import React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  GripVertical,
  Pencil,
  Trash2,
} from "lucide-react";

import type { ContentStatus } from "@/types/content";
import { Badge, Button, Card } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface SortableItemBase {
  id: string;
  status: ContentStatus;
}

interface SortableRowProps<T extends SortableItemBase> {
  item: T;
  index: number;
  total: number;
  renderSummary: (item: T) => React.ReactNode;
  previewHref?: (item: T) => string | null;
  onToggleStatus: (item: T) => void;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  onMoveByIndex: (fromIndex: number, toIndex: number) => void;
}

function SortableRow<T extends SortableItemBase>({
  item,
  index,
  total,
  renderSummary,
  previewHref,
  onToggleStatus,
  onEdit,
  onDelete,
  onMoveByIndex,
}: SortableRowProps<T>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const previewUrl = previewHref?.(item);
  const isPublished = item.status === "published";

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-sm border border-border bg-surface-1 p-4 transition-colors",
        isDragging && "z-raised border-primary bg-surface-2 shadow-gold-glow opacity-95",
      )}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <button
          type="button"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
          className="mt-0.5 sm:mt-0 inline-flex size-8 shrink-0 cursor-grab active:cursor-grabbing items-center justify-center rounded-xs border border-border-subtle bg-surface-2 text-ink-muted hover:border-border-strong hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <GripVertical className="size-4" />
        </button>

        <div className="min-w-0 flex-1">{renderSummary(item)}</div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0 pl-11 sm:pl-0">
        {/* Accessible Up/Down Reorder Controls alongside Drag Handle */}
        <div className="inline-flex items-center rounded-xs border border-border-subtle bg-surface-2">
          <button
            type="button"
            aria-label="Move item up"
            disabled={index === 0}
            onClick={() => onMoveByIndex(index, index - 1)}
            className="inline-flex size-7 items-center justify-center text-ink-muted hover:text-foreground disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowUp className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label="Move item down"
            disabled={index === total - 1}
            onClick={() => onMoveByIndex(index, index + 1)}
            className="inline-flex size-7 items-center justify-center border-l border-border-subtle text-ink-muted hover:text-foreground disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowDown className="size-3.5" />
          </button>
        </div>

        {/* 1-Click Draft / Published Toggle */}
        <button
          type="button"
          onClick={() => onToggleStatus(item)}
          title={
            isPublished
              ? "Published — click to switch to Draft"
              : "Draft — click to Publish live"
          }
          className="cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Badge variant={isPublished ? "success" : "secondary"} dot>
            {isPublished ? "Published" : "Draft"}
          </Badge>
        </button>

        {previewUrl && (
          <Button variant="ghost" size="sm" asChild>
            <a href={previewUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              Preview
            </a>
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onEdit(item)}
        >
          <Pencil />
          Edit
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onDelete(item)}
          className="text-destructive hover:text-destructive"
        >
          <Trash2 />
          Delete
        </Button>
      </div>
    </div>
  );
}

interface SortableListProps<T extends SortableItemBase> {
  items: T[];
  emptyMessage: string;
  renderSummary: (item: T) => React.ReactNode;
  previewHref?: (item: T) => string | null;
  onReorder: (reordered: T[]) => void;
  onToggleStatus: (item: T) => void;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
}

export function SortableList<T extends SortableItemBase>({
  items,
  emptyMessage,
  renderSummary,
  previewHref,
  onReorder,
  onToggleStatus,
  onEdit,
  onDelete,
}: SortableListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  if (items.length === 0) {
    return (
      <Card className="p-8 text-center font-sans text-sm text-ink-muted">
        {emptyMessage}
      </Card>
    );
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onReorder(arrayMove(items, oldIndex, newIndex));
  };

  const handleMoveByIndex = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= items.length) return;
    onReorder(arrayMove(items, fromIndex, toIndex));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-2.5">
          {items.map((item, idx) => (
            <SortableRow
              key={item.id}
              item={item}
              index={idx}
              total={items.length}
              renderSummary={renderSummary}
              previewHref={previewHref}
              onToggleStatus={onToggleStatus}
              onEdit={onEdit}
              onDelete={onDelete}
              onMoveByIndex={handleMoveByIndex}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
