"use client";

/** Kleiner, wiederverwendbarer Bestätigungsdialog (z. B. fürs Zurücksetzen). */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Ja, bestätigen",
  cancelLabel = "Abbrechen",
  danger = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-primary/50 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md animate-bounce-in panel p-7 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-2xl font-bold text-brand-primary">{title}</h3>
        <p className="mt-2 text-brand-textMuted">{message}</p>
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 rounded-xl border-2 border-brand-border/40 bg-white px-4 py-3 font-semibold text-brand-textMuted transition hover:bg-brand-bg"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 rounded-xl px-4 py-3 font-bold text-white shadow-card transition hover:brightness-110 ${
              danger ? "bg-team-red" : "bg-brand-primary"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
