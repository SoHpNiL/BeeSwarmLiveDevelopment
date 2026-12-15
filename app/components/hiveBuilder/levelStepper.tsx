"use client";

import { useState } from 'react';

type LevelStepperProps = {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    label?: string;     // read out by screen readers, e.g. "Bee level"
    className?: string; // spacing from the parent, e.g. "ml-3"
};

// − [ 7 ] + : buttons step the number by one, or click the box and type one in.
// Typed numbers are kept as text until Enter or clicking away, then clamped to min–max.
export default function LevelStepper({ value, onChange, min = 1, max = 25, label = "Level", className = "" }: LevelStepperProps) {
    // What's in the box while typing; null when not typing, so the box shows `value`
    const [draft, setDraft] = useState<string | null>(null);

    const clamp = (n: number) => Math.min(max, Math.max(min, n));

    // Turn the typed text into a level; anything that isn't a number puts the old level back
    const commit = () => {
        if (draft !== null) {
            const n = parseInt(draft, 10);
            if (!Number.isNaN(n)) onChange(clamp(n));
        }
        setDraft(null);
    };

    // Steps the level up or down by 1 then clears the type text box
    const step = (by: number) => {
        setDraft(null);
        onChange(clamp(value + by));
    };

    // Rounded squares matching the hive's undo/redo buttons; brighten on hover and press in slightly when clicked
    const buttonClass = "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-300 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-gray-100 active:scale-90 focus-visible:outline-2 focus-visible:outline-amber-400 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-300 disabled:active:scale-100";

    return (
        <div className={`flex items-center gap-1.5 ${className}`}>
            <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} onClick={() => step(-1)} disabled={value <= min} className={buttonClass}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="h-3.5 w-3.5">
                    <path d="M5 12h14" />
                </svg>
            </button>

            {/* Small caption over the number; clicking either focuses the number to type in */}
            <label className="flex cursor-text flex-col items-center leading-none">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Level</span>
                <input
                    type="text"
                    inputMode="numeric"
                    role="spinbutton"
                    aria-label={label}
                    aria-valuemin={min}
                    aria-valuemax={max}
                    aria-valuenow={value}
                    value={draft ?? String(value)}
                    onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 2))} // digits only
                    onFocus={(e) => e.target.select()}
                    onBlur={commit}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") e.currentTarget.blur();          // blur runs commit
                        else if (e.key === "ArrowUp") { e.preventDefault(); step(1); }
                        else if (e.key === "ArrowDown") { e.preventDefault(); step(-1); }
                    }}
                    className="mt-0.5 w-9 rounded-md bg-transparent text-center text-lg font-extrabold tabular-nums text-amber-400 transition-colors hover:bg-white/5 focus:bg-white/10 focus:outline-none"
                />
            </label>

            <button type="button" aria-label={`Increase ${label.toLowerCase()}`} onClick={() => step(1)} disabled={value >= max} className={buttonClass}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="h-3.5 w-3.5">
                    <path d="M5 12h14M12 5v14" />
                </svg>
            </button>
        </div>
    );
}
