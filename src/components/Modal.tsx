import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

/**
 * Accessible modal built on the native <dialog> element: focus is trapped,
 * Escape closes it, the page behind can't scroll, and focus returns to the
 * control that opened it.
 */
export function Modal({ open, onClose, labelledBy, className = "", children }: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      const opener = document.activeElement as HTMLElement | null;
      dialog.showModal();
      // Move focus to the first field (React's autoFocus runs before the dialog is open).
      const first = dialog.querySelector<HTMLElement>("[data-autofocus], input:not([type=hidden]), select, textarea");
      first?.focus({ preventScroll: true });
      document.documentElement.classList.add("modal-open");
      return () => {
        document.documentElement.classList.remove("modal-open");
        if (dialog.open) dialog.close();
        opener?.focus?.({ preventScroll: true });
      };
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-labelledby={labelledBy}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onMouseDown={(event) => { if (event.target === ref.current) onClose(); }}
    >
      {open && (
        <div className="modal-panel">
          <button type="button" className="icon-button modal-close" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
          {children}
        </div>
      )}
    </dialog>
  );
}
