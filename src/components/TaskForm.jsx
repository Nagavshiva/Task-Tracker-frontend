import { useEffect, useState } from "react";

const empty = { title: "", description: "", status: "todo", priority: "medium", dueDate: "" };

export default function TaskForm({ initialTask, onSave, onCancel, saving }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialTask) {
      setForm({
        title: initialTask.title || "",
        description: initialTask.description || "",
        status: initialTask.status || "todo",
        priority: initialTask.priority || "medium",
        dueDate: initialTask.dueDate ? new Date(initialTask.dueDate).toISOString().slice(0, 10) : ""
      });
    } else setForm(empty);
    setError("");
  }, [initialTask]);

  const update = (event) => setForm(current => ({ ...current, [event.target.name]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.dueDate) return setError("Title and due date are required.");
    setError("");
    await onSave({ ...form, title: form.title.trim(), dueDate: new Date(`${form.dueDate}T12:00:00`).toISOString() });
  }

  return (
    <form className="task-form" onSubmit={submit}>
      <h2>{initialTask ? "Edit task" : "Add a task"}</h2>
      {error && <p className="error">{error}</p>}
      <label>Title<input name="title" value={form.title} onChange={update} maxLength="120" required /></label>
      <label>Description<textarea name="description" value={form.description} onChange={update} rows="3" maxLength="2000" /></label>
      <div className="form-grid">
        <label>Status<select name="status" value={form.status} onChange={update}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option></select></label>
        <label>Priority<select name="priority" value={form.priority} onChange={update}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
      </div>
      <label>Due date<input type="date" name="dueDate" value={form.dueDate} onChange={update} required /></label>
      <div className="actions"><button disabled={saving}>{saving ? "Saving…" : "Save task"}</button><button type="button" className="secondary" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}
