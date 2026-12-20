import { useEffect, useState } from "react";
import { AlertCircle, X } from "lucide-react";

export default function GlobalToast() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const showError = (event) => {
      setToast({ message: event.detail.message, status: event.detail.status });
    };

    window.addEventListener("campusconnect:api-error", showError);
    return () => window.removeEventListener("campusconnect:api-error", showError);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  if (!toast) return null;

  return (
    <div className="global-toast" role="alert" aria-live="assertive">
      <AlertCircle size={20} />
      <div>
        <strong>{toast.status ? `Request failed (${toast.status})` : "Request failed"}</strong>
        <p>{toast.message}</p>
      </div>
      <button type="button" onClick={() => setToast(null)} aria-label="Dismiss">
        <X size={16} />
      </button>
    </div>
  );
}
