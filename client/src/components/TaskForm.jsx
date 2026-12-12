import { CalendarDays, LoaderCircle, X } from "lucide-react";
import { useEffect, useState } from "react";

function toLocalDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function TaskForm({ initialTask, onClose, onSubmit, saving }) {
  const [form, setForm] = useState({
    title: initialTask?.title || "",
    description: initialTask?.description || "",
    dueDate: toLocalDateTime(initialTask?.dueDate),
    status: initialTask?.status || "Pending",
    priority: initialTask?.priority || "Medium",
  });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape" && !saving) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, saving]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setFormError("");
    const values = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      ...(form.dueDate ? { dueDate: new Date(form.dueDate).toISOString() } : { dueDate: null }),
    };
    try {
      await onSubmit(values);
    } catch (error) {
      setFormError(error.message);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <section aria-labelledby="task-form-title" aria-modal="true" className="modal-card" role="dialog">
        <header className="modal-header">
          <div><span className="modal-eyebrow">{initialTask ? "TASK DETAILS" : "NEW TASK"}</span><h2 id="task-form-title">{initialTask ? "Edit task" : "Create a task"}</h2></div>
          <button aria-label="Close dialog" className="icon-button" disabled={saving} onClick={onClose} type="button"><X size={19} /></button>
        </header>
        <form className="task-form" onSubmit={submit}>
          {formError && <div className="form-alert" role="alert">{formError}</div>}
          <label className="field-label" htmlFor="task-title">Title <span>*</span></label>
          <input autoFocus id="task-title" maxLength={200} onChange={updateField} name="title" placeholder="What needs to get done?" required value={form.title} />

          <label className="field-label" htmlFor="task-description">Description <span className="optional-label">Optional</span></label>
          <textarea id="task-description" maxLength={5000} onChange={updateField} name="description" placeholder="Add a few details..." rows={3} value={form.description} />

          <div className="form-row">
            <div className="form-column">
              <label className="field-label" htmlFor="task-due-date">Due date</label>
              <div className="date-input-wrap"><CalendarDays size={16} /><input id="task-due-date" onChange={updateField} name="dueDate" type="datetime-local" value={form.dueDate} /></div>
            </div>
            <div className="form-column">
              <label className="field-label" htmlFor="task-priority">Priority</label>
              <select id="task-priority" onChange={updateField} name="priority" value={form.priority}><option>Low</option><option>Medium</option><option>High</option></select>
            </div>
          </div>
          <label className="field-label" htmlFor="task-status">Status</label>
          <select id="task-status" onChange={updateField} name="status" value={form.status}><option>Pending</option><option>In Progress</option><option>Completed</option></select>

          <footer className="modal-footer">
            <button className="button button-secondary" disabled={saving} onClick={onClose} type="button">Cancel</button>
            <button className="button button-primary" disabled={saving} type="submit">
              {saving && <LoaderCircle className="spin" size={17} />}
              {saving ? "Saving…" : initialTask ? "Save changes" : "Create task"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
