import React, { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Tab and Shift+Tab go round inside the dialog instead of reaching the page behind it. */
function keepFocusInside(e, dialog) {
  if (e.key !== 'Tab' || !dialog) return;
  const items = [...dialog.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
  const at = document.activeElement;
  const inside = dialog.contains(at) && at !== dialog;
  const first = items[0];
  const last = items[items.length - 1];
  if (!items.length) {
    e.preventDefault();
    dialog.focus();
  } else if (e.shiftKey ? !inside || at === first : !inside || at === last) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  }
}

// hideHead: the caller draws its own heading (give it id="modal-title").
const Modal = ({ title, onClose, children, className = '', hideHead = false }) => {
  const ref = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else keepFocusInside(e, ref.current);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.activeElement;
    ref.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className={`modal ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        ref={ref}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {!hideHead && (
          <div className="modal__head">
            <h2 id="modal-title">{title}</h2>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
        )}
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
