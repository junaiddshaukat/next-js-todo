"use client";

import { useEffect, useMemo, useState } from "react";

// Tiny client for our API routes: simple, readable functions
const api = {
  list: async () => {
    const res = await fetch("/api/todos", { cache: "no-store" });
    return res.json();
  },
  create: async (title) => {
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    return res.json();
  },
  update: async (id, updates) => {
    const res = await fetch(`/api/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    return res.json();
  },
  remove: async (id) => {
    const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
    return res.json();
  },
  // clearCompleted removed
};

export default function Home() {
  // UI state
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [filter, setFilter] = useState("all"); // all | open | done
  const [error, setError] = useState("");
  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  // Load todos from the server
  async function load() {
    setLoading(true);
    setError("");
    const data = await api.list().catch(() => ({ ok: false }));
    if (data.ok) setTodos(data.todos);
    else setError(data.error || "Failed to load");
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  // Create a new todo
  async function addTodo(e) {
    e?.preventDefault?.();
    const title = input.trim();
    if (!title) return;
    setIsSaving(true);
    setError("");
    const data = await api.create(title).catch(() => ({ ok: false }));
    if (data.ok) {
      setTodos((t) => [data.todo, ...t]);
      setInput("");
    } else {
      setError(data.error || "Failed to add");
    }
    setIsSaving(false);
  }

  // Toggle done/open
  async function toggleDone(todo) {
    setIsSaving(true);
    setError("");
    // Optimistic UI update: flip locally first
    setTodos((t) => t.map((x) => (x._id === todo._id ? { ...x, done: !x.done } : x)));
    const data = await api.update(todo._id, { done: !todo.done }).catch(() => ({ ok: false }));
    if (!data.ok) {
      // If server failed, reload to sync real state
      setError(data.error || "Failed to update");
      load();
    } else {
      // Ensure we keep the server version (keeps timestamps in sync)
      setTodos((t) => t.map((x) => (x._id === todo._id ? data.todo : x)));
    }
    setIsSaving(false);
  }

  // Delete a todo
  async function deleteTodo(todo) {
    setIsSaving(true);
    setError("");
    // Optimistic remove
    setTodos((t) => t.filter((x) => x._id !== todo._id));
    const data = await api.remove(todo._id).catch(() => ({ ok: false }));
    if (!data.ok) {
      setError(data.error || "Failed to delete");
      load();
    }
    setIsSaving(false);
  }

  // Clear completed removed

  // Derived list based on filter
  const visible = useMemo(() => {
    if (filter === "open") return todos.filter((t) => !t.done);
    if (filter === "done") return todos.filter((t) => t.done);
    return todos;
  }, [todos, filter]);

  // Start editing a todo's title
  function startEdit(todo) {
    setEditingId(todo._id);
    setEditingTitle(todo.title);
  }

  // Cancel editing without saving
  function cancelEdit() {
    setEditingId(null);
    setEditingTitle("");
  }

  // Save the edited title
  async function saveEdit() {
    const title = editingTitle.trim();
    if (!editingId || !title) return;
    setIsSaving(true);
    const data = await api.update(editingId, { title }).catch(() => ({ ok: false }));
    if (data.ok) {
      setTodos((t) => t.map((x) => (x._id === editingId ? data.todo : x)));
      cancelEdit();
    } else {
      setError(data.error || "Failed to update title");
      load();
    }
    setIsSaving(false);
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-black text-zinc-100">
      <div className="mx-auto max-w-xl px-4 py-16">
        <h1 className="text-4xl font-semibold tracking-tight text-white">Todo</h1>
        <p className="mt-1 text-sm text-zinc-400">Beautiful, minimal, fast. Backed by MongoDB.</p>

        <form onSubmit={addTodo} className="mt-6 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 rounded-lg bg-zinc-800/70 px-4 py-3 text-zinc-100 placeholder:text-zinc-500 outline-none ring-1 ring-inset ring-zinc-700 focus:ring-2 focus:ring-indigo-500"
          />
          <button
            disabled={isSaving}
            className="rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
          >
            Add
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex gap-2 rounded-lg bg-zinc-800/60 p-1 ring-1 ring-inset ring-zinc-700">
            {[
              { k: "all", label: "All" },
              { k: "open", label: "Open" },
              { k: "done", label: "Done" },
            ].map((f) => (
              <button
                key={f.k}
                onClick={() => setFilter(f.k)}
                className={`px-3 py-1.5 text-xs rounded-md transition ${
                  filter === f.k ? "bg-zinc-900 text-white" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

        
        </div>

        {error && (
          <div className="mt-4 rounded-md bg-red-500/10 p-3 text-sm text-red-300 ring-1 ring-inset ring-red-500/30">
            {error}
          </div>
        )}

        <section className="mt-6">
          {loading ? (
            <div className="text-zinc-400">Loading…</div>
          ) : visible.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-700 p-8 text-center text-sm text-zinc-400">
              No tasks yet. Add your first one above.
            </div>
          ) : (
            <ul className="space-y-2">
              {visible.map((todo) => (
                <li
                  key={todo._id}
                  className="group flex items-center gap-3 rounded-lg bg-zinc-900/60 p-3 ring-1 ring-inset ring-zinc-800 hover:ring-zinc-700"
                >
                  {/* Done toggle */}
                  <button
                    aria-label={todo.done ? "Mark as open" : "Mark as done"}
                    onClick={() => toggleDone(todo)}
                    className={`h-5 w-5 rounded border transition ${
                      todo.done
                        ? "border-transparent bg-emerald-500 text-white"
                        : "border-zinc-600 bg-transparent hover:border-zinc-400"
                    }`}
                  >
                    {todo.done ? "✓" : ""}
                  </button>

                  {/* Title or edit input */}
                  <div className="flex-1 text-sm">
                    {editingId === todo._id ? (
                      <div className="flex items-center gap-2">
                        <input
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          className="w-full rounded-md bg-zinc-800/70 px-3 py-2 text-zinc-100 outline-none ring-1 ring-inset ring-zinc-700 focus:ring-2 focus:ring-indigo-500"
                          autoFocus
                        />
                        <button
                          onClick={saveEdit}
                          disabled={isSaving}
                          className="rounded-md bg-indigo-600 px-3 py-1 text-xs text-white disabled:opacity-50"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="rounded-md px-3 py-1 text-xs text-zinc-400 ring-1 ring-inset ring-zinc-700 hover:text-zinc-200"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div
                        className={`${todo.done ? "text-zinc-500 line-through" : "text-zinc-200"}`}
                      >
                        {todo.title}
                      </div>
                    )}
                  </div>

                  {/* Edit / Delete actions */}
                  {editingId !== todo._id && (
                    <div className="flex gap-2">
                      <button
                        aria-label="Edit"
                        onClick={() => startEdit(todo)}
                        className="invisible rounded-md px-2 py-1 text-xs text-zinc-400 ring-1 ring-inset ring-zinc-700 hover:text-zinc-200 group-hover:visible"
                      >
                        Edit
                      </button>
                      <button
                        aria-label="Delete"
                        onClick={() => deleteTodo(todo)}
                        className="invisible rounded-md px-2 py-1 text-xs text-zinc-400 ring-1 ring-inset ring-zinc-700 hover:text-red-300 hover:ring-red-500 group-hover:visible"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="mt-10 text-center text-xs text-zinc-500">
          Built with Next.js 15, MongoDB, and Tailwind CSS.
        </footer>
      </div>
    </main>
  );
}
