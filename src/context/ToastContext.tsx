import { createContext, useCallback, useContext, useMemo, useRef, useState, ReactNode } from "react";
import { Toast, ToastContainer } from "react-bootstrap";
import { useIsMobile } from "../hooks/useIsMobile";
import { MobileToasts } from "../mobile/MobileToasts";

export type ToastMessage = {
  id: number;
  title?: string;
  body: string;
  bg?: string;
  delay?: number;
  /** A button on the toast, such as Undo. Shown on phones. */
  action?: { label: string; run: () => void };
};

type ToastContextType = {
  addToast: (toast: Omit<ToastMessage, "id">) => void;
};

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const nextId = useRef(0);
  const isMobile = useIsMobile();

  const addToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = nextId.current++;
    setToasts((prev) => [...prev, { delay: 3000, ...toast, id }]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const value = useMemo(() => ({ addToast }), [addToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      {isMobile ? (
        <MobileToasts toasts={toasts} onClose={removeToast} />
      ) : (
        <ToastContainer
          position="top-end"
          className="p-3"
          style={{
            zIndex: 9999,
            position: "fixed",
            top: "1rem",
            right: "1rem",
            display: "flex",
            flexDirection: "column", // stack vertically
            gap: "0.5rem", // spacing between toasts
          }}
        >
          {[...toasts].reverse().map((t) => (
            <Toast key={t.id} bg={t.bg || "dark"} onClose={() => removeToast(t.id)} delay={t.delay} autohide>
              {t.title && (
                <Toast.Header closeButton={true}>
                  <strong className="me-auto">{t.title}</strong>
                </Toast.Header>
              )}
              <Toast.Body className="text-white">{t.body}</Toast.Body>
            </Toast>
          ))}
        </ToastContainer>
      )}
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
