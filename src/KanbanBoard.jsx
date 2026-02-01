import { useEffect, useMemo, useState } from "react";
import { DndContext, closestCorners } from "@dnd-kit/core";
import Column from "./Column";
import confetti from "canvas-confetti";

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
  serverTimestamp
} from "firebase/firestore";

import { db } from "./firebase";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

/* ---------- GRAPH ---------- */

function ProductivityGraph({ history }) {
  return (
    <div className="bg-black/40 p-4 rounded-xl h-64 min-h-[260px]">
      <h3 className="font-bold mb-2">Productivity</h3>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={history}>
          <XAxis dataKey="day" stroke="#aaa" />
          <YAxis stroke="#aaa" />
          <Tooltip />
          <Line type="monotone" dataKey="done" stroke="#22c55e" strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ---------- BADGES ---------- */

function Achievements({ doneCount, streak }) {
  const badges = [];
  if (doneCount >= 5) badges.push("🏅 First 5 tasks");
  if (doneCount >= 20) badges.push("🔥 Productivity Machine");
  if (streak >= 3) badges.push("📆 3-day streak");
  if (streak >= 7) badges.push("🚀 Weekly Warrior");

  return (
    <div className="bg-black/40 p-4 rounded-xl">
      <h3 className="font-bold mb-2">Achievements</h3>
      {badges.length === 0 && (
        <p className="text-sm opacity-60">Complete tasks to unlock badges</p>
      )}
      <div className="flex flex-col gap-2">
        {badges.map((b, i) => (
          <div key={i} className="bg-indigo-600/20 border border-indigo-500 p-2 rounded">
            {b}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- MAIN ---------- */

export default function KanbanBoard({ user }) {
  const [tasks, setTasks] = useState({ todo: [], progress: [], done: [] });
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [deadline, setDeadline] = useState("");

  const [streak, setStreak] = useState(0);
  const [history, setHistory] = useState([]);
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);

  /* 🔒 USER QUERY (STABLE) */
  const userTasksQuery = useMemo(() => {
    if (!user) return null;
    return query(
      collection(db, "tasks"),
      where("user", "==", user.uid)
    );
  }, [user]);

  /* ---------- FIREBASE SYNC ---------- */
  useEffect(() => {
    if (!userTasksQuery) return;

    const unsub = onSnapshot(
      userTasksQuery,
      snap => {
        const grouped = { todo: [], progress: [], done: [] };
        snap.forEach(d => {
          const task = { id: d.id, ...d.data() };
          const col = task.column || "todo";
          grouped[col]?.push(task);
        });
        setTasks(grouped);
      },
      err => {
        console.error("Firestore read error:", err);
      }
    );

    return () => unsub();
  }, [userTasksQuery]);

  /* ---------- ADD TASK ---------- */
  async function addTask() {
    if (!user) return;
    if (!title.trim() || !deadline) return;

    const ts = new Date(deadline).getTime();
    if (Number.isNaN(ts)) return;

    try {
      await addDoc(collection(db, "tasks"), {
        title: title.trim(),
        priority,
        deadline: ts, // ✅ SAFE
        column: "todo",
        user: user.uid,
        createdAt: serverTimestamp()
      });

      setTitle("");
      setDeadline("");
      setPriority("medium");
    } catch (e) {
      console.error("Add task failed:", e);
    }
  }

  function findColumn(id) {
    return Object.keys(tasks).find(col =>
      tasks[col].some(t => t.id === id)
    );
  }

  /* ---------- DRAG ---------- */
  async function handleDragEnd(event) {
    const { active, over } = event;
    if (!over) return;

    const from = findColumn(active.id);
    const to = over.id;
    if (!from || !to || from === to) return;

    try {
      await updateDoc(doc(db, "tasks", active.id), { column: to });

      if (to === "done") {
        confetti({ particleCount: 120, spread: 80 });

        setXp(x => (x + 50 >= 100 ? (setLevel(l => l + 1), 0) : x + 50));

        const today = new Date().toDateString();
        if (localStorage.getItem("lastComplete") !== today) {
          setStreak(s => s + 1);
          localStorage.setItem("lastComplete", today);
        }

        setHistory(h => {
          const copy = [...h];
          const e = copy.find(d => d.day === today);
          e ? (e.done += 1) : copy.push({ day: today, done: 1 });
          return copy;
        });
      }
    } catch (e) {
      console.error("Drag update failed:", e);
    }
  }

  /* ---------- EDIT / DELETE ---------- */
  async function deleteTask(id) {
    try {
      await deleteDoc(doc(db, "tasks", id));
    } catch (e) {
      console.error("Delete failed:", e);
    }
  }

  async function editTask(id) {
    const t = prompt("Edit task:");
    if (!t) return;
    await updateDoc(doc(db, "tasks", id), { title: t });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-indigo-950 to-black text-white">

      {/* ADD BAR */}
      <div className="p-6 flex gap-3 items-center bg-black/30 border-b border-gray-800">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="New task..."
          className="bg-gray-900 px-4 py-2 rounded w-64"
        />

        <select
          value={priority}
          onChange={e => setPriority(e.target.value)}
          className="bg-gray-900 px-3 py-2 rounded"
        >
          <option value="low">🟢 Low</option>
          <option value="medium">🟡 Medium</option>
          <option value="high">🔴 High</option>
        </select>

        <input
          type="datetime-local"
          value={deadline}
          onChange={e => setDeadline(e.target.value)}
          className="bg-gray-900 px-3 py-2 rounded"
        />

        <button
          onClick={addTask}
          className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded font-bold"
        >
          Add Task
        </button>
      </div>

      {/* BOARD */}
      <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-4 gap-6 p-8">
          <div className="col-span-3 flex gap-6">
            <Column id="todo" title="To Do" items={tasks.todo} onEdit={editTask} onDelete={deleteTask} />
            <Column id="progress" title="In Progress" items={tasks.progress} onEdit={editTask} onDelete={deleteTask} />
            <Column id="done" title="Done" items={tasks.done} onEdit={editTask} onDelete={deleteTask} />
          </div>

          <div className="flex flex-col gap-6">
            <ProductivityGraph history={history} />
            <Achievements doneCount={tasks.done.length} streak={streak} />
          </div>
        </div>
      </DndContext>
    </div>
  );
}
