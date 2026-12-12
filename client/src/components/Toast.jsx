import { CheckCircle2, X } from "lucide-react";

export default function Toast({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="toast-message" role="status">
      <CheckCircle2 size={19} />
      <span>{message}</span>
      <button aria-label="Dismiss notification" onClick={onClose} type="button"><X size={16} /></button>
    </div>
  );
}
