import { useEffect } from "react";
import { createPortal } from "react-dom";
import type { ToastMessage } from "../context/ToastContext";

interface MobileToastsProps {
  toasts: ToastMessage[];
  onClose: (id: number) => void;
}

/** Only the newest toast shows, floating above the tab bar. */
export function MobileToasts({ toasts, onClose }: MobileToastsProps) {
  const newest = [...toasts].reverse().at(0);
  return createPortal(
    <div className="ios toasts" role="status">
      {newest && <MobileToast key={newest.id} toast={newest} onClose={onClose} />}
    </div>,
    document.body
  );
}

function MobileToast({ toast, onClose }: { toast: ToastMessage; onClose: (id: number) => void }) {
  const { id, delay, action } = toast;

  useEffect(() => {
    const timer = window.setTimeout(() => onClose(id), delay);
    return () => window.clearTimeout(timer);
  }, [id, delay, onClose]);

  return (
    <div className="toast-card" data-tone={toast.bg}>
      <span onClick={() => onClose(id)}>{toast.body}</span>
      {action && (
        <button
          type="button"
          className="toast-card__action"
          onClick={() => {
            action.run();
            onClose(id);
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
