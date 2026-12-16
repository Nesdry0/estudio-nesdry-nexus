"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";

export default function ConfirmDeleteButton({
  onConfirm,
  label = "Eliminar",
  confirmText = "¿Borrar?",
  confirmLabel = "Sí, eliminar",
  compact = false,
  className = "",
}: {
  onConfirm: () => Promise<void> | void;
  label?: string;
  confirmText?: string;
  confirmLabel?: string;
  compact?: boolean;
  className?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleConfirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 px-2.5 py-1 text-[11px] font-bold">
        <span className="text-red-600 dark:text-red-300">{confirmText}</span>
        <button
          type="button"
          disabled={busy}
          onClick={handleConfirm}
          className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-red-500 disabled:opacity-60"
        >
          {busy && <Loader2 className="h-3 w-3 animate-spin" />}
          {busy ? "Borrando..." : confirmLabel}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirming(false)}
          className="rounded-full border border-black/15 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/20 dark:bg-transparent dark:text-slate-200 dark:hover:bg-white/10"
        >
          Cancelar
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      aria-label={label}
      title={label}
      className={
        className ||
        `inline-flex items-center gap-1 rounded-lg font-semibold text-red-600 transition hover:bg-red-500/10 dark:text-red-400 ${
          compact ? "p-1.5 text-xs" : "border border-red-300/70 px-2.5 py-1 text-xs dark:border-red-500/35"
        }`
      }
    >
      <Trash2 className={compact ? "h-4 w-4" : "h-3.5 w-3.5"} />
      {!compact && <span>{label}</span>}
    </button>
  );
}
