import { useState, useEffect } from "react";
import "./App.css";

function formatDue(d) {
  if (!d) return "";
  const date = new Date(String(d).slice(0, 10) + "T00:00:00");
  if (isNaN(date)) return d;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

const Icon = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetch("/api/tasks")
      .then((res) => res.json())
      .then((data) => setTasks(data));
  }, []);

  function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title, priority: priority, due_date: dueDate }),
    })
      .then((res) => res.json())
      .then((task) => {
        setTasks([task, ...tasks]);
        setTitle("");
        setPriority("medium");
        setDueDate("");
      });
  }

  function toggleDone(t) {
    fetch("/api/tasks/" + t.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: t.title, priority: t.priority, due_date: t.due_date, done: !t.done }),
    })
      .then((res) => res.json())
      .then((updated) => {
        setTasks(tasks.map((x) => (x.id === updated.id ? updated : x)));
      });
  }

  function saveEdit(t) {
    if (!editTitle.trim()) return;
    fetch("/api/tasks/" + t.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: editTitle, priority: t.priority, due_date: t.due_date, done: t.done }),
    })
      .then((res) => res.json())
      .then((updated) => {
        setTasks(tasks.map((x) => (x.id === updated.id ? updated : x)));
        setEditingId(null);
      });
  }

  function deleteTask(id) {
    fetch("/api/tasks/" + id, { method: "DELETE" }).then(() => {
      setTasks(tasks.filter((x) => x.id !== id));
      setDeletingId(null);
    });
  }

  let shown = tasks;
  if (filter === "active") shown = tasks.filter((t) => !t.done);
  if (filter === "done") shown = tasks.filter((t) => t.done);
  const total = tasks.length;
  const completed = tasks.filter((t) => t.done).length;
  const pending = total - completed;

  return (
    <div className="app">
      <h1>Task tracker</h1>

      <div className="summary">
        <div className="card">
          <span className="card-label">Total</span>
          <span className="card-number">{total}</span>
        </div>
        <div className="card card-pending">
          <span className="card-label">Pending</span>
          <span className="card-number">{pending}</span>
        </div>
        <div className="card card-done">
          <span className="card-label">Completed</span>
          <span className="card-number">{completed}</span>
        </div>
      </div>

      <form className="task-form" onSubmit={addTask}>
        <input className="task-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task" />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <button type="submit" className="btn-primary">Add</button>
      </form>

      <div className="filters">
        <button className={"filter" + (filter === "all" ? " filter-active" : "")} onClick={() => setFilter("all")}>All</button>
        <button className={"filter" + (filter === "active" ? " filter-active" : "")} onClick={() => setFilter("active")}>Active</button>
        <button className={"filter" + (filter === "done" ? " filter-active" : "")} onClick={() => setFilter("done")}>Done</button>
      </div>

      <table className="task-table">
        <thead>
          <tr>
            <th>Task</th>
            <th>Priority</th>
            <th>Due</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((t) => {
            const isEditing = editingId === t.id;
            const isDeleting = deletingId === t.id;
            const rowClass = isDeleting ? "row-delete" : isEditing ? "row-edit" : t.done ? "row-done" : "";
            return (
              <tr key={t.id} className={rowClass}>
                <td className="task-title">
                  {isEditing ? (
                    <input
                      className="edit-input"
                      value={editTitle}
                      autoFocus
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit(t);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                    />
                  ) : (
                    t.title
                  )}
                </td>
                <td className={`priority priority-${t.priority}`}>{t.priority}</td>
                <td>{formatDue(t.due_date)}</td>
                <td>
                  {isDeleting ? (
                    <span>
                      <span className="confirm-label">Delete?</span>
                      <button className="btn-danger" onClick={() => deleteTask(t.id)}>Yes</button>{" "}
                      <button className="confirm-no" onClick={() => setDeletingId(null)}>No</button>
                    </span>
                  ) : (
                    <span className={"badge " + (t.done ? "badge-done" : "badge-pending")}>
                      {t.done ? "Completed" : "Pending"}
                    </span>
                  )}
                </td>
                <td className="actions">
                  {isEditing ? (
                    <>
                      <button className="btn-primary" onClick={() => saveEdit(t)}>Save</button>{" "}
                      <button onClick={() => setEditingId(null)}>Cancel</button>
                    </>
                  ) : isDeleting ? null : (
                    <>
                      <button
                        className="icon-btn"
                        title="Edit"
                        aria-label="Edit"
                        onClick={() => { setDeletingId(null); setEditingId(t.id); setEditTitle(t.title); }}
                      >
                        <Icon><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></Icon>
                      </button>
                      <button
                        className="icon-btn"
                        title={t.done ? "Reopen" : "Complete"}
                        aria-label={t.done ? "Reopen" : "Complete"}
                        onClick={() => toggleDone(t)}
                      >
                        {t.done ? (
                          <Icon><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></Icon>
                        ) : (
                          <Icon><path d="M20 6 9 17l-5-5" /></Icon>
                        )}
                      </button>
                      <button
                        className="icon-btn danger"
                        title="Delete"
                        aria-label="Delete"
                        onClick={() => { setEditingId(null); setDeletingId(t.id); }}
                      >
                        <Icon><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /></Icon>
                      </button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
