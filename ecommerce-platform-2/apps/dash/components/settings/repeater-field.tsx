"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";

interface SortableItemProps {
  id: string;
  children: React.ReactNode;
  onRemove: () => void;
}

function SortableItem({ id, children, onRemove }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex gap-4 p-6 bg-white border border-[#E0E0E0] rounded-2xl shadow-sm hover:border-[#4880FF]/30 transition-all",
        isDragging && "opacity-50 border-[#4880FF] shadow-xl scale-[1.02]"
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className="flex flex-col items-center justify-center text-[#E0E0E0] group-hover:text-[#4880FF]/50 transition-colors cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-5 h-5" />
      </div>

      <div className="flex-1">{children}</div>

      <div className="flex flex-col items-center justify-start">
        <Button
          variant="ghost"
          size="icon"
          onClick={onRemove}
          className="text-[#F93C65] hover:bg-[#F93C65]/10 rounded-xl"
        >
          <Trash2 className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}

interface RepeaterFieldProps<T> {
  items: T[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, data: Partial<T>) => void;
  onReorder?: (newItems: T[]) => void;
  renderItem: (item: T, index: number) => React.ReactNode;
  label?: string;
  addButtonText?: string;
}

export function RepeaterField<T extends { id: string }>({
  items,
  onAdd,
  onRemove,
  onUpdate,
  onReorder,
  renderItem,
  label,
  addButtonText = "Thêm mới",
}: RepeaterFieldProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id && onReorder) {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);

      onReorder(arrayMove(items, oldIndex, newIndex));
    }
  };

  return (
    <div className="space-y-4">
      {label && (
        <label className="text-sm font-bold text-[#202224] block mb-2">
          {label}
        </label>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        modifiers={[restrictToVerticalAxis]}
      >
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            {items.map((item, index) => (
              <SortableItem key={item.id} id={item.id} onRemove={() => onRemove(index)}>
                {renderItem(item, index)}
              </SortableItem>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <Button
        variant="outline"
        className="w-full border-dashed border-2 py-8 rounded-2xl border-[#D5D5D5] hover:border-[#4880FF] hover:bg-[#4880FF]/5 group transition-all"
        onClick={onAdd}
      >
        <div className="flex flex-row items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#F1F4F9] group-hover:bg-[#4880FF] flex items-center justify-center transition-all">
            <Plus className="w-4 h-4 text-[#202224] group-hover:text-white" />
          </div>
          <span className="text-sm font-bold text-[#202224] opacity-60 group-hover:opacity-100">
            {addButtonText}
          </span>
        </div>
      </Button>
    </div>
  );
}
