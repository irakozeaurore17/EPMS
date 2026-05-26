import { useEffect, useRef } from 'react';

export default function Modal({ open, onClose, title, children, size = 'md' }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open) el.showModal();
    else el.close();
  }, [open]);

  // Close on backdrop click
  const handleClick = (e) => {
    if (e.target === dialogRef.current) onClose();
  };

  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

  return (
    <dialog
      ref={dialogRef}
      onClick={handleClick}
      onCancel={onClose}
      className={`
        w-full ${widths[size] ?? widths.md} rounded-xl shadow-xl p-0
        backdrop:bg-black/40
        open:flex open:flex-col
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="text-gray-400 hover:text-gray-600 transition text-xl leading-none"
        >
          ✕
        </button>
      </div>
      {/* Body */}
      <div className="px-6 py-5 overflow-y-auto">{children}</div>
    </dialog>
  );
}
