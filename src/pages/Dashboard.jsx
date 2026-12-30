import { useCallback, useEffect, useState } from "react";
import TaskForm from "../components/TaskForm";
import api, { getErrorMessage } from "../api/client";

const statusLabels = {
  todo: "To do",
  "in-progress": "In progress",
  done: "Done",
};

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({
    todo: 0,
    "in-progress": 0,
    done: 0,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    priority: "",
    sort: "asc",
  });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { ...filters, page, limit: 6 };
      Object.keys(params).forEach((key) => {
        if (params[key] === "") delete params[key];
      });
      const [taskResponse, summaryResponse] = await Promise.all([
        api.get("/tasks", { params }),
        api.get("/tasks/summary"),
      ]);
      setTasks(taskResponse.data.tasks);
      setPagination(taskResponse.data.pagination);
      setSummary(summaryResponse.data.summary);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    load();
  }, [load]);

  function changeFilter(key, value) {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
  }

  async function saveTask(payload) {
    setSaving(true);
    setError("");
    try {
      if (editing) await api.patch(`/tasks/${editing._id}`, payload);
      else await api.post("/tasks", payload);
      setShowForm(false);
      setEditing(null);
      setNotice(editing ? "Task updated." : "Task created.");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function removeTask(id) {
    if (!window.confirm("Delete this task?")) return;
    setError("");
    setNotice("");
    try {
      await api.delete(`/tasks/${id}`);
      setNotice("Task deleted.");
      if (tasks.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  function logout() {
    localStorage.removeItem("task_tracker_token");
    window.location.href = "/login";
  }

  return (
    <main className="dashboard">
      <header className="topbar">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>Task Tracker</h1>
        </div>
        <button className="secondary" onClick={logout}>
          Log out
        </button>
      </header>
      <section className="summary-grid" aria-label="Task summary">
        {Object.entries(statusLabels).map(([key, label]) => (
          <article className="summary-card" key={key}>
            <span>{label}</span>
            <strong>{summary[key] ?? 0}</strong>
          </article>
        ))}
      </section>

      <section className="toolbar">
        <div>
          <h2>Your tasks</h2>
          <p className="muted">{pagination.total} tasks in total</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          + Add task
        </button>
      </section>

      <section className="filters">
        <input
          aria-label="Search title"
          placeholder="Search titles…"
          value={filters.search}
          onChange={(e) => changeFilter("search", e.target.value)}
        />
        <select
          aria-label="Filter status"
          value={filters.status}
          onChange={(e) => changeFilter("status", e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <select
          aria-label="Filter priority"
          value={filters.priority}
          onChange={(e) => changeFilter("priority", e.target.value)}
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select
          aria-label="Sort due date"
          value={filters.sort}
          onChange={(e) => changeFilter("sort", e.target.value)}
        >
          <option value="asc">Due date: soonest</option>
          <option value="desc">Due date: latest</option>
        </select>
      </section>

      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {showForm && (
        <div className="modal-backdrop">
          <div className="modal">
            <TaskForm
              initialTask={editing}
              onSave={saveTask}
              saving={saving}
              onCancel={() => {
                setShowForm(false);
                setEditing(null);
              }}
            />
          </div>
        </div>
      )}

      {tasks.length === 0 ? (
        loading ? (
          <p className="empty">Loading tasks…</p>
        ) : (
        <div className="empty">
          <h3>No tasks found</h3>
          <p className="muted">Try changing your filters or add a new task.</p>
        </div>
        )
      ) : (
        <section className={`task-list${loading ? " is-loading" : ""}`} aria-busy={loading}>
          {tasks.map((task) => (
            <article className="task-card" key={task._id}>
              <div className="task-main">
                <div className="task-heading">
                  <h3>{task.title}</h3>
                  <span className={`pill ${task.status}`}>
                    {statusLabels[task.status]}
                  </span>
                </div>
                {task.description && (
                  <p className="task-description">{task.description}</p>
                )}
                <div className="task-meta">
                  <span className={`priority ${task.priority}`}>
                    {task.priority} priority
                  </span>
                  <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="task-actions">
                <button
                  className="text-button"
                  onClick={() => {
                    setEditing(task);
                    setShowForm(true);
                  }}
                >
                  Edit
                </button>
                <button
                  className="text-button danger-text"
                  onClick={() => removeTask(task._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <footer className="pagination">
        <div>
          <button
            className="secondary"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          {Array.from(
            { length: Math.max(1, pagination.totalPages || 1) },
            (_, index) => index + 1
          ).map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              className={pageNumber === page ? "page-button active" : "page-button secondary"}
              disabled={loading}
              onClick={() => setPage(pageNumber)}
              aria-current={pageNumber === page ? "page" : undefined}
            >
              {pageNumber}
            </button>
          ))}
          <button
            className="secondary"
            disabled={page >= (pagination.totalPages || 1) || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </footer>
    </main>
  );
}
