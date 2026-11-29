import { useEffect, useMemo, useState } from "react";
import { loadTasks, saveTasks } from "./storage.js";

const MAX_TITLE = 120;

export default function App() {
  const [tasks, setTasks] = useState(() => loadTasks());
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => saveTasks(tasks), [tasks]);

  const visible = useMemo(
    () => tasks.filter((t) => (filter === "all" ? true : filter === "done" ? t.done : !t.done)),
    [tasks, filter],
  );
  const left = tasks.filter((t) => !t.done).length;

  function add(event) {
    event.preventDefault();
    const clean = title.trim().slice(0, MAX_TITLE);
    if (!clean) return;
    setTasks((list) => [...list, { id: crypto.randomUUID(), title: clean, done: false }]);
    setTitle("");
  }

  const toggle = (id) => setTasks((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id) => setTasks((list) => list.filter((t) => t.id !== id));

  return (
    <main className="app">
      <header>
        <h1>React starter</h1>
        <p className="lead">Vite + React, deployed on Galon Cloud. Edit <code>src/App.jsx</code> and deploy again.</p>
      </header>

      <form onSubmit={add} className="add">
        <label htmlFor="title" className="sr-only">New task</label>
        <input
          id="title"
          value={title}
          maxLength={MAX_TITLE}
          placeholder="What needs doing?"
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      <nav aria-label="Filter tasks" className="filters">
        {["all", "open", "done"].map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </nav>

      <ul className="tasks">
        {visible.map((t) => (
          <li key={t.id} className={t.done ? "done" : ""}>
            <label>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
              <span>{t.title}</span>
            </label>
            <button className="remove" aria-label={`Remove ${t.title}`} onClick={() => remove(t.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>
      <p className="count" role="status">
        {left} open {left === 1 ? "task" : "tasks"}
      </p>
    </main>
  );
}
