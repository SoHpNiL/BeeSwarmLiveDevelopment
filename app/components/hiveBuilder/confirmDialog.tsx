"use client";

import { useEffect, useRef } from 'react';

type ConfirmDialogProps = {
    open: boolean;
    title: string;            // e.g. "Clear your hive?"
    message: string;          // what will happen if they confirm
    confirmLabel: string;     // e.g. "Clear hive"
    onConfirm: () => void;
    onCancel: () => void;     // Cancel button, Esc, or clicking the dark area outside
};

// "Are you sure?" pop-up. Uses the browser's <dialog>, which dims the page, keeps keyboard focus
// inside the pop-up, and closes on Esc. Cancel comes first so it's focused when the pop-up opens.
export default function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
    const ref = useRef<HTMLDialogElement>(null);

    // The parent says open or closed; this tells the <dialog> to match
    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            aria-labelledby="confirm-dialog-title"
            onCancel={(e) => { e.preventDefault(); onCancel(); }} // Esc: let the parent close it
            onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }} // click on the dimmed area around the box
            className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-[#3d3d3d] p-6 text-gray-100 shadow-xl shadow-black/40 ring-1 ring-white/10 backdrop:bg-black/60"
        >
            <h2 id="confirm-dialog-title" className="text-lg font-bold">{title}</h2>
            <p className="mt-2 text-sm text-gray-300">{message}</p>

            <div className="mt-6 flex justify-end gap-2">
                <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-200 ring-1 ring-white/10 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                >
                    {confirmLabel}
                </button>
            </div>
        </dialog>
    );
}
