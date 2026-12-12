import { LoaderCircle, Trash2 } from "lucide-react";

export default function DeleteDialog({ title, onCancel, onConfirm, saving }) {
  return (
    <div className="modal-backdrop">
      <section aria-labelledby="delete-title" aria-modal="true" className="confirm-card" role="alertdialog">
        <span className="confirm-icon"><Trash2 size={21} /></span>
        <h2 id="delete-title">Delete this task?</h2>
        <p><strong>{title}</strong> will be permanently removed from your task list.</p>
        <div className="confirm-actions">
          <button className="button button-secondary" disabled={saving} onClick={onCancel} type="button">Keep task</button>
          <button className="button button-danger" disabled={saving} onClick={onConfirm} type="button">
            {saving ? <LoaderCircle className="spin" size={17} /> : <Trash2 size={16} />}
            {saving ? "Deleting…" : "Delete task"}
          </button>
        </div>
      </section>
    </div>
  );
}
