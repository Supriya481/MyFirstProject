import { CalendarDays, Check, Circle, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

function formatDueDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const completed = task.status === "Completed";
  const dueDate = formatDueDate(task.dueDate);

  return (
    <article className={`task-card${completed ? " task-card-completed" : ""}`}>
      <button
        aria-label={completed ? `Mark ${task.title} pending` : `Complete ${task.title}`}
        className={`task-check${completed ? " task-check-done" : ""}`}
        onClick={() => onStatusChange(completed ? "Pending" : "Completed")}
        type="button"
      >
        {completed ? <Check size={15} /> : <Circle size={18} />}
      </button>
      <div className="task-main">
        <div className="task-title-row">
          <h3>{task.title}</h3>
          <span className={`priority-badge priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span>
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          <span className={`status-badge status-${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span>
          {dueDate && <span className="due-date"><CalendarDays size={14} />{dueDate}</span>}
        </div>
      </div>
      <div className="task-actions">
        <button aria-label={`Edit ${task.title}`} className="icon-button" onClick={onEdit} type="button"><Pencil size={16} /></button>
        <div className="task-menu-wrap">
          <button aria-expanded={menuOpen} aria-label={`More actions for ${task.title}`} className="icon-button" onClick={() => setMenuOpen((open) => !open)} type="button"><MoreHorizontal size={19} /></button>
          {menuOpen && (
            <div className="task-menu">
              <button onClick={() => { setMenuOpen(false); onEdit(); }} type="button"><Pencil size={14} />Edit task</button>
              <button className="menu-danger" onClick={() => { setMenuOpen(false); onDelete(); }} type="button"><Trash2 size={14} />Delete task</button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
