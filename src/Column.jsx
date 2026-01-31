import { useDroppable } from "@dnd-kit/core";
import Card from "./Card";

export default function Column({ id, title, items, onEdit, onDelete }) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className="bg-black/40 p-4 rounded-xl w-72 min-h-[400px] border border-gray-700"
    >
      <h2 className="font-bold mb-4">{title}</h2>

      {items.map(task => (
        <Card key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  );
}
