import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import confetti from "canvas-confetti";
import useSound from "use-sound";
import confettiSound from "./assets/sounds/confetti.mp3";

export default function Card({ task, onDelete, onEdit }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id
  });

  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined
  };

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState(task.priority || "medium");
  const [deadline, setDeadline] = useState(task.deadline || "");

  const [play] = useSound(confettiSound);

  function save() {
    onEdit(task.id, { title, priority, deadline });
    setEditing(false);
  }

  function celebrate() {
    play();
    confetti({ particleCount: 120, spread: 80 });
  }

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={`
          p-4 rounded-xl shadow-lg mb-3 transition hover:scale-105
          ${priority === "high" && "bg-red-500/20 border border-red-500 animate-pulse"}
          ${priority === "medium" && "bg-yellow-500/20 border border-yellow-400"}
          ${priority === "low" && "bg-green-500/20 border border-green-400"}
        `}
      >
        {/* Drag handle */}
        <div
          {...listeners}
          {...attributes}
          className="cursor-grab font-bold mb-2"
        >
          {task.title}
        </div>

        {task.deadline && (
          <p className="text-xs opacity-70">Due: {task.deadline}</p>
        )}

        <div className="flex gap-2 mt-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setEditing(true);
            }}
            className="text-xs bg-black px-2 py-1 rounded"
          >
            Edit
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
              celebrate();
            }}
            className="text-xs bg-black px-2 py-1 rounded"
          >
            Delete
          </button>
        </div>
      </div>

      {/* EDIT MODAL */}
      {editing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-xl w-96 space-y-3">
            <h2 className="text-lg font-bold text-white">Edit Task</h2>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded text-black"
            />

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 rounded text-black"
            >
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </select>

            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3 py-2 rounded text-black"
            />

            <div className="flex gap-2">
              <button
                onClick={save}
                className="flex-1 bg-green-600 py-2 rounded"
              >
                Save
              </button>

              <button
                onClick={() => setEditing(false)}
                className="flex-1 bg-red-600 py-2 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
